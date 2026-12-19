/* Spring Boot — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'spring', items: [
{
  id: 'spring-001',
  lv: 1,
  q: `Spring で推奨される DI（依存性の注入）の方法は？`,
  opts: [`コンストラクタインジェクション`, `フィールドに {{@Autowired}} を付ける`, `setter インジェクション`, `必要な箇所で {{new}} して自分で生成する`],
  a: 0,
  exp: `DI は、クラスが使う部品（依存オブジェクト）を自分で new せず、外（Spring の DI コンテナ）から渡してもらう仕組みです。

コンストラクタインジェクションにすると、フィールドを {{final}} にでき、依存が必ず揃った状態でしかインスタンスが作られません。テストではコンストラクタにモックを渡すだけで済みます。依存が多すぎることもコンストラクタの引数の多さで気づけます。コンストラクタが 1 つだけなら {{@Autowired}} は省略できます。`,
  why: [`正しい。final にでき、テストもしやすい。`, `動くが final にできず、テストで差し替えにくいので非推奨。`, `任意の依存（なくても動く）に使う程度。`, `DI を使わず密結合になる。`],
  ex: `@Service
@RequiredArgsConstructor           // Lombok: final フィールドのコンストラクタを生成
public class OrderService {
    private final OrderRepository orderRepository;
    private final MailService mailService;
}`,
  pt: `final フィールド ＋ コンストラクタ（Lombok なら {{@RequiredArgsConstructor}}）。`
},
{
  id: 'spring-002',
  lv: 1,
  q: `{{@RestController}} はどのアノテーションの組み合わせと同じ？`,
  opts: [`{{@Controller}} ＋ {{@ResponseBody}}`, `{{@Component}} ＋ {{@Service}}`, `{{@Controller}} ＋ {{@RequestMapping}}`, `{{@Service}} ＋ {{@ResponseBody}}`],
  a: 0,
  exp: `{{@Controller}} のメソッドが返す文字列は、通常**ビュー名**（Thymeleaf のテンプレート名など）として扱われます。

{{@ResponseBody}} を付けると、戻り値がそのまま HTTP レスポンスのボディになり、オブジェクトなら Jackson によって JSON に変換されます。{{@RestController}} はクラスの全メソッドに @ResponseBody を付けたのと同じで、API 用のコントローラで使います。`,
  why: [`正しい。`, `どちらもコントローラではない。`, `@RequestMapping は URL の対応付けで、JSON を返す機能ではない。`, `@Service はビジネスロジック層。`],
  ex: `@Controller
public class PageController {
    @GetMapping("/users")
    public String list(Model model) { return "users/list"; }  // templates/users/list.html
}

@RestController
public class UserApi {
    @GetMapping("/api/users")
    public List<UserDto> list() { return service.findAll(); } // JSON
}`,
  pt: `画面を返す → @Controller、JSON を返す → @RestController。`
},
{
  id: 'spring-003',
  lv: 1,
  q: `{{@Transactional}} を付けたメソッドで、デフォルトでロールバックされるのはどの例外？`,
  opts: [`RuntimeException（非チェック例外）と Error`, `すべての Exception`, `チェック例外だけ`, `どの例外でもロールバックされない`],
  a: 0,
  exp: `Spring のデフォルトでは、**非チェック例外（RuntimeException とその子孫）と Error** が発生したときだけロールバックします。{{IOException}} などのチェック例外ではコミットされてしまいます。

チェック例外でもロールバックしたいときは {{@Transactional(rollbackFor = Exception.class)}} を指定します。また、メソッド内で例外を catch して握りつぶすと、Spring は例外に気づけずコミットされるので注意します。`,
  why: [`正しい。`, `チェック例外はコミットされる。`, `逆。`, `非チェック例外ならロールバックされる。`],
  ex: `@Transactional(rollbackFor = Exception.class)
public void register(UserForm form) throws IOException {
    userRepository.save(...);
    fileService.upload(...);   // IOException でもロールバック
}`,
  pt: `デフォルトは RuntimeException のみロールバック。catch して握りつぶすとコミットされる。`
},
{
  id: 'spring-004',
  lv: 2,
  q: `同じクラスの中から {{@Transactional}} 付きのメソッドを呼んでも、トランザクションが効かない理由は？`,
  code: `@Service
public class UserService {
    public void importAll(List<User> users) {
        for (User u : users) {
            this.save(u);          // ← トランザクションが効かない
        }
    }
    @Transactional
    public void save(User u) { ... }
}`,
  opts: [`プロキシを経由しない {{this}} 呼び出しになるから`, `save が public だから`, `for 文の中で呼んでいるから`, `@Service クラスではトランザクションが使えないから`],
  a: 0,
  exp: `Spring の @Transactional は **AOP（プロキシ）**で実現されています。他の Bean から呼ばれると、本物のオブジェクトの前にいるプロキシが「トランザクション開始 → 本体呼び出し → コミット/ロールバック」を行います。

ところが同じクラス内の {{this.save()}} はプロキシを通らず本体を直接呼ぶので、アノテーションが無視されます。対策は、トランザクションをかけたい処理を**別の Bean（別クラス）に分ける**ことです。同じ理由で private メソッドにも効きません。`,
  why: [`正しい。`, `むしろ public である必要がある。`, `ループは関係ない。`, `@Service はトランザクションを置く典型的な場所。`],
  pt: `@Transactional は「外から呼ばれた public メソッド」にだけ効く。`
},
{
  id: 'spring-005',
  lv: 1,
  q: `{{GET /users/42?sort=name}} で、42 と name を受け取るアノテーションの組み合わせは？`,
  opts: [`42：{{@PathVariable}}、name：{{@RequestParam}}`, `42：{{@RequestParam}}、name：{{@PathVariable}}`, `両方 {{@RequestBody}}`, `両方 {{@RequestHeader}}`],
  a: 0,
  exp: `URL のパスの一部（{{/users/{id}}}）は {{@PathVariable}}、{{?}} 以降のクエリ文字列は {{@RequestParam}} で受け取ります。

JSON のリクエストボディは {{@RequestBody}}、フォーム送信の項目をまとめてオブジェクトで受け取るなら {{@ModelAttribute}}（省略可）を使います。@RequestParam は {{required = false}} や {{defaultValue}} で省略可能にできます。`,
  why: [`正しい。`, `逆。`, `@RequestBody は JSON などのボディ用。GET では普通使わない。`, `@RequestHeader は HTTP ヘッダ用。`],
  ex: `@GetMapping("/users/{id}")
public String detail(@PathVariable Long id,
                     @RequestParam(defaultValue = "id") String sort) { ... }`,
  pt: `パス → @PathVariable、?クエリ → @RequestParam、JSON ボディ → @RequestBody。`
},
{
  id: 'spring-006',
  lv: 1,
  q: `Spring の Bean のデフォルトスコープと、そのとき注意すべきことは？`,
  opts: [`singleton：1 つのインスタンスを共有するので、フィールドにリクエストごとの値を持たせない`, `prototype：毎回生成されるので遅い`, `request：リクエストごとに作られるので何を保持してもよい`, `session：ログインユーザーの情報が自動で入る`],
  a: 0,
  exp: `Bean のデフォルトは **singleton**で、アプリ全体で 1 つのインスタンスが使い回されます。複数のリクエスト（スレッド）が同時に同じ Controller や Service を使うということです。

そのため、フィールドに「今処理しているユーザー ID」などリクエストごとの値を入れると、他の人のリクエストと混ざる重大なバグになります。フィールドは依存する Bean（final）や不変の設定値だけにし、処理中の値はローカル変数や引数で扱います。`,
  why: [`正しい。`, `デフォルトではない。`, `デフォルトではない。`, `デフォルトではなく、自動で入るわけでもない。`],
  pt: `Bean はシングルトン。フィールドに状態を持たせない（ステートレス）。`
},
{
  id: 'spring-007',
  lv: 2,
  q: `JPA で注文一覧を取得したあと、各注文の顧客名を表示するたびに SQL が発行されて遅い。この問題と対策は？`,
  opts: [`N+1 問題／{{JOIN FETCH}} や {{@EntityGraph}} でまとめて取得する`, `デッドロック／インデックスを追加する`, `ファントムリード／分離レベルを SERIALIZABLE にする`, `SQL インジェクション／プレースホルダを使う`],
  a: 0,
  exp: `一覧の取得で 1 回、さらに N 件それぞれの関連（顧客）を取りに N 回、合計 N+1 回の SQL が走る問題です。関連が **LAZY（遅延ロード）**のとき、ループの中で {{order.getCustomer().getName()}} を呼ぶと起きます。

JPQL の {{JOIN FETCH}} や {{@EntityGraph}} で、最初の 1 回の SQL で関連もまとめて取得します。MyBatis なら JOIN した SQL と resultMap（association / collection）で同じことをします。ログに SQL を出して、件数分のクエリが並んでいないか確認するのが早いです。`,
  why: [`正しい。`, `デッドロックはロックの取り合い。`, `ファントムリードは分離レベルの話。`, `セキュリティの話。`],
  ex: `@Query("SELECT o FROM Order o JOIN FETCH o.customer")
List<Order> findAllWithCustomer();

@EntityGraph(attributePaths = "customer")
List<Order> findByStatus(Status status);`,
  pt: `ループ内で関連を触ったら N+1 を疑う。対策は JOIN FETCH。`
},
{
  id: 'spring-008',
  lv: 1,
  q: `フォームの入力チェックで、{{@Valid}} と {{BindingResult}} の正しい使い方は？`,
  opts: [`BindingResult は検証対象の引数の直後に置く`, `BindingResult は引数のどこに置いてもよい`, `@Valid は Service クラスにだけ付ける`, `BindingResult を書くと検証がスキップされる`],
  a: 0,
  exp: `フォームクラスのフィールドに {{@NotBlank}}・{{@Size}}・{{@Email}} などを付け、コントローラの引数に {{@Valid}}（または {{@Validated}}）を付けると検証されます。

結果は直後の {{BindingResult}} に入ります。直後に置かないと、エラー時に例外（BindException 等）が投げられて画面に戻せません。{{result.hasErrors()}} なら入力画面のテンプレート名を返し、Thymeleaf の {{th:errors}} でメッセージを表示するのが定番です。`,
  why: [`正しい。`, `直後でないと機能しない。`, `コントローラの引数に付けるのが基本。`, `検証結果を受け取るためのもの。`],
  ex: `public class UserForm {
    @NotBlank @Size(max = 50) private String name;
    @Email private String email;
}

@PostMapping("/users")
public String create(@Valid @ModelAttribute UserForm form, BindingResult result) {
    if (result.hasErrors()) return "users/new";
    service.create(form);
    return "redirect:/users";
}`,
  pt: `{{@Valid 引数, BindingResult}} の順番はセット。`
},
{
  id: 'spring-009',
  lv: 1,
  q: `Thymeleaf で XSS（スクリプト埋め込み）の危険があるのは？`,
  opts: [`{{th:utext}}`, `{{th:text}}`, `{{th:value}}`, `{{th:if}}`],
  a: 0,
  exp: `{{th:text}} は {{<}} を {{&lt;}} にするなど HTML エスケープしてから出力するので安全です。

{{th:utext}}（unescaped text）はそのまま HTML として出力します。ユーザーが入力した {{<script>}} がそのまま実行されてしまうので、ユーザー入力を utext で出してはいけません。管理者が作った信頼できる HTML だけに使います。`,
  why: [`エスケープしないので危険。`, `エスケープするので安全。`, `属性値もエスケープされる。`, `条件分岐で出力しない。`],
  ex: `<p th:text="\${user.name}">名前</p>      <!-- 安全 -->
<div th:utext="\${notice.html}"></div>    <!-- 信頼できる HTML のみ -->`,
  pt: `基本は th:text。utext はユーザー入力に使わない。`
},
{
  id: 'spring-010',
  lv: 1,
  q: `開発環境と本番環境で DB の接続先などを切り替える仕組みは？`,
  opts: [`プロファイル（{{application-{profile}.yml}} と {{spring.profiles.active}}）`, `{{@Scope("prototype")}}`, `{{@Lazy}}`, `{{@Primary}}`],
  a: 0,
  exp: `{{application.yml}} に共通設定、{{application-dev.yml}}・{{application-prod.yml}} に環境ごとの設定を書き、{{spring.profiles.active=prod}} で有効にするプロファイルを選びます。起動時の引数や環境変数（{{SPRING_PROFILES_ACTIVE}}）でも指定できます。

Bean 単位で切り替えたいときは {{@Profile("dev")}} を付けます。パスワードなどの秘密情報は設定ファイルに直書きせず、環境変数から読むのが安全です。`,
  why: [`正しい。`, `Bean を毎回生成する設定。`, `Bean の生成を遅らせる設定。`, `同じ型の Bean が複数あるとき優先するもの。`],
  ex: `# application-prod.yml
spring:
  datasource:
    url: jdbc:postgresql://db:5432/app
    password: \${DB_PASSWORD}

java -jar app.jar --spring.profiles.active=prod`,
  pt: `環境差分はプロファイル。秘密情報は環境変数で渡す。`
},
{
  id: 'spring-011',
  lv: 1,
  q: `{{@Component}}・{{@Service}}・{{@Repository}} の違いとして正しいのは？`,
  opts: [`@Repository は DB の例外を Spring の DataAccessException に変換する対象になる`, `@Service を付けるだけでトランザクションがかかる`, `@Component を付けたクラスは DI できない`, `3 つは機能も意味も完全に同じ`],
  a: 0,
  exp: `3 つともコンポーネントスキャンで Bean として登録されます。{{@Service}} と {{@Controller}}、{{@Repository}} は {{@Component}} の特殊版で、主に「どの層のクラスか」を示す役割です。

{{@Repository}} には追加で、JDBC や JPA の固有例外を Spring 共通の {{DataAccessException}} に変換する仕組みが適用されます。トランザクションは @Service を付けただけではかからず、{{@Transactional}} が必要です。`,
  why: [`正しい。`, `@Transactional がないとかからない。`, `Bean として登録されるので DI できる。`, `@Repository には例外変換がある。`],
  pt: `役割で使い分ける：@Controller → @Service（業務・トランザクション）→ @Repository（DB）。`
},
{
  id: 'spring-012',
  lv: 1,
  q: `{{@SpringBootApplication}} を付けたクラスのパッケージについて、注意すべきことは？`,
  opts: [`そのクラスと同じパッケージかその配下にある Bean だけがコンポーネントスキャンされる`, `プロジェクト内のすべてのパッケージが必ずスキャンされる`, `パッケージ名は必ず {{com.example}} でなければならない`, `Controller は別のパッケージに置く必要がある`],
  a: 0,
  exp: `{{@SpringBootApplication}} は {{@Configuration}}・{{@EnableAutoConfiguration}}・{{@ComponentScan}} の組み合わせです。@ComponentScan はデフォルトで**付けたクラスのパッケージとその配下**をスキャンします。

メインクラスを {{com.example.app}} に置いたのに Controller を {{com.example.web}} に置くと、Bean が見つからず 404 になったり、DI で「Bean が見つからない」エラーになったりします。メインクラスは一番上のパッケージに置くのが定石です。`,
  why: [`正しい。`, `配下以外はスキャンされない。`, `パッケージ名は自由。`, `配下に置くべき。`],
  pt: `メインクラスは最上位パッケージに置く。配下にないクラスは Bean にならない。`
},
{
  id: 'spring-013',
  lv: 2,
  q: `{{@Bean}} と {{@Component}} の使い分けとして適切なのは？`,
  opts: [`自分で書いたクラスは @Component、ライブラリのクラスを Bean にしたいときは @Configuration クラスの @Bean メソッド`, `@Bean はクラスに、@Component はメソッドに付ける`, `@Component で登録した Bean は DI できない`, `@Bean で登録すると必ず prototype スコープになる`],
  a: 0,
  exp: `{{@Component}}（@Service なども含む）はクラスに付けて、コンポーネントスキャンで自動登録します。自分のソースコードなら付けられます。

ライブラリのクラス（{{RestTemplate}}、{{PasswordEncoder}}、{{ObjectMapper}} の設定など）はソースに注釈を付けられないので、{{@Configuration}} クラスに {{@Bean}} メソッドを書き、生成したインスタンスを Bean として登録します。どちらもデフォルトは singleton です。`,
  why: [`正しい。`, `逆。@Bean はメソッド、@Component はクラスに付ける。`, `DI できる。`, `デフォルトは singleton。`],
  ex: `@Configuration
public class AppConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}`,
  pt: `自作クラス → @Component、外部ライブラリのクラス → @Configuration ＋ @Bean。`
},
{
  id: 'spring-014',
  lv: 1,
  q: `REST API で「作成成功時に 201 Created を返す」書き方として適切なのは？`,
  opts: [`戻り値を {{ResponseEntity}} にして {{ResponseEntity.status(HttpStatus.CREATED).body(dto)}} を返す`, `戻り値の DTO に {{status}} フィールドを追加する`, `{{System.exit(201)}} を呼ぶ`, `{{@GetMapping}} を {{@PostMapping}} に変えるだけで自動で 201 になる`],
  a: 0,
  exp: `{{ResponseEntity}} を使うと、ステータスコード・ヘッダ・ボディを自由に指定できます。何も指定しなければ 200 OK です。

固定のステータスなら {{@ResponseStatus(HttpStatus.CREATED)}} をメソッドに付ける方法もあります。作成時は {{Location}} ヘッダに新しいリソースの URL を入れるのが REST の作法です（{{ResponseEntity.created(uri)}}）。`,
  why: [`正しい。`, `HTTP のステータスにはならない。`, `JVM が終了する。`, `POST でもデフォルトは 200。`],
  ex: `@PostMapping("/api/users")
public ResponseEntity<UserDto> create(@RequestBody @Valid UserRequest req) {
    UserDto dto = service.create(req);
    return ResponseEntity.created(URI.create("/api/users/" + dto.id())).body(dto);
}`,
  pt: `ステータスを変えたいなら ResponseEntity か @ResponseStatus。`
},
{
  id: 'spring-015',
  lv: 1,
  q: `アプリ全体の例外を 1 か所でまとめて処理し、エラー用のレスポンスを返す仕組みは？`,
  opts: [`{{@ControllerAdvice}}（{{@RestControllerAdvice}}）＋ {{@ExceptionHandler}}`, `全 Controller のメソッドに try-catch を書く`, `{{@Transactional}}`, `{{@Async}}`],
  a: 0,
  exp: `{{@RestControllerAdvice}} を付けたクラスに {{@ExceptionHandler(例外クラス.class)}} のメソッドを書くと、どの Controller で発生した例外でもそこで受け取れます。

「見つからない → 404」「入力エラー → 400」「想定外 → 500 とログ出力」のように、例外の種類ごとにステータスとメッセージを統一できます。各 Controller に try-catch を書き散らすより保守しやすくなります。`,
  why: [`正しい。`, `重複が多く、漏れも出る。`, `トランザクション管理用。`, `非同期実行用。`],
  ex: `@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(NotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse notFound(NotFoundException e) {
        return new ErrorResponse(e.getMessage());
    }
}`,
  pt: `共通の例外処理は @ControllerAdvice に集める。`
},
{
  id: 'spring-016',
  lv: 2,
  q: `@Transactional の {{propagation = Propagation.REQUIRES_NEW}} の説明として正しいのは？`,
  opts: [`呼び出し元にトランザクションがあっても一時停止し、新しいトランザクションを開始する`, `呼び出し元のトランザクションに必ず参加する（デフォルト）`, `トランザクションなしで実行する`, `読み取り専用にする`],
  a: 0,
  exp: `伝播属性（propagation）は、トランザクション中のメソッドから別のトランザクションメソッドを呼んだときの動きを決めます。デフォルトの {{REQUIRED}} は、既存のトランザクションがあればそれに参加し、なければ新しく開始します。

{{REQUIRES_NEW}} は常に新しいトランザクションを作るので、呼び出し元がロールバックしても、こちらはコミット済みのまま残ります。「本処理が失敗しても操作ログだけは残したい」といった用途で使います。{{readOnly = true}} は参照系のメソッドに付けて最適化するための別の設定です。`,
  why: [`正しい。`, `それはデフォルトの REQUIRED。`, `それは NOT_SUPPORTED など。`, `それは readOnly 属性。`],
  pt: `デフォルトは REQUIRED（参加）。独立させたいときだけ REQUIRES_NEW。`
},
{
  id: 'spring-017',
  lv: 1,
  q: `MyBatis の Mapper XML で、SQL インジェクションの危険があるのは？`,
  opts: [`{{\${name}}}`, `{{#{name}}}`, `{{<if test="name != null">}}`, `{{resultMap}}`],
  a: 0,
  exp: `{{#{}}} は PreparedStatement のプレースホルダ（{{?}}）に変換され、値は安全にバインドされます。

{{\${}}} は値を**文字列としてそのまま SQL に埋め込む**ので、ユーザー入力を入れると SQL インジェクションになります。ORDER BY の列名など、どうしても動的に変えたい場合は、許可した値（ホワイトリスト）だけを通すようにします。`,
  why: [`文字列をそのまま埋め込むので危険。`, `プレースホルダになるので安全。`, `動的 SQL の条件分岐。`, `結果のマッピング定義。`],
  ex: `<select id="findByName" resultType="User">
  SELECT * FROM users WHERE name = #{name}      <!-- 安全 -->
  ORDER BY \${sortColumn}                        <!-- ホワイトリストで検証してから -->
</select>`,
  pt: `MyBatis は {{#{}}}。{{\${}}} はユーザー入力に使わない。`
},
{
  id: 'spring-018',
  lv: 1,
  q: `フォームを POST で登録したあと {{return "redirect:/users";}} とする理由は？`,
  opts: [`画面をリロードしたときにフォームが再送信（二重登録）されるのを防ぐため（PRG パターン）`, `redirect にしないと DB にコミットされないから`, `POST のレスポンスは HTML を返せないから`, `セッションを破棄するため`],
  a: 0,
  exp: `POST の結果として直接 HTML を返すと、ブラウザの「再読み込み」で同じ POST がもう一度送られ、二重登録の原因になります。

POST → **Redirect**（302）→ GET の流れにする **PRG パターン**なら、最後の画面は GET なのでリロードしても安全です。リダイレクト先にメッセージを渡したいときは {{RedirectAttributes.addFlashAttribute()}} を使います。`,
  why: [`正しい。`, `コミットはトランザクションの終了時に行われる。`, `返せるが、リロード問題が起きる。`, `セッションとは関係ない。`],
  ex: `@PostMapping("/users")
public String create(@Valid UserForm form, BindingResult result, RedirectAttributes ra) {
    if (result.hasErrors()) return "users/new";
    service.create(form);
    ra.addFlashAttribute("message", "登録しました");
    return "redirect:/users";
}`,
  pt: `登録・更新・削除のあとはリダイレクト（PRG）。`
},
{
  id: 'spring-019',
  lv: 1,
  q: `jQuery の Ajax から JSON を POST したとき、Controller で Java オブジェクトとして受け取るアノテーションは？`,
  opts: [`{{@RequestBody}}`, `{{@RequestParam}}`, `{{@PathVariable}}`, `{{@ResponseBody}}`],
  a: 0,
  exp: `{{@RequestBody}} はリクエストボディの JSON を Jackson で Java オブジェクトに変換します。送る側は {{contentType: 'application/json'}} を指定し、{{data: JSON.stringify(obj)}} で JSON 文字列にする必要があります。

{{contentType}} を指定しないと jQuery はフォーム形式（{{application/x-www-form-urlencoded}}）で送るので、@RequestBody では受け取れず 415 エラーになります。逆に {{@ResponseBody}} は戻り値をレスポンスにするためのものです。`,
  why: [`正しい。`, `クエリやフォーム項目用。`, `URL パス用。`, `レスポンス側の注釈。`],
  ex: `$.ajax({
  url: '/api/users', type: 'POST',
  contentType: 'application/json',
  data: JSON.stringify({ name: 'Sato', age: 30 })
});

@PostMapping("/api/users")
public UserDto create(@RequestBody UserRequest req) { ... }`,
  pt: `JSON で受ける → @RequestBody、送る側は contentType と JSON.stringify。`
},
{
  id: 'spring-020',
  lv: 1,
  q: `Spring Security でユーザーのパスワードを DB に保存するとき適切なのは？`,
  opts: [`{{BCryptPasswordEncoder}} などでハッシュ化して保存する`, `平文のまま保存する`, `Base64 でエンコードして保存する`, `AES で暗号化し、鍵をソースコードに書いておく`],
  a: 0,
  exp: `パスワードは元に戻せない**ハッシュ**にして保存します。BCrypt はソルト（ランダム値）を自動で付け、わざと計算を遅くしているので、総当たり攻撃にも強いです。

ログイン時は {{passwordEncoder.matches(入力, 保存値)}} で照合します。Base64 はただの変換ですぐ戻せますし、暗号化も鍵が漏れれば全員分が復元されてしまいます。`,
  why: [`正しい。`, `漏えいしたら即座に悪用される。`, `誰でもデコードできる。`, `鍵が漏れたら全部戻せる。`],
  ex: `String hash = passwordEncoder.encode(rawPassword);   // 保存
boolean ok = passwordEncoder.matches(input, hash);     // 照合`,
  pt: `パスワードは BCrypt でハッシュ化。暗号化や Base64 ではない。`
},
{
  id: 'spring-021',
  lv: 1,
  q: `{{application.yml}} の値をクラスで使う方法として正しいのは？`,
  opts: [`{{@Value("\${app.mail.from}")}} や {{@ConfigurationProperties(prefix = "app.mail")}} を使う`, `{{System.getProperty("application.yml")}} で読む`, `{{new File("application.yml")}} を自分でパースする`, `static フィールドに {{@Autowired}} を付ける`],
  a: 0,
  exp: `単発の値なら {{@Value("\${キー}")}} でフィールドやコンストラクタ引数に注入できます。{{\${キー:デフォルト値}}} でデフォルトも指定できます。

関連する設定が複数あるなら、{{@ConfigurationProperties}} でクラス（record も可）にまとめて受け取ると、型安全で補完も効きます。設定ファイルを自分で読む必要はありません。`,
  why: [`正しい。`, `システムプロパティを読むもので、yml は読めない。`, `Spring がすでに読み込んでいる。`, `static フィールドには注入されない。`],
  ex: `@ConfigurationProperties(prefix = "app.mail")
public record MailProperties(String from, int retry) {}

# application.yml
app:
  mail:
    from: noreply@example.com
    retry: 3`,
  pt: `1 個なら @Value、まとまりなら @ConfigurationProperties。`
},
{
  id: 'spring-022',
  lv: 2,
  q: `同じインターフェースを実装した Bean が 2 つあるとき、DI で起きる問題と対処は？`,
  opts: [`どちらを注入すべきか決められずエラー（NoUniqueBeanDefinitionException）／{{@Primary}} や {{@Qualifier}} で指定する`, `先に作られた方が自動で選ばれるので問題ない`, `両方がリストとして必ず注入される`, `コンパイルエラーになる`],
  a: 0,
  exp: `{{NotificationService}} を実装した {{MailNotification}} と {{SlackNotification}} が両方 Bean だと、{{NotificationService}} 型を注入しようとしたとき候補が 2 つあり、起動時にエラーになります。

デフォルトにしたい方に {{@Primary}} を付けるか、注入する側で {{@Qualifier("Bean名")}} を指定します。なお、{{List<NotificationService>}} 型で受け取れば、全部の実装がリストで注入されます。`,
  why: [`正しい。`, `自動では選ばれず起動エラーになる。`, `List 型で受けたときだけ。`, `起動時（実行時）のエラー。`],
  pt: `同じ型が複数 → @Primary か @Qualifier。`
},
{
  id: 'spring-023',
  lv: 2,
  q: `JPA で、トランザクションが終わったあと（Thymeleaf の描画中など）に LAZY の関連を参照して出る例外は？`,
  opts: [`LazyInitializationException`, `NullPointerException`, `OptimisticLockException`, `DataIntegrityViolationException`],
  a: 0,
  exp: `LAZY な関連は、実際にアクセスした時点で SQL を発行して読み込みます。このとき DB とのつながり（永続化コンテキスト）が必要です。

Service の @Transactional が終わったあとの Controller やテンプレートで初めてアクセスすると、読み込めずに {{LazyInitializationException}} になります。対策は、Service の中で必要なデータを JOIN FETCH などで取得しておくか、DTO に詰め替えて返すことです。（Spring Boot は open-in-view がデフォルト有効で起きにくくなっていますが、無効にすることが推奨される場合も多いです。）`,
  why: [`正しい。`, `null ではなく、読み込めないことによる例外。`, `楽観ロック（@Version）の競合。`, `一意制約違反など。`],
  pt: `必要な関連は Service（トランザクション内）で取得しておく。`
},
]};
