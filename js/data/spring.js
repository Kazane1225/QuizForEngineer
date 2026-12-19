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
{
  id: 'spring-024',
  lv: 1,
  q: `フォームの「名前」欄が空欄や空白だけのとき、入力エラーにしたい。フィールドに付けるアノテーションは？`,
  opts: [`{{@NotNull}}`, `{{@NotBlank}}`, `{{@NotEmpty}}`, `{{@Size(max = 50)}}`],
  a: 1,
  exp: `3 つの違いは「どこまでを空とみなすか」です。

- {{@NotNull}}：null だけエラー。空文字 {{""}} は通る
- {{@NotEmpty}}：null と長さ 0 がエラー。空白だけの {{" "}} は通る
- {{@NotBlank}}：null、空文字、空白だけの文字列がエラー

画面のテキスト欄を空のまま送信すると、String には null ではなく**空文字**が入ることが多いため、{{@NotNull}} では入力チェックになりません。文字列の必須チェックには {{@NotBlank}} を使います。{{@NotEmpty}} はリストなどのコレクションが空でないことの確認にも使えます。`,
  why: [`空文字が通ってしまう。`, `正しい。空白だけの入力もエラーにできる。`, `空白だけの文字列は通ってしまう。`, `長さの上限チェックで、空欄はエラーにならない。`],
  ex: `public class UserForm {
    @NotBlank                 // 文字列の必須チェック
    private String name;

    @NotNull                  // 数値や日付の必須チェック
    private Integer age;

    @NotEmpty                 // 1 件以上選ぶ
    private List<String> roles;
}`,
  pt: `文字列の必須は @NotBlank。@NotNull は空文字を通す。`
},
{
  id: 'spring-025',
  lv: 1,
  q: `検索や一覧表示など、参照だけを行う Service メソッドに {{@Transactional(readOnly = true)}} を付ける意味は？`,
  opts: [`SELECT の結果がキャッシュされ、2 回目以降は DB にアクセスしなくなる`, `トランザクションが張られなくなり、処理が速くなる`, `参照専用であることを示し、JPA の変更検知を省くなどの最適化に使われる`, `メソッド内で INSERT を書くとコンパイルエラーになる`],
  a: 2,
  exp: `{{readOnly = true}} は「このトランザクションでは更新しない」という宣言です。トランザクション自体はきちんと開始されます。

JPA（Hibernate）では、読み込んだエンティティの変更検知（コミット時に変更を探して UPDATE する処理）を省けるため、大量のデータを読むときに無駄が減ります。また、読む側の意図がコードから分かるようにもなります。

よく使われる形は、クラスに {{@Transactional(readOnly = true)}} を付け、更新するメソッドだけに {{@Transactional}} を付け直す書き方です。`,
  why: [`キャッシュの機能ではない。`, `トランザクションは開始される。`, `正しい。`, `実行時の最適化のヒントで、コンパイル時のチェックはない。`],
  ex: `@Service
@Transactional(readOnly = true)      // 基本は参照専用
public class UserService {
    public List<User> search(String name) { ... }

    @Transactional                    // 更新するメソッドだけ上書き
    public void update(UserForm form) { ... }
}`,
  pt: `参照系は readOnly = true。更新するメソッドだけ @Transactional を付け直す。`
},
{
  id: 'spring-026',
  lv: 1,
  q: `例外を catch したときのログ出力として、最も適切なのは？（{{log}} は SLF4J の Logger）`,
  opts: [`{{e.printStackTrace();}}`, `{{log.error("登録失敗 id=" + id + " " + e.getMessage());}}`, `{{System.out.println("登録失敗");}}`, `{{log.error("登録失敗 id={}", id, e);}}`],
  a: 3,
  exp: `SLF4J では、メッセージ中の {}（プレースホルダ）に後ろの引数が順に入ります。最後の引数に例外オブジェクトを渡すと、**スタックトレースも含めて**ログに出力されます。

{{e.getMessage()}} だけでは、どこで発生したかが分からず調査できません。{{printStackTrace()}} や {{System.out}} はログファイルの設定（出力先・レベル・日時）が効かず、本番では見落とされます。

また、プレースホルダを使うと、出力しないレベル（DEBUG など）のときに文字列の連結が行われないので無駄がありません。`,
  why: [`ログの仕組みを通らず、出力先やレベルを管理できない。`, `メッセージだけでスタックトレースが残らない。`, `ログの仕組みを通らず、例外の情報もない。`, `正しい。最後の引数の例外はスタックトレースとして出力される。`],
  ex: `@Slf4j   // Lombok: private static final Logger log を生成
@Service
public class UserService {
    public void register(UserForm form) {
        log.debug("register start name={}", form.getName());
        try {
            ...
        } catch (DataAccessException e) {
            log.error("登録失敗 name={}", form.getName(), e);  // e は最後に
            throw e;
        }
    }
}`,
  pt: `ログは {} プレースホルダで書き、例外は最後の引数に渡してスタックトレースを残す。`
},
{
  id: 'spring-027',
  lv: 2,
  q: `Controller のテストで、Service はモックにして「URL・入力チェック・返すビューや JSON」だけを確かめたい。適した書き方は？`,
  opts: [`{{@DataJpaTest}} を付ける`, `{{@SpringBootTest}} でないと Controller はテストできない`, `テストクラスに {{@Transactional}} を付ける`, `{{@WebMvcTest}} を付け、Service を {{@MockitoBean}} で差し替える`],
  a: 3,
  exp: `Spring Boot には、必要な部分だけを起動する**スライステスト**があります。

- {{@WebMvcTest}}：Controller や {{@ControllerAdvice}} など MVC 部分だけを起動する。{{MockMvc}} でリクエストを送って確認する
- {{@DataJpaTest}}：JPA のリポジトリまわりだけを起動する。各テストはデフォルトでロールバックされる
- {{@SpringBootTest}}：アプリ全体を起動する。結合テスト向けで起動は重い

{{@WebMvcTest}} では Service は Bean として作られないので、{{@MockitoBean}} でモックを登録します（Spring Boot 3.4 より前は {{@MockBean}}）。`,
  why: [`JPA 部分だけを起動するテストで、Controller は対象外。`, `@SpringBootTest でもできるが、全体を起動するので重い。スライステストで十分。`, `DB の変更をロールバックする設定で、Controller だけを起動する機能ではない。`, `正しい。`],
  ex: `@WebMvcTest(UserController.class)
class UserControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean UserService userService;   // 3.4 より前は @MockBean

    @Test
    void 名前が空なら入力画面に戻る() throws Exception {
        mockMvc.perform(post("/users").param("name", ""))
               .andExpect(view().name("users/new"));
    }
}`,
  pt: `Controller → @WebMvcTest、リポジトリ → @DataJpaTest、全体 → @SpringBootTest。`
},
{
  id: 'spring-028',
  lv: 1,
  q: `Spring Data JPA のリポジトリに次のメソッドを宣言した。実行される検索は？`,
  code: `public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findByNameContainingOrderByIdDesc(String name);
}`,
  opts: [`name が引数と完全一致する行を、id の昇順で取得`, `name に引数の文字列を含む行を、id の降順で取得`, `実装クラスを自分で書かないと実行時エラーになる`, `{{@Query}} を付けないと SQL が作られない`],
  a: 1,
  exp: `Spring Data は**メソッド名からクエリを自動生成**します（派生クエリ）。{{findBy}} の後ろに条件となるフィールド名を書き、{{And}}・{{Or}} でつなぎます。

{{Containing}} は部分一致（LIKE '%値%'）、{{OrderByIdDesc}} は id の降順です。他にも {{StartingWith}}（前方一致）、{{Between}}、{{IsNull}}、{{In}} などが使えます。

フィールド名を間違えると起動時にエラーになるので早めに気づけます。条件が複雑になってメソッド名が長くなりすぎるときは、{{@Query}} で JPQL を書く方が読みやすくなります。`,
  why: [`完全一致は findByName、降順は Desc。`, `正しい。`, `実装はインターフェースから自動で作られる。`, `メソッド名から自動生成される。`],
  ex: `Optional<User> findByEmail(String email);                  // WHERE email = ?
List<User> findByStatusAndAgeGreaterThan(Status s, int age); // AND age > ?
long countByStatus(Status s);                               // 件数
boolean existsByEmail(String email);                        // 存在チェック`,
  pt: `findBy＋フィールド名＋条件キーワードで検索が作れる。長すぎたら @Query。`
},
{
  id: 'spring-029',
  lv: 1,
  q: `Spring Data で {{repository.findAll(PageRequest.of(1, 20))}} を実行したとき、取得されるのは？`,
  opts: [`21〜40 件目`, `1〜20 件目`, `1 件目から 20 件目までを 1 件ずつ`, `20 件目だけ`],
  a: 0,
  exp: `{{PageRequest.of(ページ番号, 件数)}} の**ページ番号は 0 始まり**です。{{of(0, 20)}} が 1〜20 件目、{{of(1, 20)}} が 21〜40 件目になります。

戻り値の {{Page}} には、そのページのデータ（{{getContent()}}）に加えて、全件数（{{getTotalElements()}}）や総ページ数（{{getTotalPages()}}）が入っています。全件数を求めるために COUNT のクエリも発行されます。

Controller の引数に {{Pageable}} を書くと、{{?page=1&size=20&sort=id,desc}} のようなクエリパラメータから自動で作られます。画面の「1 ページ目」と番号がずれやすいので注意します。`,
  why: [`正しい。ページ番号は 0 始まり。`, `それは PageRequest.of(0, 20)。`, `1 回のクエリでまとめて取得する。`, `20 は 1 ページの件数。`],
  ex: `public interface UserRepository extends JpaRepository<User, Long> {
    Page<User> findByStatus(Status status, Pageable pageable);
}

@GetMapping("/users")
public String list(@PageableDefault(size = 20, sort = "id") Pageable pageable, Model model) {
    model.addAttribute("page", userRepository.findByStatus(Status.ACTIVE, pageable));
    return "users/list";
}`,
  pt: `ページ番号は 0 始まり。Page には全件数・総ページ数も入る。`
},
{
  id: 'spring-030',
  lv: 1,
  q: `MyBatis で {{SELECT id, user_name FROM users}} の結果を {{User}} クラス（フィールド名は {{userName}}）で受け取ったら、{{userName}} だけが {{null}} になった。Spring Boot での一般的な対処は？`,
  opts: [`User のフィールド名を {{user_name}} に変えるしかない`, `{{resultType}} を {{map}} にすれば、User に自動で変換される`, `User のフィールドに JPA の {{@Column(name = "user_name")}} を付ける`, `{{application.properties}} に {{mybatis.configuration.map-underscore-to-camel-case=true}} を設定する`],
  a: 3,
  exp: `MyBatis は、検索結果の**列名と同じ名前のプロパティ**に値を入れます（自動マッピング）。デフォルトでは {{user_name}} と {{userName}} は別の名前として扱われるので、値が入らず {{null}} のままになります。エラーにならないので気づきにくい不具合です。

{{map-underscore-to-camel-case}}（mapUnderscoreToCamelCase）を {{true}} にすると、{{user_name}} → {{userName}} のように、スネークケースの列名をキャメルケースのプロパティに自動で対応付けます。DB はスネークケース、Java はキャメルケースという一般的な命名のままで済むので、最初に設定しておくのが定番です。

ほかに、SQL で {{user_name AS userName}} と別名を付ける方法や、{{<resultMap>}} で列とプロパティを明示的に対応付ける方法もあります。`,
  why: [`設定や別名で対応できる。Java の命名規則に反する名前にする必要はない。`, `map では列名がそのままキーになるだけで、User には変換されない。`, `@Column は JPA のアノテーションで、MyBatis のマッピングには使われない。`, `正しい。`],
  ex: `# application.properties
mybatis.configuration.map-underscore-to-camel-case=true

<!-- または SQL で別名を付ける -->
<select id="findAll" resultType="User">
  SELECT id, user_name AS userName FROM users
</select>`,
  pt: `MyBatis で一部の項目だけ null → 列名とプロパティ名のずれを疑う。map-underscore-to-camel-case を有効に。`
},
{
  id: 'spring-031',
  lv: 1,
  q: `Spring Security でログイン中のユーザー情報を Controller で使いたい。適切な方法は？`,
  opts: [`画面の hidden 項目でユーザー ID を送ってもらう`, `メソッドの引数に {{@AuthenticationPrincipal}} を付けて受け取る`, `ログイン時に Service のフィールドへ保存しておく`, `{{@RequestParam("loginUser")}} で受け取る`],
  a: 1,
  exp: `ログイン中のユーザーは Spring Security が管理しています。Controller の引数に {{@AuthenticationPrincipal}} を付けると、ログイン時に作られたユーザー情報（{{UserDetails}} の実装など）を受け取れます。Controller 以外では {{SecurityContextHolder}} からも取得できます。

hidden 項目やリクエストパラメータの値は、ブラウザの開発者ツールで簡単に書き換えられるので、「誰が操作しているか」の判断に使ってはいけません。Service は singleton なので、フィールドに保存すると他のユーザーの情報と混ざります。`,
  why: [`利用者が書き換えられるので、なりすましができてしまう。`, `正しい。`, `Bean は singleton なので、他のユーザーと値が混ざる。`, `リクエストパラメータなので書き換えられる。`],
  ex: `@GetMapping("/mypage")
public String mypage(@AuthenticationPrincipal LoginUser loginUser, Model model) {
    model.addAttribute("orders", orderService.findByUserId(loginUser.getId()));
    return "mypage";
}`,
  pt: `ログインユーザーは @AuthenticationPrincipal で取る。画面から送られた ID は信用しない。`
},
{
  id: 'spring-032',
  lv: 1,
  q: `次の 3 か所でポート番号を指定して起動した。実際に使われるポートは？`,
  code: `# application.yml
server:
  port: 8080

# 環境変数
SERVER_PORT=9090

# 起動コマンド
java -jar app.jar --server.port=7070`,
  opts: [`8080`, `9090`, `7070`, `設定が重複しているので起動エラーになる`],
  a: 2,
  exp: `Spring Boot は複数の場所から設定を読み、同じキーがあれば**優先度の高い方**を使います。主な順番は次のとおりです（上ほど強い）。

1. コマンドライン引数（{{--server.port=7070}}）
2. OS の環境変数（{{SERVER_PORT}}）
3. jar の外に置いた {{application.yml}}
4. jar の中の {{application-{profile}.yml}}
5. jar の中の {{application.yml}}

環境変数は {{server.port}} → {{SERVER_PORT}} のように、ドットを {{_}} にして大文字にした名前で指定できます。この仕組みのおかげで、jar を作り直さずに環境ごとの値を外から差し替えられます。`,
  why: [`application.yml は優先度が低く、上書きされる。`, `環境変数より、コマンドライン引数の方が強い。`, `正しい。`, `重複はエラーにならず、優先度の高い値が使われる。`],
  pt: `設定はコマンドライン引数 > 環境変数 > application.yml の順に強い。`
},
{
  id: 'spring-033',
  lv: 2,
  q: `メール送信を非同期にしようとしたが、画面の応答がメール送信を待ってしまう。原因として考えられるのは？`,
  code: `@Service
public class UserService {
    public void register(UserForm form) {
        userRepository.save(...);
        this.sendWelcomeMail(form.getEmail());
    }

    @Async
    public void sendWelcomeMail(String to) { ... }
}`,
  opts: [`{{@EnableAsync}} がない、または同じクラスの中から {{this}} で呼んでいる`, `sendWelcomeMail の戻り値が void だから`, `sendWelcomeMail が public だから`, `{{@Service}} のクラスには {{@Async}} が使えないから`],
  a: 0,
  exp: `{{@Async}} も {{@Transactional}} と同じく**プロキシ**で実現されています。プロキシが別スレッドで実行するように切り替えるので、次の場合は効かず普通に同期実行されます。

- 設定クラスに {{@EnableAsync}} がない
- 同じクラスの中から {{this.メソッド()}} で呼んでいる（プロキシを通らない）
- private メソッドに付けている

対策は、非同期にしたい処理を**別の Bean**（例：{{MailService}}）に分けて、そちらを呼ぶことです。戻り値は void か {{CompletableFuture}} にします。`,
  why: [`正しい。`, `void は @Async で使える戻り値。`, `public であることは問題ない（効かないのは private の場合）。`, `@Service のメソッドにも使える。`],
  ex: `@Configuration
@EnableAsync
public class AsyncConfig {}

@Service
public class MailService {
    @Async
    public void sendWelcomeMail(String to) { ... }
}

// UserService からは mailService.sendWelcomeMail(...) と呼ぶ`,
  pt: `@Async は @EnableAsync ＋ 別の Bean から呼ぶ。this 呼び出しでは効かない。`
},
{
  id: 'spring-034',
  lv: 1,
  q: `{{@Scheduled(cron = "0 0 3 * * *")}} を付けたメソッドが実行されるタイミングは？`,
  opts: [`毎時 3 分`, `毎月 3 日の 0 時`, `3 秒ごと`, `毎日 3 時 0 分 0 秒`],
  a: 3,
  exp: `Spring の cron 式は **6 つの項目**で、左から「秒 分 時 日 月 曜日」です。Linux の crontab（5 項目・分から始まる）と違い、先頭が秒なので注意します。

{{"0 0 3 * * *"}} は「0 秒・0 分・3 時・毎日・毎月・全曜日」で、毎日 3:00:00 に実行されます。

{{@Scheduled}} を動かすには設定クラスに {{@EnableScheduling}} が必要です。また、Spring Boot のデフォルトではスケジュール実行用のスレッドが 1 つなので、時間のかかる処理があると他のスケジュールが遅れます。サーバーを複数台で動かすと、各サーバーで同時に実行される点にも気をつけます。`,
  why: [`それは "0 3 * * * *"。`, `それは "0 0 0 3 * *"。`, `それは fixedRate = 3000 など。`, `正しい。`],
  ex: `@Configuration
@EnableScheduling
public class SchedulingConfig {}

@Component
public class DailyBatch {
    @Scheduled(cron = "0 0 3 * * *", zone = "Asia/Tokyo")
    public void run() { ... }
}`,
  pt: `Spring の cron は「秒 分 時 日 月 曜日」の 6 項目。@EnableScheduling を忘れない。`
},
{
  id: 'spring-035',
  lv: 2,
  q: `Spring Boot Actuator で、本番環境に {{management.endpoints.web.exposure.include=*}} を設定する危険は？`,
  opts: [`{{/actuator/health}} が使えなくなる`, `ヒープダンプなど、内部情報を取得・操作できるエンドポイントまで外部に公開される`, `アプリが起動しなくなる`, `参照するだけなので特に危険はない`],
  a: 1,
  exp: `Actuator は、アプリの状態を確認するための仕組みです。デフォルトで HTTP に公開されるのは {{/actuator/health}} など最小限だけです。

{{include=*}} にすると全エンドポイントが公開されます。{{heapdump}} はメモリの中身をそのままダウンロードでき、パスワードや個人情報が含まれることがあります。{{loggers}} はログレベルを外から変更でき、{{env}} や {{configprops}} からは設定の構成が分かります。

本番では必要なもの（{{health}}・{{info}} など）だけを公開し、それ以外は Spring Security で保護するか、別のポート（{{management.server.port}}）にして外部から届かないようにします。`,
  why: [`health も含めて公開される。`, `正しい。`, `起動はできる。`, `メモリの中身の取得やログレベルの変更など、危険な操作も含まれる。`],
  ex: `# application-prod.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info`,
  pt: `Actuator は必要なエンドポイントだけ公開する。本番で * は使わない。`
},
{
  id: 'spring-036',
  lv: 2,
  q: `日付の形式を変えるため、自分で {{ObjectMapper}} の {{@Bean}} を定義した。Spring Boot の自動設定の ObjectMapper はどうなる？`,
  opts: [`自動設定の Bean が優先され、自分の Bean は無視される`, `同じ型が 2 つになり、起動時に NoUniqueBeanDefinitionException になる`, `自動設定の Bean は作られず、自分で定義した Bean が使われる`, `両方の設定が自動でマージされる`],
  a: 2,
  exp: `Spring Boot の**自動設定（Auto-configuration）**は、クラスパスにあるライブラリを見て、よく使う Bean を自動で用意する仕組みです。多くは {{@ConditionalOnMissingBean}} で「同じ型の Bean がまだなければ作る」と条件が付いています。

そのため、自分で Bean を定義すると自動設定は**身を引き**、自分の Bean が使われます。ただし {{new ObjectMapper()}} で作ると、{{application.yml}} の {{spring.jackson.*}} の設定や、Java 8 の日付型などの自動登録が効かなくなることがあります。

少し変えたいだけなら、Bean を丸ごと置き換えるより、まず設定プロパティ（{{spring.jackson.*}}）や用意されたカスタマイズ用の仕組みで済まないかを調べます。`,
  why: [`逆。自分で定義した Bean があれば自動設定は作られない。`, `自動設定側が作られないので、重複しない。`, `正しい。`, `マージはされない。置き換わる。`],
  ex: `# 多くの場合、設定プロパティで足りる
spring:
  jackson:
    date-format: yyyy-MM-dd HH:mm:ss
    time-zone: Asia/Tokyo`,
  pt: `自動設定は「自分で Bean を定義していなければ作る」。定義すると置き換わる。`
},
{
  id: 'spring-037',
  lv: 2,
  q: `次のコードで、{{pointService.add()}} が RuntimeException を投げた。どうなる？（2 つは別の Bean で、どちらもデフォルトの伝播属性）`,
  code: `@Service
public class OrderService {
    @Transactional
    public void order(OrderForm form) {
        orderRepository.save(...);
        try {
            pointService.add(form.getUserId());   // @Transactional 付き
        } catch (RuntimeException e) {
            log.warn("ポイント付与失敗", e);       // 注文は続行したい
        }
    }
}`,
  opts: [`catch したので、注文もポイントもすべてコミットされる`, `ポイントの処理だけロールバックされ、注文はコミットされる`, `ポイントの処理だけコミットされる`, `全体がロールバックされ、{{UnexpectedRollbackException}} が発生する`],
  a: 3,
  exp: `デフォルトの {{REQUIRED}} では、{{pointService.add()}} は呼び出し元と**同じトランザクション**に参加します。add() から RuntimeException が出た時点で、そのトランザクション全体に「ロールバックのみ（rollback-only）」の印が付きます。

呼び出し元で catch しても印は消えないため、order() の終わりでコミットしようとすると、Spring は全体をロールバックし {{UnexpectedRollbackException}} を投げます。注文の保存も取り消されます。

ポイント付与の失敗を注文と切り離したいなら、{{pointService.add()}} を {{REQUIRES_NEW}} にして別のトランザクションにします。`,
  why: [`同じトランザクションに rollback-only の印が付いているのでコミットできない。`, `同じトランザクションなので、一部だけのロールバックはできない。`, `例外が出た処理はコミットされない。`, `正しい。`],
  ex: `@Service
public class PointService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)  // 独立したトランザクション
    public void add(Long userId) { ... }
}`,
  pt: `同じトランザクション内で例外を catch しても、ロールバックの印は消えない。`
},
{
  id: 'spring-038',
  lv: 1,
  q: `リダイレクト時に使う {{RedirectAttributes}} の {{addAttribute}} と {{addFlashAttribute}} の違いは？`,
  opts: [`addAttribute は URL のクエリパラメータになり、addFlashAttribute はリダイレクト先で一度だけ使える値になる`, `どちらも URL のクエリパラメータになる`, `addFlashAttribute は DB に保存される`, `addAttribute はリダイレクト先の画面にだけ渡り、URL には出ない`],
  a: 0,
  exp: `{{addAttribute("id", 5)}} の値は、リダイレクト先の URL に {{?id=5}} のように付きます。URL に見えるので、ID や検索条件など見えても困らない値に使います（下の例のように {{redirect:/users/{id}}} の {id} に使われた値は、クエリではなくパスに入ります）。

{{addFlashAttribute("message", "登録しました")}} の値は、一時的にセッションに保存され、リダイレクト先の画面の Model に**一度だけ**入ります。URL には出ず、再読み込みすると消えるので、「登録しました」のような完了メッセージに向いています。`,
  why: [`正しい。`, `flash 属性は URL に出ない。`, `一時的にセッションに保存される。`, `addAttribute は URL に付く。`],
  ex: `@PostMapping("/users")
public String create(@Valid UserForm form, BindingResult result, RedirectAttributes ra) {
    if (result.hasErrors()) return "users/new";
    Long id = service.create(form);
    ra.addAttribute("id", id);                       // → /users/{id} の id に入る
    ra.addFlashAttribute("message", "登録しました");   // 一度だけ表示
    return "redirect:/users/{id}";
}`,
  pt: `URL に載せる値は addAttribute、完了メッセージは addFlashAttribute。`
},
{
  id: 'spring-039',
  lv: 2,
  q: `次のメソッドを実行すると、DB の name はどうなる？（JPA を使用）`,
  code: `@Transactional
public void rename(Long id, String newName) {
    User user = userRepository.findById(id).orElseThrow();
    user.setName(newName);
    // save() は呼んでいない
}`,
  opts: [`save() を呼んでいないので更新されない`, `コミット時に変更が検知され、UPDATE が発行されて更新される`, `setName() を呼んだ瞬間に UPDATE が発行される`, `例外が発生する`],
  a: 1,
  exp: `トランザクションの中で取得したエンティティは、JPA の**永続化コンテキスト**に管理されています。コミット時（正確にはフラッシュ時）に、取得したときの状態と比べて変わった項目があれば、自動で UPDATE が発行されます。これを**変更検知（ダーティチェック）**と呼びます。

便利な反面、「画面表示用に値を一時的に変えただけ」のつもりでも DB が書き換わる事故につながります。表示用の加工は DTO に詰め替えてから行うと安全です。`,
  why: [`管理されているエンティティは save() なしでも更新される。`, `正しい。`, `SQL はフラッシュ時にまとめて発行される。`, `正常に動く。`],
  pt: `トランザクション内で取得したエンティティを変更すると、save() なしでも UPDATE される。`
},
{
  id: 'spring-040',
  lv: 1,
  q: `Spring Boot 2 のプロジェクトを Spring Boot 3 に上げたら、{{import javax.persistence.Entity;}} や {{import javax.validation.constraints.NotBlank;}} の行がコンパイルエラーになった。正しい対処は？`,
  opts: [`Java のバージョンを 8 に下げる`, `{{@Entity}} や {{@NotBlank}} は Spring Boot 3 で廃止されたので、使わない書き方に直す`, `{{javax.*}} を {{jakarta.*}}（例：{{jakarta.persistence.Entity}}）に書き換える`, `pom.xml に古い {{javax.persistence}} のライブラリを追加して、そのまま使う`],
  a: 2,
  exp: `Spring Boot 3（Spring Framework 6）は **Jakarta EE** に対応したため、JPA・Bean Validation・Servlet などのパッケージ名が {{javax.*}} から {{jakarta.*}} に変わりました。Java EE が Eclipse 財団に移管された際に、{{javax}} という名前が使えなくなったためです。

アノテーションやクラスの名前・使い方はほぼそのままで、import のパッケージ名を書き換えれば動きます（{{javax.servlet.http.HttpServletRequest}} → {{jakarta.servlet.http.HttpServletRequest}} なども同様）。IDE の一括置換や OpenRewrite などの移行ツールが使えます。

ただし {{javax.sql.DataSource}} や {{javax.crypto}} のように、Java SE（JDK）に含まれるパッケージは変わりません。また Spring Boot 3 は **Java 17 以上**が必須です。`,
  why: [`Spring Boot 3 は Java 17 以上が必須。下げると動かない。`, `廃止されたのではなく、パッケージ名が変わっただけ。`, `正しい。`, `Spring Boot 3 や Hibernate 6 は jakarta のアノテーションを見るので、javax のものを付けても認識されない。`],
  ex: `// Spring Boot 2
import javax.persistence.Entity;
import javax.validation.constraints.NotBlank;

// Spring Boot 3
import jakarta.persistence.Entity;
import jakarta.validation.constraints.NotBlank;`,
  pt: `Spring Boot 3 では javax.* → jakarta.*（JDK 標準の javax.sql などはそのまま）。Java 17 以上が必須。`
},
]};
