// pages/srs.js — 间隔复习（SRS 到期词队列）
// 引擎：js/srs.js（另一组并行开发）接口 dueWords() / gradeWord(id, quality) / srsStats()
// 流程：到期数总览 → 开始复习 → 正面葡语词 → 显示答案（中文 + 发音）→ 四档自评 → 下一张

import { router } from '../router.js?v=47';
import { getWordById } from '../data.js?v=47';
import { playAudio } from '../audio.js?v=47';
import { dueWords, gradeWord, srsStats } from '../srs.js?v=47';

// 自评四档 → SM-2 quality
const GRADES = [
  { label: '忘了', sub: '完全没印象', quality: 1, cls: 'btn--no' },
  { label: '模糊', sub: '似曾相识', quality: 3, cls: 'btn--meh' },
  { label: '记得', sub: '想起来了', quality: 4, cls: 'btn--yes' },
  { label: '熟练', sub: '脱口而出', quality: 5, cls: '' },
];

let queue = [];      // 本轮到期词 [{id, pt, cn, letter}]
let idx = 0;         // 当前第几张
let revealed = false;
let tally = null;    // 四档计数 {1:0, 3:0, 4:0, 5:0}

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function render() {
  queue = []; idx = 0; revealed = false; tally = null;
  const stats = srsStats() || { total: 0, due: 0 };
  const due = dueWords() || [];

  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回">‹</button>
      <div><h1>间隔复习</h1><p>Revisão espaçada · 到期词队列</p></div>
      <button class="icon-btn" onclick="store.toggleDarkMode()" aria-label="深色模式">◐</button>
    </header>
    <div id="srs-stage"></div>
  </div>`;

  if (due.length === 0) renderEmpty(stats);
  else renderOverview(stats, due.length);
}

// ---------- 总览：到期数 + 开始 ----------
function renderOverview(stats, dueCount) {
  $('srs-stage').innerHTML = `
    <div class="pv-hero">
      <div class="pv-hero__label">今天到期</div>
      <div class="pv-hero__big">${dueCount} 个词</div>
      <p class="pv-hero__sub">复习队列共 ${stats.total} 个词 · 按遗忘曲线在快忘时提醒你</p>
    </div>
    <div class="card" style="text-align:center;padding:28px 20px">
      <div style="font-size:44px;margin-bottom:10px">🃏</div>
      <p style="margin:0 0 6px;font-weight:700;font-size:17px">先回想，再看答案</p>
      <p style="margin:0 0 20px;color:var(--c-muted);font-size:14px;line-height:1.65">
        看到葡语词先在心里说出中文意思，<br>再点显示答案，按真实记忆程度自评。</p>
      <button class="btn btn--primary btn--block" id="srs-start">开始复习（${dueCount}）</button>
    </div>`;
  $('srs-start').onclick = start;
}

// ---------- 空状态：无到期词 ----------
function renderEmpty(stats) {
  $('srs-stage').innerHTML = `
    <div class="card" style="text-align:center;padding:36px 20px">
      <div style="font-size:52px;margin-bottom:12px">${stats.total > 0 ? '🎉' : '🌱'}</div>
      <p style="margin:0 0 8px;font-weight:700;font-size:18px">
        ${stats.total > 0 ? '今天的复习全部完成' : '复习队列还是空的'}</p>
      <p style="margin:0 auto 22px;color:var(--c-muted);font-size:14px;line-height:1.7;max-width:320px">
        ${stats.total > 0
          ? `队列里共 ${stats.total} 个词，下一次到期时这里会提醒你。先去学点新词吧。`
          : '去题型训练答题，答过的词会自动进入复习队列，之后按遗忘曲线安排到期复习。'}
      </p>
      <button class="btn btn--primary btn--block" id="srs-go-practice">去题型训练学新词</button>
      <button class="btn btn--ghost btn--block" id="srs-go-home" style="margin-top:10px">回首页</button>
    </div>`;
  $('srs-go-practice').onclick = () => router.navigate('/practice');
  $('srs-go-home').onclick = () => router.navigate('/');
}

// ---------- 开始：按 id 加载到期词 ----------
async function start() {
  const stage = $('srs-stage');
  stage.innerHTML = '<div class="card pv-loading">正在加载到期词…</div>';
  const ids = dueWords() || [];
  const words = await Promise.all(ids.map(id => getWordById(id)));
  queue = words.filter(w => w && w.pt);
  idx = 0; revealed = false;
  tally = { 1: 0, 3: 0, 4: 0, 5: 0 };
  if (queue.length === 0) { renderEmpty(srsStats() || { total: 0, due: 0 }); return; }
  renderCard();
}

// ---------- 卡片 ----------
function renderCard() {
  const word = queue[idx];
  const pct = Math.round((idx / queue.length) * 100);
  $('srs-stage').innerHTML = `
    <div class="card pv-card">
      <div class="pv-card__top">
        <span class="pv-badge">到期复习</span>
        <span class="pv-count">${idx + 1} / ${queue.length}</span>
      </div>
      <div class="pv-progress"><div style="width:${pct}%"></div></div>

      <div class="pv-prompt-pt">${esc(word.pt)}</div>
      <p class="pv-sub">O que significa? · 这个词是什么意思？</p>

      ${revealed ? `
        <div style="text-align:center;padding:6px 0 2px">
          <div style="font-size:20px;font-weight:700;line-height:1.6">${esc(word.cn || '暂无释义')}</div>
          <button class="btn btn--ghost" id="srs-audio" style="margin-top:14px;min-height:44px">🔊 听发音</button>
        </div>
        <p style="text-align:center;color:var(--c-muted);font-size:13px;margin:20px 0 10px">刚才回想得怎么样？</p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
          ${GRADES.map(g => `
            <button class="btn btn--rate ${g.cls}" data-q="${g.quality}"
              ${g.quality === 5 ? 'style="background:var(--pv-brand);color:var(--c-bg)"' : ''}
              >${g.label}</button>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:6px">
          ${GRADES.map(g => `<span style="text-align:center;font-size:11px;color:var(--c-muted)">${g.sub}</span>`).join('')}
        </div>
      ` : `
        <button class="btn btn--primary btn--block" id="srs-reveal" style="margin-top:8px">显示答案</button>
      `}
    </div>`;

  if (revealed) {
    $('srs-audio').onclick = () => playAudio(word);
    document.querySelectorAll('[data-q]').forEach(b =>
      b.onclick = () => grade(Number(b.dataset.q)));
  } else {
    $('srs-reveal').onclick = () => { revealed = true; renderCard(); };
  }
}

function grade(quality) {
  const word = queue[idx];
  gradeWord(word.id, quality);
  tally[quality] = (tally[quality] || 0) + 1;
  idx += 1;
  revealed = false;
  if (idx >= queue.length) renderDone();
  else renderCard();
}

// ---------- 完成 ----------
function renderDone() {
  const total = queue.length;
  const remembered = (tally[4] || 0) + (tally[5] || 0);
  $('srs-stage').innerHTML = `
    <div class="card pv-card pv-result">
      <div style="font-size:52px">🎉</div>
      <div class="pv-result__score">${total} 个词</div>
      <p style="color:var(--c-muted);margin:6px 0 4px">本轮复习完成 · 记得/熟练 ${remembered} 个</p>
      <div class="pv-review">
        ${GRADES.map(g => `
          <div class="pv-review__row"><span>${g.label}</span><strong>${tally[g.quality] || 0}</strong></div>`).join('')}
      </div>
      <p style="color:var(--c-muted);font-size:13px;line-height:1.65;margin:0 0 6px">
        评为「忘了/模糊」的词会更早再次到期；越熟练，间隔越长。</p>
      <button class="btn btn--primary btn--block" id="srs-again">再看一轮到期词</button>
      <button class="btn btn--ghost btn--block" id="srs-go-practice2" style="margin-top:10px">去题型训练学新词</button>
      <button class="btn btn--ghost btn--block" id="srs-go-home2" style="margin-top:10px">回首页</button>
    </div>`;
  $('srs-again').onclick = () => render();
  $('srs-go-practice2').onclick = () => router.navigate('/practice');
  $('srs-go-home2').onclick = () => router.navigate('/');
}
