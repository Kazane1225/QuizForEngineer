/**
 * DOM・文字列・数値の小さな道具。
 * @module util
 */

/**
 * セレクターに合う最初の要素。
 * @param {string} selector
 * @returns {HTMLElement | null}
 */
export const $ = selector => document.querySelector(selector);

/** 画面を描画する領域 */
export const app = /** @type {HTMLElement} */ ($('#app'));

/**
 * HTML として安全な文字列にする。
 * @param {unknown} s
 */
export const esc = s => String(s).replace(/[&<>"']/g, c => (/** @type {Record<string, string>} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]));

/**
 * 1 行分の簡易書式を HTML にする。`{{code}}` → `<code>`、`**bold**` → `<b>`。
 * @param {string} s
 */
export const inline = s => esc(s)
  .replace(/\{\{(.+?)\}\}(?!\})/g, '<code>$1</code>')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/**
 * 複数段落の文章を HTML にする。空行で段落、改行で `<br>`。
 * @param {string} s
 */
export const paras = s => String(s).trim().split(/\n\s*\n/)
  .map(p => `<p>${inline(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

/**
 * 並びをランダムにした新しい配列を返す（Fisher–Yates）。
 * @template T
 * @param {readonly T[]} items
 * @returns {T[]}
 */
export function shuffle(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 割合を整数の % にする（分母が 0 なら 0）。
 * @param {number} part
 * @param {number} whole
 */
export const pct = (part, whole) => whole ? Math.round(part / whole * 100) : 0;

/**
 * 秒数を `m:ss` にする。
 * @param {number} sec
 */
export const fmtTime = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/**
 * 画面を切り替える。同じ画面を指定したときも描画し直す。
 * @param {'home' | 'quiz' | 'result' | 'notes'} page
 */
export function go(page) {
  if (location.hash === '#' + page) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = page;
}
