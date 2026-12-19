/* エンジニア格付けチェック - app */
(() => {
'use strict';

const CATS = [
  { id: 'java',    name: 'Java',          desc: 'オブジェクト指向・コレクション・例外・Stream・並行処理' },
  { id: 'spring',  name: 'Spring Boot',   desc: 'DI・MVC・トランザクション・JPA/MyBatis・バリデーション・Security' },
  { id: 'thymeleaf', name: 'Thymeleaf',   desc: '式の種類・フォーム連携・繰り返しと条件・フラグメント・JS への値渡し' },
  { id: 'sql',     name: 'PostgreSQL',    desc: 'SELECT の基本・JOIN・集計・インデックス・トランザクション' },
  { id: 'htmlcss', name: 'HTML/CSS',      desc: 'セマンティクス・フォーム・ボックスモデル・Flex/Grid・レスポンシブ' },
  { id: 'js',      name: 'JS/jQuery',     desc: 'スコープ・型・非同期・DOM・イベント・jQuery の定番' },
  { id: 'security', name: 'セキュリティ',  desc: 'インジェクション・XSS・CSRF・認証と認可・パスワード・安全な設定' },
  { id: 'arch',    name: '設計・アーキテクチャ', desc: 'レイヤー構成・SOLID・DB 設計・ロック・スケール・テスト' },
  { id: 'web',     name: 'Git・HTTP',     desc: 'Git の操作とチーム開発・HTTP の基本' },
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const LV = { 1: '基礎', 2: '応用' };
const EXAM = { count: 30, minutes: 25 };

/* ---------- data ---------- */
const Q = [];
for (const pack of (window.QUIZ_DATA || [])) {
  // id を明示した問題はその id を使う（分野を移動しても学習記録を引き継ぐため）
  pack.items.forEach((it, i) => Q.push({ ...it, cat: pack.cat, id: it.id || `${pack.cat}-${String(i + 1).padStart(3, '0')}` }));
}
const BY_ID = Object.fromEntries(Q.map(q => [q.id, q]));
if (Object.keys(BY_ID).length !== Q.length) console.warn('問題の id が重複しています');
const catCount = id => Q.filter(q => q.cat === id).length;

/* ---------- storage ---------- */
const KEY = 'qfe-v1';
const def = () => ({ q: {}, set: { cats: CATS.map(c => c.id), count: 10, lv: 0 }, session: null });
let P;
try { P = Object.assign(def(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { P = def(); }
P.set.cats = (P.set.cats || []).filter(id => CAT[id]);
// 後から追加した分野は、既存ユーザーの出題対象にも自動で含める
const knownCats = P.set.known || ['java', 'spring', 'sql', 'htmlcss', 'js', 'web'];
for (const c of CATS) if (!knownCats.includes(c.id) && !P.set.cats.includes(c.id)) P.set.cats.push(c.id);
P.set.known = CATS.map(c => c.id);
if (!P.set.cats.length) P.set.cats = CATS.map(c => c.id);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const rec = id => P.q[id] || (P.q[id] = { n: 0, ok: 0, last: null, star: false });

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// text format: {{code}} → <code>, **bold** → <b>, blank line → paragraph
const inline = s => esc(s).replace(/\{\{(.+?)\}\}(?!\})/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const paras = s => String(s).trim().split(/\n\s*\n/).map(p => `<p>${inline(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const starSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

function catStats(id) {
  const qs = id ? Q.filter(q => q.cat === id) : Q;
  let seen = 0, mastered = 0, weak = 0, n = 0, ok = 0;
  for (const q of qs) {
    const r = P.q[q.id]; if (!r || !r.n) continue;
    seen++; n += r.n; ok += r.ok;
    if (r.last === true) mastered++; else weak++;
  }
  return { total: qs.length, seen, mastered, weak, rate: pct(ok, n) };
}
const isWeak = q => P.q[q.id] && P.q[q.id].n > 0 && P.q[q.id].last === false;
const isNew = q => !P.q[q.id] || !P.q[q.id].n;
const isStar = q => !!(P.q[q.id] && P.q[q.id].star);

/* ---------- router ---------- */
let timerId = null;
// 画面の切り替えはこのアプリ側で管理するので、ブラウザによるスクロール位置の復元は使わない
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function route() {
  clearInterval(timerId);
  const h = location.hash.slice(1) || 'home';
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', false));
  const nav = document.querySelector(`[data-nav="${h === 'notes' ? 'notes' : 'home'}"]`);
  if (nav) nav.setAttribute('aria-current', 'page');
  if (h === 'quiz' && P.session && !P.session.done) viewQuiz();
  else if (h === 'result' && P.session && P.session.done) viewResult();
  else if (h === 'notes') viewNotes();
  else {
    if (h !== 'home') history.replaceState(null, '', '#home');
    viewHome();
  }
  // 別の画面に切り替わったら先頭から表示する（前の画面のスクロール位置を引き継がない）
  window.scrollTo(0, 0);
}
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- home ---------- */
function pool(filter) {
  return Q.filter(q => P.set.cats.includes(q.cat) && (!P.set.lv || q.lv === P.set.lv) && (!filter || filter(q)));
}
function viewHome() {
  const all = catStats();
  const s = P.set;
  const base = pool(), weak = pool(isWeak), fresh = pool(isNew), star = pool(isStar);
  const resume = P.session && !P.session.done;
  app.innerHTML = `
  <section class="hero">
    <div>
      <h1>エンジニア<span class="nowrap">格付けチェック</span></h1>
      <p class="lead">Java / Spring Boot / Thymeleaf / PostgreSQL / HTML・CSS / JavaScript・jQuery / セキュリティ / 設計 / Git・HTTP の全${Q.length}問。答えるたびに、正解の理由・ほかの選択肢が違う理由・コード例・覚えるポイントが出ます。</p>
    </div>
    <div class="kpis">
      <div class="kpi"><b>${all.seen}<small style="font-size:16px">/${all.total}</small></b><span>解いた問題</span></div>
      <div class="kpi"><b>${all.seen ? all.rate + '%' : '—'}</b><span>累計正答率</span></div>
      <div class="kpi"><b>${all.weak}</b><span>苦手（直近で不正解）</span></div>
    </div>
  </section>

  <nav class="map" aria-label="出題する分野">
    ${CATS.map(c => `<button class="st" style="--c:var(--${c.id})" data-cat="${c.id}" aria-pressed="${s.cats.includes(c.id)}"><span class="dot"></span><b>${c.name}</b><small>${catCount(c.id)}問</small></button>`).join('')}
  </nav>

  <section class="panel">
    <h2>出題設定</h2>
    <div class="opts-row">
      <div class="field"><span>分野</span><div class="seg"><button data-allcats="1" aria-pressed="${s.cats.length === CATS.length}">全分野</button><button data-allcats="0" aria-pressed="false">選択解除</button></div></div>
      <div class="field"><span>問題数</span><div class="seg">${[10, 20, 30, 0].map(n => `<button data-count="${n}" aria-pressed="${s.count === n}">${n || '全部'}</button>`).join('')}</div></div>
      <div class="field"><span>難易度</span><div class="seg">${[0, 1, 2].map(l => `<button data-lv="${l}" aria-pressed="${s.lv === l}">${l ? LV[l] : 'すべて'}</button>`).join('')}</div></div>
    </div>
    <div class="modes">
      ${resume ? `<button class="mode primary" data-mode="resume"><b>続きから</b><span>${P.session.title}・${P.session.idx + 1}/${P.session.ids.length}問目</span></button>` : ''}
      <button class="mode ${resume ? '' : 'primary'}" data-mode="normal" ${base.length ? '' : 'disabled'}><b>ランダム出題</b><span>選んだ分野から ${Math.min(s.count || base.length, base.length)}問</span></button>
      <button class="mode" data-mode="weak" ${weak.length ? '' : 'disabled'}><b>苦手だけ</b><span>直近で間違えた ${weak.length}問</span></button>
      <button class="mode" data-mode="new" ${fresh.length ? '' : 'disabled'}><b>未回答だけ</b><span>まだ解いていない ${fresh.length}問</span></button>
      <button class="mode" data-mode="star" ${star.length ? '' : 'disabled'}><b>ブックマーク</b><span>★を付けた ${star.length}問</span></button>
      <button class="mode" data-mode="exam" ${base.length ? '' : 'disabled'}><b>模擬試験</b><span>${EXAM.count}問・${EXAM.minutes}分・解説は最後にまとめて</span></button>
    </div>
  </section>

  <h2 style="font:800 20px Figtree,'Noto Sans JP',sans-serif;margin:0 0 12px">分野ごとの習得状況</h2>
  <section class="cats">
    ${CATS.map(c => { const st = catStats(c.id); return `
      <article class="cat" style="--c:var(--${c.id})">
        <h3>${c.name}</h3><p>${c.desc}</p>
        <div class="meter"><span>習得</span><span class="track"><span class="fill" style="width:${pct(st.mastered, st.total)}%"></span></span><span class="num">${st.mastered}/${st.total}</span></div>
        <div class="meter"><span>正答率</span><span class="track"><span class="fill" style="width:${st.rate}%;opacity:.55"></span></span><span class="num">${st.seen ? st.rate + '%' : '—'}</span></div>
        <div class="row"><button class="btn small" data-only="${c.id}">この分野だけ解く</button><a class="btn small sub" href="#notes" data-notecat="${c.id}">ノートで読む</a></div>
      </article>`; }).join('')}
  </section>
  <div class="row" style="margin-top:22px"><button class="btn small danger" id="wipe">学習記録をリセット</button></div>`;
}

app.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (d.cat) { const c = P.set.cats; const i = c.indexOf(d.cat); i >= 0 ? c.splice(i, 1) : c.push(d.cat); save(); return viewHome(); }
  if (d.allcats) { P.set.cats = d.allcats === '1' ? CATS.map(c => c.id) : []; save(); return viewHome(); }
  if (d.count !== undefined) { P.set.count = +d.count; save(); return viewHome(); }
  if (d.lv !== undefined) { P.set.lv = +d.lv; save(); return viewHome(); }
  if (d.only) { P.set.cats = [d.only]; save(); return start('normal'); }
  if (d.notecat) { notesState.cat = d.notecat; return; }
  if (d.mode) return d.mode === 'resume' ? go('quiz') : start(d.mode);
  if (t.id === 'wipe') return confirmBox('学習記録をリセットしますか？', '正答率・苦手・ブックマークがすべて消えます。元に戻せません。', 'リセットする', () => { P = def(); save(); viewHome(); });
});

function start(mode, ids) {
  const s = P.set;
  let list, title;
  if (ids) { list = ids; title = '解き直し'; }
  else if (mode === 'exam') { list = shuffle(pool()).slice(0, EXAM.count); title = '模擬試験'; }
  else {
    const f = { normal: null, weak: isWeak, new: isNew, star: isStar }[mode];
    title = { normal: 'ランダム出題', weak: '苦手だけ', new: '未回答だけ', star: 'ブックマーク' }[mode];
    list = shuffle(pool(f)); if (s.count) list = list.slice(0, s.count);
    list = list.map(q => q.id);
  }
  list = list.map(q => typeof q === 'string' ? q : q.id);
  if (!list.length) return;
  P.session = {
    mode: ids ? 'normal' : mode, title, ids: list, idx: 0, ans: {},
    perm: Object.fromEntries(list.map(id => [id, shuffle(BY_ID[id].opts.map((_, i) => i))])),
    t0: Date.now(), limit: mode === 'exam' ? EXAM.minutes * 60 : 0, done: false, elapsed: 0,
  };
  save(); go('quiz');
}

/* ---------- quiz ---------- */
function explain(q, chosen) {
  const why = q.why ? `<h4>選択肢ごとの解説</h4><ul class="why">${q.opts.map((o, i) => q.why[i] ? `<li class="${i === q.a ? 'right' : ''}">${i === q.a ? '○' : '×'} ${inline(o)} — ${inline(q.why[i])}</li>` : '').join('')}</ul>` : '';
  return `<div class="exp" style="--c:var(--${q.cat})">
    <h4>正解</h4><p class="answer">${inline(q.opts[q.a])}</p>
    <h4>解説</h4>${paras(q.exp)}
    ${why}
    ${q.ex ? `<h4>コード例</h4><pre><code>${esc(q.ex.trim())}</code></pre>` : ''}
    ${q.pt ? `<div class="pt"><b>ここだけ覚える</b>${inline(q.pt)}</div>` : ''}
  </div>`;
}

function viewQuiz() {
  const S = P.session, id = S.ids[S.idx], q = BY_ID[id];
  if (!q) { P.session = null; save(); return go('home'); }
  const exam = S.mode === 'exam';
  const picked = S.ans[id];
  const answered = picked !== undefined && !exam;
  const perm = S.perm[id] || q.opts.map((_, i) => i);
  const r = rec(id);
  app.innerHTML = `
  <div class="qwrap">
    <div class="qbar">
      <span class="count">${S.idx + 1} / ${S.ids.length}</span>
      <span class="track"><span class="fill" style="width:${pct(S.idx + (answered ? 1 : 0), S.ids.length)}%"></span></span>
      ${exam ? `<span class="timer" id="timer"></span>` : ''}
      <button class="btn small sub" id="quit">${exam ? '採点する' : 'やめる'}</button>
    </div>
    <article class="qcard" style="--c:var(--${q.cat})">
      <div class="qmeta"><span class="tag">${CAT[q.cat].name}</span><span class="lv">${LV[q.lv] || '基礎'}</span>
        ${r.n ? `<span class="lv" style="border-color:transparent">これまで ${r.ok}/${r.n} 正解</span>` : ''}
        <button class="star" id="star" aria-pressed="${!!r.star}">${starSvg}${r.star ? 'ブックマーク中' : 'ブックマーク'}</button></div>
      <p class="qtext">${inline(q.q)}</p>
      ${q.code ? `<pre><code>${esc(q.code.trim())}</code></pre>` : ''}
      <ul class="choices">
        ${perm.map((oi, k) => {
          let cls = '';
          if (answered) cls = oi === q.a ? 'ok' : oi === picked ? 'ng' : '';
          else if (exam && oi === picked) cls = 'sel';
          return `<li><button class="choice ${cls}" data-oi="${oi}" ${answered ? 'disabled' : ''}><span class="k">${k + 1}</span><span>${inline(q.opts[oi])}</span></button></li>`;
        }).join('')}
      </ul>
      ${answered ? `<p class="verdict ${picked === q.a ? 'ok' : 'ng'}">${picked === q.a ? '正解' : '不正解'}</p>${explain(q, picked)}` : ''}
      <div class="qnav">
        <button class="btn sub" id="prev" ${S.idx ? '' : 'disabled'} style="${S.idx ? '' : 'visibility:hidden'}">前へ</button>
        ${answered || exam ? `<button class="btn" id="next" ${exam && picked === undefined ? 'disabled' : ''}>${S.idx + 1 < S.ids.length ? '次の問題' : (exam ? '採点する' : '結果を見る')}</button>` : ''}
      </div>
      <p class="keys">キーボード：1〜4 で選択／Enter で次へ／← で前へ</p>
    </article>
  </div>`;
  if (exam) tick();
  if (answered) { const n = $('#next'); n && n.focus({ preventScroll: true }); }
}

function tick() {
  const S = P.session;
  const draw = () => {
    const left = S.limit - (Date.now() - S.t0) / 1000;
    const el = $('#timer'); if (!el) return clearInterval(timerId);
    if (left <= 0) { clearInterval(timerId); return finish(); }
    el.textContent = '残り ' + fmtTime(left);
    el.classList.toggle('low', left < 120);
  };
  draw(); clearInterval(timerId); timerId = setInterval(draw, 1000);
}

function pick(oi) {
  const S = P.session, id = S.ids[S.idx], q = BY_ID[id];
  if (S.mode === 'exam') { S.ans[id] = oi; save(); return viewQuiz(); }
  if (S.ans[id] !== undefined) return;
  S.ans[id] = oi;
  const r = rec(id); r.n++; if (oi === q.a) r.ok++; r.last = oi === q.a;
  save(); viewQuiz();
}
function next() {
  const S = P.session, id = S.ids[S.idx];
  if (S.ans[id] === undefined) return;
  if (S.idx + 1 >= S.ids.length) return finish();
  S.idx++; save(); viewQuiz(); window.scrollTo({ top: 0 });
}
function prev() { const S = P.session; if (S.idx) { S.idx--; save(); viewQuiz(); window.scrollTo({ top: 0 }); } }
function finish() {
  const S = P.session;
  if (S.mode === 'exam') {
    for (const id of S.ids) { const a = S.ans[id]; if (a === undefined) continue; const r = rec(id); r.n++; if (a === BY_ID[id].a) r.ok++; r.last = a === BY_ID[id].a; }
  }
  S.elapsed = Math.round((Date.now() - S.t0) / 1000); S.done = true; save(); go('result');
}

app.addEventListener('click', e => {
  if (!P.session || P.session.done || location.hash !== '#quiz') return;
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.oi !== undefined) return pick(+t.dataset.oi);
  if (t.id === 'next') return next();
  if (t.id === 'prev') return prev();
  if (t.id === 'star') { const r = rec(P.session.ids[P.session.idx]); r.star = !r.star; save(); return viewQuiz(); }
  if (t.id === 'quit') {
    if (P.session.mode === 'exam') return confirmBox('採点しますか？', '未回答の問題は不正解として扱います。', '採点する', finish);
    const answeredAny = Object.keys(P.session.ans).length;
    if (!answeredAny) { P.session = null; save(); return go('home'); }
    return confirmBox('ここで終了しますか？', 'ここまでの結果を表示します。', '結果を見る', () => { P.session.ids = P.session.ids.filter(id => P.session.ans[id] !== undefined); finish(); });
  }
});

document.addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if ($('.dlg')) { if (e.key === 'Escape') $('.dlg').remove(); return; }
  if (location.hash !== '#quiz' || !P.session || P.session.done) return;
  const S = P.session, id = S.ids[S.idx], q = BY_ID[id];
  if (/^[1-9]$/.test(e.key)) {
    const k = +e.key - 1, perm = S.perm[id];
    if (k < q.opts.length && (S.mode === 'exam' || S.ans[id] === undefined)) pick(perm[k]);
  } else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); next(); }
  else if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') prev();
});

/* ---------- result ---------- */
function viewResult() {
  const S = P.session;
  const rows = S.ids.map(id => ({ q: BY_ID[id], a: S.ans[id] })).filter(x => x.q);
  const ok = rows.filter(x => x.a === x.q.a).length;
  const p = pct(ok, rows.length);
  const rank = p >= 90 ? '一流エンジニア' : p >= 75 ? '普通エンジニア' : p >= 60 ? '二流エンジニア' : p >= 40 ? '三流エンジニア' : 'そっくりさん';
  const wrong = rows.filter(x => x.a !== x.q.a).map(x => x.q.id);
  const cats = CATS.map(c => { const r = rows.filter(x => x.q.cat === c.id); return { c, n: r.length, ok: r.filter(x => x.a === x.q.a).length }; }).filter(x => x.n);
  app.innerHTML = `
  <section class="score">
    <div>
      <p style="margin:0;color:var(--soft);font-weight:700">${esc(S.title)}の結果</p>
      <div class="big">${p}<small>%</small></div>
      <p class="rank">${rank}</p>
      <p style="margin:0;color:var(--soft)">${ok} / ${rows.length} 正解・${fmtTime(S.elapsed)}</p>
    </div>
    <div class="panel" style="margin:0">
      <h2>分野別</h2>
      ${cats.map(x => `<div class="meter" style="--c:var(--${x.c.id});grid-template-columns:7.5em minmax(0,1fr) 3.4em"><span>${x.c.name}</span><span class="track"><span class="fill" style="width:${pct(x.ok, x.n)}%"></span></span><span class="num">${x.ok}/${x.n}</span></div>`).join('')}
    </div>
  </section>
  <div class="row" style="margin-bottom:22px">
    ${wrong.length ? `<button class="btn" id="retry">間違えた${wrong.length}問を解き直す</button>` : ''}
    <button class="btn sub" id="home">ホームへ</button>
  </div>
  <h2 style="font:800 20px Figtree,'Noto Sans JP',sans-serif;margin:0 0 12px">${wrong.length ? '間違えた問題から順に確認' : '全問正解！ 解説も読んでおきましょう'}</h2>
  <div class="list">${rows.sort((x, y) => (x.a === x.q.a) - (y.a === y.q.a)).map(x => item(x.q, x.a, x.a !== x.q.a)).join('')}</div>`;
  app.onclick = e => {
    const t = e.target.closest('button'); if (!t || location.hash !== '#result') return;
    if (t.id === 'retry') start('normal', wrong);
    if (t.id === 'home') { P.session = null; save(); go('home'); }
  };
}

function item(q, a, open) {
  const m = a === undefined ? 'na' : a === q.a ? 'ok' : 'ng';
  const yours = a === undefined ? (m === 'na' && P.session && P.session.done ? '未回答' : '') : `あなたの回答：${inline(q.opts[a])}`;
  return `<details class="item" style="--c:var(--${q.cat})" ${open ? 'open' : ''}>
    <summary><span class="mark ${m}">${m === 'ok' ? '○' : m === 'ng' ? '×' : '・'}</span><span class="s">${inline(q.q)}<small>${CAT[q.cat].name}・${LV[q.lv] || '基礎'}${yours ? '・' + yours : ''}</small></span></summary>
    <div class="body">${q.code ? `<pre><code>${esc(q.code.trim())}</code></pre>` : ''}${explain(q, a)}</div>
  </details>`;
}

/* ---------- notes ---------- */
const notesState = { cat: '', kw: '', f: '' };
function viewNotes() {
  app.onclick = null;
  app.innerHTML = `
  <h1 style="font-size:clamp(28px,4.5vw,40px)">学習ノート</h1>
  <p class="lead" style="margin-bottom:18px">全${Q.length}問の問題・正解・解説を読めます。キーワード検索（例：Transactional、JOIN、this）もできます。</p>
  <div class="filters">
    <input id="kw" type="search" placeholder="キーワードで検索" value="${esc(notesState.kw)}" aria-label="キーワード">
    <select id="fc" aria-label="分野"><option value="">全分野</option>${CATS.map(c => `<option value="${c.id}" ${notesState.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
    <select id="ff" aria-label="絞り込み">${[['', 'すべて'], ['weak', '苦手'], ['star', 'ブックマーク'], ['new', '未回答']].map(([v, l]) => `<option value="${v}" ${notesState.f === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
  </div>
  <p class="hitcount" id="hits"></p>
  <div class="list" id="nl"></div>`;
  const draw = () => {
    const kw = notesState.kw.trim().toLowerCase();
    const f = { weak: isWeak, star: isStar, new: isNew }[notesState.f];
    const list = Q.filter(q => (!notesState.cat || q.cat === notesState.cat) && (!f || f(q)) &&
      (!kw || [q.q, q.code, q.exp, q.ex, q.pt, ...q.opts].join(' ').toLowerCase().includes(kw)));
    $('#hits').textContent = `${list.length}件`;
    $('#nl').innerHTML = list.length ? list.map(q => item(q, undefined, false)).join('') : '<div class="empty">該当する問題がありません</div>';
  };
  $('#kw').addEventListener('input', e => { notesState.kw = e.target.value; draw(); });
  $('#fc').addEventListener('change', e => { notesState.cat = e.target.value; draw(); });
  $('#ff').addEventListener('change', e => { notesState.f = e.target.value; draw(); });
  draw();
}

/* ---------- dialog ---------- */
function confirmBox(title, text, okLabel, onOk) {
  const d = document.createElement('div');
  d.className = 'dlg';
  d.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="dlgt"><h3 id="dlgt">${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="btn" data-ok>${esc(okLabel)}</button><button class="btn sub" data-cancel>キャンセル</button></div></div>`;
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-cancel]')) d.remove();
    else if (e.target.closest('[data-ok]')) { d.remove(); onOk(); }
  });
  document.body.appendChild(d);
  d.querySelector('[data-ok]').focus();
}

window.addEventListener('hashchange', () => { app.onclick = null; route(); });
route();
})();
