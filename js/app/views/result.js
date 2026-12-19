/**
 * 結果画面：正答率・格付け・分野別の成績と、問題ごとの解説。
 * @module views/result
 */

import { CATS, rankOf } from '../config.js';
import { BY_ID } from '../data.js';
import { finishedSession, start, discard } from '../session.js';
import { meter, questionItem } from '../components.js';
import { app, esc, pct, fmtTime, go } from '../util.js';

/** @typedef {import('../types.js').Question} Question */
/** @typedef {import('../types.js').View} View */

/** @typedef {{ q: Question, a: number | undefined, ok: boolean }} Row 1 問分の結果 */

/** @returns {Row[]} 採点済みセッションの問題ごとの結果（データから消えた問題は除く） */
function rows() {
  const s = finishedSession();
  if (!s) return [];
  return s.ids
    .filter(id => BY_ID[id])
    .map(id => ({ q: BY_ID[id], a: s.ans[id], ok: s.ans[id] === BY_ID[id].a }));
}

/** @param {Row[]} list 分野別の成績 */
function byCategory(list) {
  return CATS
    .map(c => { const r = list.filter(x => x.q.cat === c.id); return { c, n: r.length, ok: r.filter(x => x.ok).length }; })
    .filter(x => x.n)
    .map(x => meter({ label: x.c.name, percent: pct(x.ok, x.n), value: `${x.ok}/${x.n}`, cls: 'wide', color: x.c.id }))
    .join('');
}

function render() {
  const s = finishedSession();
  if (!s) return go('home');
  const list = rows();
  const ok = list.filter(x => x.ok).length;
  const p = pct(ok, list.length);
  const wrong = list.filter(x => !x.ok);
  // 間違えた問題を先に並べる
  const sorted = [...wrong, ...list.filter(x => x.ok)];

  app.innerHTML = `
  <section class="score">
    <div>
      <p class="score-label">${esc(s.title)}の結果</p>
      <div class="big">${p}<small>%</small></div>
      <p class="rank">${rankOf(p)}</p>
      <p class="score-sub">${ok} / ${list.length} 正解・${fmtTime(s.elapsed)}</p>
    </div>
    <div class="panel">
      <h2>分野別</h2>
      ${byCategory(list)}
    </div>
  </section>
  <div class="row mb">
    ${wrong.length ? `<button class="btn" id="retry">間違えた${wrong.length}問を解き直す</button>` : ''}
    <button class="btn sub" id="home">ホームへ</button>
  </div>
  <h2 class="section-title">${wrong.length ? '間違えた問題から順に確認' : '全問正解！ 解説も読んでおきましょう'}</h2>
  <div class="list">${sorted.map(x => questionItem(x.q, { withAnswer: true, answer: x.a, open: !x.ok })).join('')}</div>`;
}

/** @param {HTMLElement} t 押されたボタン・リンク */
function onClick(t) {
  if (t.id === 'retry') return start('normal', rows().filter(x => !x.ok).map(x => x.q.id));
  if (t.id === 'home') { discard(); go('home'); }
}

/** @type {View} */
export default { render, onClick };
