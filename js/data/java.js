/* Java — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'java', items: [
{
  id: 'java-001',
  lv: 1,
  q: `次のコードで、文字列の比較について正しいのは？`,
  code: `String a = new String("hi");
String b = "hi";`,
  opts: [`{{a.equals(b)}} は true、{{a == b}} は false`, `{{a == b}} も {{a.equals(b)}} も true`, `どちらも false`, `コンパイルエラーになる`],
  a: 0,
  exp: `{{==}} は「同じオブジェクトを指しているか（参照の比較）」、{{equals()}} は「中身が同じか（値の比較）」を判定します。

{{"hi"}} というリテラルは文字列プール上の 1 つのオブジェクトを共有しますが、{{new String()}} は必ず別のオブジェクトを作るので {{a == b}} は false です。文字列の比較は常に {{equals}} を使う、が鉄則です。`,
  why: [`中身は同じだが別オブジェクト。`, `リテラル同士なら == が true になることもあるが、new した場合は false。`, `equals は中身を比較するので true。`, `文法上の問題はない。`],
  ex: `if ("admin".equals(role)) { ... }      // role が null でも NPE にならない
if (Objects.equals(a, b)) { ... }      // 両方 null でも安全`,
  pt: `参照型の比較は {{equals}}。null の可能性があるならリテラル側から呼ぶか {{Objects.equals}}。`
},
{
  id: 'java-002',
  lv: 1,
  q: `チェック例外（throws 宣言か catch が必須）はどれ？`,
  opts: [`IOException`, `NullPointerException`, `IllegalArgumentException`, `ArrayIndexOutOfBoundsException`],
  a: 0,
  exp: `Java の例外は大きく 2 種類。{{RuntimeException}} を継承した**非チェック例外**と、それ以外の {{Exception}} の子孫である**チェック例外**です。

チェック例外はファイルや DB など「プログラムの外側の要因で起こりうる失敗」を表し、コンパイラが catch か throws を強制します。非チェック例外は主にプログラムのバグ（null 参照、不正な引数、範囲外アクセス）を表します。`,
  why: [`Exception 直系なのでチェック例外。SQLException も同じ。`, `RuntimeException の子。null のままメソッドを呼ぶと発生。`, `RuntimeException の子。不正な引数を渡したときに投げる。`, `RuntimeException の子。配列の範囲外アクセス。`],
  ex: `try {
    Files.readString(Path.of("a.txt"));
} catch (IOException e) {       // catch しないとコンパイルエラー
    throw new UncheckedIOException(e);
}`,
  pt: `RuntimeException の子孫 = 非チェック（catch 任意）、それ以外 = チェック（catch か throws 必須）。`
},
{
  id: 'java-003',
  lv: 2,
  q: `自作クラスを {{HashMap}} のキーや {{HashSet}} の要素に使うとき、必ずセットでオーバーライドすべきメソッドは？`,
  opts: [`{{equals}} と {{hashCode}}`, `{{toString}} と {{equals}}`, `{{hashCode}} と {{compareTo}}`, `{{clone}} と {{equals}}`],
  a: 0,
  exp: `HashMap はまず {{hashCode()}} でどのバケット（箱）に入れるかを決め、次に {{equals()}} で同じキーかどうかを判定します。

Java には「equals が true なら hashCode も同じ値を返さなければならない」という約束（契約）があります。equals だけ直して hashCode を直さないと、同じ内容のキーで {{get}} しても別の箱を探してしまい、値が取れなくなります。`,
  why: [`HashMap/HashSet が使う 2 つのメソッド。`, `toString は表示用で、Map の動作には関係ない。`, `compareTo は TreeMap など並び替えで使う。`, `clone はコピー用で関係ない。`],
  ex: `// record なら equals / hashCode / toString が自動生成される
public record UserKey(String dept, int no) {}

Map<UserKey, String> m = new HashMap<>();
m.put(new UserKey("dev", 1), "Sato");
m.get(new UserKey("dev", 1));   // "Sato"`,
  pt: `equals を直したら hashCode も直す。IDE の自動生成か record を使うのが確実。`
},
{
  id: 'java-004',
  lv: 1,
  q: `出力は？`,
  code: `List<Integer> list = List.of(1, 2, 3, 4);
System.out.println(
    list.stream()
        .filter(x -> x > 2)
        .map(x -> x * 2)
        .collect(Collectors.toList()));`,
  opts: [`[6, 8]`, `[2, 4, 6, 8]`, `[3, 4]`, `[2, 4]`],
  a: 0,
  exp: `{{filter}} で条件に合う要素（3 と 4）だけを残し、{{map}} で各要素を 2 倍に変換、{{collect}} でリストにまとめます。

Stream は「中間操作（filter, map, sorted など）」と「終端操作（collect, forEach, count など）」に分かれます。中間操作は終端操作を呼ぶまで実行されない**遅延評価**です。`,
  why: [`3, 4 を 2 倍して [6, 8]。`, `filter を無視して全部 2 倍した結果。`, `map を無視した結果。`, `filter の条件を逆にして 2 倍した結果。`],
  ex: `// Java 16 以降は toList() でも書ける（変更不可リスト）
List<String> names = users.stream()
    .filter(u -> u.isActive())
    .map(User::getName)
    .sorted()
    .toList();`,
  pt: `filter = 絞る、map = 変換、collect / toList = まとめる。終端操作がないと何も起きない。`
},
{
  id: 'java-005',
  lv: 1,
  q: `{{ArrayList}} と {{LinkedList}} の比較で正しいのは？`,
  opts: [`インデックス指定の {{get(i)}} は ArrayList が速い`, `どちらも {{get(i)}} の速さは同じ`, `ArrayList はスレッドセーフ`, `LinkedList は要素を重複して持てない`],
  a: 0,
  exp: `ArrayList は内部が配列なので、i 番目に直接アクセスでき O(1) です。LinkedList は要素同士がつながった鎖なので、i 番目まで順にたどる必要があり O(n) です。

LinkedList は先頭や途中への追加・削除が得意ですが、実務ではほとんどの場合 ArrayList で十分です。どちらもスレッドセーフではありません。`,
  why: [`配列なので直接アクセスできる。`, `LinkedList は先頭からたどるので遅い。`, `ArrayList は同期されていない。必要なら CopyOnWriteArrayList など。`, `List はどちらも重複を許す。重複を許さないのは Set。`],
  pt: `迷ったら ArrayList。変数の型は {{List<String> list = new ArrayList<>();}} のようにインターフェースで受ける。`
},
{
  id: 'java-006',
  lv: 1,
  q: `{{final}} の説明として誤っているものは？`,
  opts: [`final を付けた List 変数には要素を追加できない`, `final クラスは継承できない`, `final メソッドはオーバーライドできない`, `final 変数は再代入できない`],
  a: 0,
  exp: `final が禁止するのは**変数への再代入**だけです。参照先のオブジェクトの中身を変えることは禁止しません。

{{final List<String> list = new ArrayList<>();}} でも {{list.add("a")}} はできます。できないのは {{list = new ArrayList<>();}} のような付け替えです。中身ごと変更不可にしたいなら {{List.of()}} や {{Collections.unmodifiableList()}} を使います。`,
  why: [`誤り。add はできる。できないのは再代入。`, `正しい。String クラスも final。`, `正しい。`, `正しい。`],
  ex: `final List<String> list = new ArrayList<>();
list.add("a");                 // OK
// list = new ArrayList<>();  // コンパイルエラー

List<String> fixed = List.of("a", "b");
// fixed.add("c");            // 実行時に UnsupportedOperationException`,
  pt: `final は「変数の付け替え禁止」。中身の不変とは別物。`
},
{
  id: 'java-007',
  lv: 1,
  q: `ループの中で大量に文字列を連結するとき、適切な方法は？`,
  opts: [`{{StringBuilder}} の {{append}} を使う`, `{{+=}} で連結する`, `毎回 {{String.concat}} を呼ぶ`, `毎回 {{new String()}} を作る`],
  a: 0,
  exp: `String は**不変（immutable）**なので、{{+=}} のたびに新しい String オブジェクトが作られ、ループ回数が多いと遅くメモリも無駄になります。

StringBuilder は内部のバッファに追記していくので効率的です。{{StringBuffer}} は同じ機能でスレッドセーフですが、そのぶん遅いので通常は StringBuilder を使います。1 行の {{"a" + b + "c"}} 程度ならコンパイラが最適化するので気にしなくて大丈夫です。`,
  why: [`バッファに追記するので速い。`, `毎回新しい String が作られる。`, `+= と同じく毎回新しい String ができる。`, `無駄にオブジェクトが増えるだけ。`],
  ex: `StringBuilder sb = new StringBuilder();
for (String s : items) {
    sb.append(s).append(",");
}
String csv = sb.toString();

// 区切り文字で連結するだけなら
String csv2 = String.join(",", items);`,
  pt: `ループで連結するなら StringBuilder。区切り連結なら {{String.join}} か {{Collectors.joining}}。`
},
{
  id: 'java-008',
  lv: 1,
  q: `try-with-resources で自動的に {{close()}} されるための条件は？`,
  opts: [`{{AutoCloseable}}（Closeable）を実装している`, `{{Serializable}} を実装している`, `{{finalize}} をオーバーライドしている`, `static メソッドで生成している`],
  a: 0,
  exp: `{{try ( ... )}} の丸カッコの中で宣言したリソースは、ブロックを抜けるときに例外の有無に関わらず自動で close されます。対象は {{AutoCloseable}} を実装したクラスです。

Connection、PreparedStatement、ResultSet、InputStream などはすべて AutoCloseable なので、finally で close を書く必要がなくなり、閉じ忘れを防げます。複数書くと宣言と逆順に閉じられます。`,
  why: [`close 対象になる条件。`, `Serializable は直列化用。`, `finalize は非推奨で関係ない。`, `生成方法は関係ない。`],
  ex: `try (Connection con = ds.getConnection();
     PreparedStatement ps = con.prepareStatement("SELECT * FROM users WHERE id = ?")) {
    ps.setLong(1, id);
    try (ResultSet rs = ps.executeQuery()) { ... }
}   // ここで rs → ps → con の順に close`,
  pt: `close が必要なものは try-with-resources。finally に close を書くのは古い書き方。`
},
{
  id: 'java-009',
  lv: 2,
  q: `{{Optional}} の使い方として推奨されないのは？`,
  opts: [`{{isPresent()}} で確認してから {{get()}} を呼ぶ書き方を多用する`, `戻り値で「値がないかもしれない」ことを表す`, `{{orElseThrow()}} で値がないとき例外にする`, `{{map}} で中身を変換する`],
  a: 0,
  exp: `Optional は「null かもしれない」ことを型で表し、null チェック漏れを防ぐための仕組みです。

{{if (opt.isPresent()) { opt.get() }}} は null チェックとほとんど同じで、Optional の良さが出ません。{{map}}・{{orElse}}・{{orElseThrow}}・{{ifPresent}} を使って書くのが定石です。また、フィールドやメソッド引数に Optional を使うのも非推奨とされています（主に戻り値用）。`,
  why: [`null チェックと同じになり利点が薄い。`, `本来の用途。Spring Data の findById も Optional を返す。`, `見つからないときに例外にする定番の書き方。`, `中身があるときだけ変換できる。`],
  ex: `User user = userRepository.findById(id)
    .orElseThrow(() -> new NotFoundException("user " + id));

String name = userRepository.findById(id)
    .map(User::getName)
    .orElse("ゲスト");`,
  pt: `Optional は戻り値専用。{{get()}} より {{orElseThrow / orElse / map}}。`
},
{
  id: 'java-010',
  lv: 1,
  q: `interface と abstract class の違いとして正しいのは？`,
  opts: [`interface はインスタンスフィールド（状態）を持てない`, `abstract class は複数同時に継承できる`, `interface にはメソッドの実装を一切書けない`, `abstract class はコンストラクタを持てない`],
  a: 0,
  exp: `Java 8 以降、interface にも {{default}} メソッドや {{static}} メソッドで実装を書けるようになりましたが、インスタンスフィールド（状態）は持てません（定数 {{public static final}} のみ）。

クラスの継承（extends）は 1 つだけですが、interface の実装（implements）は複数できます。abstract class は普通のクラスと同じくフィールドもコンストラクタも持てます。`,
  why: [`正しい。持てるのは定数だけ。`, `クラスの継承は単一のみ。`, `default / static メソッドなら書ける。`, `持てる。サブクラスから super() で呼ばれる。`],
  pt: `「〜ができる（能力）」は interface、「共通の状態や処理を持つ親」は abstract class。`
},
{
  id: 'java-011',
  lv: 1,
  q: `オーバーロード（overload）とオーバーライド（override）の説明で正しいのは？`,
  opts: [`オーバーロードは同じ名前で引数が違うメソッドを定義すること`, `オーバーロードは親クラスのメソッドを子で再定義すること`, `オーバーライドは戻り値の型だけを変えたメソッドを作ること`, `オーバーライドには {{static}} メソッドも含まれる`],
  a: 0,
  exp: `**オーバーロード**は同じクラスの中で、同じ名前・違う引数（型や個数）のメソッドを複数定義すること。どれが呼ばれるかはコンパイル時に引数の型で決まります。

**オーバーライド**は親クラス（やインターフェース）のメソッドを、子クラスで同じシグネチャで再定義すること。どれが呼ばれるかは実行時のオブジェクトの型で決まります（ポリモーフィズム）。{{@Override}} を付けると、綴りミスなどをコンパイラが検出してくれます。`,
  why: [`正しい。例：println(int)、println(String)。`, `それはオーバーライドの説明。`, `戻り値だけ違うメソッドは定義できない。`, `static メソッドは「隠蔽」でありオーバーライドではない。`],
  ex: `class Animal { String voice() { return "..."; } }
class Dog extends Animal {
    @Override
    String voice() { return "ワン"; }   // オーバーライド
}
Animal a = new Dog();
a.voice();   // "ワン"（実行時の型で決まる）`,
  pt: `ロード = 引数違いで同名を増やす、ライド = 親のメソッドを上書き。ライドには {{@Override}}。`
},
{
  id: 'java-012',
  lv: 1,
  q: `{{static}} メソッドについて正しいのは？`,
  opts: [`インスタンスを作らずに {{クラス名.メソッド名()}} で呼べる`, `static メソッドの中から {{this}} を使える`, `static メソッドからインスタンスフィールドを直接参照できる`, `static を付けるとスレッドセーフになる`],
  a: 0,
  exp: `static メンバーはクラスそのものに属し、インスタンスごとではありません。そのため static メソッドには「どのインスタンスか」という情報がなく、{{this}} やインスタンスフィールドは使えません。

{{Math.max()}} や {{Integer.parseInt()}} のような、状態を持たないユーティリティ処理に向いています。static フィールドは全インスタンス（全スレッド）で共有されるので、書き換える場合はスレッドセーフに注意が必要です。`,
  why: [`正しい。`, `this はインスタンスを指すので使えない。`, `インスタンスがないので参照できない（コンパイルエラー）。`, `むしろ static フィールドは共有されるので競合に注意が必要。`],
  pt: `static = クラスに 1 つ。this もインスタンスフィールドも使えない。`
},
{
  id: 'java-013',
  lv: 2,
  q: `出力は？`,
  code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);`,
  opts: [`true と false`, `true と true`, `false と false`, `false と true`],
  a: 0,
  exp: `{{Integer}} はオブジェクトなので {{==}} は参照の比較です。ただしオートボクシング（{{Integer.valueOf}}）は **-128〜127 の値をキャッシュ**しているため、その範囲では同じオブジェクトが返り {{==}} が true になります。128 はキャッシュ外なので別オブジェクトになり false です。

「テストでは小さい値で通ったのに本番で ID が大きくなったら壊れた」という典型的なバグの原因です。ラッパー型同士の比較は {{equals}} を使います。`,
  why: [`キャッシュ範囲内は同じオブジェクト、範囲外は別オブジェクト。`, `128 はキャッシュ範囲外。`, `127 はキャッシュされる。`, `逆。`],
  ex: `Long id1 = 1000L, id2 = 1000L;
id1 == id2;          // false（危険）
id1.equals(id2);     // true
Objects.equals(id1, id2); // true（null 安全）`,
  pt: `Integer / Long 同士を {{==}} で比べない。小さい値だけ偶然 true になる。`
},
{
  id: 'java-014',
  lv: 1,
  q: `アクセス修飾子を何も付けない（デフォルト / package-private）メンバーにアクセスできる範囲は？`,
  opts: [`同じパッケージ内のクラスだけ`, `どこからでもアクセスできる`, `同じクラス内だけ`, `サブクラスからだけ`],
  a: 0,
  exp: `アクセス範囲の広い順に {{public}}（どこからでも）→ {{protected}}（同じパッケージ ＋ 別パッケージのサブクラス）→ **修飾子なし**（同じパッケージのみ）→ {{private}}（同じクラスのみ）です。

フィールドは基本 private にして、必要なものだけ getter/setter などで公開する（カプセル化）のが基本です。テストクラスを同じパッケージに置くと、package-private のメソッドをテストから呼べます。`,
  why: [`正しい。`, `それは public。`, `それは private。`, `protected に近いが、protected は同じパッケージからも見える。`],
  pt: `public > protected > なし（パッケージ内）> private。`
},
{
  id: 'java-015',
  lv: 2,
  q: `次のメソッドの戻り値は？`,
  code: `static int test() {
    try {
        return 1;
    } finally {
        System.out.println("finally");
    }
}`,
  opts: [`"finally" が出力されてから 1 が返る`, `1 が返り、"finally" は出力されない`, `コンパイルエラー`, `"finally" が出力され、0 が返る`],
  a: 0,
  exp: `finally ブロックは、try の中で return しても例外が起きても**必ず実行**されます（{{System.exit()}} などを除く）。return の値が決まったあと、メソッドを抜ける前に finally が実行されます。

なお、finally の中で return を書くと try の return や例外を上書きして握りつぶしてしまうので、finally で return するのは避けます。`,
  why: [`正しい。`, `finally は必ず実行される。`, `文法上の問題はない。`, `戻り値は try で決まった 1。`],
  pt: `finally は return があっても実行される。finally の中で return はしない。`
},
{
  id: 'java-016',
  lv: 2,
  q: `拡張 for 文でリストを回しながら {{list.remove(x)}} すると起きやすい例外と、その対策は？`,
  code: `for (String s : list) {
    if (s.isEmpty()) list.remove(s);
}`,
  opts: [`ConcurrentModificationException／{{removeIf}} や Iterator の remove を使う`, `NullPointerException／null チェックを入れる`, `IndexOutOfBoundsException／size() を先に変数に入れる`, `例外は起きないので対策不要`],
  a: 0,
  exp: `拡張 for 文は内部で Iterator を使っています。ループ中にリスト自体を直接変更すると、Iterator が「途中で構造が変わった」ことを検知して {{ConcurrentModificationException}} を投げます（名前に Concurrent とありますが、マルチスレッドでなくても起きます）。

削除したいときは {{list.removeIf(条件)}} を使うか、Iterator を明示的に使って {{it.remove()}} を呼びます。`,
  why: [`正しい。`, `原因は null ではない。`, `インデックスの for 文なら別の不具合（要素の飛ばし）が起きるが、この例では違う。`, `高い確率で例外になる。`],
  ex: `list.removeIf(String::isEmpty);

Iterator<String> it = list.iterator();
while (it.hasNext()) {
    if (it.next().isEmpty()) it.remove();
}`,
  pt: `ループ中の削除は {{removeIf}}。`
},
{
  id: 'java-017',
  lv: 1,
  q: `キーの並び順について正しい組み合わせは？`,
  opts: [`HashMap：順序保証なし／LinkedHashMap：挿入順／TreeMap：キーの昇順`, `HashMap：挿入順／LinkedHashMap：キーの昇順／TreeMap：順序保証なし`, `3 つともキーの昇順`, `3 つとも挿入順`],
  a: 0,
  exp: `{{HashMap}} はハッシュ値で格納するので、取り出す順番は保証されません（たまたま順番どおりに見えることがあるので要注意）。

{{LinkedHashMap}} は挿入した順番を保持し、{{TreeMap}} はキーを自然順序（または Comparator）でソートして保持します。画面に出す順番が大事なときは LinkedHashMap か TreeMap を選びます。Set でも HashSet / LinkedHashSet / TreeSet で同じ関係です。`,
  why: [`正しい。`, `入れ替わっている。`, `昇順なのは TreeMap だけ。`, `挿入順なのは LinkedHashMap だけ。`],
  pt: `順番不要 → HashMap、入れた順 → LinkedHashMap、ソート順 → TreeMap。`
},
{
  id: 'java-018',
  lv: 2,
  q: `出力は？`,
  code: `static void change(StringBuilder sb, int n) {
    sb.append("!");
    n = 100;
    sb = new StringBuilder("new");
}
// 呼び出し側
StringBuilder sb = new StringBuilder("hi");
int n = 1;
change(sb, n);
System.out.println(sb + " " + n);`,
  opts: [`hi! 1`, `new 100`, `hi 1`, `hi! 100`],
  a: 0,
  exp: `Java は常に**値渡し**です。参照型の場合は「参照（アドレス）の値」がコピーされて渡されます。

そのため、メソッド内で {{sb.append()}} のように同じオブジェクトを操作すると呼び出し元にも反映されますが、{{sb = new ...}} のように引数変数を付け替えても呼び出し元の変数には影響しません。int の {{n = 100}} も呼び出し元には影響しません。`,
  why: [`append は反映、付け替えと n の変更は反映されない。`, `引数の付け替えは呼び出し元に影響しない。`, `同じオブジェクトへの append は反映される。`, `プリミティブ型の変更は反映されない。`],
  pt: `Java は値渡し。オブジェクトの「中身の変更」は見えるが、「変数の付け替え」は見えない。`
},
{
  id: 'java-019',
  lv: 2,
  q: `複数スレッドから同時に {{count++}} を実行すると、合計が期待より少なくなることがある。理由と対策は？`,
  code: `private int count = 0;
public void increment() { count++; }`,
  opts: [`{{count++}} は「読む・足す・書く」の 3 手順で不可分ではない／{{AtomicInteger}} や {{synchronized}} を使う`, `int の最大値を超えたため／long にする`, `JIT コンパイラのバグ／JVM を更新する`, `{{++count}} に書き換えれば解決する`],
  a: 0,
  exp: `{{count++}} は 1 行ですが、実際は「値を読む → 1 足す → 書き戻す」の 3 ステップです。2 つのスレッドが同じ値を同時に読むと、両方が同じ値に +1 して書き戻し、1 回分が失われます（競合状態 / レースコンディション）。

{{AtomicInteger.incrementAndGet()}} を使うか、{{synchronized}} で排他制御します。Spring の Bean は基本シングルトンで複数リクエストから同時に呼ばれるので、フィールドに可変の状態を持たせるときは特に注意が必要です。`,
  why: [`正しい。`, `少なくなる原因はオーバーフローではない。`, `仕様どおりの動作。`, `前置でも後置でも不可分ではない。`],
  ex: `private final AtomicInteger count = new AtomicInteger();
public void increment() { count.incrementAndGet(); }

// または
public synchronized void increment() { count++; }`,
  pt: `共有する可変データは Atomic 系・synchronized・ConcurrentHashMap で守る。`
},
{
  id: 'java-020',
  lv: 1,
  q: `次のコードを実行したあと、{{date}} の値は？`,
  code: `LocalDate date = LocalDate.of(2026, 12, 18);
date.plusDays(1);
System.out.println(date);`,
  opts: [`2026-12-18`, `2026-12-19`, `コンパイルエラー`, `実行時例外`],
  a: 0,
  exp: `{{LocalDate}} や {{LocalDateTime}}、{{BigDecimal}}、{{String}} は**不変（immutable）**クラスです。{{plusDays}} は元のオブジェクトを変えず、新しいオブジェクトを返します。

戻り値を受け取らないと何も変わりません。{{date = date.plusDays(1);}} と書きます。古い {{Date}} / {{Calendar}} は可変でスレッドセーフでもないので、新しいコードでは {{java.time}} パッケージを使います。`,
  why: [`戻り値を捨てているので変わらない。`, `戻り値を代入していれば 19 日になる。`, `戻り値を無視しても文法上は問題ない。`, `例外は起きない。`],
  ex: `date = date.plusDays(1);                  // 2026-12-19
BigDecimal total = BigDecimal.ZERO;
total = total.add(price);                 // BigDecimal も同じ`,
  pt: `不変クラスのメソッドは「新しいオブジェクトを返す」。戻り値を受け取る。`
},
{
  id: 'java-021',
  lv: 1,
  q: `金額計算に {{double}} ではなく {{BigDecimal}} を使う理由は？`,
  code: `System.out.println(0.1 + 0.2);  // 0.30000000000000004`,
  opts: [`double は 2 進数の浮動小数点で、0.1 などを正確に表せず誤差が出るから`, `double は 32 ビットしかないから`, `double は負の値を扱えないから`, `BigDecimal の方が計算が速いから`],
  a: 0,
  exp: `double / float は 2 進数の浮動小数点数なので、10 進数の 0.1 を正確に表せず、わずかな誤差が出ます。金額や数量など、誤差が許されない計算には {{BigDecimal}} を使います。

BigDecimal は**文字列から生成**するのがポイントです。{{new BigDecimal(0.1)}} は double の誤差ごと取り込んでしまいます。比較は {{equals}} だとスケール（小数点以下の桁数）まで比べるので、値だけ比べるなら {{compareTo}} を使います。DB の numeric 型とも対応します。`,
  why: [`正しい。`, `double は 64 ビット。float が 32 ビット。`, `負の値も扱える。`, `BigDecimal の方が遅いが、正確さを優先する。`],
  ex: `BigDecimal price = new BigDecimal("0.1");   // 文字列から
BigDecimal sum = price.add(new BigDecimal("0.2"));  // 0.3
sum.compareTo(new BigDecimal("0.30")) == 0;   // true
sum.equals(new BigDecimal("0.30"));           // false（スケール違い）
BigDecimal tax = sum.multiply(new BigDecimal("1.10")).setScale(0, RoundingMode.DOWN);`,
  pt: `お金は BigDecimal。生成は文字列から、比較は {{compareTo}}。`
},
{
  id: 'java-022',
  lv: 1,
  q: `{{record}}（Java 16〜）の説明として正しいのは？`,
  code: `public record User(Long id, String name) {}`,
  opts: [`コンストラクタ・アクセサ・equals・hashCode・toString が自動で作られる不変のデータクラス`, `フィールドに setter が自動生成される`, `他のクラスを extends して継承できる`, `インスタンスを生成できない定数専用の型`],
  a: 0,
  exp: `record はデータを運ぶためのクラスを短く書く仕組みです。フィールドはすべて {{private final}} になり、全項目のコンストラクタ、アクセサ（{{user.name()}} のように get が付かない）、equals / hashCode / toString が自動生成されます。

不変なので setter はありません。暗黙的に {{java.lang.Record}} を継承しているので extends はできませんが、interface の実装はできます。DTO やレスポンス用のクラスに便利です。`,
  why: [`正しい。`, `不変なので setter はない。`, `継承はできない（interface の実装は可）。`, `それは enum に近い説明。`],
  ex: `User u = new User(1L, "Sato");
u.name();         // "Sato"（getName ではない）
u.equals(new User(1L, "Sato"));  // true`,
  pt: `record = 不変の DTO を 1 行で。アクセサは {{name()}} 形式。`
},
]};
