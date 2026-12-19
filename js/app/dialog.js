/**
 * 確認ダイアログ。
 * @module dialog
 */

import { esc } from './util.js';

/** @returns {boolean} ダイアログを表示中か（表示中は画面のキー操作を止める） */
export const isDialogOpen = () => !!document.querySelector('.dlg');

/**
 * 確認ダイアログを出す。背景クリック・キャンセル・Esc で閉じる。
 * @param {string} title
 * @param {string} text
 * @param {string} okLabel 実行ボタンの文言
 * @param {() => void} onOk 実行ボタンが押されたときの処理
 */
export function confirmBox(title, text, okLabel, onOk) {
  const prevFocus = /** @type {HTMLElement | null} */ (document.activeElement);
  const d = document.createElement('div');
  d.className = 'dlg';
  d.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="dlgt">
    <h3 id="dlgt">${esc(title)}</h3><p>${esc(text)}</p>
    <div class="row"><button class="btn" data-ok>${esc(okLabel)}</button><button class="btn sub" data-cancel>キャンセル</button></div>
  </div>`;

  /** @param {boolean} ok */
  const close = ok => {
    d.remove();
    document.removeEventListener('keydown', onKey);
    if (ok) onOk(); else prevFocus?.focus();
  };
  /** @param {KeyboardEvent} e */
  const onKey = e => { if (e.key === 'Escape') close(false); };

  d.addEventListener('click', e => {
    const t = /** @type {HTMLElement} */ (e.target);
    if (t === d || t.closest('[data-cancel]')) close(false);
    else if (t.closest('[data-ok]')) close(true);
  });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(d);
  /** @type {HTMLElement} */ (d.querySelector('[data-ok]')).focus();
}
