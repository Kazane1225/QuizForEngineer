/**
 * アプリの起動。index.html の `<script src="js/boot.js?v=N">` の `v` を、
 * すべてのモジュールの URL にも付けて読み込む（import map を使う）。
 * こうすると、更新時に index.html の数字を 1 か所上げるだけで、ブラウザのキャッシュが全ファイルで更新される。
 *
 * モジュールのファイルを追加したら、下の MODULES にも追加する（忘れても動くが、そのファイルだけキャッシュが更新されにくくなる）。
 */
(() => {
  'use strict';

  /** js/ からの相対パス */
  const MODULES = [
    'app/main.js', 'app/config.js', 'app/data.js', 'app/store.js', 'app/session.js',
    'app/util.js', 'app/components.js', 'app/dialog.js', 'app/types.js',
    'app/views/home.js', 'app/views/quiz.js', 'app/views/result.js', 'app/views/notes.js',
    'data/java.js', 'data/spring.js', 'data/thymeleaf.js', 'data/sql.js', 'data/htmlcss.js',
    'data/js.js', 'data/security.js', 'data/arch.js', 'data/web.js',
  ];

  const self = /** @type {HTMLScriptElement} */ (document.currentScript);
  const version = new URL(self.src).searchParams.get('v');
  const base = new URL('./', self.src);
  /** @param {string} path */
  const url = path => new URL(path, base).href;
  /** @param {string} path */
  const versioned = path => version ? `${url(path)}?v=${encodeURIComponent(version)}` : url(path);

  const map = document.createElement('script');
  map.type = 'importmap';
  map.textContent = JSON.stringify({ imports: Object.fromEntries(MODULES.map(p => [url(p), versioned(p)])) });
  document.head.appendChild(map);

  import(versioned('app/main.js')).catch(err => {
    console.error(err);
    const app = document.getElementById('app');
    if (app) app.innerHTML = '<p class="loading">読み込みに失敗しました。ページを再読み込みしてください。</p>';
  });
})();
