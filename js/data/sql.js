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
{
  id: 'sql-024',
  lv: 2,
  q: `「全ユーザーと、その支払い済みの注文」を出したいのに、注文のないユーザーが結果から消えてしまう。原因は？`,
  code: `SELECT u.name, o.id
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid';`,
  opts: [`右側の表の条件を WHERE に書いたため、NULL の行が除外されて INNER JOIN と同じ結果になった`, `LEFT JOIN は注文のないユーザーを返さない仕様だから`, `WHERE と LEFT JOIN は同時に使えないから`, `o.status にインデックスがないから`],
  a: 0,
  exp: `LEFT JOIN で相手がいない行は、orders 側の列がすべて NULL になります。そのあと WHERE で {{o.status = 'paid'}} を評価すると、NULL との比較は unknown なので、その行は除外されます。結果として**注文のないユーザーが消え、INNER JOIN と同じ結果**になります。

右側の表に対する絞り込みは、JOIN の **ON 句**に書きます。ON に書くと「結合する相手を選ぶ条件」になり、相手が見つからない左側の行も NULL 付きで残ります。WHERE は結合が終わったあとの結果全体を絞る、という違いです。`,
  why: [`正しい。`, `LEFT JOIN 自体は左の行を全部残す。`, `一緒に使える。条件の置き場所の問題。`, `インデックスは結果の内容には影響しない。`],
  ex: `SELECT u.name, o.id
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id
 AND o.status = 'paid';   -- 右側の条件は ON に書く`,
  pt: `LEFT JOIN の右側の条件は ON に書く。WHERE に書くと INNER JOIN 化する。`
},
{
  id: 'sql-025',
  lv: 1,
  q: `金額（円や税込価格など）を保存する列の型として最も適切なのは？`,
  opts: [`{{double precision}}`, `{{real}}`, `{{numeric}}（例：{{numeric(12, 2)}}）`, `{{varchar}}`],
  a: 2,
  exp: `{{real}} や {{double precision}} は**浮動小数点数**で、0.1 のような値を 2 進数で正確に表せません。{{SELECT 0.1::float8 + 0.2::float8}} は 0.30000000000000004 になり、合計や比較で 1 円ずれるといった不具合の原因になります。

{{numeric}}（{{decimal}} も同じ）は 10 進数で正確に計算できるので、お金や数量など誤差が許されない値に使います。整数の円だけなら {{bigint}} でも構いません。Java 側は {{double}} ではなく {{BigDecimal}} で受け取ります。`,
  why: [`浮動小数点なので誤差が出る。`, `double よりさらに精度が低い浮動小数点。`, `正しい。`, `文字列では計算や大小比較が正しくできない。`],
  ex: `SELECT 0.1::float8 + 0.2::float8;    -- 0.30000000000000004
SELECT 0.1::numeric + 0.2::numeric;  -- 0.3`,
  pt: `お金は numeric（Java は BigDecimal）。float / double は使わない。`
},
{
  id: 'sql-026',
  lv: 1,
  q: `middle_name が NULL のとき、{{first_name || ' ' || middle_name}} の結果は？`,
  opts: [`first_name に空白を付けた文字列`, `NULL`, `first_name だけ`, `エラーになる`],
  a: 1,
  exp: `PostgreSQL の文字列連結演算子 {{||}} は、どれか 1 つでも NULL があると**結果全体が NULL** になります。表示用の氏名を作ったら名前ごと空欄になった、という不具合の典型です。

NULL を空文字として扱いたいときは {{COALESCE(middle_name, '')}} で置き換えるか、NULL を無視して連結する {{concat()}} / {{concat_ws()}} を使います。{{concat_ws(' ', a, b, c)}} は区切り文字を指定でき、NULL の要素は区切りごと飛ばします。`,
  why: [`NULL を含む連結は文字列にならない。`, `正しい。`, `NULL を無視するのは concat() の動き。`, `エラーにはならない。`],
  ex: `SELECT 'Taro' || ' ' || NULL;           -- NULL
SELECT concat('Taro', ' ', NULL);        -- 'Taro '
SELECT concat_ws(' ', 'Taro', NULL, 'Sato');  -- 'Taro Sato'`,
  pt: `|| は NULL が 1 つでもあれば NULL。NULL を無視するなら concat / concat_ws。`
},
{
  id: 'sql-027',
  lv: 1,
  q: `PostgreSQL で {{SELECT 5 / 2;}} を実行した結果は？`,
  opts: [`2.5`, `3`, `2`, `エラーになる`],
  a: 2,
  exp: `整数同士の割り算は**整数の割り算**になり、小数部分は切り捨てられて 2 になります。四捨五入ではありません。

達成率や平均単価のように小数が欲しい計算で、{{count_done / count_all * 100}} と書くと 0 になってしまう、というのがよくある不具合です。どちらかを {{numeric}} にキャストする（{{count_done::numeric / count_all}}）か、{{5 / 2.0}} のように小数を混ぜます。0 で割るとエラーになるので、{{NULLIF(count_all, 0)}} で分母を NULL にしておくのも定番です。`,
  why: [`小数が欲しければ numeric にする必要がある。`, `四捨五入はされない。`, `正しい。`, `整数同士の割り算は有効。`],
  ex: `SELECT 5 / 2;            -- 2
SELECT 5::numeric / 2;   -- 2.5000000000000000
SELECT ROUND(done::numeric / NULLIF(total, 0) * 100, 1) AS rate
FROM progress;`,
  pt: `整数 ÷ 整数は切り捨て。小数が欲しければ numeric にキャスト。`
},
{
  id: 'sql-028',
  lv: 1,
  q: `本番 DB で {{UPDATE users SET status = 'inactive';}} を実行した。何が起きる？`,
  opts: [`WHERE がないので構文エラーになる`, `確認メッセージが表示され、yes と答えるまで実行されない`, `先頭の 1 行だけが更新される`, `users の全行が更新される`],
  a: 3,
  exp: `WHERE のない UPDATE / DELETE は、**テーブルの全行**を対象にします。エラーも確認もなく実行され、psql などのオートコミットの状態ならその場で確定します。

手作業でデータを直すときは、次の手順を習慣にします。
1. まず同じ WHERE で SELECT して、対象の行と件数を確認する
2. {{BEGIN;}} でトランザクションを開始してから UPDATE する
3. 表示される件数（{{UPDATE 3}} など）が想定どおりか確認して COMMIT、違えば ROLLBACK`,
  why: [`構文としては正しく、エラーにならない。`, `PostgreSQL は確認しない。`, `全行が対象になる。`, `正しい。`],
  ex: `BEGIN;
SELECT count(*) FROM users WHERE last_login < '2023-01-01';  -- 件数を確認
UPDATE users SET status = 'inactive' WHERE last_login < '2023-01-01';
-- UPDATE 42  ← 想定どおりなら
COMMIT;      -- 違えば ROLLBACK;`,
  pt: `WHERE なしの UPDATE / DELETE は全行が対象。手作業は BEGIN して件数を見てから COMMIT。`
},
{
  id: 'sql-029',
  lv: 2,
  q: `在庫を「SELECT で読む → アプリで 1 減らす → UPDATE で書き戻す」処理を 2 人が同時に実行すると、在庫が 1 しか減らないことがある。対策として適切なのは？`,
  code: `SELECT qty FROM stock WHERE item_id = 10;          -- 2 人とも 5 を読む
UPDATE stock SET qty = 4 WHERE item_id = 10;       -- 2 人とも 4 を書く`,
  opts: [`SELECT に {{FOR UPDATE}} を付けて、読んだ行をコミットまでロックする`, `SELECT に {{DISTINCT}} を付ける`, `UPDATE の前に {{COMMIT}} する`, `{{READ UNCOMMITTED}} にして未コミットの値も読めるようにする`],
  a: 0,
  exp: `これは**更新の消失（lost update）**と呼ばれる問題です。デフォルトの READ COMMITTED では、普通の SELECT は行をロックしないので、2 人が同じ値を読んで、それぞれ計算した値で上書きしてしまいます。

{{SELECT ... FOR UPDATE}} は読んだ行に行ロックをかけ、ほかのトランザクションの UPDATE や FOR UPDATE をコミット（またはロールバック）まで待たせます。待たされた側は、ロック解除後の最新の値を読み直して処理を続けます。

単純な加減算なら、{{UPDATE stock SET qty = qty - 1 WHERE item_id = 10 AND qty > 0}} のように **DB 側で計算する 1 文の UPDATE** にするのも確実な方法です。なお、FOR UPDATE は普通の SELECT はブロックしません。`,
  why: [`正しい。`, `重複除去は関係ない。`, `コミットしても行はロックされず、2 人が同じ値を読む競合は防げない。`, `PostgreSQL では READ COMMITTED と同じ動きで、解決にならない。`],
  ex: `BEGIN;
SELECT qty FROM stock WHERE item_id = 10 FOR UPDATE;  -- ここで行ロック
UPDATE stock SET qty = qty - 1 WHERE item_id = 10;
COMMIT;`,
  pt: `読んでから書く処理は FOR UPDATE でロックするか、UPDATE 1 文で計算する。`
},
{
  id: 'sql-030',
  lv: 2,
  q: `{{CREATE INDEX ON orders (customer_id, created_at);}} の複合インデックスがある。このインデックスを**効率よく使えない**条件は？`,
  opts: [`{{WHERE customer_id = 1}}`, `{{WHERE created_at >= '2024-04-01'}}`, `{{WHERE customer_id = 1 AND created_at >= '2024-04-01'}}`, `{{WHERE customer_id = 1 ORDER BY created_at}}`],
  a: 1,
  exp: `複合インデックスは、まず 1 列目で並べ、1 列目が同じものの中で 2 列目で並べた索引です。電話帳が「姓 → 名」の順に並んでいるのと同じで、姓がわからずに名だけで探すのは苦手です。

そのため、**先頭の列（customer_id）を条件に含まない検索**では基本的に効率よく使えません（PostgreSQL 18 のスキップスキャンなど、条件によっては使える場合もありますが、設計の前提にはしません）。先頭列の条件だけ、先頭列＋2 列目の条件、先頭列で絞って 2 列目で並べる、はどれも得意です。

列の順番は「等号（=）で絞る列を先に、範囲や並び替えに使う列を後に」が基本です。`,
  why: [`先頭列の条件なので使える。`, `正しい。先頭列の条件がない。`, `先頭列 = と 2 列目の範囲。最も得意な形。`, `customer_id 内では created_at 順に並んでいるので、並び替えも省ける。`],
  pt: `複合インデックスは先頭列から使う。= の列を先、範囲・並び替えの列を後に。`
},
{
  id: 'sql-031',
  lv: 1,
  q: `{{EXPLAIN}} と {{EXPLAIN ANALYZE}} の違いとして正しいのは？`,
  opts: [`EXPLAIN ANALYZE は統計情報を更新するだけで、SQL は実行しない`, `EXPLAIN ANALYZE は SQL を実際に実行し、実際の時間や行数も表示する`, `EXPLAIN は SELECT にしか使えない`, `どちらも実際に実行するが、表示の詳しさだけが違う`],
  a: 1,
  exp: `{{EXPLAIN}} は SQL を実行せずに、オプティマイザが選んだ**実行計画と見積もり**（cost、rows）を表示します。{{EXPLAIN ANALYZE}} は**実際に SQL を実行**し、見積もりに加えて実際にかかった時間と行数を表示します。

見積もりの rows と実際の rows が大きくずれていたら、統計情報が古い（{{ANALYZE}} が必要）などの手がかりになります。

注意点として、{{EXPLAIN ANALYZE}} を UPDATE や DELETE に使うと**本当にデータが変わります**。試すときは {{BEGIN;}} で囲んで最後に {{ROLLBACK;}} します。`,
  why: [`統計情報の更新は単独の ANALYZE コマンド。EXPLAIN ANALYZE は実行する。`, `正しい。`, `INSERT / UPDATE / DELETE にも使える。`, `EXPLAIN だけなら実行しない。`],
  ex: `BEGIN;
EXPLAIN ANALYZE DELETE FROM logs WHERE created_at < '2023-01-01';
ROLLBACK;  -- 実際に削除されてしまうので戻す`,
  pt: `EXPLAIN は計画だけ、EXPLAIN ANALYZE は実際に実行する。更新系は ROLLBACK で囲む。`
},
{
  id: 'sql-032',
  lv: 1,
  q: `{{WITH}} 句（CTE：共通テーブル式）の説明として正しいのは？`,
  code: `WITH monthly AS (
  SELECT user_id, SUM(amount) AS total
  FROM orders
  WHERE created_at >= '2024-04-01' AND created_at < '2024-05-01'
  GROUP BY user_id
)
SELECT u.name, m.total
FROM monthly m
JOIN users u ON u.id = m.user_id
WHERE m.total >= 10000;`,
  opts: [`データベースに monthly というテーブルが作られ、あとから何度でも使える`, `セッションが終わるまで残る一時テーブルを作る`, `その SQL 文の中だけで使える、名前付きのサブクエリを定義する`, `再帰処理を書くときにしか使えない`],
  a: 2,
  exp: `CTE は、サブクエリに名前を付けて先に書いておける構文です。**その 1 つの SQL 文の中だけ**で有効で、実行が終われば消えます。サブクエリが入れ子になって読みにくいときに、処理を上から順に読める形に整理できます。

1 つの WITH に複数の CTE をカンマ区切りで並べ、後の CTE から前の CTE を参照することもできます。PostgreSQL 12 以降は、1 回しか参照しない CTE は通常のサブクエリと同じように最適化されるので、性能を気にせず読みやすさのために使えます。`,
  why: [`テーブルは作られない。`, `一時テーブルは CREATE TEMP TABLE。`, `正しい。`, `再帰（WITH RECURSIVE）以外でも普通に使う。`],
  pt: `WITH = その文の中だけの名前付きサブクエリ。複雑な SQL を読みやすくする。`
},
{
  id: 'sql-033',
  lv: 2,
  q: `部署テーブルが {{parent_id}} で親部署を参照する木構造になっている（階層の深さは不定）。ある部署の配下をすべて取得する方法として適切なのは？`,
  opts: [`階層の数だけ自己結合（JOIN）を書く`, `{{WITH RECURSIVE}} で再帰的に子をたどる`, `{{CONNECT BY PRIOR}} を使う`, `{{GROUP BY ROLLUP(parent_id)}} を使う`],
  a: 1,
  exp: `深さが決まっていない階層（組織、カテゴリ、コメントのスレッドなど）をたどるには、**再帰 CTE（{{WITH RECURSIVE}}）**を使います。

再帰 CTE は 2 つの部分を {{UNION ALL}} でつなぎます。
1. 起点となる行を取る部分（例：id = 1 の部署）
2. 直前に取れた行の子を取る部分（CTE 自身を参照する）

2 の結果が 0 行になるまで繰り返されます。データに循環（A の親が B、B の親が A）があると終わらないので、深さの上限を条件に入れることもあります。`,
  why: [`深さが不定だと書けない。`, `正しい。`, `Oracle 独自の構文で、PostgreSQL にはない。`, `小計・総計を出す集計用の機能。`],
  ex: `WITH RECURSIVE sub AS (
  SELECT id, name, parent_id, 1 AS depth
  FROM departments WHERE id = 1          -- 起点
  UNION ALL
  SELECT d.id, d.name, d.parent_id, s.depth + 1
  FROM departments d
  JOIN sub s ON d.parent_id = s.id       -- 子をたどる
)
SELECT * FROM sub;`,
  pt: `深さ不定の木構造は WITH RECURSIVE（起点 UNION ALL 子をたどる部分）。`
},
{
  id: 'sql-034',
  lv: 1,
  q: `{{CREATE TABLE "UserInfo" (id INT);}} でテーブルを作ったあと、{{SELECT * FROM UserInfo;}} を実行するとどうなる？`,
  opts: [`UserInfo テーブルの内容が返る`, `「relation "userinfo" does not exist」のエラーになる`, `大文字小文字を無視して "UserInfo" が使われる`, `空の結果が返る`],
  a: 1,
  exp: `PostgreSQL は、**ダブルクォートで囲まない識別子（テーブル名や列名）を小文字に変換**して扱います。{{UserInfo}} は {{userinfo}} として探されますが、実際のテーブル名は大文字を含む {{"UserInfo"}} なので見つかりません。

ダブルクォートで作った名前は、以後ずっとダブルクォートで正確に書く必要があり不便です。PostgreSQL では、テーブル名・列名は **小文字のスネークケース（user_info）** にしてクォートしないのが定番です。なお、文字列の値はシングルクォート {{'...'}} で、ダブルクォートは識別子用です。`,
  why: [`クォートなしの UserInfo は userinfo として探される。`, `正しい。`, `クォートした名前は大文字小文字が区別される。`, `テーブルが見つからずエラーになる。`],
  pt: `クォートなしの識別子は小文字になる。名前は小文字スネークケースで付ける。`
},
{
  id: 'sql-035',
  lv: 1,
  q: `score 列に NULL を含むテーブルで {{ORDER BY score DESC}} とした。PostgreSQL では NULL の行はどこに並ぶ？`,
  opts: [`先頭`, `末尾`, `結果から除外される`, `毎回ランダムな位置`],
  a: 0,
  exp: `PostgreSQL は並び替えで **NULL をどの値よりも大きい**ものとして扱います。そのため昇順（ASC）では末尾、降順（DESC）では**先頭**に来ます。「点数の高い順」のランキングで、未採点の人が 1 位に表示される、という不具合になりがちです。

{{ORDER BY score DESC NULLS LAST}} のように {{NULLS FIRST}} / {{NULLS LAST}} で明示できます。なお、MySQL は NULL を最小値として扱うので逆の並びになります。`,
  why: [`正しい。降順では NULL が先頭。`, `それは昇順（ASC）のとき。`, `ORDER BY で行は除外されない。`, `並び順は決まっている。`],
  ex: `SELECT name, score
FROM results
ORDER BY score DESC NULLS LAST;`,
  pt: `PostgreSQL の NULL は最大扱い。DESC だと先頭に来るので NULLS LAST を付ける。`
},
{
  id: 'sql-036',
  lv: 2,
  q: `{{created_at}}（timestamp 型、インデックスあり）から 2024 年 4 月分の注文を、漏れなく、かつインデックスを活かして取得する条件は？`,
  opts: [`{{created_at BETWEEN '2024-04-01' AND '2024-04-30'}}`, `{{to_char(created_at, 'YYYY-MM') = '2024-04'}}`, `{{created_at BETWEEN '2024-04-01' AND '2024-04-30 23:59:59'}}`, `{{created_at >= '2024-04-01' AND created_at < '2024-05-01'}}`],
  a: 3,
  exp: `日時の範囲は「**開始以上・終了未満**」（半開区間）で書くのが基本です。

{{'2024-04-30'}} は 4 月 30 日の 0 時 0 分 0 秒のことなので、BETWEEN で終わりを 4/30 にすると 30 日の 0 時以降の注文が漏れます。{{23:59:59}} まで書いても、timestamp はマイクロ秒まで持つので {{23:59:59.5}} のような行が漏れます。

{{to_char}} や {{created_at::date}} のように列に関数をかけると、結果は正しくても created_at のインデックスが使われにくくなります。「翌月 1 日未満」なら、月末が 30 日か 31 日かを気にする必要もありません。`,
  why: [`4 月 30 日の 0 時より後の注文が漏れる。`, `結果は正しいが、列に関数をかけているのでインデックスが効きにくい。`, `23:59:59 と 0 時の間の端数秒が漏れる。`, `正しい。`],
  pt: `日時の範囲は「>= 開始 AND < 次の開始」。列には関数をかけない。`
},
{
  id: 'sql-037',
  lv: 1,
  q: `employees（10 行、部署は 3 種類）に次の SQL を実行した。結果は何行？`,
  code: `SELECT name, dept, salary,
       SUM(salary) OVER (PARTITION BY dept) AS dept_total
FROM employees;`,
  opts: [`3 行`, `1 行`, `10 行`, `30 行`],
  a: 2,
  exp: `{{SUM(...) OVER (...)}} はウィンドウ関数としての SUM です。GROUP BY と違って**行をまとめず**、各行はそのまま残り、その行が属する部署の合計が横に付きます。そのため結果は元と同じ 10 行です。

{{GROUP BY dept}} で SUM すると 1 部署 1 行（3 行）になり、個人の name は出せません。「各社員の給与と、部署合計に対する割合」のように、明細と集計を並べたいときにウィンドウ関数が便利です。OVER の中に ORDER BY を書くと累計になります。`,
  why: [`それは GROUP BY dept の場合。`, `それは OVER () も GROUP BY もない単なる SUM の場合。`, `正しい。`, `行が掛け算で増えることはない。`],
  ex: `SELECT name, dept, salary,
       ROUND(salary * 100.0 / SUM(salary) OVER (PARTITION BY dept), 1) AS pct
FROM employees;`,
  pt: `集計関数 + OVER は行をまとめない。明細の横に集計値を付けられる。`
},
{
  id: 'sql-038',
  lv: 2,
  q: `通常のビュー（VIEW）とマテリアライズドビュー（MATERIALIZED VIEW）の違いとして正しいのは？`,
  opts: [`マテリアライズドビューは結果を保存しておき、元テーブルの変更は {{REFRESH}} するまで反映されない`, `マテリアライズドビューは元テーブルが変わると自動で即時に更新される`, `通常のビューは結果をディスクに保存している`, `マテリアライズドビューにはインデックスを作れない`],
  a: 0,
  exp: `通常のビューは **SQL に名前を付けたもの**で、データは持ちません。参照するたびに中の SQL が実行されるので、常に最新のデータが見えます。

マテリアライズドビューは**実行結果をテーブルのように保存**します。重い集計を毎回しなくてよいので速い反面、元テーブルが変わっても自動では更新されず、{{REFRESH MATERIALIZED VIEW}} を実行した時点の内容になります。夜間バッチで更新する集計画面などに向いています。

{{REFRESH ... CONCURRENTLY}} を使うと更新中も読み取りを止めずに済みますが、そのマテリアライズドビューにユニークインデックスが必要です。`,
  why: [`正しい。`, `自動更新はされない。REFRESH が必要。`, `通常のビューはデータを持たない。`, `インデックスを作れる。`],
  ex: `CREATE MATERIALIZED VIEW monthly_sales AS
SELECT date_trunc('month', created_at) AS month, SUM(amount) AS total
FROM orders GROUP BY 1;

REFRESH MATERIALIZED VIEW monthly_sales;  -- 最新化`,
  pt: `ビュー = 毎回実行（常に最新）。マテビュー = 結果を保存（REFRESH が必要）。`
},
{
  id: 'sql-039',
  lv: 1,
  q: `jsonb 型の data 列から name の値を**文字列（text）として**取り出す書き方は？`,
  opts: [`{{data -> 'name'}}`, `{{data ->> 'name'}}`, `{{data.name}}`, `{{data['name'] AS text}}`],
  a: 1,
  exp: `jsonb の値を取り出す演算子は 2 種類あります。{{->}} は結果を **jsonb のまま**返し、{{->>}} は **text** で返します。

{{->}} で取り出した文字列は {{"Sato"}} のようにダブルクォート付きの JSON 値なので、{{data -> 'name' = 'Sato'}} と比較するとエラーになったり、思った結果になりません。WHERE で文字列と比較したり画面に出したりするときは {{->>}} を使います。入れ子の中を続けてたどるときは {{->}} をつなぎ、最後だけ {{->>}} にします。`,
  why: [`jsonb のまま返る。`, `正しい。`, `列名.キーの書き方はできない。`, `添字 data['name']（14 以降）は jsonb を返す。AS text は別名を付けるだけ。`],
  ex: `SELECT data ->> 'name' AS name,
       data -> 'address' ->> 'city' AS city
FROM customers
WHERE data ->> 'name' = 'Sato';`,
  pt: `-> は jsonb、->> は text で取り出す。比較や表示は ->>。`
},
{
  id: 'sql-040',
  lv: 2,
  q: `users は論理削除（deleted_at に日時を入れる）を採用している。「削除されていないユーザーの中で email を一意にする」には？`,
  opts: [`{{ALTER TABLE users ADD UNIQUE (email);}}`, `{{CREATE INDEX ON users (email, deleted_at);}}`, `{{CREATE UNIQUE INDEX ON users (email) WHERE deleted_at IS NULL;}}`, `{{ALTER TABLE users ADD CHECK (deleted_at IS NULL);}}`],
  a: 2,
  exp: `インデックスに WHERE を付けると、条件に合う行だけを対象にした**部分インデックス**になります。UNIQUE と組み合わせると、「deleted_at が NULL の行の中でだけ email が一意」という制約を作れます。

普通の UNIQUE 制約では、削除済みユーザーと同じ email で再登録できなくなります。部分インデックスは対象行が少ないぶんサイズも小さく、{{WHERE status = 'pending'}} のように一部の行だけをよく検索する場合の高速化にも使えます。`,
  why: [`削除済みの行も含めて一意になり、同じ email で再登録できない。`, `UNIQUE ではないので重複を防げない。`, `正しい。`, `削除済みの行が存在できなくなる。`],
  pt: `「条件付きで一意」は部分ユニークインデックス（CREATE UNIQUE INDEX ... WHERE）。`
},
]};
