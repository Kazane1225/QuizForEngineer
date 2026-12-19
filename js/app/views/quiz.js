/**
 * 問題画面：1 問ずつ回答する。通常モードは回答直後に解説を出し、模擬試験は制限時間内に回答だけを集める。
 * @module views/quiz
 */

import { CAT, lvName } from '../config.js';
import { rec, toggleStar } from '../store.js';
import { activeSession, currentQuestion, isExam, answer, next, prev, finish, finishAnswered, discard } from '../session.js';
import { starSvg, codeBlock, explain } from '../components.js';
import { confirmBox } from '../dialog.js';
import { $, app, inline, pct, fmtTime, go } from '../util.js';

/** @typedef {import('../types.js').Session} Session */
/** @typedef {import('../types.js').Question} Question */
/** @typedef {import('../types.js').View} View */

/** 残り時間がこの秒数を切ったらタイマーを目立たせる */
const LOW_TIME_SEC = 120;

/** @type {number | undefined} */
let timerId;

/** 模擬試験の残り時間を毎秒更新する。時間切れになったら採点する。 */
function startTimer() {
  const s = activeSession();
  stopTimer();
  if (!s || !s.limit) return;
  const draw = () => {
    const el = $('#timer');
    if (!el) return stopTimer();
    const left = s.limit - (Date.now() - s.t0) / 1000;
    if (left <= 0) { stopTimer(); return finish(s); }
    el.textContent = '残り ' + fmtTime(left);
    el.classList.toggle('low', left < LOW_TIME_SEC);
  };
  draw();
  timerId = window.setInterval(draw, 1000);
}

const stopTimer = () => clearInterval(timerId);

/**
 * 選択肢の表示順（セッション開始時にシャッフルした順。なければ元の順）。
 * @param {Session} s
 * @param {Question} q
 */
const optionOrder = (s, q) => s.perm[q.id] || q.opts.map((_, i) => i);

/**
 * 選択肢のボタン。
 * @param {Question} q
 * @param {number[]} order 選択肢の表示順
 * @param {number | undefined} picked
 * @param {boolean} reveal 正誤を表示するか
 * @param {boolean} exam
 */
function choices(q, order, picked, reveal, exam) {
  return order.map((oi, k) => {
    let cls = '';
    if (reveal) cls = oi === q.a ? 'ok' : oi === picked ? 'ng' : '';
    else if (exam && oi === picked) cls = 'sel';
    return `<li><button class="choice ${cls}" data-oi="${oi}" ${reveal ? 'disabled' : ''}><span class="k">${k + 1}</span><span>${inline(q.opts[oi])}</span></button></li>`;
  }).join('');
}

function render() {
  const s = activeSession();
  if (!s) return go('home');
  const { id, q, picked } = currentQuestion(s);
  if (!q) { discard(); return go('home'); } // データから消えた問題
  const exam = isExam(s);
  const answered = picked !== undefined && !exam;
  const order = optionOrder(s, q);
  const r = rec(id);
  const isLast = s.idx + 1 >= s.ids.length;
  const nextLabel = isLast ? (exam ? '採点する' : '結果を見る') : '次の問題';

  app.innerHTML = `
  <div class="qwrap">
    <div class="qbar">
      <span class="count">${s.idx + 1} / ${s.ids.length}</span>
      <span class="track"><span class="fill" style="width:${pct(s.idx + (answered ? 1 : 0), s.ids.length)}%"></span></span>
      ${exam ? '<span class="timer" id="timer"></span>' : ''}
      <button class="btn small sub" id="quit">${exam ? '採点する' : 'やめる'}</button>
    </div>
    <article class="qcard" style="--c:var(--${q.cat})">
      <div class="qmeta">
        <span class="tag">${CAT[q.cat].name}</span><span class="lv">${lvName(q.lv)}</span>
        ${r.n ? `<span class="lv plain">これまで ${r.ok}/${r.n} 正解</span>` : ''}
        <button class="star" id="star" aria-pressed="${r.star}">${starSvg}${r.star ? 'ブックマーク中' : 'ブックマーク'}</button>
      </div>
      <p class="qtext">${inline(q.q)}</p>
      ${codeBlock(q.code)}
      <ul class="choices">${choices(q, order, picked, answered, exam)}</ul>
      ${answered ? `<p class="verdict ${picked === q.a ? 'ok' : 'ng'}">${picked === q.a ? '正解' : '不正解'}</p>${explain(q)}` : ''}
      <div class="qnav ${answered || exam ? 'has-next' : ''}">
        <button class="btn sub ${s.idx ? '' : 'invisible'}" id="prev" ${s.idx ? '' : 'disabled'}>前へ</button>
        ${answered || exam ? `<button class="btn" id="next" ${picked === undefined ? 'disabled' : ''}>${nextLabel}</button>` : ''}
      </div>
      <p class="keys">キーボード：1〜${q.opts.length} で選択／Enter・→ で次へ／← で前へ</p>
    </article>
  </div>`;

  if (exam) startTimer();
  if (answered) $('#next')?.focus({ preventScroll: true });
}

/**
 * 回答して描き直す。
 * @param {Session} s
 * @param {number} choice
 */
const pick = (s, choice) => { if (answer(s, choice)) render(); };

/**
 * 前後の問題へ移って描き直す。
 * @param {boolean} moved
 */
const afterMove = moved => { if (moved) { render(); window.scrollTo({ top: 0 }); } };

/** @param {Session} s 「やめる」「採点する」ボタン */
function quit(s) {
  if (isExam(s)) return confirmBox('採点しますか？', '未回答の問題は不正解として扱います。', '採点する', () => finish(s));
  if (!Object.keys(s.ans).length) { discard(); return go('home'); }
  confirmBox('ここで終了しますか？', 'ここまでの結果を表示します。', '結果を見る', () => finishAnswered(s));
}

/** @param {HTMLElement} t 押されたボタン・リンク */
function onClick(t) {
  const s = activeSession();
  if (!s) return;
  if (t.dataset.oi !== undefined) return pick(s, Number(t.dataset.oi));
  switch (t.id) {
    case 'next': return afterMove(next(s));
    case 'prev': return afterMove(prev(s));
    case 'star': toggleStar(currentQuestion(s).id); return render();
    case 'quit': return quit(s);
  }
}

/** @param {KeyboardEvent} e */
function onKey(e) {
  const s = activeSession();
  if (!s) return;
  const { q, picked } = currentQuestion(s);
  if (!q) return;
  if (/^[1-9]$/.test(e.key)) {
    const k = Number(e.key) - 1;
    if (k < q.opts.length && (isExam(s) || picked === undefined)) pick(s, optionOrder(s, q)[k]);
  } else if (e.key === 'Enter' && !(/** @type {HTMLElement} */ (e.target).closest('button'))) {
    e.preventDefault();
    afterMove(next(s));
  } else if (e.key === 'ArrowRight') afterMove(next(s));
  else if (e.key === 'ArrowLeft') afterMove(prev(s));
}

/** @type {View} */
export default { render, onClick, onKey, leave: stopTimer };
