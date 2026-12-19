/**
 * 学習記録と設定の保存（localStorage）、および記録をもとにした集計。
 * @module store
 */

import { ALL_CAT_IDS, CAT, RANKS, RANK_MIN_SEEN, rankIndex } from './config.js';
import { Q, BY_ID } from './data.js';
import { pct } from './util.js';

/** @typedef {import('./types.js').AppState} AppState */
/** @typedef {import('./types.js').Question} Question */
/** @typedef {import('./types.js').QuestionRecord} QuestionRecord */
/** @typedef {import('./types.js').QuestionStatus} QuestionStatus */
/** @typedef {import('./types.js').CurrentRank} CurrentRank */

const STORAGE_KEY = 'qfe-v1';

/** 現在の保存形式のバージョン。形式を変えたら上げて、migrate に変換を足す。 */
const VERSION = 1;

/** 分野の自動追加の仕組みを入れる前から存在した分野 */
const LEGACY_CATS = ['java', 'spring', 'sql', 'htmlcss', 'js', 'web'];

/** @returns {AppState} 初期状態 */
const initialState = () => ({
  ver: VERSION,
  q: {},
  set: { cats: [...ALL_CAT_IDS], count: 10, lv: 0, known: [...ALL_CAT_IDS] },
  session: null,
});

/**
 * 古い保存データや、後から分野が増えた場合に合わせて状態を整える。
 * @param {AppState} s
 * @returns {AppState}
 */
function migrate(s) {
  // 存在しない分野を外し、後から追加した分野は既存ユーザーの出題対象にも自動で含める
  s.set.cats = (s.set.cats || []).filter(id => CAT[id]);
  const known = s.set.known || LEGACY_CATS;
  for (const id of ALL_CAT_IDS) if (!known.includes(id) && !s.set.cats.includes(id)) s.set.cats.push(id);
  s.set.known = [...ALL_CAT_IDS];
  if (!s.set.cats.length) s.set.cats = [...ALL_CAT_IDS];
  // ver を持たないデータ（ver 1 より前）は形式が同じなので、そのまま ver 1 とみなす
  s.ver = VERSION;
  return s;
}

/** @returns {AppState} localStorage から読み込んだ状態（壊れていれば初期状態） */
function load() {
  const init = initialState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved) return init;
    // known は「保存データが知っている分野」なので既定値で補わない（補うと新しい分野が自動で追加されなくなる）
    return migrate({ ...init, ...saved, set: { ...init.set, known: undefined, ...saved.set } });
  } catch {
    return init;
  }
}

/**
 * アプリ全体の状態。中身は自由に書き換えてよいが、書き換えたら save() を呼ぶ。
 * @type {AppState}
 */
export let state = load();

/** 状態を localStorage に保存する（容量超過やプライベートモードでの失敗は無視する）。 */
export function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* 保存できなくてもアプリは使える */ }
}

/** 学習記録・設定・セッションをすべて消す。 */
export function resetAll() {
  state = initialState();
  save();
}

/* ---------- 1 問ごとの記録 ---------- */

/**
 * 問題の学習記録を返す（なければ作る）。
 * @param {string} id 問題 ID
 * @returns {QuestionRecord}
 */
export const rec = id => state.q[id] || (state.q[id] = { n: 0, ok: 0, last: null, star: false });

/**
 * 回答を学習記録に反映する（保存はしない）。
 * @param {string} id 問題 ID
 * @param {number} choice 選んだ選択肢（opts の位置）
 */
export function record(id, choice) {
  const r = rec(id), correct = choice === BY_ID[id].a;
  r.n++;
  if (correct) r.ok++;
  r.last = correct;
}

/**
 * ブックマークを切り替える。
 * @param {string} id 問題 ID
 */
export function toggleStar(id) {
  const r = rec(id);
  r.star = !r.star;
  save();
}

/**
 * 問題の習得状況。
 * @param {Question} q
 * @returns {QuestionStatus}
 */
export function status(q) {
  const r = state.q[q.id];
  if (!r || !r.n) return 'new';
  return r.last ? 'mastered' : 'weak';
}

/** @param {Question} q 直近で間違えた問題か */
export const isWeak = q => status(q) === 'weak';
/** @param {Question} q まだ解いていない問題か */
export const isNew = q => status(q) === 'new';
/** @param {Question} q ブックマークした問題か */
export const isStar = q => !!state.q[q.id]?.star;

/* ---------- 集計 ---------- */

/**
 * 分野（省略時は全分野）の習得状況。
 * @param {string} [catId]
 * @returns {{ total: number, seen: number, mastered: number, weak: number, rate: number }}
 *   rate は累計の正答率（%）
 */
export function catStats(catId) {
  const qs = catId ? Q.filter(q => q.cat === catId) : Q;
  let seen = 0, mastered = 0, weak = 0, n = 0, ok = 0;
  for (const q of qs) {
    const st = status(q);
    if (st === 'new') continue;
    const r = state.q[q.id];
    seen++; n += r.n; ok += r.ok;
    if (st === 'mastered') mastered++; else weak++;
  }
  return { total: qs.length, seen, mastered, weak, rate: pct(ok, n) };
}

/**
 * いまの格付け（全分野）。各問題の直近の回答の正答率（習得 ÷ 解いた問題）で判定するので、
 * 苦手を解き直して正解すると上がる。解いた問題が RANK_MIN_SEEN 未満のあいだは判定しない。
 * @returns {CurrentRank}
 */
export function currentRank() {
  const { seen, mastered, weak } = catStats();
  const rate = pct(mastered, seen);
  if (seen < RANK_MIN_SEEN) return { ready: false, remaining: RANK_MIN_SEEN - seen, rate, index: -1, need: 0 };
  const index = rankIndex(rate);
  let need = 0;
  if (index > 0) {
    // 苦手を正解に変えると mastered が増える（seen は変わらない）。苦手をすべて直せば 100% なので必ず届く
    while (need < weak && pct(mastered + need, seen) < RANKS[index - 1].min) need++;
  }
  return { ready: true, remaining: 0, rate, index, need };
}

/**
 * 出題設定（分野・難易度）に合う問題。
 * @param {((q: Question) => boolean) | null} [filter] さらに絞り込む条件
 * @returns {Question[]}
 */
export function pool(filter) {
  const { cats, lv } = state.set;
  return Q.filter(q => cats.includes(q.cat) && (!lv || q.lv === lv) && (!filter || filter(q)));
}
