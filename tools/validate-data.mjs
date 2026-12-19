/**
 * 問題データ（js/data/*.js）の形式チェック。
 * 使い方: node tools/validate-data.mjs
 * id の重複・必須項目・選択肢と正解・why の数などを確認し、問題があれば終了コード 1 で終わる。
 */
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data');
const errors = [];
const seen = new Map();
const summary = [];

for (const file of readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
  let pack;
  try {
    pack = (await import(pathToFileURL(path.join(dir, file)).href)).default;
  } catch (e) {
    errors.push(`${file}: 読み込みエラー: ${e.message}`);
    continue;
  }
  const lv = { 1: 0, 2: 0 };
  pack.items.forEach((q, i) => {
    const where = `${file} ${i + 1}問目 (${q.id || 'id なし'})`;
    const err = msg => errors.push(`${where}: ${msg}`);
    if (!q.id) err('id がない');
    else if (seen.has(q.id)) err(`id が重複（${seen.get(q.id)} と同じ）`);
    else seen.set(q.id, file);
    if (q.lv !== 1 && q.lv !== 2) err('lv は 1 か 2');
    else lv[q.lv]++;
    for (const k of ['q', 'exp', 'pt']) if (typeof q[k] !== 'string' || !q[k].trim()) err(`${k} がない`);
    if (!Array.isArray(q.opts) || q.opts.length !== 4) err('opts は 4 つ');
    else {
      if (new Set(q.opts).size !== 4) err('opts に同じ選択肢がある');
      if (q.opts.some(o => typeof o !== 'string' || !o.trim())) err('空の選択肢がある');
    }
    if (!Number.isInteger(q.a) || q.a < 0 || q.a >= (q.opts?.length ?? 0)) err('a が opts の範囲外');
    if (q.why && (!Array.isArray(q.why) || q.why.length !== q.opts?.length)) err('why の数が opts と違う');
    for (const k of ['q', 'opts', 'why', 'pt']) {
      const text = [].concat(q[k] || []).join('\n');
      const open = (text.match(/\{\{/g) || []).length, close = (text.match(/\}\}/g) || []).length;
      if (open > close) err(`${k} の {{ }} が閉じていない`);
    }
  });
  summary.push(`${file.padEnd(14)} ${String(pack.items.length).padStart(3)}問（基礎 ${lv[1]} / 応用 ${lv[2]}）`);
}

console.log(summary.join('\n'));
console.log(`合計 ${seen.size}問`);
if (errors.length) {
  console.error('\n' + errors.join('\n'));
  process.exit(1);
}
console.log('OK');
