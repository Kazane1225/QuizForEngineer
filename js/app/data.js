/**
 * 問題データの読み込みと索引。
 * @module data
 */

import java from '../data/java.js';
import spring from '../data/spring.js';
import thymeleaf from '../data/thymeleaf.js';
import sql from '../data/sql.js';
import htmlcss from '../data/htmlcss.js';
import js from '../data/js.js';
import security from '../data/security.js';
import arch from '../data/arch.js';
import web from '../data/web.js';

/** @typedef {import('./types.js').Question} Question */
/** @typedef {import('./types.js').QuizPack} QuizPack */

/** @type {QuizPack[]} */
const PACKS = [java, spring, thymeleaf, sql, htmlcss, js, security, arch, web];

/**
 * 全問題（分野の順、各分野内はデータファイルの順）。
 * id がない問題や、id が重複する問題は学習記録を壊すので読み込まない。
 * @type {Question[]}
 */
export const Q = [];

/** 問題 ID → 問題 */
export const BY_ID = /** @type {Record<string, Question>} */ ({});

for (const pack of PACKS) {
  pack.items.forEach((item, i) => {
    if (!item.id) return console.error(`${pack.cat} の ${i + 1} 問目に id がありません`);
    if (BY_ID[item.id]) return console.error(`問題の id が重複しています: ${item.id}`);
    const q = { ...item, cat: pack.cat };
    Q.push(q);
    BY_ID[q.id] = q;
  });
}

/**
 * 分野ごとの問題数。
 * @param {string} catId
 */
export const catCount = catId => Q.filter(q => q.cat === catId).length;
