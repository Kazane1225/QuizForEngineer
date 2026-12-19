/**
 * ホーム画面：学習状況・出題設定・出題モードの選択。
 * @module views/home
 */

import { CATS, ALL_CAT_IDS, LV, COUNT_CHOICES, RANKS, RANK_MIN_ANSWERS } from '../config.js';
import { Q, catCount } from '../data.js';
import { state, save, resetAll, catStats, pool, currentRank } from '../store.js';
import { MODES, start, activeSession } from '../session.js';
import { meter } from '../components.js';
import { confirmBox } from '../dialog.js';
import { app, pct, go } from '../util.js';
import { setNotesCategory } from './notes.js';

/** @typedef {import('../types.js').ModeId} ModeId */
/** @typedef {import('../types.js').View} View */

/** 上部の数字（解いた問題・正答率・苦手） */
function kpis() {
  const all = catStats();
  return `
    <div class="kpis">
      <div class="kpi"><b>${all.seen}<small>/${all.total}</small></b><span>解いた問題</span></div>
      <div class="kpi"><b>${all.seen ? all.rate + '%' : '—'}</b><span>累計正答率</span></div>
      <div class="kpi"><b>${all.weak}</b><span>苦手（直近で不正解）</span></div>
    </div>`;
}

/** いまの格付けのカード（ランク・次のランクまでの距離） */
function rankCard() {
  const r = currentRank();
  if (!r.ready) {
    const done = RANK_MIN_ANSWERS - r.remaining;
    return `
    <div class="rank-card rank-tier-none">
      <span class="rank-cap">現在の格付け</span>
      <b class="rank-name">判定中</b>
      <div class="rank-bar" role="progressbar" aria-label="格付けまでの進み具合" aria-valuemin="0" aria-valuemax="${RANK_MIN_ANSWERS}" aria-valuenow="${done}">
        <i style="width:${pct(done, RANK_MIN_ANSWERS)}%"></i>
      </div>
      <p class="rank-note">あと <b>${r.remaining}問</b> 解くと格付けされます</p>
    </div>`;
  }
  const rank = RANKS[r.index], next = RANKS[r.index - 1];
  const note = next
    ? `次の「${next.label}」まであと <b>${next.min - r.rate}%</b>（あと${r.need}問続けて正解すると到達）`
    : '最高ランクです。苦手を解き直して維持しましょう';
  // しきい値の目盛り（0% は除く）
  const ticks = RANKS.filter(x => x.min > 0).map(x => `<span class="tick" style="left:${x.min}%"></span>`).join('');
  return `
    <div class="rank-card rank-tier-${rank.tier}">
      <span class="rank-cap">現在の格付け</span>
      <b class="rank-name"><span class="medal" aria-hidden="true"></span>${rank.label}</b>
      <div class="rank-bar" role="meter" aria-label="格付けの正答率" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.rate}">
        <i style="width:${r.rate}%"></i>${ticks}
      </div>
      <p class="rank-note">${r.recent ? `直近${r.n}回` : '累計'}の正答率 <b>${r.rate}%</b>・${note}</p>
    </div>`;
}

/** 出題する分野の欄：見出し・一括選択のボタン・分野の ON/OFF を切り替える路線図 */
function categoryField() {
  const { cats } = state.set;
  const all = cats.length === CATS.length;
  return `
    <div class="field cat-field" role="group" aria-labelledby="cat-label">
      <div class="field-head">
        <span id="cat-label">分野<span class="field-note">${cats.length
          ? `（${cats.length}/${CATS.length} 選択中・押して切り替え）`
          : '（1つ以上選んでください）'}</span></span>
        <div class="row">
          <button class="btn small sub" data-allcats="1" ${all ? 'disabled' : ''}>すべて選ぶ</button>
          <button class="btn small sub" data-allcats="0" ${cats.length ? '' : 'disabled'}>すべて外す</button>
        </div>
      </div>
      <div class="map">
        ${CATS.map(c => `
          <button class="st" style="--c:var(--${c.id})" data-cat="${c.id}" aria-pressed="${cats.includes(c.id)}">
            <span class="dot"></span><b>${c.name}</b><small>${catCount(c.id)}問</small>
          </button>`).join('')}
      </div>
    </div>`;
}

/**
 * 横並びの選択ボタン。
 * @param {string} label
 * @param {string} attr 押されたときに読む data 属性名
 * @param {{ value: string | number, text: string, pressed: boolean }[]} items
 */
const segment = (label, attr, items) => `
  <div class="field"><span>${label}</span><div class="seg">
    ${items.map(it => `<button data-${attr}="${it.value}" aria-pressed="${it.pressed}">${it.text}</button>`).join('')}
  </div></div>`;

/** 出題設定と出題モードのボタン */
function settingsPanel() {
  const s = state.set;
  const resume = activeSession();
  const modeButtons = /** @type {[ModeId, typeof MODES[ModeId]][]} */ (Object.entries(MODES)).map(([id, m], i) => {
    const n = pool(m.filter).length;
    const primary = !resume && i === 0;
    return `<button class="mode ${primary ? 'primary' : ''}" data-mode="${id}" ${n ? '' : 'disabled'}><b>${m.title}</b><span>${m.desc(n, s)}</span></button>`;
  });
  return `
    <section class="panel">
      <h2>出題設定</h2>
      ${categoryField()}
      <div class="opts-row">
        ${segment('問題数', 'count', COUNT_CHOICES.map(n => ({ value: n, text: n ? String(n) : '全部', pressed: s.count === n })))}
        ${segment('難易度', 'lv', [0, 1, 2].map(l => ({ value: l, text: l ? LV[l] : 'すべて', pressed: s.lv === l })))}
      </div>
      <div class="modes">
        ${resume ? `<button class="mode primary" data-mode="resume"><b>続きから</b><span>${resume.title}・${resume.idx + 1}/${resume.ids.length}問目</span></button>` : ''}
        ${modeButtons.join('')}
      </div>
    </section>`;
}

/** 分野ごとの習得状況のカード */
function categoryCards() {
  return `
    <h2 class="section-title">分野ごとの習得状況</h2>
    <section class="cats">
      ${CATS.map(c => {
        const st = catStats(c.id);
        return `
        <article class="cat" style="--c:var(--${c.id})">
          <h3>${c.name}</h3><p>${c.desc}</p>
          ${meter({ label: '習得', percent: pct(st.mastered, st.total), value: `${st.mastered}/${st.total}` })}
          ${meter({ label: '正答率', percent: st.rate, value: st.seen ? st.rate + '%' : '—', fillCls: 'faint' })}
          <div class="row">
            <button class="btn small" data-only="${c.id}">この分野だけ解く</button>
            <a class="btn small sub" href="#notes" data-notecat="${c.id}">ノートで読む</a>
          </div>
        </article>`;
      }).join('')}
    </section>`;
}

/**
 * 出題設定を変えて保存し、画面を描き直す。
 * @param {() => void} change
 */
function updateSettings(change) {
  change();
  save();
  render();
}

function render() {
  app.innerHTML = `
    <section class="hero">
      <div>
        <h1>エンジニア<span class="nowrap">格付けチェック</span></h1>
        <p class="lead">Java / Spring Boot / Thymeleaf / PostgreSQL / HTML・CSS / JavaScript・jQuery / セキュリティ / 設計 / Git・HTTP の全${Q.length}問。答えるたびに、正解の理由・ほかの選択肢が違う理由・コード例・覚えるポイントが出ます。</p>
      </div>
      <div class="hero-side">${rankCard()}${kpis()}</div>
    </section>
    ${settingsPanel()}
    ${categoryCards()}
    <div class="row mt"><button class="btn small danger" id="wipe">学習記録をリセット</button></div>`;
}

/** @param {HTMLElement} t 押されたボタン・リンク */
function onClick(t) {
  const d = t.dataset;
  const s = state.set;
  if (d.cat) {
    const id = /** @type {import('../types.js').CategoryId} */ (d.cat);
    return updateSettings(() => { s.cats = s.cats.includes(id) ? s.cats.filter(c => c !== id) : [...s.cats, id]; });
  }
  if (d.allcats) return updateSettings(() => { s.cats = d.allcats === '1' ? [...ALL_CAT_IDS] : []; });
  if (d.count !== undefined) return updateSettings(() => { s.count = Number(d.count); });
  if (d.lv !== undefined) return updateSettings(() => { s.lv = /** @type {0 | 1 | 2} */ (Number(d.lv)); });
  if (d.only) {
    s.cats = [/** @type {import('../types.js').CategoryId} */ (d.only)];
    save();
    return start('normal');
  }
  if (d.notecat) return setNotesCategory(d.notecat); // 遷移はリンクの href に任せる
  if (d.mode === 'resume') return go('quiz');
  if (d.mode) return start(/** @type {ModeId} */ (d.mode));
  if (t.id === 'wipe') {
    return confirmBox('学習記録をリセットしますか？', '正答率・苦手・ブックマークがすべて消えます。元に戻せません。', 'リセットする', () => {
      resetAll();
      render();
    });
  }
}

/** @type {View} */
export default { render, onClick };
