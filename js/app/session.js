/**
 * 出題セッション（出題モード・回答・採点）の操作。画面の描画はしない。
 * @module session
 */

import { EXAM } from './config.js';
import { BY_ID } from './data.js';
import { state, save, record, pool, isWeak, isNew, isStar, currentRank } from './store.js';
import { shuffle, go } from './util.js';

/** @typedef {import('./types.js').ModeId} ModeId */
/** @typedef {import('./types.js').Question} Question */
/** @typedef {import('./types.js').Session} Session */
/** @typedef {import('./types.js').Settings} Settings */

/**
 * @typedef {object} Mode
 * @property {string} title                                   モード名
 * @property {((q: Question) => boolean) | null} filter      出題対象の絞り込み
 * @property {(available: number, set: Settings) => string} desc ホーム画面のボタンの説明（available は対象の問題数）
 */

/**
 * 出題モード。この順でホーム画面にボタンが並ぶ。
 * @type {Record<ModeId, Mode>}
 */
export const MODES = {
  normal: { title: 'ランダム出題', filter: null,   desc: (n, set) => `選んだ分野から ${Math.min(set.count || n, n)}問` },
  weak:   { title: '苦手だけ',     filter: isWeak, desc: n => `直近で間違えた ${n}問` },
  new:    { title: '未回答だけ',   filter: isNew,  desc: n => `まだ解いていない ${n}問` },
  star:   { title: 'ブックマーク', filter: isStar, desc: n => `★を付けた ${n}問` },
  exam:   { title: '模擬試験',     filter: null,   desc: () => `${EXAM.count}問・${EXAM.minutes}分・解説は最後にまとめて` },
};

/** @returns {Session | null} 解いている途中のセッション */
export const activeSession = () => (state.session && !state.session.done ? state.session : null);

/** @returns {Session | null} 採点済みのセッション */
export const finishedSession = () => (state.session && state.session.done ? state.session : null);

/** @param {Session} s 模擬試験か（回答してもその場で正誤を出さない） */
export const isExam = s => s.mode === 'exam';

/**
 * セッションのいま表示している問題。
 * @param {Session} s
 * @returns {{ id: string, q: Question | undefined, picked: number | undefined }}
 */
export function currentQuestion(s) {
  const id = s.ids[s.idx];
  return { id, q: BY_ID[id], picked: s.ans[id] };
}

/**
 * 新しいセッションを始めて、問題画面へ移る。対象の問題がなければ何もしない。
 * @param {ModeId} mode
 * @param {string[]} [retryIds] 指定すると、この問題だけを「解き直し」として出題する
 */
export function start(mode, retryIds) {
  let ids;
  if (retryIds) {
    ids = retryIds;
  } else {
    const limit = mode === 'exam' ? EXAM.count : state.set.count;
    ids = shuffle(pool(MODES[mode].filter)).slice(0, limit || undefined).map(q => q.id);
  }
  if (!ids.length) return;
  const exam = !retryIds && mode === 'exam';
  state.session = {
    mode: retryIds ? 'normal' : mode,
    title: retryIds ? '解き直し' : MODES[mode].title,
    ids,
    idx: 0,
    ans: {},
    perm: Object.fromEntries(ids.map(id => [id, shuffle(BY_ID[id].opts.map((_, i) => i))])),
    t0: Date.now(),
    limit: exam ? EXAM.minutes * 60 : 0,
    done: false,
    elapsed: 0,
    rankBefore: currentRank().index,
  };
  save();
  go('quiz');
}

/**
 * いまの問題に回答する。通常モードでは回答済みなら何もせず、回答した時点で学習記録に反映する。
 * 模擬試験では何度でも選び直せて、採点時にまとめて記録する。
 * @param {Session} s
 * @param {number} choice 選んだ選択肢（opts の位置）
 * @returns {boolean} 回答を受け付けたか
 */
export function answer(s, choice) {
  const { id, picked } = currentQuestion(s);
  if (!isExam(s)) {
    if (picked !== undefined) return false;
    record(id, choice);
  }
  s.ans[id] = choice;
  save();
  return true;
}

/**
 * 次の問題へ進む。いまの問題が未回答なら進まない。最後の問題なら採点する。
 * @param {Session} s
 * @returns {boolean} 次の問題へ進んだか（採点したときや進めなかったときは false）
 */
export function next(s) {
  if (currentQuestion(s).picked === undefined) return false;
  if (s.idx + 1 >= s.ids.length) { finish(s); return false; }
  s.idx++;
  save();
  return true;
}

/**
 * 前の問題へ戻る。
 * @param {Session} s
 * @returns {boolean} 戻ったか
 */
export function prev(s) {
  if (!s.idx) return false;
  s.idx--;
  save();
  return true;
}

/**
 * 採点して結果画面へ移る。模擬試験はここで回答を学習記録に反映する（未回答は記録しない）。
 * @param {Session} s
 */
export function finish(s) {
  if (isExam(s)) {
    for (const id of s.ids) if (s.ans[id] !== undefined) record(id, s.ans[id]);
  }
  s.elapsed = Math.round((Date.now() - s.t0) / 1000);
  s.done = true;
  save();
  go('result');
}

/**
 * 途中でやめる。回答済みの問題だけで採点する。
 * @param {Session} s
 */
export function finishAnswered(s) {
  s.ids = s.ids.filter(id => s.ans[id] !== undefined);
  finish(s);
}

/** セッションを捨てる。 */
export function discard() {
  state.session = null;
  save();
}
