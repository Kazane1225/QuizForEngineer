/**
 * 学習記録と設定の保存（localStorage）、および記録をもとにした集計。
 * @module store
 */

import { ALL_CAT_IDS, CAT, RANKS, RANK_MIN_ANSWERS, RANK_WINDOW, rankIndex } from './config.js';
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
  log: [],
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
  // 格付け用の回答の履歴（古いものから押し出す）
  state.log.push(correct ? 1 : 0);
  if (state.log.length > RANK_WINDOW) state.log.splice(0, state.log.length - RANK_WINDOW);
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
 * いまの格付け（全分野）。回答 1 回ごとに数えた正答率（正解した回数 ÷ 回答した回数）で判定する。
 * 解き直して正解しても前の不正解は消えない（30 問中 10 問間違えて解き直すと 30/40）。
 * 判定は直近 RANK_WINDOW 回の回答で行い、回答が RANK_MIN_ANSWERS 回に満たないあいだは判定しない。
 * 回答の履歴（state.log）を残す前の記録しかない場合は、履歴がたまるまで累計の回数で判定する。
 * @returns {CurrentRank}
 */
export function currentRank() {
  const log = state.log;
  let n, ok;
  if (log.length >= RANK_MIN_ANSWERS) {
    n = log.length;
    ok = log.reduce((a, b) => a + b, 0);
  } else {
    n = 0; ok = 0;
    for (const r of Object.values(state.q)) { n += r.n; ok += r.ok; }
  }
  const rate = pct(ok, n);
  if (n < RANK_MIN_ANSWERS) return { ready: false, remaining: RANK_MIN_ANSWERS - n, rate, index: -1, need: 0, n, recent: false };
  const index = rankIndex(rate);
  const recent = log.length >= RANK_MIN_ANSWERS;
  let need = 0;
  if (index > 0) {
    // 続けて正解したときの正答率を順に計算する（直近の履歴なら、古い回答が押し出される）
    const goal = RANKS[index - 1].min;
    const sim = recent ? [...log] : null;
    let k = ok, m = n;
    while (pct(k, m) < goal && need < 10000) {
      need++;
      if (sim) {
        sim.push(1);
        if (sim.length > RANK_WINDOW) sim.shift();
        m = sim.length;
        k = sim.reduce((a, b) => a + b, 0);
      } else { k++; m++; }
    }
  }
  return { ready: true, remaining: 0, rate, index, need, n, recent };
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
