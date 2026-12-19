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
{
  id: 'thymeleaf-023',
  lv: 1,
  q: `金額 {{price}}（Integer 型、値は 1234567）を「1,234,567」のように 3 桁ごとのカンマ区切りで表示したい。Thymeleaf の書き方として正しいのは？`,
  opts: [`{{th:text="\${price}"}}（Thymeleaf が自動でカンマを付ける）`, `{{th:text="\${#temporals.format(price, '#,###')}"}}`, `{{th:text="\${#numbers.formatInteger(price, 1, 'COMMA')}"}}`, `{{th:text="\${price.comma()}"}}`],
  a: 2,
  exp: `数値の書式は、Thymeleaf のユーティリティオブジェクト {{#numbers}} を使います。{{#numbers.formatInteger(値, 最小の桁数, 区切りの種類)}} の 3 つ目に {{'COMMA'}} を指定すると、3 桁ごとにカンマが入ります。2 つ目は最小の桁数で、足りないと 0 で埋められるので、通常は {{1}} にします。

小数を含む場合は {{#numbers.formatDecimal(price, 1, 'COMMA', 2, 'POINT')}} のように、小数の桁数と小数点の種類も指定します。{{#temporals}} は日付・時刻用です。`,
  why: [`th:text は値を文字列にするだけで、カンマは付かない。`, `#temporals は日付・時刻用で、数値には使えない。`, `正しい。`, `Integer にそのようなメソッドはない。`],
  ex: `<td th:text="|\${#numbers.formatInteger(item.price, 1, 'COMMA')}円|">1,000円</td>
<!-- 出力: <td>1,234,567円</td> -->`,
  pt: `数値のカンマ区切りは #numbers.formatInteger(値, 1, 'COMMA')。日付は #temporals。`
},
{
  id: 'thymeleaf-024',
  lv: 1,
  q: `{{user.role}} が文字列 {{"GUEST"}} のとき、表示されるのは？`,
  code: `<div th:switch="\${user.role}">
  <p th:case="'ADMIN'">管理者</p>
  <p th:case="'USER'">一般ユーザー</p>
  <p th:case="*">その他</p>
</div>`,
  opts: [`何も表示されない`, `「その他」`, `「管理者」「一般ユーザー」「その他」すべて`, `エラーになる`],
  a: 1,
  exp: `{{th:switch}} に書いた値と一致する {{th:case}} の要素だけが出力されます。{{th:case="*"}} は Java の switch の {{default}} にあたり、どの case にも一致しなかったときに表示されます。

一致した case が 1 つ見つかると、残りの case はすべて false 扱いになるので、複数表示されることはありません。{{*}} の case は最後に書きます。文字列は {{'ADMIN'}} のようにシングルクォートで囲みます。`,
  why: [`th:case="*" が default として表示される。`, `正しい。`, `一致したもの（ここでは *）だけが表示される。`, `一致しなくてもエラーにはならない。`],
  pt: `th:switch / th:case で分岐。{{th:case="*"}} が default。`
},
{
  id: 'thymeleaf-025',
  lv: 2,
  q: `引数付きのフラグメントを呼び出して、ページタイトルを渡す書き方として正しいのは？`,
  code: `<!-- templates/fragments/common.html -->
<head th:fragment="head(title)">
  <title th:text="\${title}">タイトル</title>
  <link th:href="@{/css/style.css}" rel="stylesheet">
</head>`,
  opts: [`{{<head th:replace="~{fragments/common :: head}" title="ユーザー一覧">}}`, `{{<head th:fragment="~{fragments/common :: head('ユーザー一覧')}">}}`, `{{<head th:replace="~{fragments/common :: head}('ユーザー一覧')">}}`, `{{<head th:replace="~{fragments/common :: head('ユーザー一覧')}">}}`],
  a: 3,
  exp: `{{th:fragment="head(title)"}} のように定義すると、フラグメントに引数を渡せます。呼び出す側では {{~{テンプレート名 :: フラグメント名(値)}}} と、フラグメント名のすぐ後ろのカッコに値を書きます。{{head(title='ユーザー一覧')}} のように名前付きで渡すこともできます。

渡した値は、フラグメントの中で {{\${title}}} として参照できます。ページごとにタイトルだけを変えたい、という場面でよく使います。`,
  why: [`普通の属性はフラグメントの引数として渡されない。`, `th:fragment は部品を定義する側に付ける。`, `引数はフラグメント名のすぐ後ろのカッコに書く。`, `正しい。`],
  pt: `引数付きフラグメントは {{~{ファイル :: 名前(値)}}} で呼び出す。`
},
{
  id: 'thymeleaf-026',
  lv: 1,
  q: `{{th:with}} で定義した変数 {{total}} を参照できる範囲は？`,
  code: `<div th:with="total=\${order.price * order.quantity}">
  <span th:text="\${total}"></span>
</div>
<p th:text="\${total}"></p>`,
  opts: [`th:with を書いた div とその子要素の中だけ`, `テンプレート全体（下の p でも参照できる）`, `Model にも追加され、Controller から参照できる`, `th:with を書いた div の属性の中だけで、子要素からは参照できない`],
  a: 0,
  exp: `{{th:with}} は、その要素の中だけで使えるローカル変数を定義します。上の例では、div の中の span では {{total}} を参照できますが、div の外にある p では参照できません（何も表示されません）。

同じ計算や長い式を何度も書く場合に、変数にまとめて読みやすくするのに使います。{{th:with="a=\${x}, b=\${y}"}} のようにカンマ区切りで複数定義できます。テンプレートの中だけの変数なので、Controller 側には影響しません。`,
  why: [`正しい。`, `div の外では参照できない。`, `テンプレートの中だけの変数で、Model には入らない。`, `子要素からも参照できる。`],
  pt: `th:with = その要素の中だけで使えるローカル変数。`
},
{
  id: 'thymeleaf-027',
  lv: 1,
  q: `{{messages.properties}} の {{welcome=ようこそ、{0}さん}} に、ユーザー名を埋め込んで表示する書き方は？`,
  opts: [`{{th:text="#{welcome} + \${user.name}"}}`, `{{th:text="#{welcome(user.name)}"}}`, `{{th:text="#{welcome(\${user.name})}"}}`, `{{th:text="#{welcome}(\${user.name})"}}`],
  a: 2,
  exp: `メッセージ式 {{#{...}}} では、キーのすぐ後ろのカッコに値を渡すと、メッセージの {{{0}}}・{{{1}}} … の部分に順番に埋め込まれます。カッコの中は式なので、変数は {{\${...}}} で書きます。

文言を「〇〇さん、ようこそ」のように変えたいときも、properties ファイルを直すだけで済みます。{{#{welcome} + \${user.name}}} だと、{{{0}}} が置き換えられずに残ったまま、名前が後ろにつながってしまいます。`,
  why: [`{0} が置き換わらずに残り、名前が後ろにつながる。`, `カッコの中は式なので、変数は \${} で囲む。`, `正しい。`, `引数は #{} の中、キーのすぐ後ろに書く。`],
  ex: `# messages.properties
welcome=ようこそ、{0}さん
order.count={0}さんの注文は{1}件です

<p th:text="#{welcome(\${user.name})}"></p>
<p th:text="#{order.count(\${user.name}, \${orders.size()})}"></p>`,
  pt: `メッセージへの埋め込みは {{#{キー(\${値})}}}。{0}, {1} に順番に入る。`
},
{
  id: 'thymeleaf-028',
  lv: 2,
  q: `Spring Security と {{sec:authorize}} で、管理者以外には削除ボタンを表示しないようにした。正しい認識は？`,
  code: `<button sec:authorize="hasRole('ADMIN')" class="delete">削除</button>`,
  opts: [`ボタンを出さなければ削除の URL は呼ばれないので、サーバー側のチェックは不要`, `画面に出さないだけなので、削除処理の URL 側にも権限チェックが必要`, `sec:authorize の条件はブラウザの JavaScript で判定される`, `sec:authorize は依存関係を追加しなくても Thymeleaf 本体だけで使える`],
  a: 1,
  exp: `{{sec:authorize}} は、条件を満たさないユーザーにはその要素を**出力しない**仕組みです。判定はサーバーで行われ、HTML にはボタン自体が含まれません。使うには {{thymeleaf-extras-springsecurity6}} の依存関係が必要です。

ただし、これは画面の見た目を変えているだけです。URL を知っていれば、ツールなどで直接リクエストを送ることができます。Spring Security の設定（{{requestMatchers(...).hasRole("ADMIN")}}）や {{@PreAuthorize}} で、**サーバー側でも必ず権限をチェック**します。`,
  why: [`リクエストは直接送れるので、サーバー側のチェックが必要。`, `正しい。`, `サーバー側で判定され、条件を満たさなければ HTML に出力されない。`, `thymeleaf-extras-springsecurity6 の追加が必要。`],
  ex: `<span sec:authentication="name">ユーザー名</span>
<a sec:authorize="hasRole('ADMIN')" th:href="@{/admin}">管理画面</a>`,
  pt: `sec:authorize は表示の出し分けだけ。権限チェックはサーバー側でも必ず行う。`
},
{
  id: 'thymeleaf-029',
  lv: 1,
  q: `テンプレートを修正しても画面に反映されず、アプリを再起動すると反映される。考えられる原因と対処は？`,
  opts: [`ブラウザのキャッシュが原因なので、サーバー側ではどうにもならない`, `テンプレートを static/ に移せば反映されるようになる`, `Thymeleaf はテンプレートを Java クラスに変換するので、再起動は必ず必要`, `テンプレートのキャッシュが有効になっている。開発中は DevTools などでキャッシュを無効にする`],
  a: 3,
  exp: `Spring Boot の Thymeleaf は、性能のために読み込んだテンプレートを**キャッシュ**します（{{spring.thymeleaf.cache}} の既定値は true）。そのため、起動中にファイルを書き換えても、前の内容が使われ続けます。

開発中は {{spring-boot-devtools}} を依存関係に入れると、キャッシュが自動で無効になります。または {{application.properties}} に {{spring.thymeleaf.cache=false}} を書きます。IDE によっては、修正したファイルを実行中のクラスパス（{{target/classes}} など）へ反映するためにビルドも必要です。本番ではキャッシュを有効のままにします。`,
  why: [`再起動で反映されるので、サーバー側のキャッシュが原因。`, `static はテンプレートとして処理されない。`, `キャッシュを無効にすれば再起動なしで反映される。`, `正しい。`],
  pt: `開発中はテンプレートのキャッシュを無効に（DevTools か spring.thymeleaf.cache=false）。`
},
{
  id: 'thymeleaf-030',
  lv: 2,
  q: `ラジオボタンを {{th:field}} で作るときの説明として正しいのは？`,
  code: `<label th:each="g : \${genders}">
  <input type="radio" th:field="*{gender}" th:value="\${g.code}">
  <span th:text="\${g.label}"></span>
</label>`,
  opts: [`th:value で各選択肢の値を指定し、フォームの値と一致するものに checked が自動で付く`, `th:field を付ければ value は自動で入るので th:value は不要`, `ラジオボタンには th:field は使えないので、name を手で書く`, `checked は th:checked で毎回自分で付ける必要がある`],
  a: 0,
  exp: `ラジオボタンに {{th:field}} を付けると name が付き、{{value}} がフォームの値（ここでは gender）と一致するものに {{checked}} が自動で付きます。どの値を送るかは選択肢ごとに違うので、{{th:value}} は自分で指定します（value がないとエラーになります）。

繰り返しで同じ項目のラジオボタンを作ると、id は {{gender1}}・{{gender2}} … と連番になります。label の for に指定したいときは、{{\${#ids.prev('gender')}}} で直前に作られた id を参照できます。`,
  why: [`正しい。`, `value は選択肢ごとに違うので th:value で指定する。指定しないとエラー。`, `使える。`, `th:field が現在の値に合わせて自動で付ける。`],
  pt: `ラジオボタンは th:field ＋ th:value。checked は自動で付く。`
},
{
  id: 'thymeleaf-031',
  lv: 1,
  q: `一覧の削除ボタンに、jQuery で使うユーザー ID を {{data-id}} 属性として出力したい。正しい書き方は？`,
  opts: [`{{<button data-id="\${user.id}">削除</button>}}`, `{{<button th:data-id="\${user.id}">削除</button>}}`, `{{<button th:text="\${user.id}" data-id>削除</button>}}`, `{{<button th:value="data-id:\${user.id}">削除</button>}}`],
  a: 1,
  exp: `Thymeleaf では、{{th:}} の後ろに属性名を書くと、その属性の値を式で設定できます。{{th:data-id="\${user.id}"}} は {{data-id="5"}} のように出力され、jQuery では {{$(this).data('id')}} で取り出せます。

{{th:}} を付けない普通の属性に {{\${...}}} を書いても式は評価されず、その文字がそのまま出力されます。複数の属性をまとめて設定する {{th:attr="data-id=\${user.id}"}} という書き方もあります。`,
  why: [`th: がないので式は評価されず、文字のまま出力される。`, `正しい。`, `ボタンの文字が ID に置き換わるだけ。`, `value 属性に文字列が入るだけ。`],
  pt: `どの属性も {{th:属性名}} で式を設定できる。data 属性は {{th:data-xxx}}。`
},
{
  id: 'thymeleaf-032',
  lv: 2,
  q: `次のテンプレートを表示するとエラーになった。原因と対処として正しいのは？`,
  code: `<button th:onclick="|deleteUser('\${user.name}')|">削除</button>`,
  opts: [`リテラル置換の中ではシングルクォートが使えないので、ダブルクォートに変える`, `th:onclick という属性はないので、onclick に変える`, `th:onclick などのイベント属性では文字列を出力できない。data 属性で渡して JS 側で取り出す`, `user.name が null のときだけ起きるエラーなので、?. を付ける`],
  a: 2,
  exp: `Thymeleaf 3.0.10 以降では、XSS を防ぐために、{{th:onclick}} などのイベント属性（{{th:on*}}）で変数式が返してよいのは**数値と boolean だけ**に制限されています。文字列を出そうとすると、テンプレートの処理中にエラーになります。

文字列を JS に渡したいときは、{{th:data-name="\${user.name}"}} のように data 属性に出力し、jQuery でクリックイベントを設定して {{$(this).data('name')}} で取り出します。HTML に処理を直接書かないので、テンプレートもすっきりします。`,
  why: [`シングルクォートの問題ではない。`, `th:onclick はある。数値や boolean なら出力できる。`, `正しい。`, `値が入っていても文字列なのでエラーになる。`],
  ex: `<button class="delete" th:data-name="\${user.name}">削除</button>

$('.delete').on('click', function () {
  const name = $(this).data('name');
  // ...
});`,
  pt: `th:on* には文字列を出せない。文字列は data 属性で渡して JS で取り出す。`
},
{
  id: 'thymeleaf-033',
  lv: 1,
  q: `{{th:remove="all"}} を付けた行の動きとして正しいのは？`,
  code: `<table>
  <tr th:each="user : \${users}">
    <td th:text="\${user.name}">山田太郎</td>
  </tr>
  <tr th:remove="all">
    <td>佐藤花子</td>
  </tr>
</table>`,
  opts: [`サーバーで処理すると「佐藤花子」の td だけが消え、tr は残る`, `ユーザー一覧の後ろに必ず「佐藤花子」の行が追加される`, `ブラウザで直接開いたときも、サーバーで処理したときも表示されない`, `サーバーで処理すると行ごと消え、ブラウザで直接開いたときだけ表示される`],
  a: 3,
  exp: `{{th:remove}} は、サーバーで処理するときに要素を取り除きます。{{all}} を指定すると、その要素と中身がすべて消えます。

ブラウザで直接開いたときは th: 属性が無視されるので、ダミーの行として表示されます。一覧画面のレイアウトを、データが複数件ある状態で確認したいときに使います（ナチュラルテンプレート）。ほかに、中身だけ消す {{body}}、タグだけ消して中身を残す {{tag}}、最初の子要素以外を消す {{all-but-first}} などがあります。`,
  why: [`all は要素ごと消える。中身だけ消すのは body。`, `サーバーで処理すると消える。`, `ブラウザで直接開いたときは表示される。`, `正しい。`],
  pt: `th:remove="all" = 画面確認用のダミー要素。実行時は消える。`
},
{
  id: 'thymeleaf-034',
  lv: 2,
  q: `フォームクラスに {{List<ItemForm> items}} があり、明細行を入力させたい。各行の name 欄の書き方として正しいのは？`,
  code: `<tr th:each="item, stat : *{items}">
  <td><input type="text" ______></td>
</tr>`,
  opts: [`{{th:field="*{items[__\${stat.index}__].name}"}}`, `{{th:field="*{items[\${stat.index}].name}"}}`, `{{th:field="\${item.name}"}}`, `{{th:field="*{items.name}"}}`],
  a: 0,
  exp: `リストの要素に値を入れるには、HTML の name を {{items[0].name}}・{{items[1].name}} … のように番号付きで出力する必要があります。

{{__\${...}__}} は**前処理**（プリプロセッシング）という書き方で、外側の式より先に中の式が評価されます。{{__\${stat.index}__}} が先に 0、1 … に置き換わり、{{*{items[0].name}}} として処理されるので、{{name="items[0].name"}} が出力されます。送信すると、Spring がリストの各要素に値を入れてくれます。`,
  why: [`正しい。`, `*{} の中にそのまま \${} は書けない。前処理の __ で囲む。`, `item はフォームオブジェクトではないので、フォームと結び付かない。`, `何番目の要素かが指定されていない。`],
  pt: `リストのバインドは {{*{items[__\${stat.index}__].name}}}。`
},
{
  id: 'thymeleaf-035',
  lv: 2,
  q: `{{user.nickname}} が null のとき、タグに書いた「ゲスト」をそのまま表示したい。正しい書き方は？`,
  opts: [`{{<span th:text="\${user.nickname}">ゲスト</span>}}`, `{{<span th:text="\${user.nickname} ?: null">ゲスト</span>}}`, `{{<span th:text="\${user.nickname} ?: _">ゲスト</span>}}`, `{{<span th:text="\${user.nickname} ?: 'default'">ゲスト</span>}}`],
  a: 2,
  exp: `アンダースコア {{_}} は**何もしない**ことを表す特別な値（No-Operation トークン）です。式の結果が {{_}} になると th:text は処理されず、タグに書いてある「ゲスト」がそのまま残ります。

{{?:}}（エルビス演算子）は左側が null のときに右側の値を使うので、{{\${user.nickname} ?: _}} で「null ならタグの中身をそのまま使う」という意味になります。{{\${user.nickname} ?: 'ゲスト'}} と書くこともできますが、{{_}} を使うと文言を HTML 側の 1 か所で管理できます。`,
  why: [`null だと中身が空になり、「ゲスト」は消える。`, `null が使われるので空になる。`, `正しい。`, `「default」という文字が表示される。`],
  pt: `{{?: _}} で「null ならタグの中身をそのまま表示」。`
},
{
  id: 'thymeleaf-036',
  lv: 1,
  q: `{{user.active}} が false のとき、次のテンプレートが出力する HTML は？`,
  code: `<input type="checkbox" th:checked="\${user.active}">`,
  opts: [`{{<input type="checkbox" checked="false">}}`, `{{<input type="checkbox">}}`, `{{<input type="checkbox" checked="">}}`, `エラーになる`],
  a: 1,
  exp: `{{checked}}・{{selected}}・{{disabled}}・{{readonly}} などは、属性が**あるかないか**で意味が決まる属性です。HTML では {{checked="false"}} と書いてもチェックされた状態になります。

{{th:checked}} などは、式が true なら {{checked="checked"}} を出力し、false なら属性自体を出力しません。フォームオブジェクトと結び付けない一覧画面などで使います。フォームの入力欄なら、th:field を使えば自動で付きます。`,
  why: [`Thymeleaf は false のとき属性ごと出さない。checked="false" ではチェックされた状態になってしまう。`, `正しい。`, `false のときは属性自体が出力されない。`, `エラーにはならない。`],
  pt: `th:checked・th:disabled などは false なら属性ごと消える。`
},
{
  id: 'thymeleaf-037',
  lv: 2,
  q: `Thymeleaf Layout Dialect を使って共通レイアウトを作る。説明として正しいのは？`,
  code: `<!-- templates/layouts/base.html -->
<html xmlns:layout="http://www.ultraq.net.nz/thymeleaf/layout">
<body>
  <header>共通ヘッダー</header>
  <main layout:fragment="content"></main>
</body>
</html>

<!-- templates/users/list.html -->
<html layout:decorate="~{layouts/base}">
<body>
  <main layout:fragment="content">ユーザー一覧</main>
</body>
</html>`,
  opts: [`Thymeleaf 本体の機能なので、依存関係の追加は不要`, `レイアウト側から各ページを th:insert で呼び出す`, `layout:fragment は th:fragment と同じなので、th:replace で呼び出す`, `各ページで layout:decorate にレイアウトを指定し、layout:fragment が同じ名前の部分を差し替える`],
  a: 3,
  exp: `Layout Dialect は、ページ側が「このレイアウトを使う」と宣言する仕組みです。Controller が {{users/list}} を返すと、{{layout:decorate}} で指定した {{layouts/base}} の中の {{layout:fragment="content"}} の部分が、ページ側の同じ名前の部分で置き換わります。

th:replace でヘッダーやフッターを 1 つずつ呼び出す方法に比べ、各ページには中身だけを書けばよくなります。Thymeleaf 本体とは別のライブラリ（{{thymeleaf-layout-dialect}}）なので、依存関係の追加が必要です。`,
  why: [`別ライブラリなので依存関係の追加が必要。`, `ページ側からレイアウトを指定する。`, `layout:fragment は差し替える場所の目印で、th:replace では呼ばない。`, `正しい。`],
  pt: `Layout Dialect はページ側で layout:decorate、差し替える場所は layout:fragment。`
},
{
  id: 'thymeleaf-038',
  lv: 1,
  q: `{{Map<String, Integer>}} 型の {{stock}}（商品名 → 在庫数）を表に出す書き方として正しいのは？`,
  code: `<tr th:each="entry : \${stock}">
  <td ______></td>
  <td ______></td>
</tr>`,
  opts: [`{{th:text="\${entry.key}"}} と {{th:text="\${entry.value}"}}`, `{{th:text="\${entry[0]}"}} と {{th:text="\${entry[1]}"}}`, `{{th:text="\${stock.key}"}} と {{th:text="\${stock.value}"}}`, `Map は th:each で繰り返せないので、Controller でリストに変換する`],
  a: 0,
  exp: `{{th:each}} で Map を繰り返すと、1 件ずつの要素は {{Map.Entry}} になります。キーは {{\${entry.key}}}、値は {{\${entry.value}}} で参照できます。

表示順は Map の実装によって決まります。{{HashMap}} は順番が保証されないので、入れた順に表示したいなら {{LinkedHashMap}}、キーの順に並べたいなら {{TreeMap}} を Controller 側で使います。`,
  why: [`正しい。`, `Entry は配列ではないので添字では取れない。`, `stock は Map 全体。1 件分は entry。`, `Map も繰り返せる。`],
  pt: `Map の th:each は {{entry.key}} / {{entry.value}}。順番は Map の実装しだい。`
},
{
  id: 'thymeleaf-039',
  lv: 2,
  q: `Spring Boot 2 から 3 に上げたら、{{\${#request.requestURI}}} を使ったテンプレートがエラーになった。正しい説明は？`,
  opts: [`Spring Boot 3 では {{\${...}}} の中でプロパティやメソッドを呼べなくなった`, `{{#httpServletRequest}} に書き換えれば動く`, `Thymeleaf 3.1 で #request などが式から使えなくなった。必要な値は Controller で Model に入れて渡す`, `{{requestURI}} を {{requestUrl}} と書けば動く`],
  a: 2,
  exp: `Spring Boot 3 で使われる Thymeleaf 3.1 では、{{#request}}・{{#response}}・{{#session}}・{{#servletContext}} といった Servlet API のオブジェクトを、式から直接使うことができなくなりました。

現在の URL などが必要な場合は、Controller（や {{@ControllerAdvice}}）で値を取り出して Model に入れ、{{\${currentUri}}} のように参照します。リクエストパラメータを読む {{\${param.xxx}}} や、セッション属性を読む {{\${session.xxx}}} は引き続き使えます。`,
  why: [`プロパティやメソッドは引き続き呼べる。`, `#httpServletRequest も同じく使えなくなった。`, `正しい。`, `名前の問題ではない。`],
  ex: `@ControllerAdvice
public class CommonModelAdvice {
    @ModelAttribute("currentUri")
    public String currentUri(HttpServletRequest request) {
        return request.getRequestURI();
    }
}`,
  pt: `Thymeleaf 3.1 では #request などは使えない。必要な値は Model で渡す。`
},
{
  id: 'thymeleaf-040',
  lv: 1,
  q: `{{user.status}} が String 型で値が {{"ACTIVE"}} のとき、次の条件の結果は？`,
  code: `<span th:if="\${user.status == 'ACTIVE'}">有効</span>`,
  opts: [`Java と同じく参照の比較になるので、false になることがある`, `値が同じなので true になり、「有効」が表示される`, `文字列は == で比較できないのでエラーになる`, `'ACTIVE' をダブルクォートにしないと文字列として扱われない`],
  a: 1,
  exp: `Spring と一緒に使う Thymeleaf の式は SpEL で評価されます。SpEL の {{==}} は、文字列同士なら**中身（値）で比較**します。Java のように {{equals()}} を使い分ける必要はありません。

式の中の文字列はシングルクォートで囲みます。{{eq}}・{{ne}}・{{gt}}・{{lt}} などの別名もあり、HTML の属性の中で {{<}} や {{>}} を避けたいときに使えます。`,
  why: [`SpEL の == は値で比較する。`, `正しい。`, `比較できる。`, `式の中の文字列はシングルクォートで書く。`],
  pt: `式の中の文字列比較は == でよい（SpEL は値で比較する）。`
},
]};
