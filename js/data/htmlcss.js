/* HTML / CSS — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'htmlcss', items: [
{
  id: 'htmlcss-001',
  lv: 1,
  q: `{{width: 200px; padding: 20px; border: 5px solid;}} の要素に {{box-sizing: border-box}} を指定したとき、見た目の横幅は？`,
  opts: [`200px`, `240px`, `250px`, `210px`],
  a: 0,
  exp: `{{box-sizing: border-box}} では、width に padding と border を**含めて**計算します。なので見た目の幅はちょうど 200px で、中身の領域が 200 − 20×2 − 5×2 = 150px になります。

デフォルトの {{content-box}} では width は中身だけの幅なので、200 + 20×2 + 5×2 = **250px** になります。レイアウト計算が直感的になるので、リセット CSS で全要素を border-box にするのが定番です。`,
  why: [`正しい。`, `padding だけ足した値。`, `content-box の場合の値。`, `border だけ足した値。`],
  ex: `*, *::before, *::after {
  box-sizing: border-box;
}`,
  pt: `border-box = width に padding と border を含める。リセット CSS で全要素に指定。`
},
{
  id: 'htmlcss-002',
  lv: 1,
  q: `CSS の詳細度が最も高いセレクタは？（!important とインラインスタイルは除く）`,
  opts: [`{{#header a}}`, `{{.nav .item .link}}`, `{{ul li a}}`, `{{.link:hover}}`],
  a: 0,
  exp: `詳細度は（ID の数, クラス・属性・疑似クラスの数, 要素・疑似要素の数）の 3 つの組で、左から順に比べます。

{{#header a}} は (1, 0, 1)、{{.nav .item .link}} は (0, 3, 0)、{{ul li a}} は (0, 0, 3)、{{.link:hover}} は (0, 2, 0)。ID が 1 つでもあれば、クラスがいくつあっても勝ちます。詳細度が同じなら後に書いた方が勝ちます。ID セレクタは強すぎて上書きしにくいので、スタイルはクラスで書くのが一般的です。`,
  why: [`(1,0,1) で最も高い。`, `(0,3,0)。クラス 3 つでも ID 1 つに負ける。`, `(0,0,3)。`, `(0,2,0)。`],
  pt: `ID ＞ クラス・属性・疑似クラス ＞ 要素。同じなら後勝ち。`
},
{
  id: 'htmlcss-003',
  lv: 1,
  q: `{{position: absolute}} の要素の位置の基準になるのは？`,
  opts: [`position が static 以外の、最も近い祖先要素`, `常に画面（ビューポート）`, `直接の親要素`, `常に body 要素`],
  a: 0,
  exp: `absolute は、祖先をさかのぼって**最初に見つかった position が static 以外（relative / absolute / fixed / sticky）の要素**を基準にします。見つからなければ初期包含ブロック（ほぼページ全体）が基準です。

そのため「親に {{position: relative}}、子に {{position: absolute; top: 0; right: 0;}}」で、親の右上に配置するのが定番です。{{fixed}} はビューポート（画面）基準で、スクロールしても動きません。`,
  why: [`正しい。`, `それは fixed。`, `親が static なら、さらに上の祖先が基準になる。`, `該当する祖先がない場合だけ、ページ全体が基準。`],
  ex: `.card { position: relative; }
.card .badge { position: absolute; top: 8px; right: 8px; }`,
  pt: `absolute の基準は「position 指定のある最も近い祖先」。親に relative を付ける。`
},
{
  id: 'htmlcss-004',
  lv: 1,
  q: `{{display: none}} と {{visibility: hidden}} の違いは？`,
  opts: [`display:none は領域ごと消え、visibility:hidden は見えないが領域は残る`, `違いはない`, `visibility:hidden は領域ごと消える`, `display:none はクリックだけ反応する`],
  a: 0,
  exp: `{{display: none}} は要素がないものとしてレイアウトされ、周りの要素が詰まります。{{visibility: hidden}} は透明になるだけで、場所は確保されたままです。

{{opacity: 0}} は見えないけれどクリックなどの操作も受け付けます。jQuery の {{.hide()}} / {{.show()}} は display を切り替えています。`,
  why: [`正しい。`, `レイアウトへの影響が違う。`, `逆。`, `display:none はクリックもできない。`],
  pt: `none = 場所ごと消える、hidden = 場所は残る、opacity:0 = 見えないが触れる。`
},
{
  id: 'htmlcss-005',
  lv: 1,
  q: `{{display: flex}}（flex-direction: row）の親で、子要素を**横方向の中央**に寄せるプロパティは？`,
  opts: [`{{justify-content: center}}`, `{{align-items: center}}`, `{{text-align: center}}`, `{{vertical-align: middle}}`],
  a: 0,
  exp: `Flexbox には**主軸**と**交差軸**があります。{{justify-content}} は主軸方向（row なら横）、{{align-items}} は交差軸方向（row なら縦）の配置です。

{{flex-direction: column}} にすると主軸が縦になるので、justify-content と align-items の向きが入れ替わります。上下左右の中央に置きたいなら両方 center にします。子要素どうしの間隔は {{gap}} で指定するのが簡単です。`,
  why: [`正しい。`, `row では縦方向の中央になる。`, `インライン要素（文字など）の行揃え。`, `インライン要素や表のセルの縦位置。`],
  ex: `.center {
  display: flex;
  justify-content: center;  /* 横 */
  align-items: center;      /* 縦 */
  gap: 16px;
}`,
  pt: `justify-content = 主軸、align-items = 交差軸。`
},
{
  id: 'htmlcss-006',
  lv: 1,
  q: `{{<span>}} に {{width: 200px}} を指定しても幅が変わらない理由は？`,
  opts: [`span はインライン要素で、width / height が効かないから`, `span には CSS が効かないから`, `width は % でしか指定できないから`, `span は必ず親の幅いっぱいになるから`],
  a: 0,
  exp: `{{span}}・{{a}}・{{strong}} などの**インライン要素**は文章の流れの中に並び、width / height や上下の margin が効きません。{{div}}・{{p}}・{{h1}} などの**ブロック要素**は横幅いっぱいに広がり、縦に積まれます。

インラインのまま幅や高さを持たせたいなら {{display: inline-block}}、ブロックにしたいなら {{display: block}} を指定します。Flex アイテムや Grid アイテムになった要素も幅を指定できます。`,
  why: [`正しい。`, `CSS は効く。`, `px でも指定できる。`, `それはブロック要素の性質。`],
  pt: `インライン要素に幅を付けたい → inline-block か block。`
},
{
  id: 'htmlcss-007',
  lv: 1,
  q: `{{em}} と {{rem}} の違いは？`,
  opts: [`em は親（自身）の font-size 基準、rem はルート（html）の font-size 基準`, `em は画面幅基準、rem は画面の高さ基準`, `rem は親の font-size 基準`, `どちらも 1 = 16px で固定`],
  a: 0,
  exp: `{{em}} はその要素の font-size（font-size 自体に使う場合は親の font-size）が基準なので、入れ子にすると掛け算で大きく（小さく）なっていきます。

{{rem}}（root em）は常に html 要素の font-size が基準なので、入れ子の影響を受けず扱いやすいです。ブラウザの文字サイズ設定にも追従するので、文字サイズに rem を使うのはアクセシビリティ的にも良い方法です。画面幅基準は {{vw}}、高さ基準は {{vh}} です。`,
  why: [`正しい。`, `それは vw / vh。`, `それは em。`, `ブラウザのデフォルトが 16px というだけで、設定で変わる。`],
  pt: `em = 親基準で入れ子に影響される、rem = html 基準で安定。`
},
{
  id: 'htmlcss-008',
  lv: 1,
  q: `入力欄とラベルを関連付ける正しい書き方は？`,
  opts: [`{{<label for="email">メール</label><input id="email">}}`, `{{<label name="email">メール</label><input name="email">}}`, `{{<span for="email">メール</span><input id="email">}}`, `{{<label>}} は見た目だけなので関連付けは不要`],
  a: 0,
  exp: `{{label}} の {{for}} 属性に input の {{id}} を指定すると関連付けられます（input を label で囲む方法でも可）。

関連付けると、ラベルの文字をクリックしても入力欄にフォーカスが移り（チェックボックスならチェックが切り替わり）、クリックできる範囲が広がります。スクリーンリーダーも入力欄の名前を読み上げられるようになります。{{name}} 属性はサーバーに送るときの項目名で、関連付けには使いません。`,
  why: [`正しい。`, `関連付けに使うのは for と id。`, `for は label の属性。`, `使いやすさとアクセシビリティのために必要。`],
  pt: `label の for ＝ input の id。name は送信用の名前。`
},
{
  id: 'htmlcss-009',
  lv: 2,
  q: `{{<form>}} の中に {{<button>キャンセル</button>}} を置いたら、クリックでフォームが送信されてしまった。原因は？`,
  opts: [`button の type のデフォルトが submit だから`, `form の method が GET だから`, `button に id がないから`, `JavaScript が無効だから`],
  a: 0,
  exp: `{{<button>}} の {{type}} 属性を省略すると、form の中では {{type="submit"}} として扱われ、クリックするとフォームが送信されます。

送信しないボタンには {{type="button"}} を必ず書きます。jQuery でクリック処理を書いたのに画面がリロードされてしまう、というよくあるトラブルの原因です（{{e.preventDefault()}} で止めることもできますが、type を書くのが基本）。`,
  why: [`正しい。`, `method は送信方法で、送信されるかどうかには関係ない。`, `id は関係ない。`, `JavaScript がなくても送信される。`],
  ex: `<button type="submit">登録</button>
<button type="button" id="cancel">キャンセル</button>`,
  pt: `送信しないボタンには type="button"。`
},
{
  id: 'htmlcss-010',
  lv: 1,
  q: `HTML のセマンティック（意味を持つ）タグの使い方として適切なのは？`,
  opts: [`ナビゲーションに {{<nav>}}、ページの主要な内容に {{<main>}} を使う`, `見出しは文字の大きさで h1〜h6 を選ぶ`, `ボタンは {{<div onclick="...">}} で作るのがよい`, `すべて {{<div>}} で作り、class 名で意味を表す`],
  a: 0,
  exp: `{{header}}・{{nav}}・{{main}}・{{article}}・{{section}}・{{footer}} などのタグは、内容の役割をブラウザ・検索エンジン・スクリーンリーダーに伝えます。

見出しは見た目ではなく文書構造（章・節）に合わせて h1 → h2 → h3 と使い、大きさは CSS で調整します。ボタンを div で作るとキーボードで操作できず、スクリーンリーダーにもボタンと伝わらないので、クリックで動作するものは {{<button>}}、ページ移動は {{<a href>}} を使います。`,
  why: [`正しい。`, `見出しのレベルは構造で選ぶ。`, `キーボード操作やアクセシビリティが失われる。`, `意味が伝わらない。`],
  pt: `役割に合ったタグを使う。動作は button、移動は a。`
},
{
  id: 'htmlcss-011',
  lv: 1,
  q: `{{<img>}} の {{alt}} 属性の説明として正しいのは？`,
  opts: [`画像が表示できないときや読み上げ時に使われる代替テキストで、装飾画像なら {{alt=""}} にする`, `マウスを乗せたときに必ずツールチップとして表示される`, `画像のファイル名を書く`, `SEO のためにキーワードをたくさん並べる`],
  a: 0,
  exp: `alt は、画像が読み込めなかったときに表示され、スクリーンリーダーでは画像の代わりに読み上げられるテキストです。「何が写っているか／何のための画像か」を簡潔に書きます。

アイコンの横に同じ文字があるなど、意味を持たない装飾画像は {{alt=""}}（空）にして読み上げをスキップさせます。alt 属性自体を省略すると、ファイル名が読み上げられることがあります。ツールチップは title 属性です。`,
  why: [`正しい。`, `それは title 属性。`, `ファイル名では意味が伝わらない。`, `キーワードの羅列は逆効果。`],
  pt: `alt は代替テキスト。装飾画像は alt=""。`
},
{
  id: 'htmlcss-012',
  lv: 2,
  q: `上の要素に {{margin-bottom: 30px}}、下の要素に {{margin-top: 20px}} を指定した（どちらも通常のブロック要素）。2 つの間隔は？`,
  opts: [`30px`, `50px`, `20px`, `10px`],
  a: 0,
  exp: `通常のフロー（Flex や Grid ではない）で縦に並ぶブロック要素の上下の margin は、足し算ではなく**大きい方だけ**が採用されます。これを**マージンの相殺（margin collapsing）**といいます。

親子の間でも起き、子の margin-top が親の外にはみ出したように見えることがあります。Flex / Grid の子要素では相殺されません。間隔の指定を片方向（例えば margin-bottom だけ）に統一するか、親に gap を使うと混乱しにくくなります。`,
  why: [`大きい方が採用される。`, `足し算にはならない。`, `小さい方ではない。`, `差にもならない。`],
  pt: `縦の margin は相殺されて大きい方だけ。Flex / Grid では相殺されない。`
},
{
  id: 'htmlcss-013',
  lv: 2,
  q: `{{z-index: 9999}} を指定したのに、要素が前面に出てこない原因として考えられるのは？`,
  opts: [`要素に position が指定されていない、または親が別の重ね合わせコンテキストを作っている`, `z-index は 100 までしか指定できない`, `z-index は id セレクタでしか指定できない`, `ブラウザのキャッシュのせい`],
  a: 0,
  exp: `z-index は、position が static 以外の要素（または Flex / Grid の子要素）でないと効きません。

もう 1 つの典型は**重ね合わせコンテキスト（stacking context）**です。z-index を持つ positioned 要素や、opacity が 1 未満・transform がある要素は、子孫を自分の中に閉じ込めます。親の重なり順が低ければ、子にいくら大きな z-index を付けても親の外の要素より前には出られません。`,
  why: [`正しい。`, `上限はもっと大きい。`, `どのセレクタでも指定できる。`, `キャッシュは関係ない。`],
  pt: `z-index には position が必要。親の重ね合わせコンテキストを超えられない。`
},
{
  id: 'htmlcss-014',
  lv: 1,
  q: `モバイルファーストでレスポンシブ対応を書くときのメディアクエリは？`,
  opts: [`基本はスマホ向けに書き、{{@media (min-width: 768px)}} で広い画面向けに上書きする`, `基本は PC 向けに書き、{{@media (min-width: 768px)}} でスマホ向けに上書きする`, `メディアクエリは {{<body>}} タグの属性に書く`, `スマホ対応には JavaScript が必須`],
  a: 0,
  exp: `モバイルファーストでは、まず狭い画面向けのスタイルを基本として書き、{{min-width}} のメディアクエリで「この幅以上なら」と広い画面向けの指定を追加していきます。

PC 向けを基本にする場合は {{max-width}} で狭い画面向けに上書きします（デスクトップファースト）。どちらの場合も、HTML の head に {{<meta name="viewport" content="width=device-width, initial-scale=1">}} がないとスマホで縮小表示されてしまいます。`,
  why: [`正しい。`, `min-width は「この幅以上」なので PC 向けの上書きになる。`, `CSS に書く（link の media 属性もある）。`, `CSS だけで対応できる。`],
  ex: `.cards { display: grid; grid-template-columns: 1fr; }
@media (min-width: 768px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}`,
  pt: `モバイルファースト = 基本はスマホ ＋ min-width で拡張。viewport meta も忘れずに。`
},
{
  id: 'htmlcss-015',
  lv: 1,
  q: `{{grid-template-columns: repeat(3, 1fr)}} の意味は？`,
  opts: [`使える幅を 3 等分した列を 3 つ作る`, `1px の列を 3 つ作る`, `3 行のグリッドを作る`, `子要素を 3 つまでしか表示しない`],
  a: 0,
  exp: `{{fr}} は「残りの空き領域の比率」を表す単位です。{{repeat(3, 1fr)}} は {{1fr 1fr 1fr}} と同じで、3 等分の列になります。{{200px 1fr}} なら左 200px 固定、右は残り全部です。

子要素が 4 つ以上あれば自動で次の行に折り返します。{{repeat(auto-fill, minmax(240px, 1fr))}} と書くと、画面幅に合わせて列数が自動で変わるカード一覧が、メディアクエリなしで作れます。`,
  why: [`正しい。`, `fr は px ではなく比率。`, `columns は列。行は grid-template-rows。`, `超えた分は次の行に並ぶ。`],
  pt: `fr = 空き領域の比率。auto-fill ＋ minmax でレスポンシブなカード一覧。`
},
{
  id: 'htmlcss-016',
  lv: 1,
  q: `疑似クラスと疑似要素について正しいのは？`,
  opts: [`{{:hover}} は状態を表す疑似クラス、{{::before}} は要素の中に内容を追加する疑似要素で {{content}} が必要`, `{{::before}} は content がなくても表示される`, `{{:hover}} は疑似要素`, `{{::before}} は要素の前の兄弟要素を選択する`],
  a: 0,
  exp: `**疑似クラス**（コロン 1 つ）は、{{:hover}}・{{:focus}}・{{:first-child}}・{{:nth-child(2n)}}・{{:checked}} など、要素の状態や位置で選択します。

**疑似要素**（コロン 2 つ）は、{{::before}}・{{::after}}・{{::placeholder}} など、要素の一部や仮想的な要素を作ります。::before / ::after は {{content}} プロパティがないと生成されません（空でも {{content: ""}} が必要）。アイコンや装飾線によく使われます。`,
  why: [`正しい。`, `content がないと生成されない。`, `:hover は疑似クラス。`, `その要素の中の先頭に追加される。`],
  ex: `.required::after { content: " *"; color: red; }
tr:nth-child(even) { background: #f5f5f5; }`,
  pt: `:（1 つ）= 状態の疑似クラス、::（2 つ）= 疑似要素。::before / ::after には content。`
},
{
  id: 'htmlcss-017',
  lv: 1,
  q: `フォームを送信したのに、ある入力欄の値がサーバーに届かない。最も考えられる原因は？`,
  opts: [`その input に {{name}} 属性がない`, `その input に {{id}} 属性がない`, `その input に {{class}} 属性がない`, `form の method が POST になっている`],
  a: 0,
  exp: `フォーム送信では、各入力欄の {{name}} 属性を項目名として「name=値」の形で送ります。name がない入力欄は送信されません。Spring の {{@RequestParam}} やフォームクラスのフィールド名と一致させる必要があります（Thymeleaf の {{th:field}} を使うと name と id が自動で付きます）。

{{id}} は CSS・JavaScript・label との関連付けのためのもので、送信には使われません。同じように、{{disabled}} の入力欄も送信されません。`,
  why: [`正しい。`, `id は送信に使われない。`, `class は送信に使われない。`, `POST でも name があれば送信される。`],
  pt: `送信されるのは name 属性のある（disabled でない）入力欄。`
},
{
  id: 'htmlcss-018',
  lv: 1,
  q: `次のセレクタの意味の組み合わせで正しいのは？`,
  code: `.menu li    /* A */
.menu > li  /* B */
h2 + p      /* C */`,
  opts: [`A：子孫すべての li、B：直下の子の li だけ、C：h2 の直後にある p`, `A：直下の子だけ、B：子孫すべて、C：h2 の中の p`, `A と B は同じ意味`, `C は h2 と p の両方を選択する`],
  a: 0,
  exp: `スペースは**子孫結合子**で、何階層下でもマッチします。{{>}} は**子結合子**で、直接の子だけにマッチします。

{{+}} は**隣接兄弟結合子**で、直後にある兄弟要素 1 つにマッチします。{{~}} は後ろにある兄弟すべてです。両方を選択したいときはカンマで {{h2, p}} と書きます。入れ子のメニューで「一番外側の li だけ」にスタイルを当てたいときなどに {{>}} を使います。`,
  why: [`正しい。`, `A と B が逆、C も違う。`, `階層の範囲が違う。`, `両方を選ぶのはカンマ区切り。`],
  pt: `スペース = 子孫、> = 子、+ = 直後の兄弟、~ = 後ろの兄弟、, = 両方。`
},
{
  id: 'htmlcss-019',
  lv: 2,
  q: `同じ要素に次の 3 つのスタイルが当たっている。実際の文字色は？`,
  code: `<p id="msg" class="note" style="color: green">...</p>

#msg { color: blue; }
.note { color: red !important; }`,
  opts: [`red`, `green`, `blue`, `黒（ブラウザのデフォルト）`],
  a: 0,
  exp: `優先順位は、まず {{!important}} が付いているかどうかで決まり、付いている宣言が詳細度に関係なく勝ちます。その次がインラインスタイル（style 属性）、さらに ID → クラス → 要素の詳細度です。

この例では {{!important}} 付きの red が、インラインの green にも ID の blue にも勝ちます。!important は上書きの連鎖を招くので、ライブラリの CSS をどうしても上書きしたいときなどに限定して使います。`,
  why: [`!important が最優先。`, `インラインは !important に負ける。`, `ID は !important にもインラインにも負ける。`, `指定があるのでデフォルトにはならない。`],
  pt: `!important ＞ インライン ＞ ID ＞ クラス ＞ 要素。`
},
{
  id: 'htmlcss-020',
  lv: 2,
  q: `{{position: sticky}} を指定したヘッダーがスクロールしても固定されない。よくある原因は？`,
  opts: [`{{top}} などの位置を指定していない、または祖先に {{overflow: hidden}} がある`, `sticky は IE 専用の値だから`, `ヘッダーに z-index が指定されているから`, `sticky は inline 要素にしか使えないから`],
  a: 0,
  exp: `sticky は「スクロールして指定の位置に来たら、そこで貼り付く」動きです。{{top: 0}} のように、どこで貼り付くかを指定しないと動きません。

また、祖先要素に {{overflow: hidden / auto}} があると、その要素の中でのスクロールが基準になってしまい、ページのスクロールで固定されません。sticky の要素は親要素の範囲内でしか貼り付かないので、親の高さが小さい場合も効かないように見えます。`,
  why: [`正しい。`, `モダンブラウザで使える。`, `z-index があっても動作する。`, `ブロック要素などに使う。`],
  pt: `sticky には top の指定が必要。祖先の overflow と親の高さに注意。`
},
{
  id: 'htmlcss-021',
  lv: 2,
  q: `{{disabled}} と {{readonly}} の違いとして正しいのは？`,
  opts: [`disabled の入力欄は送信されないが、readonly の入力欄は送信される`, `どちらも送信されない`, `readonly の入力欄は送信されないが、disabled は送信される`, `readonly はチェックボックスにも使える`],
  a: 0,
  exp: `{{readonly}} は「編集できないけれど値は送る」、{{disabled}} は「無効化されていて送信もしない」です。disabled はフォーカスもできず、見た目もグレーになります。

「画面では変更させたくないが、値はサーバーに送りたい」ときは readonly にするか、hidden の input を併用します。なお readonly はテキスト系の input と textarea にしか効かず、チェックボックスやセレクトボックスには効きません。サーバー側でも必ず値を検証します（ブラウザの開発者ツールで変更できるため）。`,
  why: [`正しい。`, `readonly は送信される。`, `逆。`, `チェックボックスやセレクトには効かない。`],
  pt: `readonly = 編集不可・送信する、disabled = 無効・送信しない。`
},
{
  id: 'htmlcss-022',
  lv: 1,
  q: `スマホで表示したとき、ページ全体が小さく縮小されてしまう。HTML に足りないものは？`,
  opts: [`{{<meta name="viewport" content="width=device-width, initial-scale=1">}}`, `{{<meta charset="utf-8">}}`, `{{<!DOCTYPE html>}}`, `{{<meta name="description">}}`],
  a: 0,
  exp: `viewport の meta タグがないと、スマホのブラウザはページを PC 向け（幅 980px 程度）と見なして縮小表示します。{{width=device-width}} で画面幅に合わせ、{{initial-scale=1}} で等倍表示にします。

メディアクエリでレスポンシブ対応を書いていても、このタグがないとスマホの幅として判定されません。{{charset}} は文字化け対策、{{DOCTYPE}} は標準モードで表示するための宣言、{{description}} は検索結果の説明文です。`,
  why: [`正しい。`, `文字コードの指定。`, `標準モードの宣言。`, `検索結果の説明文。`],
  pt: `レスポンシブには viewport の meta タグが必須。`
},
]};
