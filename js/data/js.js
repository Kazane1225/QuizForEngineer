/* JavaScript / jQuery — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'js', items: [
{
  id: 'js-001',
  lv: 1,
  q: `出力は？`,
  code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,
  opts: [`3 3 3`, `0 1 2`, `2 2 2`, `エラーになる`],
  a: 0,
  exp: `{{var}} は**関数スコープ**なので、ループ全体で i は 1 つだけです。setTimeout のコールバックはループが終わったあとに実行されるので、そのときの i（3）を 3 回出力します。

{{let}} は**ブロックスコープ**で、for 文では繰り返しごとに新しい i が作られるため、0 1 2 になります。現在の JavaScript では、基本は {{const}}、再代入が必要なときだけ {{let}} を使い、{{var}} は使いません。`,
  why: [`正しい。`, `let で書いた場合の結果。`, `ループ終了時の i は 3。`, `文法上の問題はない。`],
  ex: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);   // 0 1 2
}`,
  pt: `var = 関数スコープ、let / const = ブロックスコープ。var は使わない。`
},
{
  id: 'js-002',
  lv: 2,
  q: `出力の順番は？`,
  code: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`,
  opts: [`1 4 3 2`, `1 2 3 4`, `1 4 2 3`, `1 3 4 2`],
  a: 0,
  exp: `JavaScript はシングルスレッドで、**イベントループ**という仕組みで処理を進めます。

① まず同期処理（1, 4）を上から実行。② 同期処理が終わったら、**マイクロタスク**（Promise の then、await の続き）を全部実行（3）。③ その後、**マクロタスク**（setTimeout、クリックイベントなど）を 1 つずつ実行（2）。setTimeout の 0 ミリ秒は「すぐ」ではなく「今の処理と待ち行列のマイクロタスクが終わってから」です。`,
  why: [`同期 → マイクロタスク → マクロタスク。`, `setTimeout は同期処理のあと。`, `Promise の方が setTimeout より先。`, `then の中は同期処理のあと。`],
  pt: `同期 → Promise（マイクロタスク）→ setTimeout（マクロタスク）。`
},
{
  id: 'js-003',
  lv: 1,
  q: `結果が {{true}} になるのは？`,
  opts: [`{{0 == ''}}`, `{{0 === ''}}`, `{{null === undefined}}`, `{{NaN == NaN}}`],
  a: 0,
  exp: `{{==}}（等価演算子）は型が違うと型変換してから比較します。{{''}} は数値 0 に変換されるので {{0 == ''}} は true です。他にも {{'1' == 1}}、{{null == undefined}} が true になるなど、直感に反する結果が多くあります。

{{===}}（厳密等価演算子）は型変換せず、型も値も同じときだけ true です。比較は常に {{===}} を使うのが基本です。{{NaN}} は自分自身とも等しくないので、判定には {{Number.isNaN()}} を使います。`,
  why: [`型変換で '' が 0 になる。`, `型が違うので false。`, `== なら true だが === は false。`, `NaN は何とも等しくない。`],
  pt: `比較は ===。NaN の判定は Number.isNaN。`
},
{
  id: 'js-004',
  lv: 1,
  q: `Ajax で後から追加したボタンにも、クリックイベントが効くようにする jQuery の書き方は？`,
  opts: [`{{$(document).on('click', '.btn', fn)}}`, `{{$('.btn').click(fn)}}`, `{{$('.btn').on('click', fn)}}`, `{{$('.btn').ready(fn)}}`],
  a: 0,
  exp: `{{$('.btn').click(fn)}} や {{$('.btn').on('click', fn)}} は、**実行した時点で存在する要素**にだけイベントを登録します。あとから追加した要素には付きません。

{{$(document).on('click', '.btn', fn)}} のように第 2 引数にセレクタを渡すと、**イベント委譲**になります。クリックイベントは子から親へ伝わる（バブリング）ので、親（document や変わらないコンテナ）で受け取り、発生元が .btn かどうかを判定して処理します。範囲を絞るために、document より近い親（{{$('#list')}} など）で受けるのがより良いです。`,
  why: [`イベント委譲なので後から追加した要素にも効く。`, `実行時点の要素にしか付かない。`, `セレクタ引数がないので委譲にならない。`, `ready は DOM 準備完了のイベント。`],
  ex: `$('#list').on('click', '.delete', function () {
  $(this).closest('li').remove();
});`,
  pt: `動的な要素は {{$(親).on('click', '子セレクタ', fn)}} で委譲する。`
},
{
  id: 'js-005',
  lv: 1,
  q: `ユーザーが入力した文字列を画面に表示するとき、安全な方法は？`,
  opts: [`{{$('#msg').text(input)}}`, `{{$('#msg').html(input)}}`, `{{$('#msg').append(input)}}`, `{{el.innerHTML = input}}`],
  a: 0,
  exp: `{{.text()}} は文字列をそのままテキストとして入れるので、{{<script>}} や {{<img onerror=...>}} が含まれていてもタグとして解釈されず、XSS になりません。

{{.html()}}・{{.append(文字列)}}・{{innerHTML}} は HTML として解釈するので、ユーザー入力を入れると XSS になります。素の JavaScript なら {{textContent}} を使います。HTML の組み立てが必要な場合は、値をエスケープしてから埋め込みます。`,
  why: [`テキストとして扱うので安全。`, `HTML として解釈される。`, `文字列は HTML として解釈される。`, `HTML として解釈される。`],
  pt: `ユーザー入力の表示は {{.text()}} / {{textContent}}。`
},
{
  id: 'js-006',
  lv: 1,
  q: `次のコードで、console.log に何が出る？`,
  code: `let data;
$.ajax({ url: '/api/users' }).done(res => { data = res; });
console.log(data);`,
  opts: [`undefined（結果は done の中で扱う必要がある）`, `API のレスポンス`, `Promise オブジェクト`, `エラーで止まる`],
  a: 0,
  exp: `Ajax は**非同期**です。リクエストを送ったらレスポンスを待たずに次の行へ進むので、console.log の時点ではまだ data に何も入っていません。

レスポンスを使う処理は {{.done()}} / {{.then()}} の中に書くか、{{async / await}} で書きます。jQuery の {{$.ajax}} は Promise のように then や await で扱えます。エラー処理は {{.fail()}} や try/catch で行います。`,
  why: [`正しい。`, `まだ届いていない。`, `data には何も代入されていない。`, `エラーにはならない。`],
  ex: `async function load() {
  try {
    const users = await $.ajax({ url: '/api/users' });
    render(users);
  } catch (e) {
    alert('読み込みに失敗しました');
  }
}`,
  pt: `非同期の結果は then / done の中か、await のあとで使う。`
},
{
  id: 'js-007',
  lv: 1,
  q: `{{event.preventDefault()}} と {{event.stopPropagation()}} の説明で正しいのは？`,
  opts: [`preventDefault はブラウザの既定の動作（リンク遷移・フォーム送信）を止め、stopPropagation は親への伝播を止める`, `どちらも同じ`, `preventDefault は親への伝播を止める`, `stopPropagation はフォーム送信を止める`],
  a: 0,
  exp: `{{preventDefault()}} は、リンクをクリックしたらページ移動する、submit ボタンでフォームを送信する、といった**ブラウザ標準の動作**を止めます。

{{stopPropagation()}} は、イベントが親要素へ伝わっていく**バブリング**を止めます。jQuery のハンドラで {{return false}} すると、両方を実行したのと同じになります。stopPropagation を多用すると、イベント委譲で親が受け取れなくなるので注意します。`,
  why: [`正しい。`, `止めるものが違う。`, `逆。`, `逆。`],
  ex: `$('#form').on('submit', function (e) {
  e.preventDefault();          // 通常の送信を止めて
  $.post('/api/save', $(this).serialize());  // Ajax で送る
});`,
  pt: `preventDefault = 既定の動作を止める、stopPropagation = 伝播を止める。`
},
{
  id: 'js-008',
  lv: 1,
  q: `{{typeof null}} の結果は？`,
  opts: [`"object"`, `"null"`, `"undefined"`, `"number"`],
  a: 0,
  exp: `JavaScript の初期の実装に由来する、有名な仕様上の癖です。null かどうかは {{x === null}} で判定します。

ほかの typeof の結果：{{typeof undefined}} は "undefined"、{{typeof []}} は "object"（配列の判定は {{Array.isArray()}}）、{{typeof function(){} }} は "function" です。null と undefined の両方をまとめて判定したいときは {{x == null}} や {{x ?? デフォルト値}} が使えます。`,
  why: [`正しい。`, `そういう結果は返らない。`, `それは typeof undefined。`, `違う。`],
  pt: `typeof null は "object"。null の判定は {{=== null}}、配列は {{Array.isArray}}。`
},
{
  id: 'js-009',
  lv: 2,
  q: `jQuery のクリックハンドラで、クリックされた要素を取得したい。誤った書き方は？`,
  code: `$('.btn').on('click', () => {
  $(this).addClass('active');
});`,
  opts: [`アロー関数の this はクリックした要素にならないので、この書き方は動かない`, `この書き方で正しく動く`, `$(this) ではなく this.addClass() と書けば動く`, `on ではなく click にすれば動く`],
  a: 0,
  exp: `通常の {{function}} の this は「呼び出され方」で決まり、jQuery のイベントハンドラでは this がイベントの発生した要素になります。

**アロー関数は自分の this を持たず**、外側の this をそのまま使います。そのため上のコードの this はクリックした要素ではありません。jQuery で this を使うなら function で書くか、アロー関数なら引数のイベントオブジェクトの {{e.currentTarget}} を使います。`,
  why: [`正しい。`, `this が要素にならない。`, `this が要素でない上に、要素なら addClass を持たない。`, `click でも同じ。`],
  ex: `$('.btn').on('click', function () { $(this).addClass('active'); });
$('.btn').on('click', (e) => { $(e.currentTarget).addClass('active'); });`,
  pt: `アロー関数は this を持たない。jQuery の this を使うなら function。`
},
{
  id: 'js-010',
  lv: 1,
  q: `次のコードの結果は？`,
  code: `const user = { name: 'Sato' };
user.name = 'Suzuki';
console.log(user.name);`,
  opts: [`'Suzuki' と出力される`, `const なので TypeError になる`, `'Sato' と出力される`, `SyntaxError になる`],
  a: 0,
  exp: `{{const}} が禁止するのは**変数への再代入**（{{user = {...}}}）だけです。変数が指しているオブジェクトの中身（プロパティ）は変更できます。配列の push も同じです。

オブジェクトの中身も変更できないようにしたいなら {{Object.freeze()}} を使います（ただし 1 階層目だけ）。Java の final とまったく同じ考え方です。`,
  why: [`正しい。`, `プロパティの変更は再代入ではない。`, `変更が反映される。`, `文法上の問題はない。`],
  pt: `const は再代入禁止であって、中身の変更禁止ではない。`
},
{
  id: 'js-011',
  lv: 2,
  q: `次の 2 つのコードの結果の組み合わせは？`,
  code: `// A
console.log(x);
var x = 1;

// B
console.log(y);
let y = 1;`,
  opts: [`A：undefined、B：ReferenceError`, `A：1、B：1`, `A：ReferenceError、B：undefined`, `どちらも ReferenceError`],
  a: 0,
  exp: `変数の宣言はスコープの先頭に移動したように扱われます（**巻き上げ / ホイスティング**）。

{{var}} は宣言と同時に undefined で初期化されるので、代入前に参照すると undefined になります。{{let}} / {{const}} も巻き上げられますが、宣言の行に到達するまでは初期化されず（**TDZ：一時的デッドゾーン**）、参照すると ReferenceError になります。バグに早く気づけるので、let / const の方が安全です。function 宣言は関数本体ごと巻き上げられるので、宣言より前で呼び出せます。`,
  why: [`正しい。`, `代入はまだ実行されていない。`, `逆。`, `var はエラーにならない。`],
  pt: `var は undefined、let / const は宣言前の参照でエラー。`
},
{
  id: 'js-012',
  lv: 1,
  q: `if 文で {{false}} として扱われる（falsy な）値はどれ？`,
  opts: [`{{0}}`, `{{[]}}（空の配列）`, `{{'0'}}（文字列のゼロ）`, `{{{}}}（空のオブジェクト）`],
  a: 0,
  exp: `JavaScript で falsy な値は {{false}}・{{0}}・{{-0}}・{{''}}（空文字）・{{null}}・{{undefined}}・{{NaN}}（と 0n）だけです。それ以外はすべて truthy です。

空の配列 {{[]}} や空のオブジェクト {{{}}}、文字列の {{'0'}} や {{'false'}} は truthy なので注意します。配列が空かどうかは {{arr.length === 0}} で判定します。{{||}} でデフォルト値を設定すると 0 や '' も置き換えられてしまうので、null / undefined のときだけ置き換えたいなら {{??}} を使います。`,
  why: [`falsy。`, `空でもオブジェクトなので truthy。`, `空でない文字列なので truthy。`, `オブジェクトなので truthy。`],
  ex: `const count = input.count ?? 10;   // 0 はそのまま、null / undefined なら 10
const count2 = input.count || 10;  // 0 も 10 になってしまう`,
  pt: `falsy は false, 0, '', null, undefined, NaN だけ。[] と {} は truthy。`
},
{
  id: 'js-013',
  lv: 1,
  q: `出力は？`,
  code: `const nums = [1, 2, 3, 4];
const result = nums
  .filter(n => n % 2 === 0)
  .map(n => n * 10)
  .reduce((sum, n) => sum + n, 0);
console.log(result);`,
  opts: [`60`, `100`, `[20, 40]`, `40`],
  a: 0,
  exp: `{{filter}} で偶数（2, 4）を残し、{{map}} で 10 倍（20, 40）にし、{{reduce}} で合計（0 + 20 + 40）して 60 です。

{{reduce}} の第 2 引数は初期値です。省略すると配列の最初の要素が初期値になり、空配列ではエラーになるので、基本的に初期値は書きます。filter / map は新しい配列を返し、元の配列は変更しません。{{forEach}} は戻り値がない（undefined）ので、変換には map を使います。`,
  why: [`正しい。`, `1〜4 をすべて 10 倍して合計した値。`, `reduce する前の状態。`, `最後の要素だけ。`],
  pt: `filter = 絞る、map = 変換、reduce = 1 つにまとめる。Java の Stream と同じ発想。`
},
{
  id: 'js-014',
  lv: 2,
  q: `{{fetch}} で API を呼んだら 404 が返ってきた。このとき起きることは？`,
  code: `try {
  const res = await fetch('/api/users/999');
  const user = await res.json();
} catch (e) {
  console.log('エラー');
}`,
  opts: [`fetch は reject されないので catch には入らない。{{res.ok}} を確認する必要がある`, `fetch が reject されて catch に入る`, `res が null になる`, `自動でリトライされる`],
  a: 0,
  exp: `{{fetch}} の Promise が reject されるのは、ネットワークエラーなどで**通信自体が失敗したときだけ**です。404 や 500 でもレスポンスは届いているので resolve されます。

ステータスを確認するには {{res.ok}}（200〜299 なら true）や {{res.status}} を見ます。jQuery の $.ajax はステータスが 4xx / 5xx なら fail（reject）になるので、動きが違う点に注意します。`,
  why: [`正しい。`, `HTTP エラーでは reject されない。`, `Response オブジェクトが返る。`, `リトライはしない。`],
  ex: `const res = await fetch('/api/users/999');
if (!res.ok) {
  throw new Error('HTTP ' + res.status);
}
const user = await res.json();`,
  pt: `fetch は 404 / 500 でも成功扱い。{{res.ok}} を必ず確認する。`
},
{
  id: 'js-015',
  lv: 1,
  q: `{{$(function () { ... })}} の中に処理を書く理由は？`,
  opts: [`DOM の構築が完了してから実行し、要素が見つからない問題を防ぐため`, `画像などすべてのリソースの読み込みを待つため`, `処理を非同期で並列に実行するため`, `エラーを自動で握りつぶすため`],
  a: 0,
  exp: `{{$(function(){ })}} は {{$(document).ready(function(){ })}} の省略形で、HTML の解析が終わり DOM が構築された時点で実行されます。head でスクリプトを読み込むと、まだ body の要素がないため {{$('#btn')}} が空になりますが、ready の中なら確実に要素があります。

画像などの読み込み完了まで待つのは {{$(window).on('load', ...)}} です。スクリプトを body の最後に置くか、script タグに {{defer}} を付けても同じ問題を避けられます。`,
  why: [`正しい。`, `それは window の load イベント。`, `非同期の並列実行ではない。`, `エラーは握りつぶさない。`],
  pt: `ready（{{$(function(){})}}）= DOM の準備完了。load = 画像なども含めて完了。`
},
{
  id: 'js-016',
  lv: 2,
  q: `チェックボックスが現在チェックされているかを jQuery で正しく取得する方法は？`,
  opts: [`{{$('#agree').prop('checked')}}`, `{{$('#agree').attr('checked')}}`, `{{$('#agree').val()}}`, `{{$('#agree').text()}}`],
  a: 0,
  exp: `{{attr()}} は HTML に書かれた**属性**（初期値）を返し、{{prop()}} は DOM の**プロパティ**（現在の状態）を返します。ユーザーがクリックしてチェックを変えても、checked 属性は変わらないので attr では正しく取れません。

checked・selected・disabled のような状態は {{prop()}} で取得・設定します。{{$('#agree').is(':checked')}} でも判定できます。{{val()}} はチェックボックスの value 属性の値を返すだけで、チェック状態とは関係ありません。`,
  why: [`現在の状態が取れる。`, `HTML の初期値しか返さない。`, `value 属性の値を返す。`, `中のテキストを返す（input にはない）。`],
  ex: `if ($('#agree').prop('checked')) { ... }
$('#submit').prop('disabled', true);`,
  pt: `状態（checked / disabled / selected）は {{prop()}}。`
},
{
  id: 'js-017',
  lv: 2,
  q: `出力は？`,
  code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const c1 = makeCounter();
const c2 = makeCounter();
c1(); c1();
console.log(c1(), c2());`,
  opts: [`3 1`, `1 1`, `3 3`, `3 4`],
  a: 0,
  exp: `関数は、定義された場所のスコープの変数を覚えています。これを**クロージャ**といいます。makeCounter を呼ぶたびに新しい count が作られ、返された関数はそれぞれ自分の count を持ち続けます。

c1 は 3 回呼ばれて 3、c2 は別の count なので 1 です。外から直接触れない「プライベートな変数」を作るときなどに使われます。`,
  why: [`正しい。`, `c1 は 3 回目の呼び出し。`, `c2 は別の count を持つ。`, `count は共有されない。`],
  pt: `クロージャ = 関数が作られた場所の変数を持ち続ける。呼ぶたびに別の変数。`
},
{
  id: 'js-018',
  lv: 1,
  q: `{{JSON.stringify({ name: 'Sato', age: undefined, tags: ['a'] })}} の結果は？`,
  opts: [`{{'{"name":"Sato","tags":["a"]}'}}`, `{{'{"name":"Sato","age":undefined,"tags":["a"]}'}}`, `{{'{"name":"Sato","age":null,"tags":["a"]}'}}`, `エラーになる`],
  a: 0,
  exp: `{{JSON.stringify}} はオブジェクトを JSON 文字列に変換します。値が {{undefined}} や関数のプロパティは、JSON で表現できないので**省略**されます（配列の中の undefined は null になります）。

逆に、JSON 文字列をオブジェクトに戻すのは {{JSON.parse}} です。Date オブジェクトは文字列（ISO 形式）になり、parse しても Date には戻らない点にも注意します。Ajax で JSON を送るときは {{JSON.stringify}}、localStorage に保存するときも文字列にする必要があります。`,
  why: [`正しい。`, `JSON に undefined という値はない。`, `null にはならず省略される。`, `エラーにはならない。`],
  pt: `stringify で undefined のプロパティは消える。Date は文字列になる。`
},
{
  id: 'js-019',
  lv: 1,
  q: `{{0.1 + 0.2 === 0.3}} の結果と、その理由は？`,
  opts: [`false。数値は 2 進数の浮動小数点で表されるため誤差が出る`, `true。小数の計算は正確`, `false。=== は小数を比較できない`, `エラー。小数の足し算には Math が必要`],
  a: 0,
  exp: `JavaScript の数値（Number）は 64 ビットの浮動小数点数（Java の double と同じ）です。0.1 や 0.2 は 2 進数で正確に表せないため、{{0.1 + 0.2}} は {{0.30000000000000004}} になります。

金額などは、円や銭の整数で計算する、表示時に {{toFixed()}} で丸める、などの工夫をします。正確な計算が必要な処理はサーバー側（Java の BigDecimal）で行うのが安全です。`,
  why: [`正しい。`, `誤差が出る。`, `比較はできるが、値に誤差がある。`, `普通に計算できる。`],
  pt: `JS の数値は double と同じ。お金の計算はサーバー側か整数で。`
},
{
  id: 'js-020',
  lv: 2,
  q: `次のコードを実行したあとの {{a.address.city}} の値は？`,
  code: `const a = { name: 'Sato', address: { city: 'Tokyo' } };
const b = { ...a };
b.name = 'Suzuki';
b.address.city = 'Osaka';`,
  opts: [`'Osaka'`, `'Tokyo'`, `undefined`, `エラーになる`],
  a: 0,
  exp: `スプレッド構文 {{{ ...a }}} や {{Object.assign}} は**浅いコピー（シャローコピー）**です。1 階層目のプロパティはコピーされますが、address のようなオブジェクトは参照がコピーされるだけで、a と b が同じ address オブジェクトを共有します。

そのため {{b.name}} の変更は a に影響しませんが、{{b.address.city}} の変更は a にも反映されます。入れ子まで完全にコピーしたいときは {{structuredClone(a)}} を使います。`,
  why: [`入れ子のオブジェクトは共有されている。`, `name は独立しているが address は共有。`, `プロパティは存在する。`, `エラーにはならない。`],
  pt: `スプレッドは浅いコピー。入れ子まで複製するなら structuredClone。`
},
{
  id: 'js-021',
  lv: 1,
  q: `{{localStorage.setItem('count', 5)}} のあと、{{localStorage.getItem('count') + 1}} の結果は？`,
  opts: [`'51'（文字列）`, `6`, `NaN`, `エラーになる`],
  a: 0,
  exp: `localStorage / sessionStorage は**文字列しか保存できません**。数値の 5 は文字列 '5' として保存され、取り出すと '5' になります。'5' + 1 は文字列の連結になるので '51' です。

数値は {{Number()}} で変換し、オブジェクトや配列は {{JSON.stringify}} で保存して {{JSON.parse}} で戻します。localStorage はそのブラウザにだけ残り、JavaScript から誰でも読めるので、パスワードやトークンなどの秘密情報を入れてはいけません。`,
  why: [`文字列の連結になる。`, `数値として取り出されない。`, `文字列の連結なので NaN にはならない。`, `エラーにはならない。`],
  ex: `localStorage.setItem('settings', JSON.stringify({ theme: 'dark' }));
const settings = JSON.parse(localStorage.getItem('settings') || '{}');`,
  pt: `localStorage は文字列のみ。JSON.stringify / parse で出し入れ。秘密情報は入れない。`
},
{
  id: 'js-022',
  lv: 1,
  q: `jQuery で入力欄の値を取得・設定する正しい書き方は？`,
  opts: [`取得：{{$('#name').val()}}、設定：{{$('#name').val('Sato')}}`, `取得：{{$('#name').text()}}、設定：{{$('#name').text('Sato')}}`, `取得：{{$('#name').value}}、設定：{{$('#name').value = 'Sato'}}`, `取得：{{$('#name').html()}}、設定：{{$('#name').html('Sato')}}`],
  a: 0,
  exp: `input・select・textarea の値は {{val()}} で扱います。引数なしで取得、引数ありで設定です。jQuery のメソッドは「引数なし = 取得（getter）、引数あり = 設定（setter）」というパターンが多く、{{text()}}・{{html()}}・{{attr()}}・{{css()}} も同じです。

{{$('#name')}} は DOM 要素そのものではなく jQuery オブジェクトなので、{{.value}} プロパティはありません。素の DOM 要素が必要なら {{$('#name')[0]}} や {{.get(0)}} で取り出します。`,
  why: [`正しい。`, `text は要素の中のテキスト。input の値ではない。`, `jQuery オブジェクトには value プロパティがない。`, `html は要素の中の HTML。`],
  pt: `入力値は {{val()}}。jQuery は引数なしで取得、ありで設定。`
},
]};
