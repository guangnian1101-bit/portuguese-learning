// pages/practice.js — 题型训练（新增）
// 7 种题型：听音选词 / 看中文选葡语 / 看葡语选中文 / 缺字母拼写 / 词性判断 / 分类归类 / 听写
// 数据：现有 data/dict-*.json 字段 id/pt/cn/pos/cat/level，音频 ../audio/{id}.mp3（audio.js 已含 TTS 降级）
// 联动：答错 store.addWrong（进错词本），答对 store.markLearned，收藏 store.toggleStar，完成 updateStreak

import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { getRandomWords, getWordsByFilter } from '../data.js?v=46';
import { playAudio } from '../audio.js?v=46';
import { gradeWord } from '../srs.js?v=46';
import { explainWrong, reasonForType } from '../explain.js?v=46';

const TYPES = [
  { key: 'listen',  name: '听音选词',   desc: '听发音，选出听到的词', icon: '🔊' },
  { key: 'cn2pt',   name: '看中文选葡语', desc: '根据中文意思选葡语词', icon: '🇵🇹' },
  { key: 'pt2cn',   name: '看葡语选中文', desc: '根据葡语词选中文意思', icon: '🇨🇳' },
  { key: 'spell',   name: '缺字母拼写',  desc: '补全缺失的字母',       icon: '✏️' },
  { key: 'pos',     name: '词性判断',    desc: '判断这个词的词性',     icon: '🏷️' },
  { key: 'cat',     name: '分类归类',    desc: '这个词属于哪个类别',   icon: '🗂️' },
  { key: 'dictate', name: '听写',        desc: '听发音，写出这个词',   icon: '🎧' },
  { key: 'mix',     name: '混合挑战',    desc: '以上题型随机混合 10 题', icon: '🎲' },
];
const LEVELS = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const POS_POOL = ['名词', '动词', '形容词', '副词', '代词', '介词', '连词', '感叹词', '数词', '短语'];

let level = '全部';
let queue = [];      // [{word, type}]
let pool = [];       // 干扰项池
let idx = 0, score = 0, answered = false, results = [];

const $ = id => document.getElementById(id);
const shuffle = a => [...a].sort(() => 0.5 - Math.random());
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 释义取短义：第一分句，截断 18 字，避免选项过长
const shortCn = cn => {
  let s = String(cn || '').split(/[；;。]/)[0].trim();
  return s.length > 18 ? s.slice(0, 18) + '…' : s;
};
const norm = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function render() {
  idx = 0; score = 0; results = []; queue = [];
  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回">‹</button>
      <div><h1>题型训练</h1><p>Treino variado · 多种题型轮换练</p></div>
      <button class="icon-btn" onclick="store.toggleDarkMode();router.navigate('/practice')" aria-label="深色模式">◐</button>
    </header>
    <div class="pv-chips" id="pv-levels">
      ${LEVELS.map(l => `<button class="pv-chip ${l === level ? 'is-on' : ''}" data-level="${l}">${l}</button>`).join('')}
    </div>
    <div class="pv-grid">
      ${TYPES.map(t => `
        <button class="pv-type card" data-type="${t.key}">
          <span class="pv-type__icon">${t.icon}</span>
          <span class="pv-type__name">${t.name}</span>
          <span class="pv-type__desc">${t.desc}</span>
        </button>`).join('')}
    </div>
    <button class="pv-type card" id="pv-conj-entry" style="width:100%; margin-top:12px; text-align:left">
      <span class="pv-type__icon">🔄</span>
      <span class="pv-type__name">时态变位训练</span>
      <span class="pv-type__desc">9 个时态/式 · 选变位/填空/时态辨认/句子改时态/听音选变位 · A1–C1</span>
    </button>
    <p class="pv-note">每轮 10 题 · 答错自动进错词本 · 答对记为已学</p>
    <div id="pv-stage"></div>
  </div>`;
  document.querySelectorAll('#pv-levels .pv-chip').forEach(b => b.onclick = () => {
    level = b.dataset.level;
    document.querySelectorAll('#pv-levels .pv-chip').forEach(x => x.classList.toggle('is-on', x === b));
  });
  document.querySelectorAll('.pv-type[data-type]').forEach(b => b.onclick = () => start(b.dataset.type));
  $('pv-conj-entry').onclick = () => router.navigate('/conj');
}

async function start(typeKey) {
  const stage = $('pv-stage');
  stage.innerHTML = '<div class="card pv-loading">正在出题…</div>';
  stage.scrollIntoView({ behavior: 'smooth' });
  let words = level === '全部'
    ? await getRandomWords(60)
    : await getWordsByFilter({ type: 'level', value: level }, 60);
  words = words.filter(w => w.pt && w.cn);
  if (words.length < 10) { // 该等级样本不足时回退随机
    words = (await getRandomWords(60)).filter(w => w.pt && w.cn);
  }
  pool = words;
  const picked = shuffle(words).slice(0, 10);
  const typeKeys = TYPES.filter(t => t.key !== 'mix').map(t => t.key);
  queue = picked.map(w => ({
    word: w,
    type: typeKey === 'mix' ? typeKeys[Math.floor(Math.random() * typeKeys.length)] : typeKey,
  })).filter(q => q.type !== 'pos' || q.word.pos)
    .filter(q => q.type !== 'cat' || q.word.cat)
    .filter(q => q.type !== 'spell' || q.word.pt.replace(/[^a-zà-ÿ]/gi, '').length >= 4);
  idx = 0; score = 0; results = [];
  renderQuestion();
}

function distractors(word, field, fmt = v => v) {
  const seen = new Set([fmt(word[field])]);
  const out = [];
  for (const w of shuffle(pool)) {
    const v = fmt(w[field]);
    if (w.id !== word.id && v && !seen.has(v)) { seen.add(v); out.push(v); }
    if (out.length === 3) break;
  }
  return out;
}

function renderQuestion() {
  const stage = $('pv-stage');
  if (idx >= queue.length) return renderResult();
  answered = false;
  const { word, type } = queue[idx];
  const t = TYPES.find(x => x.key === type);
  const pct = Math.round(idx / queue.length * 100);
  let body = '';

  if (type === 'listen' || type === 'cn2pt' || type === 'pt2cn' || type === 'pos' || type === 'cat') {
    let prompt = '', options = [], answer = '';
    if (type === 'listen') {
      prompt = `<button class="pv-audio" id="pv-play">🔊<span>点击播放发音</span></button>
                <p class="pv-sub">Ouve e escolhe a palavra · 听发音选词</p>`;
      answer = word.pt; options = shuffle([answer, ...distractors(word, 'pt')]);
    } else if (type === 'cn2pt') {
      prompt = `<div class="pv-prompt-cn">${esc(shortCn(word.cn))}</div>
                <p class="pv-sub">Como se diz em português? · 葡语怎么说</p>`;
      answer = word.pt; options = shuffle([answer, ...distractors(word, 'pt')]);
    } else if (type === 'pt2cn') {
      prompt = `<div class="pv-prompt-pt">${esc(word.pt)}</div>
                <p class="pv-sub">O que significa? · 是什么意思</p>`;
      answer = shortCn(word.cn); options = shuffle([answer, ...distractors(word, 'cn', shortCn)]);
    } else if (type === 'pos') {
      prompt = `<div class="pv-prompt-pt">${esc(word.pt)}</div>
                <p class="pv-sub">${esc(shortCn(word.cn))} · 这是什么词性</p>`;
      answer = word.pos;
      options = shuffle([answer, ...shuffle(POS_POOL.filter(p => p !== answer)).slice(0, 3)]);
    } else if (type === 'cat') {
      prompt = `<div class="pv-prompt-pt">${esc(word.pt)}</div>
                <p class="pv-sub">${esc(shortCn(word.cn))} · 属于哪个类别</p>`;
      answer = word.cat; options = shuffle([answer, ...distractors(word, 'cat')]);
    }
    body = `${prompt}<div class="pv-options">
      ${options.map(o => `<button class="pv-option" data-v="${esc(o)}">${esc(o)}</button>`).join('')}
    </div>`;
    stage.innerHTML = shell(t, pct, body, word);
    if (type === 'listen') { $('pv-play').onclick = () => playAudio(word); playAudio(word); }
    stage.querySelectorAll('.pv-option').forEach(b => b.onclick = () => judge(b.dataset.v === answer, answer, b, b.dataset.v));
  } else if (type === 'spell' || type === 'dictate') {
    let prompt = '', answer = word.pt;
    if (type === 'spell') {
      const chars = [...word.pt];
      const letterIdx = chars.map((c, i) => /[a-zà-ÿ]/i.test(c) ? i : -1).filter(i => i > 0);
      const hide = new Set(shuffle(letterIdx).slice(0, Math.min(2, letterIdx.length)));
      const masked = chars.map((c, i) => hide.has(i) ? '_' : c).join(' ');
      prompt = `<div class="pv-prompt-pt pv-masked">${esc(masked)}</div>
                <p class="pv-sub">${esc(shortCn(word.cn))} · 补全拼写（可不带重音符号）</p>`;
    } else {
      prompt = `<button class="pv-audio" id="pv-play">🎧<span>点击播放发音</span></button>
                <p class="pv-sub">Escreve a palavra que ouves · 听写这个词</p>`;
    }
    body = `${prompt}
      <div class="pv-input-row">
        <input id="pv-input" class="pv-input" autocomplete="off" autocapitalize="none"
               placeholder="Escreve aqui… 在这里输入">
        <button class="btn btn--primary" id="pv-submit">确认</button>
      </div>`;
    stage.innerHTML = shell(t, pct, body, word);
    if (type === 'dictate') { $('pv-play').onclick = () => playAudio(word); playAudio(word); }
    const submit = () => judge(norm($('pv-input').value) === norm(answer), answer, null, $('pv-input').value.trim());
    $('pv-submit').onclick = submit;
    $('pv-input').onkeydown = e => { if (e.key === 'Enter') submit(); };
    $('pv-input').focus();
  }
  $('pv-star').onclick = () => { store.toggleStar(word.id); syncStar(word); };
  syncStar(word);
}

function shell(t, pct, body, word) {
  return `<div class="card pv-card">
    <div class="pv-card__top">
      <span class="pv-badge">${t.icon} ${t.name}</span>
      <span class="pv-count">${idx + 1} / ${queue.length}</span>
      <button class="icon-btn" id="pv-star" aria-label="收藏">☆</button>
    </div>
    <div class="pv-progress"><div style="width:${pct}%"></div></div>
    ${body}
    <div id="pv-feedback"></div>
  </div>`;
}
function syncStar(word) { $('pv-star').textContent = store.state.starred[word.id] ? '★' : '☆'; }

function judge(correct, answer, btn, userAnswer = '') {
  if (answered) return;
  answered = true;
  const { word, type } = queue[idx];
  if (correct) { score++; store.markLearned(word.id); gradeWord(word.id, 4); }
  else { store.addWrong(word.id, reasonForType(type)); gradeWord(word.id, 1); }
  results.push({ word, correct });
  document.querySelectorAll('.pv-option').forEach(b => {
    b.disabled = true;
    if (b.dataset.v === answer) b.classList.add('is-right');
    else if (b === btn) b.classList.add('is-wrong');
  });
  $('pv-feedback').innerHTML = `
    <div class="pv-feedback ${correct ? 'is-right' : 'is-wrong'}">
      <div class="pv-feedback__title">${correct ? '✓ Muito bem! 答对了' : '✗ Não foi desta vez · 答错了，已加入错词本'}</div>
      <div class="pv-feedback__word">${esc(word.pt)}
        <button class="pv-mini-audio" id="pv-replay">🔊</button>
        <span class="pv-tag">${esc(word.pos || '')}</span>
        <span class="pv-tag">${esc(word.level || '')}</span>
      </div>
      <div class="pv-feedback__cn">${esc(word.cn)}</div>
      ${correct ? '' : explainWrong({ type, word, correct: answer, user: userAnswer })}
      <button class="btn btn--primary btn--block" id="pv-next" style="margin-top:12px">${idx + 1 >= queue.length ? '看结果' : '下一题 ›'}</button>
    </div>`;
  $('pv-replay').onclick = () => playAudio(word);
  $('pv-next').onclick = () => { idx++; renderQuestion(); };
}

function renderResult() {
  store.updateStreak();
  const wrong = results.filter(r => !r.correct);
  $('pv-stage').innerHTML = `<div class="card pv-card pv-result">
    <div class="pv-result__score">${score} / ${queue.length}</div>
    <p>${score === queue.length ? 'Perfeito! 全对 🎉' : score >= queue.length * 0.7 ? 'Muito bem! 很不错' : 'Continua a praticar! 继续加油'}</p>
    ${wrong.length ? `<div class="pv-review">${wrong.map(r => `
      <div class="pv-review__row"><b>${esc(r.word.pt)}</b><span>${esc(shortCn(r.word.cn))}</span></div>`).join('')}</div>
      <p class="pv-note">${wrong.length} 个错词已进错词本</p>` : ''}
    <button class="btn btn--primary btn--block" onclick="router.navigate('/practice')">再来一轮</button>
    <button class="btn btn--ghost btn--block" onclick="router.navigate('/wrong')">去错词本复习</button>
  </div>`;
  $('pv-stage').scrollIntoView({ behavior: 'smooth' });
}
