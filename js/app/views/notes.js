/**
 * 学習ノート画面：全問題の解説を、分野・状態・キーワードで絞り込んで読む。
 * @module views/notes
 */

import { CATS } from '../config.js';
import { Q } from '../data.js';
import { isWeak, isStar, isNew } from '../store.js';
import { questionItem } from '../components.js';
import { $, app, esc } from '../util.js';

/** @typedef {import('../types.js').Question} Question */
/** @typedef {import('../types.js').View} View */

/** 状態での絞り込みの選択肢 */
const FILTERS = /** @type {const} */ ([
  { value: '', label: 'すべて', test: null },
  { value: 'weak', label: '苦手', test: isWeak },
  { value: 'star', label: 'ブックマーク', test: isStar },
  { value: 'new', label: '未回答', test: isNew },
]);

/** 絞り込みの状態（画面を離れても保持する） */
const filter = { cat: '', kw: '', status: '' };

/**
 * ノートを開いたときに選んでおく分野（ホーム画面の「ノートで読む」から使う）。
 * @param {string} catId
 */
export function setNotesCategory(catId) {
  filter.cat = catId;
}

/** @returns {Question[]} 絞り込みに合う問題 */
function matches() {
  const kw = filter.kw.trim().toLowerCase();
  const test = FILTERS.find(f => f.value === filter.status)?.test;
  return Q.filter(q =>
    (!filter.cat || q.cat === filter.cat) &&
    (!test || test(q)) &&
    (!kw || [q.q, q.code, q.exp, q.ex, q.pt, ...q.opts].join(' ').toLowerCase().includes(kw)));
}

/** 一覧と件数だけを描き直す（入力欄のフォーカスを保つため） */
function drawList() {
  const list = matches();
  /** @type {HTMLElement} */ ($('#hits')).textContent = `${list.length}件`;
  /** @type {HTMLElement} */ ($('#nl')).innerHTML = list.length
    ? list.map(q => questionItem(q)).join('')
    : '<div class="empty">該当する問題がありません</div>';
}

/**
 * @param {string} value
 * @param {string} label
 * @param {boolean} selected
 */
const option = (value, label, selected) => `<option value="${value}" ${selected ? 'selected' : ''}>${label}</option>`;

function render() {
  app.innerHTML = `
  <h1 class="page-title">学習ノート</h1>
  <p class="lead page-lead">全${Q.length}問の問題・正解・解説を読めます。キーワード検索（例：Transactional、JOIN、this）もできます。</p>
  <div class="filters">
    <input id="kw" type="search" placeholder="キーワードで検索" value="${esc(filter.kw)}" aria-label="キーワード">
    <select id="fc" aria-label="分野">${option('', '全分野', !filter.cat)}${CATS.map(c => option(c.id, c.name, filter.cat === c.id)).join('')}</select>
    <select id="ff" aria-label="絞り込み">${FILTERS.map(f => option(f.value, f.label, filter.status === f.value)).join('')}</select>
  </div>
  <p class="hitcount" id="hits"></p>
  <div class="list" id="nl"></div>`;

  /**
   * 入力欄の変更を絞り込みに反映する。
   * @param {string} selector
   * @param {'input' | 'change'} event
   * @param {keyof typeof filter} key
   */
  const bind = (selector, event, key) => $(selector)?.addEventListener(event, e => {
    filter[key] = /** @type {HTMLInputElement} */ (e.target).value;
    drawList();
  });
  bind('#kw', 'input', 'kw');
  bind('#fc', 'change', 'cat');
  bind('#ff', 'change', 'status');
  drawList();
}

/** @type {View} */
export default { render };
