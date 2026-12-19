# エンジニア格付けチェック（QuizForEngineer）

Java / Spring Boot / Thymeleaf / PostgreSQL / HTML・CSS / JavaScript・jQuery / セキュリティ / 設計・アーキテクチャ / Git・HTTP の4択クイズで、技術を復習するための学習アプリです。

**公開ページ:** https://kazane1225.github.io/QuizForEngineer/

## できること

- 9分野・全374問（基礎・応用の2段階）
- 答えるたびに、正解・解説・選択肢ごとの解説・コード例・「ここだけ覚える」を表示
- 出題モード：ランダム出題／苦手だけ／未回答だけ／ブックマーク／模擬試験（30問・25分）
- 分野・問題数・難易度の絞り込み
- 現在の格付け：直近 50 回の回答の正答率でランクを判定し、ホーム画面に表示（30 回答えると判定。解き直して正解しても前の不正解は消えない）
- 結果画面：分野別の正答率と、間違えた問題の解き直し
- 学習ノート：全問題の解説をキーワード検索して読める
- 学習記録はブラウザの localStorage に保存（サーバーには送らない）
- キーボード操作：1〜4 で回答、Enter／→ で次へ、← で前へ

## 構成

```
index.html
css/style.css
js/boot.js               起動（全モジュールの URL に ?v= を付けて読み込む）
js/app/main.js           画面の切り替え（#home / #quiz / #result / #notes）
js/app/config.js         分野・難易度・模擬試験・格付けなどの定数
js/app/data.js           問題データの読み込み
js/app/store.js          学習記録と設定の保存（localStorage）と集計
js/app/session.js        出題モード・回答・採点
js/app/components.js     複数画面で使う HTML の部品（解説・問題の一行など）
js/app/dialog.js         確認ダイアログ
js/app/types.js          JSDoc の型定義
js/app/views/*.js        画面（home / quiz / result / notes）
js/data/*.js             分野ごとの問題データ
tools/                   問題データのチェック用スクリプト（Node.js）
```

ビルドは不要です。静的ファイルをそのまま配信します。ES Modules を使うので、`index.html` をファイルとして直接開くのではなく、下の方法でサーバー経由で開いてください。

## ローカルで動かす

```
python -m http.server 5173
```

http://localhost:5173 を開きます。

## 問題の追加

`js/data/<分野>.js` の `items` 配列の**末尾**に追加します。

問題の `id` は学習記録と結び付いているので**必須**です。ほかの問題と重複しない新しい値（例：`java-023`）を付け、一度付けた `id` は変更・再利用しないでください。`id` がない問題や重複した問題は読み込まれず、ブラウザのコンソールにエラーが出ます。別の分野へ問題を移すときは、元の `id` をそのまま残せば学習記録が引き継がれます。

```js
{
  id: 'security-017',          // 必須（重複させない・変更しない）
  lv: 1,                       // 1 = 基礎, 2 = 応用
  q: `問題文。{{code}} でインラインコード、**太字**`,
  code: `問題に付けるコード（任意）`,
  opts: [`正解`, `誤り1`, `誤り2`, `誤り3`],   // 表示時にシャッフルされる
  a: 0,                        // 正解の opts の位置
  exp: `解説。空行で段落を分ける`,
  why: [`選択肢ごとの解説（任意、opts と同じ順）`, ``, ``, ``],
  ex: `コード例（任意）`,
  pt: `ここだけ覚える（一行のまとめ）`
}
```

問題を追加・修正したら、次のコマンドで形式（id の重複、選択肢が 4 つあるか、正解の位置など）をチェックできます。

```
node tools/validate-data.mjs
```

`node tools/list-questions.mjs` で全問題の一覧（id・問題文・正解）を出力できます。ほかの問題と内容が重複していないかの確認に使います。

CSS や JS を変更したら、`index.html` の `?v=` の数字（`style.css` と `boot.js` の 2 か所）を上げるとブラウザのキャッシュが更新されます。JS は `boot.js` が同じ数字を全モジュールに付けます。JS のファイルを追加したときは `js/boot.js` の `MODULES` にも追加してください。

分野を追加するときは、`js/data/<分野>.js` を作り、`js/app/config.js` の `CATS`・`js/app/data.js` の import・`js/boot.js` の `MODULES`・`css/style.css` の色変数と路線図に追加します。
