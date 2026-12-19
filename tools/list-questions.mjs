/**
 * 全問題の一覧（id・分野・問題文・正解）を出力する。重複チェックやレビュー用。
 * 使い方: node tools/list-questions.mjs [出力ファイル]
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data');
const lines = [];
for (const file of readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
  const pack = (await import(pathToFileURL(path.join(dir, file)).href)).default;
  for (const q of pack.items) {
    const oneLine = s => s.replace(/\s+/g, ' ').trim();
    lines.push(`${q.id}\t${file}\tlv${q.lv}\t${oneLine(q.q)}\t=> ${oneLine(q.opts[q.a])}`);
  }
}
const out = lines.join('\n') + '\n';
if (process.argv[2]) writeFileSync(process.argv[2], out); else process.stdout.write(out);
