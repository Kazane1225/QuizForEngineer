/* Thymeleaf — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'thymeleaf', items: [
{
  id: 'thymeleaf-001',
  lv: 1,
  q: `Controller で {{return "users/list";}} としたとき、Spring Boot が使うテンプレートファイルは？`,
  opts: [`{{src/main/resources/templates/users/list.html}}`, `{{src/main/resources/static/users/list.html}}`, `{{src/main/webapp/WEB-INF/users/list.jsp}}`, `{{src/main/java/users/list.html}}`],
  a: 0,
  exp: `Spring Boot と Thymeleaf の組み合わせでは、Controller が返す文字列（ビュー名）の前に {{classpath:/templates/}}、後ろに {{.html}} が付いてテンプレートが探されます。

{{static/}} フォルダは CSS・JS・画像などをそのまま配信する場所で、Thymeleaf の処理はされません。{{static/css/style.css}} は {{/css/style.css}} という URL で配信されます。{{WEB-INF}} の JSP は古い構成の書き方です。`,
  why: [`正しい。`, `static はそのまま配信される場所で、テンプレートとしては処理されない。`, `JSP を使う古い構成の場所。`, `Java のソースを置く場所。`],
  pt: `テンプレートは {{templates/}}、CSS や JS は {{static/}}。ビュー名は .html を付けずに返す。`
},
{
  id: 'thymeleaf-002',
  lv: 1,
  q: `Thymeleaf の式で、{{messages.properties}} のメッセージを表示するのはどれ？`,
  opts: [`{{#{...}}}`, `{{\${...}}}`, `{{*{...}}}`, `{{@{...}}}`],
  a: 0,
  exp: `Thymeleaf には目的別に 5 種類の式があります。

{{\${...}}}：変数式。Model に入れた値などを参照する。{{*{...}}}：選択変数式。{{th:object}} で選んだオブジェクトのプロパティを参照する。{{#{...}}}：メッセージ式。{{messages.properties}} の文言を参照する（多言語対応や文言の一元管理に使う）。{{@{...}}}：リンク式。URL を組み立てる。{{~{...}}}：フラグメント式。共通部品を参照する。`,
  why: [`正しい。`, `Model の変数などを参照する変数式。`, `th:object のプロパティを参照する選択変数式。`, `URL を組み立てるリンク式。`],
  ex: `# messages.properties
user.title=ユーザー一覧

<h1 th:text="#{user.title}">タイトル</h1>`,
  pt: `\${} 変数、*{} 選択変数、#{} メッセージ、@{} URL、~{} フラグメント。`
},
{
  id: 'thymeleaf-003',
  lv: 1,
  q: `次のテンプレートで {{*{name}}} が参照するのは？`,
  code: `<form th:action="@{/users}" th:object="\${userForm}" method="post">
  <input type="text" th:field="*{name}">
</form>`,
  opts: [`Model に入っている userForm の name プロパティ`, `リクエストパラメータの name`, `セッションに入っている name`, `messages.properties の name`],
  a: 0,
  exp: `{{th:object}} でオブジェクトを選択すると、その要素の内側では {{*{...}}}（選択変数式）でそのオブジェクトのプロパティを短く書けます。{{*{name}}} は {{\${userForm.name}}} と同じ意味です。

Controller 側で {{model.addAttribute("userForm", new UserForm())}} のように、th:object で指定する名前のオブジェクトを Model に入れておく必要があります。入れ忘れると、テンプレートの処理中にエラーになります。`,
  why: [`正しい。`, `リクエストパラメータは \${param.name} で参照する。`, `セッションは \${session.name} で参照する。`, `メッセージは #{...} で参照する。`],
  ex: `@GetMapping("/users/new")
public String newForm(Model model) {
    model.addAttribute("userForm", new UserForm());
    return "users/new";
}`,
  pt: `th:object で選んだら中は {{*{プロパティ}}}。Controller で Model に入れておく。`
},
{
  id: 'thymeleaf-004',
  lv: 1,
  q: `{{<input type="text" th:field="*{name}">}} が出力する HTML について正しいのは？`,
  opts: [`id・name・value 属性が自動で付く`, `name 属性だけが付く`, `value 属性だけが付く`, `何も付かず、th:field は削除されるだけ`],
  a: 0,
  exp: `{{th:field}} は、フォームオブジェクトのプロパティと入力欄を結び付けます。{{id="name" name="name" value="（現在の値）"}} が自動で出力されるので、送信すると Controller のフォームクラスの name フィールドに値が入ります。

入力エラーで画面に戻ったときも、ユーザーが入力した値が value に入った状態で表示されます。チェックボックスやセレクトボックスでも、現在の値に合わせて checked / selected を自動で付けてくれます。`,
  why: [`正しい。`, `id と value も付く。`, `id と name も付く。`, `属性が出力される。`],
  ex: `<!-- 出力結果 -->
<input type="text" id="name" name="name" value="Sato">`,
  pt: `th:field = id・name・value をまとめて付けて、フォームオブジェクトと結び付ける。`
},
{
  id: 'thymeleaf-005',
  lv: 1,
  q: `{{th:each}} の状態変数について正しいのは？`,
  code: `<tr th:each="user, stat : \${users}">
  <td th:text="\${stat.count}"></td>
  <td th:text="\${user.name}"></td>
</tr>`,
  opts: [`{{stat.index}} は 0 から、{{stat.count}} は 1 から数える`, `{{stat.index}} も {{stat.count}} も 1 から数える`, `{{stat.count}} はリストの全件数を表す`, `状態変数は th:each では使えない`],
  a: 0,
  exp: `{{th:each="要素, 状態変数 : \${リスト}"}} と書くと、ループの状態を参照できます。

{{index}}：0 から始まる番号、{{count}}：1 から始まる番号、{{size}}：全件数、{{first}} / {{last}}：最初・最後かどうか、{{even}} / {{odd}}：偶数行・奇数行かどうか。状態変数を省略しても、{{userStat}} のように「要素名 ＋ Stat」で使えます。一覧の行番号や、最後の要素だけ区切り線を付けないといった処理に便利です。`,
  why: [`正しい。`, `index は 0 から。`, `全件数は size。`, `使える。`],
  pt: `index は 0 から、count は 1 から、size は全件数。`
},
{
  id: 'thymeleaf-006',
  lv: 2,
  q: `{{users}} が空のリストのとき、次の div は表示される？`,
  code: `<div th:if="\${users}">一覧があります</div>`,
  opts: [`表示される（空のリストは true 扱い）`, `表示されない（空のリストは false 扱い）`, `エラーになる`, `「一覧があります」ではなく空文字が表示される`],
  a: 0,
  exp: `Thymeleaf の {{th:if}} で false になるのは、null、boolean の false、数値の 0、文字列の "false"・"off"・"no" などです。リストやオブジェクトは null でなければ true として扱われるので、**空のリストでも表示されます**。

「1 件以上あるとき」を判定するには、{{\${not #lists.isEmpty(users)}}} や {{\${!users.isEmpty()}}} と明示的に書きます。JavaScript の「空配列は truthy」と同じような落とし穴です。`,
  why: [`正しい。null でなければ true。`, `空でも null ではないので true 扱い。`, `エラーにはならない。`, `th:if の結果で要素ごと出すか消すかが決まる。`],
  ex: `<div th:if="\${#lists.isEmpty(users)}">データがありません</div>
<table th:unless="\${#lists.isEmpty(users)}"> ... </table>`,
  pt: `空のリストは th:if で true。件数は {{#lists.isEmpty}} で判定する。`
},
{
  id: 'thymeleaf-007',
  lv: 1,
  q: `{{th:if}} と {{th:unless}} の関係として正しいのは？`,
  opts: [`th:unless は条件が false のときに表示する（th:if の逆）`, `th:unless は th:if の直後にしか書けない`, `th:unless は条件が true のときに表示する`, `th:unless は繰り返し処理に使う`],
  a: 0,
  exp: `{{th:unless}} は「〜でなければ表示する」で、th:if と条件を反転させたものです。同じ条件式を th:if と th:unless に書くと、if / else のように使えます。

Thymeleaf には else 専用の属性はないので、この組み合わせか、{{th:switch}} / {{th:case}} を使います。th:if の条件が false のとき、その要素は子要素も含めて丸ごと出力されません。`,
  why: [`正しい。`, `単独でも書ける。`, `それは th:if。`, `繰り返しは th:each。`],
  ex: `<span th:if="\${user.admin}">管理者</span>
<span th:unless="\${user.admin}">一般</span>`,
  pt: `th:if と th:unless に同じ条件で if / else。`
},
{
  id: 'thymeleaf-008',
  lv: 1,
  q: `{{@{/users/{id}(id=\${user.id}, tab='info')}}} が出力する URL は？（user.id は 5、コンテキストパスなし）`,
  opts: [`{{/users/5?tab=info}}`, `{{/users/{id}?id=5&tab=info}}`, `{{/users/5/info}}`, `{{/users?id=5&tab=info}}`],
  a: 0,
  exp: `リンク式 {{@{...}}} では、URL の中の {{{id}}} がカッコ内の同じ名前のパラメータで置き換えられ（パス変数）、残りのパラメータは {{?tab=info}} のようにクエリ文字列になります。値は自動で URL エンコードされます。

また、{{/}} で始まる URL には**コンテキストパス**が自動で付きます。アプリを {{/myapp}} 配下にデプロイしても {{/myapp/users/5}} になるので、{{th:href}}・{{th:src}}・{{th:action}} では必ず {{@{...}}} を使います。`,
  why: [`正しい。`, `{id} はパス変数として置き換えられる。`, `tab はクエリ文字列になる。`, `id はパスに入る。`],
  ex: `<a th:href="@{/users/{id}(id=\${user.id})}">詳細</a>
<link th:href="@{/css/style.css}" rel="stylesheet">`,
  pt: `URL は @{...}。{名前} はパスに、残りはクエリに。コンテキストパスも自動で付く。`
},
{
  id: 'thymeleaf-009',
  lv: 1,
  q: `Spring Security を使っているとき、{{th:action}} を使った POST フォームについて正しいのは？`,
  opts: [`CSRF トークンの hidden input が自動で追加される`, `CSRF トークンは必ず手で書く必要がある`, `th:action を使うと CSRF 対策が無効になる`, `GET フォームにだけトークンが追加される`],
  a: 0,
  exp: `Spring Security が有効だと、POST などの更新系リクエストには CSRF トークンが必要です。Thymeleaf の {{th:action}} を使ったフォームでは、{{<input type="hidden" name="_csrf" value="...">}} が自動で挿入されます。

普通の {{action}} 属性で書いたフォームや、jQuery の Ajax で送る場合は自動では入りません。Ajax の場合は、{{<meta name="_csrf" th:content="\${_csrf.token}">}} などでトークンを画面に出し、リクエストヘッダに付けて送ります。`,
  why: [`正しい。`, `th:action なら自動で入る。`, `無効にはならない。`, `トークンが必要なのは POST などの更新系。`],
  pt: `th:action の POST フォームは CSRF トークンが自動で入る。Ajax は自分で付ける。`
},
{
  id: 'thymeleaf-010',
  lv: 1,
  q: `入力エラーのメッセージを表示する書き方として正しいのは？`,
  code: `<input type="text" th:field="*{name}">
<p ______>エラー</p>`,
  opts: [`{{th:if="\${#fields.hasErrors('name')}" th:errors="*{name}"}}`, `{{th:text="\${errors.name}"}}`, `{{th:if="\${error}" th:text="\${error}"}}`, `{{th:field="*{name.error}"}}`],
  a: 0,
  exp: `Controller で {{@Valid}} と {{BindingResult}} を使って入力チェックをし、エラーがあればそのまま入力画面のテンプレートを返すと、エラー情報がテンプレートに渡されます。

{{#fields.hasErrors('name')}} でその項目にエラーがあるかを判定し、{{th:errors="*{name}"}} でエラーメッセージを表示します。エラーのある入力欄にクラスを付けるなら {{th:errorclass="is-invalid"}} が便利です。すべてのエラーをまとめて出すなら {{#fields.allErrors()}} を使います。`,
  why: [`正しい。`, `そういう変数は自動では用意されない。`, `そういう変数は自動では用意されない。`, `エラーを表示する書き方ではない。`],
  ex: `<input type="text" th:field="*{name}" th:errorclass="is-invalid">
<p class="error" th:if="\${#fields.hasErrors('name')}" th:errors="*{name}"></p>`,
  pt: `{{#fields.hasErrors('項目')}} で判定、{{th:errors="*{項目}"}} で表示。`
},
{
  id: 'thymeleaf-011',
  lv: 1,
  q: `ヘッダーを共通部品にして各ページで使う書き方として正しいのは？`,
  code: `<!-- templates/fragments/header.html -->
<header th:fragment="header">...</header>`,
  opts: [`{{<div th:replace="~{fragments/header :: header}"></div>}}`, `{{<div th:include="header.html"></div>}}`, `{{<div th:fragment="fragments/header"></div>}}`, `{{<div th:each="~{header}"></div>}}`],
  a: 0,
  exp: `部品にしたい要素に {{th:fragment="名前"}} を付け、使う側で {{~{テンプレート名 :: フラグメント名}}} と指定します。テンプレート名は templates からのパスで、.html は付けません。

ヘッダー、フッター、ナビゲーション、共通の head（CSS や JS の読み込み）などを部品にしておくと、修正が 1 か所で済みます。引数を渡すこともできます（{{th:fragment="header(title)"}}）。{{th:include}} は Thymeleaf 3 で非推奨になっています。`,
  why: [`正しい。`, `th:include は非推奨で、指定の仕方も違う。`, `th:fragment は部品を定義する側に付ける。`, `th:each は繰り返し。`],
  pt: `定義は th:fragment、呼び出しは {{th:replace="~{ファイル :: 名前}"}}。`
},
{
  id: 'thymeleaf-012',
  lv: 2,
  q: `{{th:insert}} と {{th:replace}} の違いは？`,
  code: `<div th:insert="~{fragments/header :: header}"></div>
<div th:replace="~{fragments/header :: header}"></div>`,
  opts: [`insert は div の中にフラグメントを入れ、replace は div 自体をフラグメントで置き換える`, `insert は div 自体を置き換え、replace は div の中に入れる`, `どちらも同じ結果になる`, `insert はフラグメントのテキストだけを入れる`],
  a: 0,
  exp: `{{th:insert}} は、書いた要素（ここでは div）を残し、その**中に**フラグメント（header 要素）を入れます。結果は {{<div><header>...</header></div>}} です。

{{th:replace}} は、書いた要素**そのもの**をフラグメントで置き換えます。結果は {{<header>...</header>}} だけになります。余計な div を残したくない場合は replace を使うのが一般的です。`,
  why: [`正しい。`, `逆。`, `div が残るかどうかが違う。`, `要素ごと入る。`],
  pt: `insert = 中に入れる（外側が残る）、replace = 丸ごと置き換える。`
},
{
  id: 'thymeleaf-013',
  lv: 1,
  q: `テンプレートに書いた {{<p th:text="\${user.name}">山田太郎</p>}} の「山田太郎」は何のためにある？`,
  opts: [`HTML ファイルをブラウザで直接開いたときに表示される仮の値で、実行時は th:text の値に置き換わる`, `user.name が null のときに表示されるデフォルト値`, `th:text の値の後ろに連結して表示される`, `書いてもエラーになるので書いてはいけない`],
  a: 0,
  exp: `Thymeleaf は**ナチュラルテンプレート**という考え方で作られていて、テンプレートファイルをそのままブラウザで開いても普通の HTML として表示できます。{{th:*}} 属性はブラウザに無視されるので、「山田太郎」が仮の値として表示されます。

サーバーで処理されると、th:text の値で中身が置き換わり、「山田太郎」は出力されません。デザイナーと画面のレイアウトを確認しやすい、というのがこの仕組みの利点です。null のときに表示したい値は {{\${user.name} ?: '未設定'}} のように式の中で指定します。`,
  why: [`正しい。`, `null のときは空になる。デフォルト値はエルビス演算子 ?: で指定する。`, `置き換えられるので連結はされない。`, `書いてよい。`],
  pt: `タグの中身はブラウザで直接開いたときの仮の値。実行時は th:text で置き換わる。`
},
{
  id: 'thymeleaf-014',
  lv: 1,
  q: `文字列と変数を組み合わせて表示する書き方として正しいのは？（name は 'Sato'）`,
  opts: [`{{th:text="|こんにちは、\${name}さん|"}}`, `{{th:text="こんにちは、\${name}さん"}}`, `{{th:text="'こんにちは、' + name + 'さん'"}}`, `{{th:text="{こんにちは、\${name}さん}"}}`],
  a: 0,
  exp: `縦棒 {{|...|}} で囲むと**リテラル置換**になり、文字列の中に {{\${...}}} を埋め込めます。JavaScript のテンプレートリテラルのような書き方です。

{{'こんにちは、' + \${name} + 'さん'}} のように + で連結する書き方もできますが、変数は {{\${}}} で囲む必要があります。何も囲まずに日本語と式を混ぜると、式として解析できずエラーになります。`,
  why: [`正しい。`, `式として解析できずエラーになる。`, `name を \${} で囲んでいないので変数として評価されない。`, `そういう書き方はない。`],
  pt: `文字列への埋め込みは {{|...\${変数}...|}}。`
},
{
  id: 'thymeleaf-015',
  lv: 1,
  q: `{{th:block}} の説明として正しいのは？`,
  code: `<th:block th:each="user : \${users}">
  <dt th:text="\${user.name}"></dt>
  <dd th:text="\${user.email}"></dd>
</th:block>`,
  opts: [`属性処理のためだけの要素で、出力結果にタグとしては残らない`, `{{<block>}} というタグが出力される`, `{{<div>}} に変換されて出力される`, `th:each と一緒には使えない`],
  a: 0,
  exp: `{{th:block}} は Thymeleaf 専用の入れ物で、処理されたあとにタグ自体は消え、中身だけが出力されます。

上の例のように、「dt と dd の 2 つをセットで繰り返したいが、余計な div で囲みたくない」といった場面で使います。{{th:if}} で複数の要素をまとめて出し分けたいときにも便利です。`,
  why: [`正しい。`, `タグは出力されない。`, `何にも変換されない。`, `一緒に使うのが典型的な使い方。`],
  pt: `th:block = 余計なタグを出さずに th:each や th:if をかける入れ物。`
},
{
  id: 'thymeleaf-016',
  lv: 1,
  q: `元の class を残したまま、条件によって class を追加する書き方は？`,
  code: `<tr class="row" ______>`,
  opts: [`{{th:classappend="\${user.deleted} ? 'deleted'"}}`, `{{th:class="\${user.deleted} ? 'deleted'"}}`, `{{th:if="\${user.deleted}" class="deleted"}}`, `{{class="\${user.deleted} ? 'deleted'"}}`],
  a: 0,
  exp: `{{th:classappend}} は、元の {{class}} 属性に値を**追加**します。deleted が true なら {{class="row deleted"}}、false なら {{class="row"}} になります。三項演算子の else を省略すると、false のときは何も追加されません。

{{th:class}} は class 属性を丸ごと置き換えるので、元の "row" が消えてしまいます。style を追加する {{th:styleappend}} もあります。`,
  why: [`正しい。`, `class が置き換えられ、元の row が消える。`, `行そのものが表示されなくなる。`, `普通の属性なので式として評価されない。`],
  pt: `class の追加は th:classappend。th:class は置き換え。`
},
{
  id: 'thymeleaf-017',
  lv: 2,
  q: `Model の値を JavaScript の変数に安全に渡す書き方は？`,
  opts: [`{{<script th:inline="javascript">}} の中で {{const name = /*[[\${user.name}]]*/ "dummy";}}`, `{{<script>}} の中で {{const name = "\${user.name}";}}`, `{{<script th:text="\${user.name}">}}`, `{{<script>}} の中で {{const name = [(\${user.name})];}}`],
  a: 0,
  exp: `{{th:inline="javascript"}} を付けた script の中では、{{[[...]]}} の式の結果が **JavaScript の値として正しくエスケープ**されて出力されます。文字列ならクォートで囲まれ、中の {{"}} や改行もエスケープされます。リストやオブジェクトは JSON に変換されます。

{{/*[[...]]*/ "dummy"}} とコメントで囲むと、ファイルを直接開いたときは "dummy" が使われ（ナチュラルテンプレート）、サーバーで処理されると式の値に置き換わります。{{[(...)]}} はエスケープしないので、ユーザー入力を入れると XSS の原因になります。`,
  why: [`正しい。`, `th:inline がないと式は処理されず、そのままの文字列になる。`, `script の中身が文字列で置き換わるだけで、変数にならない。`, `[( )] はエスケープしないので危険。`],
  ex: `<script th:inline="javascript">
  const user = /*[[\${user}]]*/ {};
  const ids  = /*[[\${ids}]]*/ [];
</script>`,
  pt: `JS への値渡しは {{th:inline="javascript"}} ＋ {{[[\${...}]]}}。`
},
{
  id: 'thymeleaf-018',
  lv: 1,
  q: `登録後に {{redirect:/users}} した一覧画面で「登録しました」と表示したい。Controller の書き方として正しいのは？`,
  opts: [`{{RedirectAttributes}} の {{addFlashAttribute("message", "登録しました")}} を使う`, `{{model.addAttribute("message", "登録しました")}} を使う`, `static 変数にメッセージを入れる`, `リダイレクトすると値は渡せないので、リダイレクトをやめる`],
  a: 0,
  exp: `リダイレクトするとブラウザが新しい GET リクエストを送るので、{{Model}} に入れた値は次の画面に引き継がれません。

{{RedirectAttributes.addFlashAttribute()}} で入れた値は、セッションに一時保存され、**リダイレクト先の 1 回の表示だけ** Model に入ります。テンプレートでは {{\${message}}} で参照できます。再読み込みすると消えるので、完了メッセージにちょうどよい仕組みです。static 変数は全ユーザーで共有されてしまうので絶対に使いません。`,
  why: [`正しい。`, `リダイレクト先には引き継がれない。`, `全ユーザーで共有されてしまう。`, `PRG パターンのためにリダイレクトは必要。`],
  ex: `// Controller
ra.addFlashAttribute("message", "登録しました");
return "redirect:/users";

<!-- users/list.html -->
<p class="notice" th:if="\${message}" th:text="\${message}"></p>`,
  pt: `リダイレクト先への一度きりのメッセージは addFlashAttribute。`
},
{
  id: 'thymeleaf-019',
  lv: 2,
  q: `{{th:field}} を付けたチェックボックスで、チェックを外して送信したときの動きとして正しいのは？`,
  code: `<input type="checkbox" th:field="*{agree}">`,
  opts: [`自動で出力される hidden の {{_agree}} によって、Spring がチェックなしを false として受け取る`, `チェックを外すと値が送られないので、agree は必ず前の値のまま残る`, `チェックを外すとエラーになる`, `チェックボックスには th:field を使えない`],
  a: 0,
  exp: `HTML のチェックボックスは、チェックされていないと値が**送信されません**。そのため「チェックを外した」ことがサーバーに伝わらない問題があります。

{{th:field}} をチェックボックスに付けると、{{<input type="hidden" name="_agree" value="on">}} も自動で出力されます。Spring は「{{_agree}} は届いたが agree は届いていない」ことから、チェックが外されたと判断して false を設定します。th:field を使わずに手で書く場合は、この仕組みがないので注意します。`,
  why: [`正しい。`, `hidden の _agree があるので false になる。`, `エラーにはならない。`, `使える。現在の値に合わせて checked も付く。`],
  pt: `チェックなしは送信されない。th:field なら hidden の _項目名 で false を受け取れる。`
},
{
  id: 'thymeleaf-020',
  lv: 2,
  q: `{{LocalDate}} 型の値を「2026/12/19」の形式で表示する書き方は？`,
  opts: [`{{th:text="\${#temporals.format(order.date, 'yyyy/MM/dd')}"}}`, `{{th:text="\${#dates.format(order.date, 'yyyy/MM/dd')}"}}`, `{{th:text="\${order.date.format('yyyy/MM/dd')}"}}`, `{{th:text="\${order.date}"}} と書くだけで自動で整形される`],
  a: 0,
  exp: `Thymeleaf には {{#}} で始まるユーティリティオブジェクトがあります。{{LocalDate}} / {{LocalDateTime}} など java.time の型は {{#temporals}}（Spring Boot では標準で使える）、古い {{java.util.Date}} は {{#dates}} で整形します。

ほかにもよく使うものに、{{#numbers.formatInteger(price, 3, 'COMMA')}}（3 桁区切り）、{{#strings.abbreviate(text, 20)}}（長い文字列の省略）、{{#lists.size(list)}} などがあります。`,
  why: [`正しい。`, `#dates は java.util.Date 用。`, `LocalDate の format は DateTimeFormatter を受け取るので、文字列では呼べない。`, `そのまま出すと 2026-12-19 になる。`],
  ex: `<td th:text="\${#temporals.format(order.createdAt, 'yyyy/MM/dd HH:mm')}"></td>
<td th:text="\${#numbers.formatInteger(order.price, 3, 'COMMA')} + '円'"></td>`,
  pt: `java.time は #temporals、Date は #dates、数値は #numbers。`
},
{
  id: 'thymeleaf-021',
  lv: 1,
  q: `{{user}} が null かもしれないとき、エラーにせず住所の市区町村を表示する書き方は？`,
  opts: [`{{th:text="\${user?.address?.city}"}}`, `{{th:text="\${user.address.city}"}}`, `{{th:text="\${user!.address!.city}"}}`, `{{th:text="\${user.address.city ?? ''}"}}`],
  a: 0,
  exp: `Spring と一緒に使う Thymeleaf の式は SpEL（Spring Expression Language）で評価されます。SpEL の**安全ナビゲーション演算子** {{?.}} は、左側が null なら例外にせず null を返します。

null のまま {{user.address}} を参照すると、テンプレートの処理中に例外になり、画面全体がエラーになります。null のときに代わりの文字を出したいなら、エルビス演算子 {{?:}} を組み合わせて {{\${user?.address?.city ?: '未登録'}}} と書きます。`,
  why: [`正しい。`, `user が null だと例外になる。`, `そういう演算子はない。`, `SpEL に ?? はない。代わりは ?: 。`],
  pt: `null 安全は {{?.}}、デフォルト値は {{?:}}。`
},
{
  id: 'thymeleaf-022',
  lv: 2,
  q: `セレクトボックスで、フォームの現在の値の選択肢が自動で選ばれる書き方は？（userForm.deptId に部署 ID が入っている）`,
  opts: [`{{<select th:field="*{deptId}">}} の中で {{<option th:each="d : \${depts}" th:value="\${d.id}" th:text="\${d.name}">}}`, `{{<select name="deptId">}} の中で {{<option th:each="d : \${depts}" th:text="\${d.name}">}}`, `{{<select th:text="*{deptId}">}}`, `{{<option th:field="*{deptId}" selected>}} を全選択肢に書く`],
  a: 0,
  exp: `{{select}} に {{th:field}} を付けると、name と id が付くだけでなく、中の option の {{value}} がフォームの値と一致するものに自動で {{selected}} が付きます。

選択肢は Controller で {{model.addAttribute("depts", deptService.findAll())}} のように Model に入れ、{{th:each}} で option を繰り返します。{{th:value}} を忘れると、送信される値が表示名になってしまいます。「選択してください」の先頭の選択肢は、{{<option value="">選択してください</option>}} のように普通の option として書きます。`,
  why: [`正しい。`, `selected が自動で付かず、value もないので表示名が送られる。`, `select の中身が文字列で置き換わるだけ。`, `option に th:field は付けない。`],
  pt: `select に th:field、option に th:value。現在の値が自動で selected になる。`
},
]};
