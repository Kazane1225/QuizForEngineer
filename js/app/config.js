/**
 * アプリ全体の定数。分野を追加する手順は README の「問題の追加」を参照。
 * @module config
 */

/** @typedef {import('./types.js').Category} Category */

/**
 * 分野の一覧。この並び順がホーム画面・ノートでの表示順になる。
 * @type {Category[]}
 */
export const CATS = [
  { id: 'java',      name: 'Java',                desc: 'オブジェクト指向・コレクション・例外・Stream・並行処理' },
  { id: 'spring',    name: 'Spring Boot',         desc: 'DI・MVC・トランザクション・JPA/MyBatis・バリデーション・Security' },
  { id: 'thymeleaf', name: 'Thymeleaf',           desc: '式の種類・フォーム連携・繰り返しと条件・フラグメント・JS への値渡し' },
  { id: 'sql',       name: 'PostgreSQL',          desc: 'SELECT の基本・JOIN・集計・インデックス・トランザクション' },
  { id: 'htmlcss',   name: 'HTML/CSS',            desc: 'セマンティクス・フォーム・ボックスモデル・Flex/Grid・レスポンシブ' },
  { id: 'js',        name: 'JS/jQuery',           desc: 'スコープ・型・非同期・DOM・イベント・jQuery の定番' },
  { id: 'security',  name: 'セキュリティ',         desc: 'インジェクション・XSS・CSRF・認証と認可・パスワード・安全な設定' },
  { id: 'arch',      name: '設計・アーキテクチャ', desc: 'レイヤー構成・SOLID・DB 設計・ロック・スケール・テスト' },
  { id: 'web',       name: 'Git・HTTP',           desc: 'Git の操作とチーム開発・HTTP の基本' },
];

/** 分野 ID → 分野 */
export const CAT = /** @type {Record<string, Category>} */ (Object.fromEntries(CATS.map(c => [c.id, c])));

/** すべての分野 ID */
export const ALL_CAT_IDS = CATS.map(c => c.id);

/** 難易度の表示名 */
export const LV = /** @type {Record<number, string>} */ ({ 1: '基礎', 2: '応用' });

/** @param {number} lv */
export const lvName = lv => LV[lv] || LV[1];

/** 模擬試験の問題数と制限時間 */
export const EXAM = { count: 30, minutes: 25 };

/** ホーム画面で選べる問題数（0 = 全部） */
export const COUNT_CHOICES = [10, 20, 30, 0];

/**
 * 結果画面の格付け。正答率が min 以上の最初の行が選ばれる（上から順に判定）。
 * @type {{ min: number, label: string }[]}
 */
export const RANKS = [
  { min: 90, label: '一流エンジニア' },
  { min: 75, label: '普通エンジニア' },
  { min: 60, label: '二流エンジニア' },
  { min: 40, label: '三流エンジニア' },
  { min: 0,  label: 'そっくりさん' },
];

/**
 * 正答率から格付けを返す。
 * @param {number} percent 0〜100
 */
export const rankOf = percent => (RANKS.find(r => percent >= r.min) || RANKS[RANKS.length - 1]).label;
