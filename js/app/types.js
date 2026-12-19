/**
 * 型定義だけを置くファイル（実行時には何もしない）。
 * 各ファイルからは `import('./types.js').Question` のように参照する。
 * @module types
 */

/**
 * 1 問分のデータ。文字列では `{{code}}` がインラインコード、`**太字**` が太字、空行が段落区切りになる。
 * @typedef {object} QuestionData
 * @property {string} id       学習記録と結び付く一意な ID（変更・再利用しない）
 * @property {1 | 2} lv        難易度（1 = 基礎, 2 = 応用）
 * @property {string} q        問題文
 * @property {string} [code]   問題に付けるコード
 * @property {string[]} opts   選択肢（表示時にシャッフルされる）
 * @property {number} a        正解の opts の位置
 * @property {string} exp      解説
 * @property {string[]} [why]  選択肢ごとの解説（opts と同じ順）
 * @property {string} [ex]     コード例
 * @property {string} [pt]     一行のまとめ（画面では「ここだけ覚える」）
 */

/**
 * 分野ごとのデータファイル（js/data/*.js）の default export。
 * @typedef {object} QuizPack
 * @property {CategoryId} cat
 * @property {QuestionData[]} items
 */

/**
 * 分野 ID が付いた、アプリ内で使う問題。
 * @typedef {QuestionData & { cat: CategoryId }} Question
 */

/** @typedef {'java' | 'spring' | 'thymeleaf' | 'sql' | 'htmlcss' | 'js' | 'security' | 'arch' | 'web'} CategoryId */

/**
 * @typedef {object} Category
 * @property {CategoryId} id
 * @property {string} name  表示名
 * @property {string} desc  ホーム画面の説明文
 */

/**
 * 1 問ごとの学習記録。
 * @typedef {object} QuestionRecord
 * @property {number} n           回答した回数
 * @property {number} ok          正解した回数
 * @property {boolean | null} last 直近の回答が正解だったか（未回答なら null）
 * @property {boolean} star       ブックマークしているか
 */

/** @typedef {'new' | 'weak' | 'mastered'} QuestionStatus 未回答／苦手（直近で不正解）／習得（直近で正解） */

/** @typedef {'normal' | 'weak' | 'new' | 'star' | 'exam'} ModeId */

/**
 * 出題の設定。
 * @typedef {object} Settings
 * @property {CategoryId[]} cats  出題する分野
 * @property {number} count       問題数（0 = 全部）
 * @property {0 | 1 | 2} lv       難易度（0 = すべて）
 * @property {CategoryId[]} [known] 前回までに存在した分野（新しい分野を自動で出題対象に含めるため）
 */

/**
 * 解いている途中、または採点済みの出題セッション。
 * @typedef {object} Session
 * @property {ModeId} mode
 * @property {string} title                    結果画面などに出す名前
 * @property {string[]} ids                    出題する問題 ID（出題順）
 * @property {number} idx                      いま表示している問題の位置
 * @property {Record<string, number>} ans      問題 ID → 選んだ選択肢（opts の位置）
 * @property {Record<string, number[]>} perm   問題 ID → 選択肢の表示順
 * @property {number} t0                       開始時刻（ms）
 * @property {number} limit                    制限時間（秒、0 = なし）
 * @property {boolean} done                    採点済みか
 * @property {number} elapsed                  かかった時間（秒）
 * @property {number} [rankBefore]             開始時の格付け（RANKS の添字、未判定なら -1）。結果画面でランクの変化を出すのに使う
 */

/**
 * いまの格付け（ホーム画面・結果画面）。
 * @typedef {object} CurrentRank
 * @property {boolean} ready     格付けが出ているか（解いた問題が足りなければ false）
 * @property {number} remaining  格付けが出るまでに必要な回答の回数
 * @property {number} rate       回答 1 回ごとに数えた正答率（%）。直近 RANK_WINDOW 回（履歴が足りなければ累計）
 * @property {number} index      RANKS の添字（0 が最上位、未判定なら -1）
 * @property {number} need       1 つ上のランクに届くまでに、続けて正解する必要がある回数
 * @property {number} n          rate のもとになった回答の回数
 * @property {boolean} recent    rate が直近の履歴によるものか（false なら履歴を残す前からの累計）
 */

/**
 * localStorage に保存するアプリ全体の状態。
 * @typedef {object} AppState
 * @property {number} ver                           保存形式のバージョン
 * @property {Record<string, QuestionRecord>} q     問題 ID → 学習記録
 * @property {(0 | 1)[]} log                        格付け用の回答の履歴（1 = 正解、古い順、最大 RANK_WINDOW 件）
 * @property {Settings} set
 * @property {Session | null} session
 */

/**
 * 画面。ルーターが切り替えのたびに render を呼び、画面内のクリックとキー入力を渡す。
 * @typedef {object} View
 * @property {() => void} render                                    画面を描画する
 * @property {(target: HTMLElement, e: MouseEvent) => void} [onClick] 画面内のボタン・リンクが押されたとき
 * @property {(e: KeyboardEvent) => void} [onKey]                   キーが押されたとき（入力欄・ダイアログ表示中を除く）
 * @property {() => void} [leave]                                   別の画面に切り替わる直前の後片付け
 */

export {};
