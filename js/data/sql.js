/* PostgreSQL / SQL — 問題データ。追加ルールは README を参照（id は必須・変更や再利用はしない） */
/** @type {import('../app/types.js').QuizPack} */
export default { cat: 'sql', items: [
{
  id: 'sql-001',
  lv: 1,
  q: `SELECT 文の論理的な評価順として正しいのは？`,
  opts: [`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`, `SELECT → FROM → WHERE → GROUP BY → ORDER BY`, `FROM → SELECT → WHERE → ORDER BY → GROUP BY`, `WHERE → FROM → SELECT → HAVING → ORDER BY`],
  a: 0,
  exp: `SQL は書く順番（SELECT が先頭）と、データベースが論理的に処理する順番が違います。まず FROM / JOIN で対象の表を決め、WHERE で行を絞り、GROUP BY で集計し、HAVING で集計結果を絞り、そのあと SELECT で列を選び、最後に ORDER BY で並べて LIMIT で件数を切ります。

この順番を知っていると、「SELECT で付けた別名を WHERE で使うとエラー、ORDER BY なら使える」理由がわかります。`,
  why: [`正しい。`, `書く順番に近いが、評価順ではない。`, `SELECT は WHERE より後。`, `FROM が最初。`],
  ex: `SELECT dept, COUNT(*) AS cnt
FROM employees
WHERE active = true        -- ここでは cnt は使えない
GROUP BY dept
HAVING COUNT(*) >= 3
ORDER BY cnt DESC          -- ここでは別名 cnt が使える
LIMIT 10;`,
  pt: `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。`
},
{
  id: 'sql-002',
  lv: 1,
  q: `WHERE と HAVING の違いは？`,
  opts: [`WHERE は集計前の行を、HAVING は GROUP BY 後のグループを絞る`, `同じ意味なので自由に書き換えられる`, `HAVING は JOIN の条件専用`, `WHERE の中で COUNT や SUM が使える`],
  a: 0,
  exp: `WHERE は GROUP BY の前に評価されるので、個々の行に対する条件を書きます。集計関数（COUNT、SUM、AVG など）はまだ計算されていないので WHERE では使えません。

HAVING は GROUP BY の後に評価されるので、{{HAVING COUNT(*) >= 3}} のように集計結果に対する条件を書きます。集計前に絞れる条件は WHERE に書いた方が、集計する行が減って速くなります。`,
  why: [`正しい。`, `評価のタイミングが違う。`, `JOIN の条件は ON に書く。`, `WHERE では集計関数は使えない。`],
  pt: `行の条件 → WHERE、集計結果の条件 → HAVING。`
},
{
  id: 'sql-003',
  lv: 1,
  q: `email が NULL の行を取得する正しい条件は？`,
  opts: [`{{WHERE email IS NULL}}`, `{{WHERE email = NULL}}`, `{{WHERE email == NULL}}`, `{{WHERE email = ''}}`],
  a: 0,
  exp: `NULL は「値がない・不明」を表す特別な状態で、{{=}} で比較すると結果は true でも false でもなく **NULL（unknown）**になり、WHERE では除外されます。必ず {{IS NULL}} / {{IS NOT NULL}} を使います。

また、空文字 {{''}} と NULL は別物です（Oracle だけは同じ扱い）。{{<>}} で比較したときも NULL の行は出てこないので、「NULL も含めて○○以外」が欲しいときは {{IS DISTINCT FROM}} や {{OR email IS NULL}} を使います。`,
  why: [`正しい。`, `結果が NULL になり 1 件も取れない。`, `SQL に == はない。`, `空文字と NULL は別。`],
  ex: `SELECT * FROM users WHERE email IS NULL;
SELECT * FROM users WHERE status IS DISTINCT FROM 'deleted';  -- NULL の行も含む`,
  pt: `NULL の比較は IS NULL。= NULL は常に該当なし。`
},
{
  id: 'sql-004',
  lv: 1,
  q: `users が 3 人、そのうち注文がある人は 2 人。{{users LEFT JOIN orders}} の結果について正しいのは？`,
  opts: [`注文のない人も 1 行出て、orders 側の列は NULL になる`, `注文のない人は結果に出てこない`, `必ずちょうど 3 行になる`, `orders だけにある行も出てくる`],
  a: 0,
  exp: `LEFT (OUTER) JOIN は**左の表の行を全部残し**、右の表に対応する行がなければ右側の列を NULL で埋めます。INNER JOIN は両方に一致する行だけを返すので、注文のない人は消えます。

1 人に注文が 3 件あればその人は 3 行になるので、「3 行ちょうど」とは限りません。「注文が 1 件もない人」を探すなら {{LEFT JOIN ... WHERE o.id IS NULL}} という定番の書き方があります。`,
  why: [`正しい。`, `それは INNER JOIN の動き。`, `注文の件数ぶん行が増える。`, `それは RIGHT JOIN / FULL JOIN の話。`],
  ex: `-- 注文が一度もないユーザー
SELECT u.*
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;`,
  pt: `LEFT JOIN = 左は全部残す。相手がなければ NULL。`
},
{
  id: 'sql-005',
  lv: 1,
  q: `{{COUNT(*)}} と {{COUNT(email)}} の違いは？`,
  opts: [`COUNT(email) は email が NULL の行を数えない`, `同じ結果になる`, `COUNT(*) は NULL を含む行を数えない`, `COUNT(email) は重複を除いて数える`],
  a: 0,
  exp: `{{COUNT(*)}} は行数をそのまま数えます。{{COUNT(列)}} はその列が NULL でない行だけを数えます。重複を除いて数えたいなら {{COUNT(DISTINCT email)}} です。

SUM や AVG などの集計関数も NULL を無視します。たとえば AVG は NULL の行を分母に含めないので、「NULL を 0 として平均したい」なら {{AVG(COALESCE(score, 0))}} とします。`,
  why: [`正しい。`, `NULL があると違う結果になる。`, `逆。COUNT(*) は全行を数える。`, `それは COUNT(DISTINCT email)。`],
  pt: `COUNT(*) = 全行、COUNT(列) = NULL 以外、COUNT(DISTINCT 列) = 種類数。`
},
{
  id: 'sql-006',
  lv: 1,
  q: `name 列に通常の B-tree インデックスがあるとき、インデックスが使われにくい条件は？`,
  opts: [`{{WHERE name LIKE '%abc'}}`, `{{WHERE name = 'abc'}}`, `{{WHERE name LIKE 'abc%'}}`, `{{WHERE name IN ('a', 'b')}}`],
  a: 0,
  exp: `B-tree インデックスは値を並べた索引なので、先頭が決まっている検索（完全一致、範囲、前方一致）に強いです。{{'%abc'}} のように先頭が不定の後方一致・中間一致は、索引の並びが使えず全件スキャンになりがちです。

ほかにもインデックスが効かない典型は、列に関数や計算をかけた条件（{{WHERE LOWER(name) = 'abc'}}、{{WHERE price * 1.1 > 1000}}）です。その場合は式インデックス（{{CREATE INDEX ON users (LOWER(name))}}）を作ります。前方一致も、ロケールによっては {{text_pattern_ops}} 指定が必要な場合があります。実際に使われているかは {{EXPLAIN}} で確認します。`,
  why: [`先頭が不定なので使えない。`, `完全一致は最も得意。`, `前方一致は使える。`, `複数の完全一致なので使える。`],
  ex: `EXPLAIN SELECT * FROM users WHERE name = 'abc';
-- Index Scan using users_name_idx ...（使われている）
-- Seq Scan on users ...（全件スキャン）`,
  pt: `後方一致・列への関数はインデックスが効きにくい。確認は EXPLAIN。`
},
{
  id: 'sql-007',
  lv: 1,
  q: `PostgreSQL のデフォルトのトランザクション分離レベルは？`,
  opts: [`READ COMMITTED`, `READ UNCOMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`],
  a: 0,
  exp: `PostgreSQL のデフォルトは **READ COMMITTED** で、各 SQL 文の実行時点でコミット済みのデータが見えます。同じトランザクションの中で同じ SELECT を 2 回すると、間に他のトランザクションがコミットした変更が見える（ノンリピータブルリード）ことがあります。

MySQL（InnoDB）のデフォルトは REPEATABLE READ なので違いに注意します。PostgreSQL では READ UNCOMMITTED を指定しても READ COMMITTED として動き、ダーティリード（未コミットのデータが見える）は起きません。`,
  why: [`正しい。`, `PostgreSQL では READ COMMITTED と同じ動きになる。`, `MySQL InnoDB のデフォルト。`, `最も厳しいレベル。`],
  pt: `PostgreSQL = READ COMMITTED、MySQL = REPEATABLE READ。`
},
{
  id: 'sql-008',
  lv: 1,
  q: `「なければ INSERT、あれば UPDATE」を 1 文で書く PostgreSQL の構文は？`,
  opts: [`{{INSERT ... ON CONFLICT (id) DO UPDATE SET ...}}`, `{{INSERT OR REPLACE INTO ...}}`, `{{REPLACE INTO ...}}`, `{{UPSERT INTO ...}}`],
  a: 0,
  exp: `PostgreSQL では {{ON CONFLICT}} 句で一意制約（主キーやユニーク制約）の衝突時の動作を指定します。{{DO UPDATE}} で更新、{{DO NOTHING}} で何もしない（重複を無視）です。

更新時に「INSERT しようとした値」は {{EXCLUDED.列名}} で参照します。{{INSERT OR REPLACE}} は SQLite、{{REPLACE INTO}} は MySQL の構文です。`,
  why: [`正しい。`, `SQLite の構文。`, `MySQL の構文。`, `そういう構文はない。`],
  ex: `INSERT INTO stock (item_id, qty)
VALUES (10, 5)
ON CONFLICT (item_id)
DO UPDATE SET qty = stock.qty + EXCLUDED.qty;`,
  pt: `PostgreSQL の UPSERT は ON CONFLICT。新しい値は EXCLUDED。`
},
{
  id: 'sql-009',
  lv: 2,
  q: `部署ごとに給与の高い順で順位を付けたい。適切なのは？`,
  opts: [`{{ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)}}`, `{{GROUP BY dept ORDER BY salary DESC}}`, `{{HAVING RANK() > 0}}`, `{{SELECT DISTINCT dept, salary}}`],
  a: 0,
  exp: `**ウィンドウ関数**は、行をまとめずに（GROUP BY と違って行数を保ったまま）グループ内での順位や合計を計算できます。{{PARTITION BY}} がグループの区切り、{{ORDER BY}} が順番です。

同順位の扱いの違い：{{ROW_NUMBER}} は 1,2,3 と必ず連番、{{RANK}} は 1,1,3 と飛ぶ、{{DENSE_RANK}} は 1,1,2 と詰める。「部署ごとの上位 3 人」はサブクエリでこれを計算して {{WHERE rn <= 3}} とするのが定番です。{{SUM(amount) OVER (ORDER BY date)}} で累計も出せます。`,
  why: [`正しい。`, `GROUP BY では 1 部署 1 行になり、個人の順位は出せない。`, `HAVING にウィンドウ関数は書けない。`, `重複を除くだけで順位は出ない。`],
  ex: `SELECT * FROM (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
  FROM employees
) t
WHERE rn <= 3;`,
  pt: `グループ内の順位・累計はウィンドウ関数（OVER 句）。`
},
{
  id: 'sql-010',
  lv: 2,
  q: `PostgreSQL の {{VACUUM}} の主な役割は？`,
  opts: [`UPDATE / DELETE で残った不要な行（デッドタプル）の領域を再利用可能にする`, `データベースのバックアップを取る`, `すべてのインデックスを削除する`, `接続中のセッションをすべて切断する`],
  a: 0,
  exp: `PostgreSQL は **MVCC（多版型同時実行制御）**という仕組みで、UPDATE や DELETE をしても古い行をすぐには消さず、新しい版の行を追加します。読み取り中の他のトランザクションが古い版を見られるようにするためです。

不要になった古い行（デッドタプル）を回収するのが VACUUM です。通常は **autovacuum** が自動で実行します。大量に更新・削除したあとにテーブルが膨れたり遅くなったりしたら、VACUUM の状況を確認します。{{ANALYZE}} は統計情報を更新し、実行計画を適切にするコマンドです。`,
  why: [`正しい。`, `バックアップは pg_dump など。`, `インデックスは消さない。`, `接続とは関係ない。`],
  pt: `MVCC で古い行が残る → VACUUM（普段は autovacuum）が回収する。`
},
{
  id: 'sql-011',
  lv: 1,
  q: `PostgreSQL で自動採番の主キーを定義する方法として正しいのは？`,
  opts: [`{{id BIGSERIAL PRIMARY KEY}} や {{id BIGINT GENERATED ALWAYS AS IDENTITY}}`, `{{id INT AUTO_INCREMENT}}`, `{{id INT IDENTITY(1,1)}}`, `{{id ROWID}}`],
  a: 0,
  exp: `PostgreSQL では {{SERIAL}} / {{BIGSERIAL}}（内部でシーケンスを作成）か、SQL 標準の {{GENERATED ... AS IDENTITY}} を使います。新しく作るなら IDENTITY が推奨されています。

{{AUTO_INCREMENT}} は MySQL、{{IDENTITY(1,1)}} は SQL Server の書き方です。採番は途中でロールバックされても戻らないので、ID に欠番が出るのは正常です。INSERT した ID は {{RETURNING id}} で取得できます。`,
  why: [`正しい。`, `MySQL の構文。`, `SQL Server の構文。`, `Oracle の概念。`],
  ex: `CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO users (name) VALUES ('Sato') RETURNING id;`,
  pt: `PostgreSQL の自動採番は SERIAL か IDENTITY。ID は {{RETURNING}} で受け取れる。`
},
{
  id: 'sql-012',
  lv: 2,
  q: `次の SQL の結果は？（orders.user_id に NULL の行が 1 件ある）`,
  code: `SELECT * FROM users
WHERE id NOT IN (SELECT user_id FROM orders);`,
  opts: [`1 件も返らない`, `注文のないユーザーが正しく返る`, `全ユーザーが返る`, `構文エラーになる`],
  a: 0,
  exp: `{{id NOT IN (1, 2, NULL)}} は {{id <> 1 AND id <> 2 AND id <> NULL}} と同じ意味です。{{id <> NULL}} は常に NULL（unknown）なので、全体が true になることがなく、**1 件も返りません**。

サブクエリの結果に NULL が混じる可能性があるときは {{NOT EXISTS}} を使うのが安全です。NOT EXISTS は NULL の影響を受けず、多くの場合パフォーマンスも良好です。`,
  why: [`NULL のせいで条件が true にならない。`, `NULL がなければそうなる。`, `逆。`, `構文は正しい。`],
  ex: `SELECT * FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id
);`,
  pt: `NOT IN のサブクエリに NULL があると 0 件。NOT EXISTS を使う。`
},
{
  id: 'sql-013',
  lv: 1,
  q: `次の SQL がエラーになる理由は？`,
  code: `SELECT dept, name, COUNT(*)
FROM employees
GROUP BY dept;`,
  opts: [`name が GROUP BY にも集計関数にも含まれていないから`, `COUNT(*) は GROUP BY と一緒に使えないから`, `GROUP BY は ORDER BY とセットでないと使えないから`, `dept が SELECT の先頭にあるから`],
  a: 0,
  exp: `GROUP BY すると、1 つのグループ（部署）が 1 行にまとめられます。部署の中には社員が何人もいるので、「name はどの人の名前を出せばいいのか」決められません。

SELECT に書ける列は、**GROUP BY に書いた列か、集計関数（COUNT、MAX、string_agg など）で包んだ列**だけです。MySQL の古い設定では通ってしまうことがありますが、PostgreSQL ではエラーになります。（主キーで GROUP BY した場合は、同じテーブルの他の列も書けます。）`,
  why: [`正しい。`, `一緒に使うのが普通。`, `ORDER BY は任意。`, `列の順番は関係ない。`],
  ex: `SELECT dept, COUNT(*), string_agg(name, ', ') AS names
FROM employees
GROUP BY dept;`,
  pt: `SELECT できるのは GROUP BY の列か、集計関数で包んだ列だけ。`
},
{
  id: 'sql-014',
  lv: 1,
  q: `{{UNION}} と {{UNION ALL}} の違いは？`,
  opts: [`UNION は重複行を除き、UNION ALL は重複も含めてすべて返す`, `UNION ALL は重複行を除く`, `UNION は列数が違っても結合できる`, `違いはない`],
  a: 0,
  exp: `どちらも 2 つの SELECT の結果を縦につなげます。{{UNION}} は重複を取り除くために並べ替えや比較を行うので、そのぶん遅くなります。

重複がないとわかっている場合や、重複を残したい場合は {{UNION ALL}} の方が速いです。どちらも、列の数と型が対応している必要があります。`,
  why: [`正しい。`, `逆。`, `列数は揃える必要がある。`, `重複の扱いが違う。`],
  pt: `重複を消す → UNION、そのまま速く → UNION ALL。`
},
{
  id: 'sql-015',
  lv: 1,
  q: `ページング（2 ページ目、1 ページ 20 件）を書くとき、必ず付けるべきものは？`,
  code: `SELECT * FROM products
LIMIT 20 OFFSET 20;`,
  opts: [`ORDER BY（並び順の指定）`, `GROUP BY`, `DISTINCT`, `HAVING`],
  a: 0,
  exp: `ORDER BY がない SELECT の結果の順番は**保証されません**。同じ SQL でも実行のたびに順番が変わる可能性があり、ページをまたいで同じ行が出たり、出ない行が発生したりします。

ページングでは {{ORDER BY created_at DESC, id}} のように、一意に決まる列（主キーなど）まで含めて並び順を固定します。OFFSET が大きくなると読み飛ばす行が増えて遅くなるので、件数が多い場合は「前のページの最後の id より後」で絞るキーセットページングを使うこともあります。`,
  why: [`正しい。`, `集計用。`, `重複除去用。`, `集計結果の絞り込み用。`],
  pt: `ORDER BY のない結果の順番は不定。ページングには一意な並び順が必須。`
},
{
  id: 'sql-016',
  lv: 2,
  q: `IN と EXISTS について正しい説明は？`,
  code: `SELECT * FROM users u
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);`,
  opts: [`EXISTS はサブクエリが 1 行でも返せば true で、外側の行ごとに相関して評価される`, `EXISTS はサブクエリの SELECT 句に書いた値を比較する`, `EXISTS は NOT と組み合わせられない`, `IN は相関サブクエリしか書けない`],
  a: 0,
  exp: `EXISTS は「条件に合う行が存在するか」だけを見るので、サブクエリの SELECT 句は何でもよく、慣例で {{SELECT 1}} と書きます。外側の {{u.id}} を参照する**相関サブクエリ**として使うのが一般的です。

IN はサブクエリが返す値のリストとの一致を見ます。結果としては同じになることが多く、PostgreSQL では多くの場合オプティマイザが同じような実行計画にしますが、NOT を付ける場合は NULL の問題があるので {{NOT EXISTS}} が安全です。`,
  why: [`正しい。`, `存在だけを見るので値は関係ない。`, `NOT EXISTS はよく使う。`, `IN は相関なしのサブクエリでよく使う。`],
  pt: `EXISTS は「存在するか」だけを見る。否定は NOT EXISTS が安全。`
},
{
  id: 'sql-017',
  lv: 1,
  q: `PRIMARY KEY 制約と UNIQUE 制約の違いとして正しいのは？`,
  opts: [`PRIMARY KEY は NULL 不可でテーブルに 1 つ、UNIQUE は NULL を許しテーブルに複数作れる`, `UNIQUE は NULL を許さない`, `PRIMARY KEY はテーブルに複数作れる`, `UNIQUE を付けてもインデックスは作られない`],
  a: 0,
  exp: `PRIMARY KEY は「NOT NULL ＋ UNIQUE」で、行を一意に識別するためのものです。テーブルに 1 つだけ定義できます（複数列の組み合わせでも可）。

UNIQUE 制約は複数定義でき、NULL を許します。PostgreSQL では NULL 同士は「等しくない」と扱うので、NULL の行は複数入れられます（15 以降は {{NULLS NOT DISTINCT}} で変更可能）。どちらも内部で一意インデックスが作られます。`,
  why: [`正しい。`, `UNIQUE は NULL を許す。`, `主キーは 1 つ。`, `一意インデックスが作られる。`],
  pt: `主キー = NOT NULL ＋ UNIQUE ＋ 1 つだけ。`
},
{
  id: 'sql-018',
  lv: 1,
  q: `外部キーに {{ON DELETE CASCADE}} を付けたとき、親の行を削除するとどうなる？`,
  code: `CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE
);`,
  opts: [`その親を参照している子の行（orders）も自動で削除される`, `子の行があると削除がエラーになる`, `子の行の user_id が NULL になる`, `何も起きず、子の行は孤立したまま残る`],
  a: 0,
  exp: `外部キー制約は「子の行が存在しない親を参照しない」ことを保証します。親を削除するときの動作は指定によって変わります。

デフォルト（{{NO ACTION}} / {{RESTRICT}}）は、参照している子がいると削除がエラーになります。{{CASCADE}} は子も一緒に削除、{{SET NULL}} は子の外部キー列を NULL にします。CASCADE は便利ですが、思わぬ大量削除につながるので、論理削除（deleted フラグ）にするかどうかも含めて慎重に選びます。`,
  why: [`正しい。`, `それはデフォルト（NO ACTION / RESTRICT）の動き。`, `それは ON DELETE SET NULL。`, `外部キーがあれば孤立はしない。`],
  pt: `デフォルトはエラー、CASCADE は道連れで削除、SET NULL は NULL にする。`
},
{
  id: 'sql-019',
  lv: 1,
  q: `{{COALESCE(nickname, name, '名無し')}} の結果は？（nickname が NULL、name が 'Sato'）`,
  opts: [`'Sato'`, `NULL`, `'名無し'`, `エラーになる`],
  a: 0,
  exp: `{{COALESCE}} は引数を左から見て、**最初の NULL でない値**を返します。nickname が NULL なので、次の name の 'Sato' が返ります。

NULL を表示用の値に置き換えたり、集計で NULL を 0 として扱ったりするのによく使います（{{COALESCE(SUM(amount), 0)}}）。逆に、特定の値を NULL にしたいときは {{NULLIF(a, b)}}（a と b が等しければ NULL）を使います。`,
  why: [`正しい。`, `NULL でない値があるので NULL にはならない。`, `name が NULL のときだけこうなる。`, `正しい構文。`],
  pt: `COALESCE = 最初の NULL でない値。`
},
{
  id: 'sql-020',
  lv: 2,
  q: `PostgreSQL のトランザクションについて正しいのは？`,
  opts: [`CREATE TABLE や ALTER TABLE などの DDL もロールバックできる`, `DDL を実行すると自動でコミットされる`, `トランザクション中にエラーが起きても、続けて他の SQL を実行してコミットできる`, `BEGIN を書かなければ、すべての SQL が 1 つのトランザクションになる`],
  a: 0,
  exp: `PostgreSQL は DDL もトランザクションの中で扱えるので、マイグレーションが途中で失敗してもロールバックできます（MySQL や Oracle は DDL で暗黙コミットされます）。

また PostgreSQL では、トランザクション中に 1 つでもエラーが起きると、その後の SQL は「current transaction is aborted」で全部失敗し、ROLLBACK するしかありません（部分的に戻したいときは SAVEPOINT）。BEGIN なしの場合は、1 文ごとに自動コミット（オートコミット）されます。`,
  why: [`正しい。`, `それは MySQL / Oracle の動き。`, `エラー後は ROLLBACK するまで何も実行できない。`, `BEGIN がなければ 1 文ずつコミットされる。`],
  ex: `BEGIN;
ALTER TABLE users ADD COLUMN age INT;
UPDATE users SET age = 0;
ROLLBACK;   -- 列の追加も取り消される`,
  pt: `PostgreSQL は DDL もロールバック可。エラー後は ROLLBACK 必須。`
},
{
  id: 'sql-021',
  lv: 2,
  q: `デッドロックが起きる典型的な状況と、その予防策は？`,
  opts: [`トランザクション A と B が互いに相手のロックしている行を待つ／更新する行の順番を全処理で揃える`, `同時に SELECT しただけで起きる／SELECT を減らす`, `インデックスが多すぎると起きる／インデックスを全部消す`, `接続数が多いと必ず起きる／接続数を 1 にする`],
  a: 0,
  exp: `A が行 1 をロックして行 2 を待ち、同時に B が行 2 をロックして行 1 を待つと、お互いに永遠に待ち続けます。これがデッドロックで、PostgreSQL は検出すると片方をエラーにしてロールバックします。

予防の基本は、**複数の行やテーブルを更新するときの順番をすべての処理で揃える**こと（例：ID の昇順で更新する）と、トランザクションを短く保つことです。アプリ側では、デッドロックで失敗したときにリトライする設計にしておくこともあります。`,
  why: [`正しい。`, `通常の SELECT は行ロックを取らないので起きない。`, `直接の原因ではない。`, `接続数だけでは起きない。`],
  pt: `ロックを取る順番を揃える。トランザクションは短く。`
},
{
  id: 'sql-022',
  lv: 1,
  q: `CASE 式の使い方として正しいのは？`,
  code: `SELECT name,
  CASE
    WHEN score >= 80 THEN 'A'
    WHEN score >= 60 THEN 'B'
    ELSE 'C'
  END AS grade
FROM results;`,
  opts: [`上から順に条件を評価し、最初に当てはまった THEN の値を返す（score 85 なら 'A'）`, `当てはまる条件すべての値を連結して返す（score 85 なら 'AB'）`, `下から順に評価する（score 85 なら 'B'）`, `ELSE を省略するとエラーになる`],
  a: 0,
  exp: `CASE 式は上から順に WHEN を評価し、最初に true になったものの THEN の値を返します。85 は「80 以上」に当てはまるので 'A' で、次の WHEN は評価されません。

ELSE を省略して、どれにも当てはまらない場合は NULL になります。{{SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END)}} のように、集計関数と組み合わせて条件付きで数えるのもよく使います（PostgreSQL なら {{COUNT(*) FILTER (WHERE status = 'done')}} も可）。`,
  why: [`正しい。`, `最初の 1 つだけ。`, `上から評価する。`, `省略すると NULL になる。`],
  pt: `CASE は上から順に評価して最初の一致。条件付き集計にも使える。`
},
{
  id: 'sql-023',
  lv: 2,
  q: `PostgreSQL の {{timestamp}} と {{timestamptz}}（timestamp with time zone）の違いは？`,
  opts: [`timestamptz は UTC に変換して保存し、表示時にセッションのタイムゾーンに変換する`, `timestamptz はタイムゾーン名の文字列も一緒に保存する`, `timestamp の方が精度が高い`, `timestamptz は日付だけを保存する`],
  a: 0,
  exp: `{{timestamp}}（without time zone）は、入力された日時をタイムゾーン情報なしでそのまま保存します。{{timestamptz}} は入力をタイムゾーンを考慮して UTC に変換して保存し、取り出すときにセッションの TimeZone 設定に合わせて変換します（タイムゾーン名自体は保存されません）。

サーバーやユーザーが複数のタイムゾーンにまたがる可能性があるなら timestamptz が推奨されます。Java 側は {{OffsetDateTime}} / {{Instant}} と対応させると扱いやすいです。`,
  why: [`正しい。`, `タイムゾーン名は保存されない。`, `精度は同じ（マイクロ秒）。`, `日付だけは date 型。`],
  pt: `迷ったら timestamptz（内部は UTC）。`
},
]};
