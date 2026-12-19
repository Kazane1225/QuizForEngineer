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
{
  id: 'js-023',
  lv: 1,
  q: `出力は？`,
  code: `const nums = [10, 9, 1, 2];
nums.sort();
console.log(nums);`,
  opts: [`[1, 2, 9, 10]`, `[10, 9, 2, 1]`, `[1, 10, 2, 9]`, `[10, 9, 1, 2]`],
  a: 2,
  exp: `{{sort()}} は比較関数を渡さないと、要素を**文字列に変換して辞書順**で並べます。'10' は '1' で始まるので '2' より前になり、{{[1, 10, 2, 9]}} になります。数値として並べるには {{sort((a, b) => a - b)}} のように比較関数を渡します。

また、{{sort()}} は**元の配列を書き換えます**（戻り値も同じ配列）。元の配列を残したいときは {{[...nums].sort(...)}} でコピーしてから並べるか、新しい配列を返す {{toSorted()}} を使います。`,
  why: [`数値順にするには比較関数が必要。`, `降順にはならない。`, `正しい。文字列として比較される。`, `sort は元の配列を並べ替える。`],
  ex: `const asc = [...nums].sort((a, b) => a - b);   // [1, 2, 9, 10]、nums はそのまま
const desc = nums.toSorted((a, b) => b - a);    // [10, 9, 2, 1]`,
  pt: `数値の sort は比較関数 {{(a, b) => a - b}} が必須。sort は元の配列を変更する。`
},
{
  id: 'js-024',
  lv: 1,
  q: `{{user}} に {{address}} プロパティがないとき、{{user.address?.city}} の結果は？`,
  code: `const user = { name: 'Sato' };
console.log(user.address?.city);`,
  opts: [`TypeError になる`, `undefined`, `null`, `空文字 ''`],
  a: 1,
  exp: `{{?.}}（**オプショナルチェーン**）は、左側が null か undefined のとき、エラーにせずその場で undefined を返します。{{user.address.city}} と書くと、undefined の city を読もうとして TypeError（Cannot read properties of undefined）になります。

API のレスポンスなど、途中のプロパティがないかもしれないときに使います。{{??}} と組み合わせると、ないときの値も指定できます。ただし、必ずあるはずのプロパティにまで付けると、データの不備に気づけなくなるので付けすぎに注意します。`,
  why: [`?. を付けているのでエラーにならない。`, `正しい。`, `null ではなく undefined を返す。`, `空文字にはならない。`],
  ex: `const city = user.address?.city ?? '未登録';
const len = res.items?.length ?? 0;
user.onSave?.();   // 関数があるときだけ呼ぶ`,
  pt: `{{?.}} は途中が null / undefined なら undefined を返す。{{??}} と組み合わせて使う。`
},
{
  id: 'js-025',
  lv: 1,
  q: `結果が {{NaN}} になるのは？`,
  opts: [`{{Number('')}}`, `{{parseInt('12px')}}`, `{{Number(' 42 ')}}`, `{{Number('abc')}}`],
  a: 3,
  exp: `{{Number()}} は文字列全体を数値に変換し、数値として読めない文字が含まれていると {{NaN}} になります。前後の空白は無視され、**空文字は 0** になる点に注意します。入力欄が空のまま {{Number(val)}} すると 0 として扱われてしまうので、未入力チェックは別に行います。

{{parseInt()}} は先頭から読める所まで数値にするので、{{'12px'}} は 12 になります。{{parseInt}} は小数を切り捨てるので、小数を扱うなら {{Number()}} か {{parseFloat()}} を使います。変換できたかどうかは {{Number.isNaN()}} で確認します。`,
  why: [`空文字は 0 になる。`, `先頭の 12 まで読んで 12。`, `前後の空白は無視されて 42。`, `正しい。`],
  ex: `const val = $('#price').val().trim();
if (val === '' || Number.isNaN(Number(val))) {
  alert('数値を入力してください');
}`,
  pt: `Number は全体を変換（'' は 0）、parseInt は先頭から読む。判定は {{Number.isNaN}}。`
},
{
  id: 'js-026',
  lv: 1,
  q: `次の関数で {{findUser(users, 2)}} を呼ぶと、id が 2 のユーザーが存在しても {{null}} が返る。理由は？`,
  code: `function findUser(users, id) {
  users.forEach(u => {
    if (u.id === id) return u;
  });
  return null;
}`,
  opts: [`forEach の中の return はコールバック関数を抜けるだけで、findUser からは返らないため`, `=== では id を比較できないため`, `アロー関数の中では return が使えないため`, `forEach は配列の最後の要素しか処理しないため`],
  a: 0,
  exp: `{{forEach}} に渡したアロー関数は**別の関数**です。その中の {{return}} はコールバックの 1 回分を終えるだけで、forEach はそのまま次の要素へ進み、最後に findUser の {{return null}} が実行されます。また forEach は {{break}} で途中終了することもできません。

条件に合う要素を探すなら {{find()}}（見つからなければ undefined）を使います。途中で抜けたいループは {{for...of}} で書けば、{{break}} や {{return}} がそのまま使えます。「1 つでも条件に合うか」は {{some()}}、「すべて合うか」は {{every()}} が使えます。`,
  why: [`正しい。`, `数値同士なので === で比較できる。`, `return は使えるが、コールバックを抜けるだけ。`, `forEach はすべての要素を処理する。`],
  ex: `function findUser(users, id) {
  return users.find(u => u.id === id) ?? null;
}`,
  pt: `forEach は return / break で抜けられない。探すなら find、途中で抜けるなら for...of。`
},
{
  id: 'js-027',
  lv: 1,
  q: `出力は？`,
  code: `const colors = ['red', 'blue'];
for (const c in colors) {
  console.log(c);
}`,
  opts: [`red blue`, `0 1`, `undefined undefined`, `エラーになる`],
  a: 1,
  exp: `{{for...in}} はオブジェクトの**キー（プロパティ名）**を列挙します。配列に使うとインデックスが**文字列**の '0'、'1' として取り出されます。

配列の**値**を順に取り出すのは {{for...of}} です。for...in は配列に使うと、追加されたプロパティまで列挙されたり、インデックスが文字列になったりするので、配列には使いません。インデックスも必要なら {{for (const [i, c] of colors.entries())}} と書けます。`,
  why: [`値を取り出すのは for...of。`, `正しい。インデックス（文字列）が出る。`, `キーは取り出せている。`, `文法上の問題はない。`],
  ex: `for (const c of colors) console.log(c);   // red blue
for (const [i, c] of colors.entries()) console.log(i, c);   // 0 'red' / 1 'blue'`,
  pt: `配列の値は for...of。for...in はオブジェクトのキー用。`
},
{
  id: 'js-028',
  lv: 1,
  q: `入力欄 #a に 10、#b に 20 を入力した。{{total}} の値は？`,
  code: `const total = $('#a').val() + $('#b').val();`,
  opts: [`30`, `NaN`, `'1020'`, `エラーになる`],
  a: 2,
  exp: `{{val()}} が返す入力欄の値は、数字を入力しても**文字列**です。{{+}} は片方でも文字列なら**文字列の連結**になるので、'10' + '20' は '1020' です。

数値として計算するには、先に {{Number()}} で変換します。{{-}} や {{*}} は文字列を数値に変換して計算するため、{{'10' - '5'}} は 5 になり、足し算だけ結果が違うという分かりにくいバグになりがちです。`,
  why: [`文字列のままなので足し算にならない。`, `数値に変換していないので NaN にもならない。`, `正しい。`, `文字列の連結なのでエラーにならない。`],
  ex: `const total = Number($('#a').val()) + Number($('#b').val());   // 30`,
  pt: `{{val()}} の値は文字列。計算の前に {{Number()}} で変換する。`
},
{
  id: 'js-029',
  lv: 1,
  q: `jQuery の {{.each()}} のループを途中で終了するには、コールバックの中で何をする？`,
  code: `$('.row').each(function (i) {
  if ($(this).hasClass('error')) {
    // ここでループを終了したい
  }
});`,
  opts: [`{{break;}} と書く`, `{{return;}} と書く`, `{{return true;}} と書く`, `{{return false;}} と書く`],
  a: 3,
  exp: `{{.each()}} や {{$.each()}} のコールバックは関数なので、{{break}} は使えません（SyntaxError になります）。コールバックで **{{return false}}** を返すとループが終了します。

{{return true}} や何も返さない {{return}} は、その要素の処理だけを終えて次の要素へ進みます（for 文の {{continue}} に相当）。{{.each()}} の中の {{this}} は jQuery オブジェクトではなく DOM 要素なので、jQuery のメソッドを使うときは {{$(this)}} で包みます。`,
  why: [`関数の中なので break は使えない。`, `次の要素へ進むだけ（continue と同じ）。`, `次の要素へ進むだけ（continue と同じ）。`, `正しい。`],
  pt: `.each は {{return false}} で終了、{{return true}} で次へ。中の this は {{$(this)}} で包む。`
},
{
  id: 'js-030',
  lv: 1,
  q: `{{$('#usrName').val('Sato')}} を実行したが何も起きず、エラーも出ない。HTML の id は {{userName}} だった。jQuery の動きとして正しいのは？`,
  opts: [`要素が見つからなくても空の jQuery オブジェクトが返り、メソッドを呼んでも何もしない`, `要素が見つからないと null が返り、エラーはコンソールに出ないだけ`, `似た id の要素を自動で探して設定する`, `要素が見つかるまで繰り返し探し続ける`],
  a: 0,
  exp: `jQuery はセレクタに一致する要素がなくても、**要素が 0 個の jQuery オブジェクト**を返します。それに対して {{val()}} や {{addClass()}} を呼んでもエラーにならず、何も起きません。そのため、id の書き間違いなどに気づきにくくなります。

要素があるかどうかは {{.length}} で確認します。素の JavaScript の {{document.querySelector()}} は見つからないと {{null}} を返すので、続けてプロパティにアクセスすると TypeError になります。`,
  why: [`正しい。`, `null ではなく空の jQuery オブジェクトが返る。`, `そのような機能はない。`, `探すのは 1 回だけ。`],
  ex: `const $name = $('#userName');
if ($name.length === 0) {
  console.warn('#userName が見つかりません');
}`,
  pt: `jQuery は要素がなくてもエラーにならない。存在確認は {{.length}}。`
},
{
  id: 'js-031',
  lv: 1,
  q: `{{new Date(2024, 1, 10)}} が表す日付は？`,
  opts: [`2024 年 1 月 10 日`, `2024 年 2 月 10 日`, `2024 年 10 月 1 日`, `月の指定が不正なのでエラーになる`],
  a: 1,
  exp: `Date の**月は 0 始まり**です（0 = 1 月、11 = 12 月）。そのため 1 は 2 月を表します。{{getMonth()}} も 0〜11 を返すので、画面に表示するときは {{+ 1}} が必要です。一方、日（{{getDate()}}）は 1 始まりです。

また、範囲外の値はエラーにならず繰り上がります。例えば {{new Date(2024, 1, 31)}} は 2 月 31 日 → 3 月 2 日になります。日付の計算や表示が多い場合は、サーバー側で整形した文字列を使うか、日付ライブラリの利用も検討します。`,
  why: [`月は 0 始まりなので 1 は 2 月。`, `正しい。`, `引数の順番は年・月・日。`, `1 は正しい月の値（2 月）。`],
  ex: `const d = new Date();
const text = \`\${d.getFullYear()}/\${d.getMonth() + 1}/\${d.getDate()}\`;`,
  pt: `Date の月は 0 始まり。表示するときは {{getMonth() + 1}}。`
},
{
  id: 'js-032',
  lv: 1,
  q: `出力は？`,
  code: `const total = 100;
console.log('合計: \${total}円');`,
  opts: [`合計: 100円`, `合計: undefined円`, `エラーになる`, `合計: \${total}円`],
  a: 3,
  exp: `{{\${...}}} で変数を埋め込めるのは、**バッククォート**（{{\`}}）で囲んだ**テンプレートリテラル**だけです。シングルクォートやダブルクォートの文字列では、{{\${total}}} はただの文字としてそのまま出力されます。

テンプレートリテラルは改行もそのまま書けるので、HTML の組み立てにも便利です。ただし、ユーザー入力を埋め込んで {{.html()}} や {{innerHTML}} に渡すと XSS になるので、その場合は値をエスケープするか {{.text()}} を使います。`,
  why: [`シングルクォートなので埋め込まれない。`, `変数を参照していないので undefined にもならない。`, `普通の文字列なのでエラーにならない。`, `正しい。`],
  ex: `console.log(\`合計: \${total}円\`);   // 合計: 100円`,
  pt: `\${} が使えるのはバッククォート（テンプレートリテラル）だけ。`
},
{
  id: 'js-033',
  lv: 2,
  q: `3 つの API を並列に呼ぶ次のコードで、2 つ目の API だけが失敗した。どうなる？`,
  code: `try {
  const [users, items, orders] = await Promise.all([
    fetchJson('/api/users'),
    fetchJson('/api/items'),    // ← これが reject
    fetchJson('/api/orders'),
  ]);
  render(users, items, orders);
} catch (e) {
  showError(e);
}`,
  opts: [`成功した users と orders だけで render が呼ばれる`, `すべての Promise が終わるまで待ってから、失敗した items だけ undefined で render が呼ばれる`, `Promise.all 全体が reject され、catch に入る（成功した結果は受け取れない）`, `失敗した API を自動で再実行する`],
  a: 2,
  exp: `{{Promise.all}} は、**すべて成功したら**結果を配列で返し、**1 つでも失敗するとその時点で全体が reject** されます。成功したほかの結果は受け取れません（他のリクエスト自体は止まらず進みます）。

失敗があっても全部の結果を受け取りたいときは {{Promise.allSettled}} を使います。各結果が {{{ status: 'fulfilled', value }}} か {{{ status: 'rejected', reason }}} の形で返るので、個別に成否を判定できます。1 つずつ順に await するより、互いに依存しない処理は Promise.all で並列にした方が速くなります。`,
  why: [`1 つでも失敗すると全体が失敗扱い。`, `それに近いのは allSettled（形式は違う）。`, `正しい。`, `再実行はしない。`],
  ex: `const results = await Promise.allSettled([p1, p2, p3]);
results.forEach(r => {
  if (r.status === 'fulfilled') console.log(r.value);
  else console.error(r.reason);
});`,
  pt: `Promise.all は 1 つ失敗で全体が失敗。全部の結果が欲しいなら allSettled。`
},
{
  id: 'js-034',
  lv: 2,
  q: `出力の順番は？（{{save}} は Ajax で保存し、完了すると「saved」を出力する async 関数）`,
  code: `const ids = [1, 2];
ids.forEach(async id => {
  await save(id);
});
console.log('done');`,
  opts: [`saved saved done`, `done saved saved`, `saved done saved`, `done のみ（save は実行されない）`],
  a: 1,
  exp: `{{forEach}} はコールバックが返す Promise を**待ちません**。async のコールバックは最初の await で一時停止して Promise を返し、forEach はすぐ次の要素、そして次の行へ進みます。そのため、保存が終わる前に 'done' が出力されます。

順番に 1 件ずつ待つなら {{for...of}} の中で await します。並列に実行してすべての完了を待つなら {{map}} で Promise の配列を作って {{Promise.all}} で await します。「全件保存したら画面を更新する」といった処理で、forEach + async を使うと完了前に次へ進んでしまうバグになります。`,
  why: [`forEach は完了を待たない。`, `正しい。`, `2 件とも done より後に完了する。`, `save は呼ばれて実行される。`],
  ex: `for (const id of ids) {
  await save(id);          // 1 件ずつ順番に
}
await Promise.all(ids.map(id => save(id)));   // 並列に実行して全部待つ
console.log('done');`,
  pt: `forEach の中の await は待たれない。順番なら for...of、並列なら Promise.all + map。`
},
{
  id: 'js-035',
  lv: 2,
  q: `出力は？`,
  code: `function search({ page = 1, size = 20 } = {}) {
  console.log(page, size);
}
search({ size: null });`,
  opts: [`1 20`, `undefined null`, `エラーになる`, `1 null`],
  a: 3,
  exp: `分割代入や引数の**デフォルト値は、値が undefined のときだけ**使われます。page は渡されていない（undefined）ので 1 になりますが、size は {{null}} が明示的に渡されているので、デフォルト値の 20 は使われず null のままです。

API のレスポンスなど null が入りうる値は、{{size ?? 20}} のように {{??}} で補います。また引数全体の {{= {}}} は、{{search()}} のように引数なしで呼ばれたときに、undefined を分割代入しようとして TypeError になるのを防ぐためのものです。`,
  why: [`null は undefined ではないのでデフォルト値は使われない。`, `page にはデフォルト値の 1 が使われる。`, `オブジェクトを渡しているのでエラーにならない。`, `正しい。`],
  ex: `function search({ page = 1, size } = {}) {
  const pageSize = size ?? 20;   // null でも 20 になる
}`,
  pt: `デフォルト値は undefined のときだけ。null も補うなら {{??}}。`
},
{
  id: 'js-036',
  lv: 2,
  q: `次のコードを実行するとどうなる？`,
  code: `class Counter {
  count = 0;
  increment() {
    this.count++;
  }
}
const counter = new Counter();
const inc = counter.increment;
inc();`,
  opts: [`this が undefined になり TypeError になる`, `counter.count が 1 になる`, `グローバル変数 count が 1 になる`, `inc は undefined なので何も起きない`],
  a: 0,
  exp: `通常の関数（メソッド）の {{this}} は、定義した場所ではなく**呼び出し方**で決まります。{{counter.increment()}} と呼べば this は counter ですが、メソッドを変数に取り出して {{inc()}} と呼ぶと、this を決めるオブジェクトがありません。クラスの中は strict モードなので this は undefined になり、{{this.count}} で TypeError になります。

コールバックとしてメソッドを渡すとき（{{setTimeout(counter.increment, 1000)}}、{{$('#btn').on('click', counter.increment)}} など）も同じ問題が起きます。{{bind(counter)}} で this を固定するか、{{() => counter.increment()}} のようにアロー関数で包みます。`,
  why: [`正しい。`, `this が counter にならない。`, `strict モードなので this は undefined。`, `関数は取り出せている。`],
  ex: `setTimeout(() => counter.increment(), 1000);
const inc = counter.increment.bind(counter);
inc();   // counter.count が 1 になる`,
  pt: `メソッドを取り出して呼ぶと this が失われる。bind かアロー関数で包む。`
},
{
  id: 'js-037',
  lv: 2,
  q: `Spring Security を有効にしたアプリで、jQuery から {{$.ajax({ type: 'POST', ... })}} を送ると 403 になる。GET は成功する。よくある原因と対処は？`,
  opts: [`POST はセッションを使えないので、毎回ログイン情報を送る`, `jQuery は POST に対応していないので fetch に書き換える`, `CSRF トークンが送られていない。meta タグなどからトークンを読み、リクエストヘッダーに付ける`, `サーバーの CORS 設定で POST を許可する`],
  a: 2,
  exp: `Spring Security は CSRF 対策が**標準で有効**で、POST・PUT・DELETE などの更新系リクエストに CSRF トークンがないと 403 を返します（GET は対象外）。Thymeleaf の {{th:action}} を付けた form は hidden でトークンが自動で埋め込まれますが、Ajax で独自に送るリクエストには自分で付ける必要があります。

よくある方法は、Thymeleaf で meta タグにトークンとヘッダー名を出力し、JavaScript でそれを読んでリクエストヘッダー（既定は {{X-CSRF-TOKEN}}）に付けることです。{{$.ajaxSetup}} で共通設定にすると付け忘れを防げます。CSRF 対策を無効にして解決するのは避けます。`,
  why: [`セッション（Cookie）は POST でも送られる。`, `jQuery でも POST はできる。原因は別。`, `正しい。`, `同じオリジンへのリクエストなので CORS は関係ない。`],
  ex: `<!-- HTML（Thymeleaf） -->
<meta name="_csrf" th:content="\${_csrf.token}">
<meta name="_csrf_header" th:content="\${_csrf.headerName}">

// JavaScript
$.ajaxSetup({
  headers: { [$('meta[name="_csrf_header"]').attr('content')]: $('meta[name="_csrf"]').attr('content') }
});`,
  pt: `Ajax の POST で 403 なら CSRF トークンを疑う。ヘッダーに付けて送る。`
},
{
  id: 'js-038',
  lv: 2,
  q: `{{<script type="module" src="app.js">}} で読み込んだ app.js に {{function save() { ... }}} を定義した。HTML の {{<button onclick="save()">}} を押すとどうなる？`,
  opts: [`save が正常に実行される`, `save is not defined（ReferenceError）になる`, `ページの読み込み時に 1 回だけ実行される`, `ボタンが自動で無効化される`],
  a: 1,
  exp: `**ES モジュール**（{{type="module"}}）の中で宣言した変数や関数は、そのモジュールの中だけで有効で、**グローバル（window）には登録されません**。HTML の {{onclick}} 属性はグローバルから関数を探すので、save が見つからずエラーになります。

モジュールでは、HTML に onclick を書くのではなく、JavaScript 側で {{addEventListener}} や jQuery の {{on}} でイベントを登録します。ほかのファイルで使う関数は {{export}} / {{import}} で受け渡します。なお、モジュールは自動で {{defer}} と同じく HTML の解析後に実行され、strict モードになります。`,
  why: [`モジュールの関数はグローバルにならない。`, `正しい。`, `onclick 属性はクリック時に評価される。`, `そのような動作はない。`],
  ex: `// app.js（モジュール）
function save() { ... }
document.querySelector('#saveBtn').addEventListener('click', save);`,
  pt: `モジュールの関数はグローバルにならない。onclick 属性ではなく JS 側でイベント登録する。`
},
{
  id: 'js-039',
  lv: 2,
  q: `次のコードで、{{<span>}} の文字部分をクリックしたとき、{{e.target}} が指す要素は？`,
  code: `<ul id="list">
  <li class="item"><span>商品A</span> <button>削除</button></li>
</ul>

$('#list').on('click', '.item', function (e) {
  console.log(e.target);
});`,
  opts: [`{{<ul id="list">}}`, `{{<li class="item">}}`, `{{document}}`, `{{<span>}}`],
  a: 3,
  exp: `{{e.target}} は**実際にクリックされた一番内側の要素**です。ここでは span をクリックしたので span になります。

イベント委譲のハンドラで、セレクタ（{{.item}}）に一致した要素が欲しいときは、{{this}} か {{e.currentTarget}} を使います（jQuery の委譲では li になります）。ハンドラを登録した要素（ul）は {{e.delegateTarget}} です。e.target を使うと、子要素をクリックしたときだけ動きが変わるバグになりやすいので、行のデータ（data 属性など）は {{$(this)}} から取るようにします。`,
  why: [`ハンドラを登録した要素（e.delegateTarget）。`, `それは this / e.currentTarget。`, `document は関係ない。`, `正しい。`],
  ex: `$('#list').on('click', '.item', function (e) {
  const id = $(this).data('id');   // クリック位置に関係なく li のデータ
});`,
  pt: `e.target = 実際にクリックされた要素、this / currentTarget = セレクタに一致した要素。`
},
{
  id: 'js-040',
  lv: 2,
  q: `{{load}} は async 関数で、中でエラーが発生する。次のコードの動きとして正しいのは？`,
  code: `async function load() {
  throw new Error('fail');
}

try {
  load();
  console.log('OK');
} catch (e) {
  console.log('エラー');
}`,
  opts: [`'OK' が出力され、エラーは catch されない（未処理の Promise の reject になる）`, `'エラー' が出力される`, `'OK' と 'エラー' の両方が出力される`, `load の中でプログラム全体が停止する`],
  a: 0,
  exp: `async 関数は常に **Promise を返し**、中で throw したエラーは例外として外に飛ぶのではなく、**返した Promise の reject** になります。{{await}} を付けずに呼ぶと、try は Promise を受け取っただけで正常に終わるので、catch には入らず 'OK' が出力されます。reject は誰にも処理されず、コンソールに「Uncaught (in promise)」と表示されます。

async 関数のエラーを try/catch で受けるには {{await load()}} と書きます（呼び出し側も async 関数にする）。await できない場所では {{load().catch(e => ...)}} で処理します。await の付け忘れは、エラーが握りつぶされたり、処理順がずれたりする原因になります。`,
  why: [`正しい。`, `await していないので catch に入らない。`, `catch には入らない。`, `reject になるだけで全体は止まらない。`],
  ex: `async function init() {
  try {
    await load();
    console.log('OK');
  } catch (e) {
    console.log('エラー');
  }
}`,
  pt: `async 関数のエラーは reject になる。try/catch で受けるなら await を付ける。`
},
]};
