// pages/repair.js — 错题修复课（路由 /repair，需在 app.js 注册，见集成说明）
// 流程：按错因（拼写/词义/变位/听力/未分类）聚合 store.state.wrong
//       → 每错因一节规则讲解卡（explain.js explainReason）
//       → 同类题 10 道（四选一/拼写，干扰项优先同首字母词库，样本不足时容错回退）
//       → 答对 markWrongMastered / 答错 addWrong → 结算页
// 无错词时：引导去练习 + 示例模式（随机词演示，不写入错词本）
// 注：变位错因的词条来自词典错词本（store）；conj 页自身的变位错词本在 localStorage conj_wrongbook，不在此聚合。

import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { getWordById, loadWordsByLetter, getRandomWords } from '../data.js?v=46';
import { playAudio } from '../audio.js?v=46';
import { explainWrong, explainReason } from '../explain.js?v=46';

const REASON_ORDER = ['拼写', '词义', '变位', '听力', '未分类'];
const REASON_ICON = { '拼写': '✏️', '词义': '📖', '变位': '🔄', '听力': '🎧', '未分类': '🗂️' };
const QUIZ_LEN = 10;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => [...a].sort(() => 0.5 - Math.random());
const norm = s => String(s ?? '').trim().toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const shortCn = cn => {
  const s = String(cn || '').split(/[；;。]/)[0].trim();
  return s.length > 22 ? s.slice(0, 22) + '…' : s;
};
const reasonOf = info => (REASON_ORDER.includes(info?.reason) ? info.reason : '未分类');

let groups = {};        // reason -> [{...word, wrongCount, reason}]
let allWrong = [];      // 全部错词（已解析词条）
let skipped = 0;        // 词库里查不到的失效 id 数
let demo = false;       // 示例模式（不写 store）
let quiz = null;        // { queue:[{word,reason,kind,options?,answer}], idx, right, graduated, results }
let distractorPool = []; // 干扰项池（同首字母优先，随机词兜底）

export async function render() {
  demo = false; quiz = null;
  document.getElementById('app').innerHTML = `
  <div class="page container pv-page" style="max-width:760px;margin:0 auto">
    <header class="pv-head">
      <button class="icon-btn" id="rp-back" aria-label="返回错词本">‹</button>
      <div><h1>错题修复课</h1><p>Aula de reparação · 先讲规则，再练同类题</p></div>
      <span></span>
    </header>
    <div id="rp-stage"><div class="card pv-loading">正在整理错词…</div></div>
  </div>`;
  document.getElementById('rp-back').onclick = () => router.navigate('/wrong');
  await loadGroups();
  drawHome();
}

async function loadGroups() {
  groups = {}; allWrong = []; skipped = 0;
  const entries = Object.entries(store.state.wrong || {})
    .sort((a, b) => (b[1].count || 0) - (a[1].count || 0));
  for (const [id, info] of entries) {
    const word = await getWordById(id);
    if (!word || !word.pt) { skipped++; continue; }
    const item = { ...word, wrongCount: info.count || 1, reason: reasonOf(info) };
    (groups[item.reason] ||= []).push(item);
    allWrong.push(item);
  }
}

function drawHome() {
  const stage = document.getElementById('rp-stage');
  if (!allWrong.length) {
    stage.innerHTML = `
    <div class="card fx-panel" style="text-align:center;padding:28px 20px">
      <div style="font-size:40px">🎉</div>
      <h2 style="margin:10px 0 6px">没有错词可修复</h2>
      <p class="fx-muted" style="line-height:1.7">错词本是空的${skipped ? `（另有 ${skipped} 条旧记录在词库中查不到，已跳过）` : ''}。<br>
      先去题型训练做一轮，答错的词会自动进错词本，再回来上修复课。</p>
      <button class="btn btn--primary btn--block" id="rp-go-practice" style="margin-top:14px">去题型训练 ›</button>
      <button class="btn btn--ghost btn--block" id="rp-demo" style="margin-top:10px">👀 先看示例模式（不记录成绩）</button>
    </div>`;
    document.getElementById('rp-go-practice').onclick = () => router.navigate('/practice');
    document.getElementById('rp-demo').onclick = startDemo;
    return;
  }
  const present = REASON_ORDER.filter(r => groups[r]?.length);
  stage.innerHTML = `
    <p class="pv-note" style="margin:4px 0 14px">共 ${allWrong.length} 个错词 · ${present.length} 类错因${skipped ? ` · ${skipped} 条失效记录已跳过` : ''}。先看每类错因的规则讲解，再做 10 道同类题；答对记掌握进度（两次毕业），答错次数 +1。</p>
    ${present.map(r => `
    <div class="card fx-panel" style="margin-bottom:14px;padding:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <span style="font-size:18px">${REASON_ICON[r]}</span>
        <b>${r}类</b><span class="fx-muted">${groups[r].length} 个错词</span>
        <button class="btn btn--ghost rp-only" data-r="${r}" style="margin-left:auto;min-height:34px;padding:0 12px">只练这一类 ›</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
        ${groups[r].slice(0, 12).map(w =>
          `<span class="pv-tag" title="${esc(shortCn(w.cn))}">${esc(w.pt)}${w.wrongCount >= 3 ? ' ·错' + w.wrongCount : ''}</span>`).join('')}
        ${groups[r].length > 12 ? `<span class="fx-muted">…等 ${groups[r].length} 个</span>` : ''}
      </div>
      ${explainReason(r, groups[r])}
    </div>`).join('')}
    <button class="btn btn--primary btn--block" id="rp-start" style="margin:6px 0 28px">🩹 开始修复练习（${QUIZ_LEN} 题 · 混合错因）</button>`;
  document.getElementById('rp-start').onclick = () => startQuiz(allWrong);
  stage.querySelectorAll('.rp-only').forEach(b =>
    b.onclick = () => startQuiz(groups[b.dataset.r] || []));
}

// 示例模式：随机词扮作错词走完整流程，不写 store
async function startDemo() {
  const stage = document.getElementById('rp-stage');
  stage.innerHTML = '<div class="card pv-loading">正在准备示例…</div>';
  let words = [];
  try { words = (await getRandomWords(30)).filter(w => w.pt && w.cn); } catch { /* 容错 */ }
  if (words.length < 4) {
    stage.innerHTML = `<div class="card fx-panel" style="text-align:center;padding:24px">
      <p>示例词库暂时加载不到，先去练习吧。</p>
      <button class="btn btn--primary" onclick="router.navigate('/practice')">去题型训练</button></div>`;
    return;
  }
  demo = true;
  groups = {}; allWrong = shuffle(words).slice(0, 8).map((w, i) => {
    const item = { ...w, wrongCount: 1, reason: REASON_ORDER[i % 4] };
    (groups[item.reason] ||= []).push(item);
    return item;
  });
  drawHome();
  const note = document.createElement('p');
  note.className = 'pv-note';
  note.textContent = '👀 示例模式：下面是随机示例词，答对答错都不会写入错词本。';
  stage.prepend(note);
}

// ---------- 出题 ----------
async function buildDistractorPool(words) {
  const pool = new Map();
  const add = w => { if (w?.pt && w?.cn) pool.set(String(w.id ?? w.pt), w); };
  words.forEach(add);
  // 同首字母词库优先（本地预览只有 dict-a 样本，其余字母返回 []，靠下面兜底）
  const letters = [...new Set(words.map(w => norm(w.pt)[0]).filter(l => /[a-z]/.test(l)))];
  for (const l of letters) {
    try { (await loadWordsByLetter(l)).forEach(add); } catch { /* 容错 */ }
  }
  if (pool.size < 30) {
    try { (await getRandomWords(60)).forEach(add); } catch { /* 容错 */ }
  }
  distractorPool = [...pool.values()];
}

function pickDistractors(word, field, fmt) {
  const answer = fmt(word[field]);
  const letter = norm(word.pt)[0];
  const sameLetter = distractorPool.filter(w =>
    String(w.id) !== String(word.id) && norm(w.pt)[0] === letter);
  const rest = distractorPool.filter(w => String(w.id) !== String(word.id));
  const seen = new Set([answer]);
  const out = [];
  for (const w of [...shuffle(sameLetter), ...shuffle(rest)]) {
    const v = fmt(w[field]);
    if (v && !seen.has(v)) { seen.add(v); out.push(v); }
    if (out.length === 3) break;
  }
  return out;
}

// 按错因选题型：拼写/变位→拼写题，听力→听音四选一，词义/未分类→四选一与拼写交替
function kindFor(item, i) {
  if (item.reason === '拼写' || item.reason === '变位') return 'spell';
  if (item.reason === '听力') return 'listen';
  return i % 2 ? 'spell' : 'choice';
}

async function startQuiz(words) {
  if (!words.length) return;
  const stage = document.getElementById('rp-stage');
  stage.innerHTML = '<div class="card pv-loading">正在出题…</div>';
  await buildDistractorPool(words);
  // 错词不足 10 个时循环复用（打乱后重复），保证一轮 10 题
  const queue = [];
  while (queue.length < QUIZ_LEN) {
    for (const w of shuffle(words)) {
      if (queue.length >= QUIZ_LEN) break;
      if (queue.length && queue[queue.length - 1].word.id === w.id && words.length > 1) continue;
      queue.push({ word: w, reason: w.reason, kind: kindFor(w, queue.length) });
    }
  }
  for (const q of queue) {
    if (q.kind === 'choice') {
      // 词义四选一：看中文选葡语 / 看葡语选中文交替
      q.dir = Math.random() < 0.5 ? 'cn2pt' : 'pt2cn';
      const field = q.dir === 'cn2pt' ? 'pt' : 'cn';
      const fmt = field === 'cn' ? shortCn : (v => v);
      q.answer = fmt(q.word[field]);
      const ds = pickDistractors(q.word, field, fmt);
      if (ds.length < 3) { q.kind = 'spell'; } // 干扰项不足降级拼写题
      else q.options = shuffle([q.answer, ...ds]);
    } else if (q.kind === 'listen') {
      q.answer = q.word.pt;
      const ds = pickDistractors(q.word, 'pt', v => v);
      if (ds.length < 3) { q.kind = 'spell'; }
      else q.options = shuffle([q.answer, ...ds]);
    }
    if (q.kind === 'spell') q.answer = q.word.pt;
  }
  quiz = { queue, idx: 0, right: 0, graduated: 0, results: [] };
  drawQuestion();
}

function drawQuestion() {
  const stage = document.getElementById('rp-stage');
  if (quiz.idx >= quiz.queue.length) return drawResult();
  const q = quiz.queue[quiz.idx];
  const w = q.word;
  const pct = Math.round(quiz.idx / quiz.queue.length * 100);
  let body = '';
  if (q.kind === 'spell') {
    body = `
      <div class="pv-prompt-cn">${esc(shortCn(w.cn))}</div>
      <p class="pv-sub">${REASON_ICON[q.reason]} ${q.reason}类修复 · 写出这个葡语词（可不带重音符号）</p>
      <div class="pv-input-row">
        <input id="rp-input" class="pv-input" autocomplete="off" autocapitalize="none" placeholder="Escreve aqui… 在这里输入">
        <button class="btn btn--primary" id="rp-submit">确认</button>
      </div>`;
  } else if (q.kind === 'listen') {
    body = `
      <button class="pv-audio" id="rp-play">🔊<span>点击播放发音</span></button>
      <p class="pv-sub">${REASON_ICON[q.reason]} 听力类修复 · 听发音选词</p>
      <div class="pv-options">${q.options.map(o =>
        `<button class="pv-option" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  } else {
    body = `
      ${q.dir === 'cn2pt'
        ? `<div class="pv-prompt-cn">${esc(shortCn(w.cn))}</div><p class="pv-sub">${REASON_ICON[q.reason]} ${q.reason}类修复 · 葡语怎么说</p>`
        : `<div class="pv-prompt-pt">${esc(w.pt)}</div><p class="pv-sub">${REASON_ICON[q.reason]} ${q.reason}类修复 · 是什么意思</p>`}
      <div class="pv-options">${q.options.map(o =>
        `<button class="pv-option" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  }
  stage.innerHTML = `
  <div class="card pv-card">
    <div class="pv-card__top">
      <span class="pv-badge">🩹 修复练习${demo ? '（示例）' : ''}</span>
      <span class="pv-count">${quiz.idx + 1} / ${quiz.queue.length}</span>
      <span class="pv-tag">${q.reason}类</span>
    </div>
    <div class="pv-progress"><div style="width:${pct}%"></div></div>
    ${body}
    <div id="rp-feedback"></div>
  </div>`;
  stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (q.kind === 'listen') {
    document.getElementById('rp-play').onclick = () => playAudio(w);
    playAudio(w);
  }
  if (q.kind === 'spell') {
    const submit = () => judge(norm(document.getElementById('rp-input').value) === norm(q.answer),
      document.getElementById('rp-input').value.trim());
    document.getElementById('rp-submit').onclick = submit;
    document.getElementById('rp-input').onkeydown = e => { if (e.key === 'Enter') submit(); };
    document.getElementById('rp-input').focus();
  } else {
    stage.querySelectorAll('.pv-option').forEach(b =>
      b.onclick = () => judge(b.dataset.v === q.answer, b.dataset.v, b));
  }
}

function judge(correct, userAnswer, btn) {
  const q = quiz.queue[quiz.idx];
  const w = q.word;
  if (quiz.answered) return;
  quiz.answered = true;
  let storeMsg = '';
  if (correct) {
    quiz.right++;
    if (!demo) {
      const graduated = store.markWrongMastered(w.id);
      if (graduated) { quiz.graduated++; storeMsg = '🎓 已连续答对两次，移出错词本！'; }
      else storeMsg = '掌握进度 1/2，再答对一次就毕业。';
    }
  } else if (!demo) {
    store.addWrong(w.id, q.reason === '未分类' ? undefined : q.reason);
    storeMsg = '已记入错词本，稍后还会再练到它。';
  }
  if (demo) storeMsg = '示例模式，不记录。';
  quiz.results.push({ word: w, reason: q.reason, correct });

  document.querySelectorAll('#rp-stage .pv-option').forEach(b => {
    b.disabled = true;
    if (b.dataset.v === q.answer) b.classList.add('is-right');
    else if (b === btn) b.classList.add('is-wrong');
  });
  const accentOnly = correct && q.kind === 'spell'
    && userAnswer.toLowerCase() !== String(q.answer).toLowerCase();
  const explainType = q.kind === 'spell' ? 'repair-spell'
    : q.kind === 'listen' ? 'repair-listen' : (q.dir || 'repair-choice');
  document.getElementById('rp-feedback').innerHTML = `
    <div class="pv-feedback ${correct ? 'is-right' : 'is-wrong'}">
      <div class="pv-feedback__title">${correct ? '✓ Muito bem! 答对了' : '✗ Não foi desta vez · 答错了'}${accentOnly ? '（注意重音符号：' + esc(q.answer) + '）' : ''}</div>
      <div class="pv-feedback__word">${esc(w.pt)}
        <button class="pv-mini-audio" id="rp-replay">🔊</button>
        <span class="pv-tag">${esc(w.pos || q.reason + '类')}</span>
      </div>
      <div class="pv-feedback__cn">${esc(w.cn || '')}</div>
      ${storeMsg ? `<div class="fx-muted" style="margin-top:4px">${esc(storeMsg)}</div>` : ''}
      ${correct ? '' : explainWrong({ type: explainType, reason: q.reason === '未分类' ? undefined : q.reason, word: w, correct: q.answer, user: userAnswer })}
      <button class="btn btn--primary btn--block" id="rp-next" style="margin-top:12px">${quiz.idx + 1 >= quiz.queue.length ? '看结算' : '下一题 ›'}</button>
    </div>`;
  document.getElementById('rp-replay').onclick = () => playAudio(w);
  document.getElementById('rp-next').onclick = () => {
    quiz.idx++; quiz.answered = false; drawQuestion();
  };
}

function drawResult() {
  if (!demo) store.updateStreak();
  const wrong = quiz.results.filter(r => !r.correct);
  const byReason = {};
  for (const r of quiz.results) {
    (byReason[r.reason] ||= { total: 0, right: 0 }).total++;
    if (r.correct) byReason[r.reason].right++;
  }
  document.getElementById('rp-stage').innerHTML = `
  <div class="card pv-card pv-result">
    <div class="pv-result__score">${quiz.right} / ${quiz.queue.length}</div>
    <p>${quiz.right === quiz.queue.length ? 'Perfeito! 全部修复 🎉'
      : quiz.right >= quiz.queue.length * 0.7 ? 'Muito bem! 大部分已修复'
      : 'Continua! 错因讲解再看一遍，下一轮会更好'}</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0">
      ${Object.entries(byReason).map(([r, s]) =>
        `<span class="pv-tag">${REASON_ICON[r]} ${r} ${s.right}/${s.total}</span>`).join('')}
    </div>
    ${!demo && quiz.graduated ? `<p class="pv-note">🎓 本轮 ${quiz.graduated} 个词毕业，移出错词本</p>` : ''}
    ${wrong.length ? `<div class="pv-review">${wrong.map(r => `
      <div class="pv-review__row"><b>${esc(r.word.pt)}</b><span>${esc(shortCn(r.word.cn))} · ${r.reason}类</span></div>`).join('')}</div>
      <p class="pv-note">${demo ? '示例模式未记录' : wrong.length + ' 个词仍留在错词本，下次修复课继续'}</p>` : ''}
    <button class="btn btn--primary btn--block" id="rp-again">再来一轮修复</button>
    <button class="btn btn--ghost btn--block" onclick="router.navigate('/wrong')">回错词本</button>
    <button class="btn btn--ghost btn--block" onclick="router.navigate('/practice')">去题型训练</button>
  </div>`;
  document.getElementById('rp-again').onclick = () => render();
  document.getElementById('rp-stage').scrollIntoView({ behavior: 'smooth' });
}
