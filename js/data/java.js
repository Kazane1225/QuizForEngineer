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
{
  id: 'java-023',
  lv: 1,
  q: `次のコードを実行すると何が起きる？`,
  code: `Integer bonus = null;   // DB の NULL 許可列から取得した値
int total = 1000 + bonus;`,
  opts: [`{{total}} は 1000 になる`, `{{NullPointerException}} が発生する`, `{{total}} は null になる`, `コンパイルエラーになる`],
  a: 1,
  exp: `{{Integer}} と {{int}} の間は自動で変換されます（オートボクシング / アンボクシング）。{{1000 + bonus}} では {{bonus.intValue()}} が裏で呼ばれるため、{{bonus}} が null だと {{NullPointerException}} になります。

DB の NULL 許可列や、Map の {{get}} で見つからなかった値は {{Integer}} 型で null になりえます。ラッパー型を {{int}} に代入したり計算に使ったりする前に null の扱いを決めておくことが大切です。`,
  why: [`null は 0 として扱われない。`, `正しい。アンボクシング時に null の intValue() を呼んでしまう。`, `int 型の変数に null は入らない。`, `Integer → int の自動変換は文法上許されるので、コンパイルは通る。`],
  ex: `int total = 1000 + (bonus != null ? bonus : 0);
int total2 = 1000 + Objects.requireNonNullElse(bonus, 0);`,
  pt: `ラッパー型（Integer, Long など）は null になりうる。int に変換する前に null を処理する。`
},
{
  id: 'java-024',
  lv: 1,
  q: `出力は？`,
  code: `int done = 3;
int total = 4;
double rate = done / total * 100;
System.out.println(rate);`,
  opts: [`75.0`, `75`, `0.0`, `0`],
  a: 2,
  exp: `{{int}} 同士の割り算は結果も {{int}} になり、小数点以下は切り捨てられます。{{3 / 4}} は 0、{{0 * 100}} も 0 で、それを {{double}} に代入するので {{0.0}} が出力されます。

代入先が {{double}} でも、右辺の計算は int のまま行われる点がポイントです。どちらかを先に {{double}} にしてから割ります。`,
  why: [`3 / 4 の時点で 0 に切り捨てられている。`, `rate は double なので、表示するなら小数点付きになる。`, `正しい。int 同士の割り算で 0 になってから double に変換される。`, `rate は double なので 0.0 と表示される。`],
  ex: `double rate = (double) done / total * 100;   // 75.0
double rate2 = done * 100.0 / total;         // 75.0`,
  pt: `int ÷ int は切り捨て。割る前にどちらかを double にする。`
},
{
  id: 'java-025',
  lv: 2,
  q: `出力は？`,
  code: `int price = 50_000;
int qty = 50_000;
long total = price * qty;
System.out.println(total);`,
  opts: [`2500000000`, `-1794967296`, `{{ArithmeticException}} が発生する`, `コンパイルエラーになる`],
  a: 1,
  exp: `{{int}} の最大値は約 21 億（{{Integer.MAX_VALUE}} = 2147483647）です。{{price * qty}} は **int 同士の計算として行われ**、25 億が int の範囲を超えて**オーバーフロー**し、負の値になります。その結果を long に代入しても元には戻りません。

Java の整数演算はオーバーフローしても例外を投げず、黙っておかしな値になります。片方を先に {{long}} にするか、{{Math.multiplyExact}} を使えば溢れたときに {{ArithmeticException}} で気付けます。`,
  why: [`代入先が long でも、掛け算は int のまま行われる。`, `正しい。int の範囲を超えて折り返した値になる。`, `通常の演算ではオーバーフローしても例外は出ない（Math.multiplyExact なら出る）。`, `int を long に代入するのは問題ない。`],
  ex: `long total = (long) price * qty;            // 2500000000
long total2 = Math.multiplyExact((long) price, qty);
int x = Math.multiplyExact(price, qty);      // ArithmeticException`,
  pt: `int の上限は約 21 億。大きくなりうる計算は先に long にする。`
},
{
  id: 'java-026',
  lv: 2,
  q: `実行時に例外が**発生しない**のはどれ？`,
  opts: [`{{List.of("a", "b").add("c")}}`, `{{Arrays.asList("a", "b").add("c")}}`, `{{Arrays.asList("a", "b").set(0, "z")}}`, `{{List.of("a", null)}}`],
  a: 2,
  exp: `{{List.of()}} は**変更不可**のリストを返し、{{add}} や {{set}} をすると {{UnsupportedOperationException}} になります。また要素に null を入れられず、{{NullPointerException}} になります。

{{Arrays.asList()}} は元の配列をラップした**固定長**のリストです。要素の置き換え（{{set}}）はできますが、サイズが変わる {{add}} や {{remove}} は {{UnsupportedOperationException}} になります。自由に変更したいなら {{new ArrayList<>(...)}} でコピーします。`,
  why: [`List.of は変更不可なので UnsupportedOperationException。`, `Arrays.asList は固定長なので add できない。`, `正しい。サイズが変わらない置き換えはできる。`, `List.of は null を許さないので NullPointerException。`],
  ex: `List<String> list = new ArrayList<>(List.of("a", "b"));
list.add("c");   // OK

// Stream の toList()（Java 16〜）も変更不可
List<String> names = users.stream().map(User::getName).toList();`,
  pt: `{{List.of}} は変更不可・null 不可、{{Arrays.asList}} は固定長。変更したいなら {{new ArrayList<>(...)}}。`
},
{
  id: 'java-027',
  lv: 2,
  q: `次のコードを実行した結果は？`,
  code: `record User(long id, String dept) {}

List<User> users = List.of(new User(1, "dev"), new User(2, "dev"));
Map<String, Long> m = users.stream()
    .collect(Collectors.toMap(User::dept, User::id));`,
  opts: [`キー dev に 2 が入る（後の値で上書き）`, `キー dev に 1 が入る（先の値を優先）`, `{{IllegalStateException}} が発生する`, `コンパイルエラーになる`],
  a: 2,
  exp: `{{Collectors.toMap}} は、同じキーが 2 回出てくると {{IllegalStateException}}（Duplicate key）を投げます。{{Map.put}} のように黙って上書きはしません。

キーが重複しうるときは、第 3 引数に「重複したときにどちらを残すか」を決める関数を渡すか、{{groupingBy}} でリストにまとめます。テストデータではキーが重複せず、本番データで初めて例外になる、というのがよくあるパターンです。なお、値が null の要素があると {{NullPointerException}} になる点にも注意します。`,
  why: [`toMap は勝手に上書きしない。上書きしたいなら第 3 引数で指定する。`, `先勝ちにしたい場合も第 3 引数で指定する必要がある。`, `正しい。キーの重複で例外になる。`, `型は合っているので文法上の問題はない。`],
  ex: `// 後勝ちにする
Map<String, Long> m = users.stream()
    .collect(Collectors.toMap(User::dept, User::id, (a, b) -> b));

// 部署ごとにまとめる
Map<String, List<User>> byDept = users.stream()
    .collect(Collectors.groupingBy(User::dept));`,
  pt: `{{toMap}} はキー重複で例外。重複しうるなら第 3 引数か {{groupingBy}}。`
},
{
  id: 'java-028',
  lv: 1,
  q: `出力は？`,
  code: `List<String> words = List.of("apple", "avocado", "banana", "cherry", "blueberry");
Map<Character, Long> m = words.stream()
    .collect(Collectors.groupingBy(w -> w.charAt(0), Collectors.counting()));
System.out.println(m.get('b'));`,
  opts: [`[banana, blueberry]`, `1`, `null`, `2`],
  a: 3,
  exp: `{{groupingBy}} は、指定した関数の結果（ここでは先頭の 1 文字）をキーにして要素をグループ分けします。第 2 引数を省略すると各グループは {{List}} になりますが、{{Collectors.counting()}} を渡すと件数（{{Long}}）になります。

'b' で始まるのは banana と blueberry なので 2 です。{{groupingBy}} が返す Map は通常 {{HashMap}} で順序は保証されないので、キー順に並べたいときは {{TreeMap::new}} を指定します。`,
  why: [`第 2 引数を省略した場合の値。counting() を指定しているので件数になる。`, `b で始まる単語は 2 つある。`, `'b' のグループは存在する。`, `正しい。`],
  ex: `// 部署ごとの人数（キーの昇順）
Map<String, Long> countByDept = users.stream()
    .collect(Collectors.groupingBy(User::getDept, TreeMap::new, Collectors.counting()));

// 部署ごとの名前一覧
Map<String, List<String>> namesByDept = users.stream()
    .collect(Collectors.groupingBy(User::getDept,
        Collectors.mapping(User::getName, Collectors.toList())));`,
  pt: `{{groupingBy}} = SQL の GROUP BY。第 2 引数で counting / mapping などの集計を指定できる。`
},
{
  id: 'java-029',
  lv: 2,
  q: `{{users}} を「年齢の降順、同じ年齢なら名前の昇順」に並べたい。**意図どおりにならない**のはどれ？（{{getAge()}} は int を返す）`,
  opts: [`{{users.sort(Comparator.comparing(User::getAge, Comparator.reverseOrder()).thenComparing(User::getName))}}`, `{{users.sort(Comparator.comparing(User::getAge).reversed().thenComparing(User::getName))}}`, `{{users.sort(Comparator.comparing(User::getAge).thenComparing(User::getName).reversed())}}`, `{{users.sort(Comparator.comparingInt(User::getAge).reversed().thenComparing(User::getName))}}`],
  a: 2,
  exp: `{{reversed()}} は**それまでに組み立てた Comparator 全体**を逆順にします。{{comparing(年齢).thenComparing(名前).reversed()}} と最後に付けると、年齢だけでなく名前も降順になってしまいます。

年齢だけを逆にしたいなら、年齢の Comparator に {{reversed()}} を付けてから {{thenComparing}} をつなぐか、{{comparing}} の第 2 引数に {{Comparator.reverseOrder()}} を渡します。`,
  why: [`年齢のキーだけ逆順を指定しているので意図どおり。`, `年齢の Comparator だけを反転してから名前をつないでいるので意図どおり。`, `正しい（意図どおりにならない）。最後の reversed() で名前も降順になる。`, `comparingInt でも同じく年齢だけ反転しているので意図どおり。`],
  ex: `users.sort(Comparator.comparing(User::getAge).reversed()
                     .thenComparing(User::getName));

// null を含む項目は nullsLast / nullsFirst で
users.sort(Comparator.comparing(User::getName,
        Comparator.nullsLast(Comparator.naturalOrder())));`,
  pt: `{{reversed()}} はそれまでの条件全体を反転する。付ける位置に注意。`
},
{
  id: 'java-030',
  lv: 1,
  q: `{{enum}} の説明として**誤っている**ものは？`,
  opts: [`enum 同士の比較には {{==}} を使ってよい`, `enum にフィールド・メソッド・コンストラクタを持たせられる`, `{{new}} で新しい定数のインスタンスを作れる`, `{{values()}} で全定数を宣言順に取得できる`],
  a: 2,
  exp: `enum は決まった選択肢（ステータス、区分など）を表す型です。定数は 1 つずつしか存在しないので、{{==}} で比較して問題ありません（null でも NPE にならない）。

コンストラクタは暗黙的に private で、外から {{new}} はできません。フィールドやメソッドを持たせて「表示名」や「コード値」をまとめられます。{{valueOf("XXX")}} は存在しない名前を渡すと {{IllegalArgumentException}} になります。また {{ordinal()}}（宣言順の番号）を DB に保存すると、定数の並びを変えたときに壊れるので、JPA では {{@Enumerated(EnumType.STRING)}} で名前を保存するのが安全です。`,
  why: [`正しい。定数は 1 つずつしか存在しない。`, `正しい。表示名やコード値を持たせるのが定番。`, `誤り。enum のコンストラクタは外から呼べない。`, `正しい。`],
  ex: `public enum Status {
    DRAFT("下書き"), PUBLISHED("公開中");

    private final String label;
    Status(String label) { this.label = label; }
    public String getLabel() { return label; }
}

if (article.getStatus() == Status.PUBLISHED) { ... }`,
  pt: `区分値は文字列や数値ではなく enum で。比較は {{==}}、DB には名前で保存。`
},
{
  id: 'java-031',
  lv: 1,
  q: `出力は？`,
  code: `int rank = 2;
String msg = "";
switch (rank) {
    case 1: msg += "A";
    case 2: msg += "B";
    case 3: msg += "C";
    default: msg += "D";
}
System.out.println(msg);`,
  opts: [`B`, `BC`, `ABCD`, `BCD`],
  a: 3,
  exp: `従来の {{case ラベル:}} 形式の switch では、一致した case から処理が始まり、{{break}} がないと**下の case もそのまま実行**されます（フォールスルー）。rank が 2 なので {{case 2}} から始まり、B・C・D がすべて追加されます。

Java 14 以降はアロー形式（{{case 2 -> ...}}）が使え、こちらはフォールスルーしません。値を返す **switch 式**としても書けるので、新しく書くならアロー形式が安全です。`,
  why: [`break がないので下の case も実行される。`, `default も実行される。`, `case 1 は一致しないので実行されない。`, `正しい。case 2 から下がすべて実行される。`],
  ex: `String label = switch (rank) {
    case 1 -> "A";
    case 2, 3 -> "B";
    default -> "C";
};`,
  pt: `従来の switch は break 忘れでフォールスルー。新しく書くならアロー形式の switch 式。`
},
{
  id: 'java-032',
  lv: 1,
  q: `ファイル読み込みで {{IOException}} を catch したときの対応として、最も適切なのは？`,
  opts: [`何もせずに次の処理へ進む`, `{{e.printStackTrace()}} だけを書く`, `{{log.error("読み込み失敗")}} とメッセージだけログに出して処理を続ける`, `原因の例外 {{e}} を渡して別の例外でラップし、再スローする`],
  a: 3,
  exp: `例外を握りつぶすと、エラーが起きたことに誰も気付けず、後で原因不明の不具合になります。{{printStackTrace()}} や {{System.out}} は標準出力・標準エラーに出るだけで、ログファイルの形式やレベル管理に乗らないため、業務アプリでは使いません。

自分で回復できない例外は、**原因の例外を引数に渡して**ラップし、上位（Spring なら {{@ControllerAdvice}} など）でまとめて処理します。ログに出すときも SLF4J などのロガーの最後の引数に {{e}} を渡せばスタックトレースが記録されます。メッセージだけでは「どこで・なぜ」が分かりません。`,
  why: [`握りつぶすと障害に気付けない。`, `ログ基盤に残らず、処理も続行してしまう。`, `スタックトレースが残らず、失敗したまま処理が続く。`, `正しい。原因を保ったまま上位に知らせられる。`],
  ex: `try {
    return Files.readAllLines(path);
} catch (IOException e) {
    throw new UncheckedIOException("CSV 読み込み失敗: " + path, e);
}

// ログに出す場合は例外を最後の引数に
log.error("CSV 読み込み失敗: {}", path, e);`,
  pt: `例外は握りつぶさない。ラップするときもログに出すときも、原因の {{e}} を必ず渡す。`
},
{
  id: 'java-033',
  lv: 2,
  q: `海外拠点の利用者もいるシステムで、注文が「いつ起きたか」を記録したい。{{LocalDateTime}} についての説明で正しいのは？`,
  opts: [`タイムゾーン情報を持たないので、それだけでは世界のどの瞬間か特定できない`, `内部では常に UTC で値を保持している`, `作成時の実行環境のタイムゾーンを内部に保持している`, `ミリ秒より細かい時刻は扱えない`],
  a: 0,
  exp: `{{LocalDateTime}} は「2026-12-19 10:00」という**カレンダー上の日時だけ**を表し、タイムゾーンやオフセットを持ちません。日本の 10:00 とニューヨークの 10:00 を区別できないので、複数のタイムゾーンが関わる「瞬間」の記録には向きません。

瞬間を表すには {{Instant}}（UTC 基準の時点）、{{OffsetDateTime}}（+09:00 などのオフセット付き）、{{ZonedDateTime}}（Asia/Tokyo などのタイムゾーン付き）を使います。PostgreSQL では {{timestamp}}（タイムゾーンなし）が {{LocalDateTime}}、{{timestamptz}} が {{OffsetDateTime}} に対応します。{{LocalDateTime.now()}} は実行環境のタイムゾーンで現在時刻を求めるので、サーバーの設定によって値が変わる点にも注意します。`,
  why: [`正しい。日時の値だけでタイムゾーンを持たない。`, `UTC という情報も持たない。UTC の時点を表すのは Instant。`, `now() の計算にデフォルトのタイムゾーンを使うが、結果には保持されない。`, `ナノ秒まで扱える。`],
  ex: `Instant now = Instant.now();                               // UTC の時点
ZonedDateTime tokyo = now.atZone(ZoneId.of("Asia/Tokyo"));  // 表示用に変換
LocalDate today = LocalDate.now(ZoneId.of("Asia/Tokyo"));   // ゾーンを明示`,
  pt: `LocalDateTime はタイムゾーンなし。瞬間の記録は Instant / OffsetDateTime、DB は timestamptz。`
},
{
  id: 'java-034',
  lv: 2,
  q: `次のコードについて正しいのは？`,
  code: `static double sum(List<Number> list) { ... }

List<Integer> ints = List.of(1, 2, 3);
sum(ints);`,
  opts: [`問題なく呼び出せる`, `{{sum(ints)}} の行がコンパイルエラーになる`, `実行時に {{ClassCastException}} が発生する`, `実行時に {{UnsupportedOperationException}} が発生する`],
  a: 1,
  exp: `{{Integer}} は {{Number}} のサブクラスですが、**{{List<Integer>}} は {{List<Number>}} のサブタイプではありません**。もし代入できると、{{List<Number>}} として {{Double}} を追加でき、Integer のリストが壊れてしまうためです。

「Number かそのサブクラスのリストなら何でも受け取りたい」ときは、ワイルドカード {{List<? extends Number>}} を使います。この場合、要素を取り出して読むことはできますが、追加はできません。`,
  why: [`ジェネリクスの型は継承関係を引き継がない。`, `正しい。List<Integer> は List<Number> に渡せない。`, `コンパイル時点でエラーになるので実行まで進まない。`, `コンパイル時点でエラーになる。`],
  ex: `static double sum(List<? extends Number> list) {
    double total = 0;
    for (Number n : list) total += n.doubleValue();
    return total;
}
sum(List.of(1, 2, 3));      // OK
sum(List.of(1.5, 2.5));     // OK`,
  pt: `{{List<子>}} は {{List<親>}} ではない。読み取り専用で受けるなら {{? extends 親}}。`
},
{
  id: 'java-035',
  lv: 2,
  q: `出力は？`,
  code: `String[] cols = "a,b,,".split(",");
System.out.println(cols.length);`,
  opts: [`4`, `3`, `2`, `1`],
  a: 2,
  exp: `{{split}} は、結果の**末尾にある空文字列を取り除きます**。"a", "b", "", "" のうち末尾の空文字 2 つが消え、長さは 2 になります（先頭や途中の空文字は残ります）。

CSV のように空の列も数に入れたいときは、第 2 引数に負の数を渡して {{split(",", -1)}} とします。また {{split}} の引数は**正規表現**として解釈されるので、{{.}} や {{|}} で区切るときはエスケープが必要です。`,
  why: [`split(",", -1) なら 4 になる。`, `末尾の空文字はすべて取り除かれる。`, `正しい。末尾の空文字 2 つが取り除かれる。`, `"a" と "b" の 2 つは残る。`],
  ex: `"a,b,,".split(",").length;       // 2
"a,b,,".split(",", -1).length;   // 4
",a".split(",").length;          // 2（先頭の空文字は残る）`,
  pt: `{{split}} は末尾の空文字を捨てる。列数を保ちたいなら {{split(区切り, -1)}}。`
},
{
  id: 'java-036',
  lv: 1,
  q: `{{var}}（Java 10〜）の説明として正しいのは？`,
  opts: [`ローカル変数で使え、型はコンパイル時に右辺から決まる`, `実行時に代入する値によって型が変わる`, `フィールドやメソッドの引数にも使える`, `{{var x = null;}} のように書ける`],
  a: 0,
  exp: `{{var}} は**ローカル変数の型推論**です。右辺からコンパイラが型を決めるだけで、決まった型は変わりません。JavaScript の {{var}} のような動的型付けではありません。

使えるのはローカル変数（for 文の変数を含む。Java 11 以降はラムダの引数にも可）だけで、フィールド・メソッドの引数・戻り値には使えません。右辺から型が分からない {{var x = null;}} や初期化なしの {{var x;}} はコンパイルエラーです。右辺を見れば型が明らかなときに使うと読みやすくなります。`,
  why: [`正しい。`, `型はコンパイル時に決まり、別の型の値は代入できない。`, `ローカル変数専用。`, `null からは型を推論できないのでコンパイルエラー。`],
  ex: `var users = new ArrayList<User>();   // ArrayList<User> に決まる
// users = "abc";                    // コンパイルエラー

for (var entry : map.entrySet()) { ... }`,
  pt: `var は静的型付けのまま型の記述を省くだけ。ローカル変数専用。`
},
{
  id: 'java-037',
  lv: 2,
  q: `時間のかかる処理を複数、並行して実行したい。書き方として適切なのは？`,
  opts: [`処理のたびに {{new Thread(...).start()}} でスレッドを作る`, `{{ExecutorService}} などのスレッドプールに処理を渡し、使い終わったら {{shutdown()}} する`, `{{parallelStream()}} を付ければ、どんな処理でも安全に速くなる`, `{{Thread.sleep()}} で待ち時間を入れて、処理の順番を合わせる`],
  a: 1,
  exp: `スレッドの生成はコストが高く、リクエストごとに作ると数が際限なく増えてメモリを使い果たすおそれがあります。**スレッドプール**（{{ExecutorService}}）で数を制限して再利用するのが基本です。自分で作ったプールは {{shutdown()}} しないとスレッドが残り続けます。

Spring では {{@Async}} や {{ThreadPoolTaskExecutor}} を使うのが一般的です。{{CompletableFuture.supplyAsync}} は Executor を指定しないと共通のプールで実行されるので、I/O 待ちの多い処理には専用の Executor を渡します。{{parallelStream()}} も共通のプールを使い、共有データの更新があると競合します。`,
  why: [`スレッド数が制御できず、作成コストも高い。`, `正しい。数を制限して再利用でき、結果は Future で受け取れる。`, `スレッドセーフでない処理を並列化すると壊れる。小さい処理ではむしろ遅くなることもある。`, `sleep で順序を保証することはできない。待つなら Future の get や join を使う。`],
  ex: `ExecutorService pool = Executors.newFixedThreadPool(4);
try {
    List<Future<Report>> futures = pool.invokeAll(tasks);
    for (Future<Report> f : futures) {
        Report r = f.get();
    }
} finally {
    pool.shutdown();
}`,
  pt: `スレッドは自分で new せずスレッドプールに任せる。作ったプールは shutdown する。`
},
{
  id: 'java-038',
  lv: 2,
  q: `Java には GC（ガベージコレクション）があるが、それでもメモリリークが起きる典型的な例は？`,
  opts: [`メソッド内のローカル変数で大きなリストを作る`, `static な {{Map}} にキャッシュとして追加し続け、削除しない`, `使い終わったローカル変数に null を代入しない`, `ループの中で一時的なオブジェクトを大量に作る`],
  a: 1,
  exp: `GC が回収するのは**どこからも参照されなくなった**オブジェクトだけです。static フィールドはアプリが動いている間ずっと生きているので、そこから参照されているオブジェクトは使い終わっても回収されません。キャッシュのつもりで static な Map に追加し続けると、少しずつメモリを圧迫し、最後は {{OutOfMemoryError}} になります。

ほかにも、スレッドプールで {{ThreadLocal}} を {{remove()}} しない、リスナーを登録したまま解除しない、などが典型例です。キャッシュには上限や有効期限を設けられるライブラリ（Caffeine など）や Spring Cache を使います。`,
  why: [`メソッドを抜ければ参照がなくなり、回収される。`, `正しい。static から参照され続けるので回収されない。`, `ローカル変数はスコープを抜ければ参照が消えるので、null 代入は通常不要。`, `GC の負荷は増えるが、参照がなくなれば回収されるのでリークではない。`],
  pt: `GC は「参照が残っている」ものを回収できない。static なコレクションの溜め込みに注意。`
},
{
  id: 'java-039',
  lv: 1,
  q: `Java プログラムが動く仕組みとして正しいのは？`,
  opts: [`ソースコードは {{javac}} で OS ごとの機械語に直接変換される`, `JDK は実行専用の環境で、コンパイラは含まれない`, `{{javac}} でバイトコード（.class）に変換し、それを JVM が実行する`, `同じ .class ファイルでも OS ごとに再コンパイルが必要`],
  a: 2,
  exp: `Java のソース（.java）は {{javac}} で**バイトコード**（.class）に変換されます。バイトコードは特定の OS に依存せず、各 OS 向けの **JVM**（Java 仮想マシン）が実行します。これが「一度書けばどこでも動く」の仕組みです。JVM は実行中によく使われる部分を機械語に変換して高速化します（JIT コンパイル）。

**JDK** は開発キットで、JVM・標準ライブラリに加えてコンパイラ（javac）などの開発ツールを含みます。JRE は実行に必要な部分だけのセットですが、Java 11 以降は JRE 単体を配布しないベンダーもあり、開発では JDK を入れるのが普通です。`,
  why: [`機械語ではなく、OS に依存しないバイトコードに変換される。`, `JDK はコンパイラなどの開発ツールを含む。`, `正しい。`, `.class は OS に依存しないので、JVM があればそのまま動く。`],
  pt: `.java →（javac）→ .class（バイトコード）→ JVM が実行。JDK は開発ツール込み。`
},
{
  id: 'java-040',
  lv: 1,
  q: `単語の出現回数を数えたい。キーがまだ登録されていない場合も含めて正しく 1 を足せるのは？`,
  code: `Map<String, Integer> counts = new HashMap<>();
for (String w : words) {
    // ここ
}`,
  opts: [`{{counts.put(w, counts.get(w) + 1);}}`, `{{counts.put(w, 1);}}`, `{{counts.get(w)++;}}`, `{{counts.merge(w, 1, Integer::sum);}}`],
  a: 3,
  exp: `{{merge(キー, 値, 関数)}} は、キーがなければ値をそのまま入れ、あれば「既存の値」と「新しい値」を関数でまとめた結果を入れます。カウントや合計に便利です。

{{get}} は未登録のキーに対して null を返すので、{{counts.get(w) + 1}} はアンボクシングで {{NullPointerException}} になります。{{getOrDefault(w, 0) + 1}} と書いても正しく動きます。値がリストのときは {{computeIfAbsent}} が定番です。`,
  why: [`初回は get が null を返し、NullPointerException になる。`, `毎回 1 で上書きされ、数えられない。`, `get の戻り値は変数ではないので ++ できず、コンパイルエラー。`, `正しい。初回は 1、2 回目以降は既存の値 + 1。`],
  ex: `counts.put(w, counts.getOrDefault(w, 0) + 1);

// 値がリストの場合
Map<String, List<User>> byDept = new HashMap<>();
byDept.computeIfAbsent(user.getDept(), k -> new ArrayList<>()).add(user);`,
  pt: `カウントは {{merge}} か {{getOrDefault}}、リストへの追加は {{computeIfAbsent}}。`
},
{
  id: 'java-041',
  lv: 2,
  q: `出力は？`,
  code: `Map<Long, String> names = new HashMap<>();
names.put(1L, "Sato");
System.out.println(names.get(1));
System.out.println(Long.valueOf(1).equals(1));`,
  opts: [`Sato と true`, `null と false`, `Sato と false`, `コンパイルエラーになる`],
  a: 1,
  exp: `{{1}} は {{int}} なので、オートボクシングで {{Integer}} になります。{{Long}} の {{equals}} は「相手も Long か」を確認するので、値が同じでも {{Integer}} とは常に false です。

{{Map.get}} の引数は {{Object}} 型なので、キーの型が違ってもコンパイルエラーにならず、黙って null が返ります。ID を {{Long}} で扱っているのに {{int}} の値で検索して見つからない、というのは実務でよくあるバグです。{{1L}} のように型を合わせます。`,
  why: [`Integer の 1 と Long の 1 は equals で一致しない。`, `正しい。型が違うので一致しない。`, `get でも内部で equals を使うので見つからない。`, `get(Object) と equals(Object) は何でも受け取れるのでコンパイルは通る。`],
  ex: `names.get(1L);                 // "Sato"
names.get((long) intId);       // int の変数なら long に変換
Long.valueOf(1).equals(1L);    // true`,
  pt: `Long と Integer は equals で一致しない。Map のキーや比較では型をそろえる。`
},
]};
