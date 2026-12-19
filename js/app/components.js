/**
 * 複数の画面で使う HTML の部品。
 * @module components
 */

import { CAT, RANKS, lvName } from './config.js';
import { esc, inline, paras } from './util.js';

/** @typedef {import('./types.js').Question} Question */

/** ブックマークの星アイコン */
export const starSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

/**
 * コードブロック（コードがなければ空文字）。
 * @param {string} [code]
 */
export const codeBlock = code => (code ? `<pre><code>${esc(code.trim())}</code></pre>` : '');

/**
 * 進み具合のバー。
 * @param {object} p
 * @param {string} p.label         左の見出し
 * @param {number} p.percent       バーの長さ（%）
 * @param {string} p.value         右に出す値
 * @param {string} [p.cls]         .meter に足すクラス
 * @param {string} [p.fillCls]     .fill に足すクラス
 * @param {string} [p.color]       バーの色（CSS 変数名。例：'java'）
 */
export const meter = ({ label, percent, value, cls = '', fillCls = '', color }) => `
  <div class="meter ${cls}"${color ? ` style="--c:var(--${color})"` : ''}>
    <span>${label}</span>
    <span class="track"><span class="fill ${fillCls}" style="width:${percent}%"></span></span>
    <span class="num">${value}</span>
  </div>`;

/**
 * 格付けのコミットグラフ。ランクをタグ付きのコミットにして 1 本のブランチに並べ、
 * いまの正答率の位置に HEAD を置く。HEAD より先（未到達）は点線。
 * 色は親要素の rank-tier-* クラスの --rk で決まる。
 * @param {number} rate     いまの正答率（%）
 * @param {number} index    いまのランク（RANKS の添字、未判定なら -1）
 * @param {number} [from]   HEAD が動き出す位置（%）。指定するとそこから rate まで動く
 */
export function rankGraph(rate, index, from) {
  const commits = [...RANKS].reverse().map(r => {
    const reached = index >= 0 && rate >= r.min;
    return `<span class="gg-c ${reached ? 'on' : ''} ${RANKS.indexOf(r) === index ? 'cur' : ''}" style="left:${r.min}%"><i></i><b>${r.label.replace('エンジニア', '')}</b></span>`;
  }).join('');
  const ride = from === undefined ? '' : ' gg-ride';
  const fromVar = from === undefined ? '' : `--from:${from}%;`;
  const align = rate > 80 ? 'end' : rate < 15 ? 'start' : 'mid';
  return `
  <div class="gg" role="meter" aria-label="格付けの正答率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate}">
    <div class="gg-todo"></div>
    <div class="gg-done${ride}" style="${fromVar}width:${rate}%"></div>
    ${commits}
    <span class="gg-head${ride} ${align}" style="${fromVar}left:${rate}%"><em>HEAD → main</em><i></i></span>
  </div>`;
}

/**
 * 正解・解説・選択肢ごとの解説・コード例・まとめのブロック。
 * @param {Question} q
 */
export function explain(q) {
  const why = q.why
    ? `<h4>選択肢ごとの解説</h4><ul class="why">${q.opts.map((o, i) => q.why?.[i]
        ? `<li class="${i === q.a ? 'right' : ''}">${i === q.a ? '○' : '×'} ${inline(o)} — ${inline(q.why[i])}</li>`
        : '').join('')}</ul>`
    : '';
  return `<div class="exp" style="--c:var(--${q.cat})">
    <h4>正解</h4><p class="answer">${inline(q.opts[q.a])}</p>
    <h4>解説</h4>${paras(q.exp)}
    ${why}
    ${q.ex ? `<h4>コード例</h4>${codeBlock(q.ex)}` : ''}
    ${q.pt ? `<div class="pt"><b>ここだけ覚える</b>${inline(q.pt)}</div>` : ''}
  </div>`;
}

/**
 * 開くと解説が読める問題の一行（結果画面・学習ノート）。
 * @param {Question} q
 * @param {object} [opts]
 * @param {boolean} [opts.withAnswer] 回答結果（○×と「あなたの回答」）を出すか。結果画面で true
 * @param {number} [opts.answer]      選んだ選択肢（未回答なら undefined）
 * @param {boolean} [opts.open]       最初から開いておくか
 */
export function questionItem(q, { withAnswer = false, answer, open = false } = {}) {
  let mark = 'na', yours = '';
  if (withAnswer) {
    if (answer === undefined) yours = '未回答';
    else {
      mark = answer === q.a ? 'ok' : 'ng';
      yours = `あなたの回答：${inline(q.opts[answer])}`;
    }
  }
  const symbol = { ok: '○', ng: '×', na: '・' }[mark];
  const meta = [CAT[q.cat].name, lvName(q.lv), yours].filter(Boolean).join('・');
  return `<details class="item" style="--c:var(--${q.cat})" ${open ? 'open' : ''}>
    <summary><span class="mark ${mark}">${symbol}</span><span class="s">${inline(q.q)}<small>${meta}</small></span></summary>
    <div class="body">${codeBlock(q.code)}${explain(q)}</div>
  </details>`;
}
