/**
 * エンジニア格付けチェック - 入口。URL の #ハッシュ に応じて画面を切り替え、
 * クリックとキー入力をいま表示している画面に渡す。
 * @module main
 */

import { activeSession, finishedSession } from './session.js';
import { isDialogOpen } from './dialog.js';
import { app } from './util.js';
import home from './views/home.js';
import quiz from './views/quiz.js';
import result from './views/result.js';
import notes from './views/notes.js';

/** @typedef {import('./types.js').View} View */
/** @typedef {'home' | 'quiz' | 'result' | 'notes'} Page */

/** @type {Record<Page, View>} */
const VIEWS = { home, quiz, result, notes };

/** @type {View | null} いま表示している画面 */
let current = null;

/**
 * ハッシュから表示する画面を決める。開けない画面（セッションがないのに #quiz など）はホームにする。
 * @param {string} hash 先頭の # を除いたもの
 * @returns {Page}
 */
function resolve(hash) {
  if (hash === 'quiz' && activeSession()) return 'quiz';
  if (hash === 'result' && finishedSession()) return 'result';
  if (hash === 'notes') return 'notes';
  return 'home';
}

/**
 * ヘッダーのナビの現在地を更新する。
 * @param {Page} page
 */
function markNav(page) {
  const navPage = page === 'notes' ? 'notes' : 'home';
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', false));
  document.querySelector(`[data-nav="${navPage}"]`)?.setAttribute('aria-current', 'page');
}

/** いまのハッシュに合わせて画面を描画する。 */
function route() {
  const hash = location.hash.slice(1) || 'home';
  const page = resolve(hash);
  if (page !== hash) history.replaceState(null, '', '#' + page);
  current?.leave?.();
  current = VIEWS[page];
  markNav(page);
  current.render();
  // 別の画面に切り替わったら先頭から表示する（前の画面のスクロール位置を引き継がない）
  window.scrollTo(0, 0);
}

// 画面内のボタン・リンクのクリックは、ここで受けていまの画面に渡す
app.addEventListener('click', e => {
  const t = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('button,a'));
  if (t && current?.onClick) current.onClick(t, e);
});

document.addEventListener('keydown', e => {
  const target = /** @type {HTMLElement} */ (e.target);
  if (target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isDialogOpen()) return; // ダイアログは自分で Esc を処理する
  current?.onKey?.(e);
});

// 画面の切り替えはこのアプリ側で管理するので、ブラウザによるスクロール位置の復元は使わない
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', route);
route();
