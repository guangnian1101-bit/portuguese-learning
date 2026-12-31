// ============================================
// pages/listening.js — 听力跟读
// 三种模式：①听音跟读 ②听写 ③小王子分集（外链）
// 数据：data.js getRandomWords / getWordsByFilter（字段 id/pt/cn/pos/cat/level）
// 音频：audio.js playAudio(word)（本地 mp3，失败自动 TTS pt-PT 降级）
// 联动：认识/听写对 store.markLearned，不认识/听写错 store.addWrong，完成 updateStreak
// ============================================

import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { getRandomWords, getWordsByFilter } from '../data.js?v=46';
import { playAudio } from '../audio.js?v=46';

const LEVELS = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const ROUND_SIZE = 10;
const PRINCE_URL = 'https://licoespraticas.blogspot.com/2019/03/o-principezinho-alguns-episodios.html';

let level = '全部';
let mode = null;        // 'shadow' | 'dictate'
let queue = [];         // 本轮单词
let idx = 0;
let results = [];       // [{word, ok}]
let answered = false;   // 听写已判定
let fellBack = false;   // 该等级词不足、用了随机词补充

const $ = id => document.getElementById(id);
const shuffle = a => [...a].sort(() => 0.5 - Math.random());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 归一化：去重音、转小写、去首尾空格（听写判定用）
const norm = s => String(s ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function render() {
  mode = null; queue = []; idx = 0; results = []; answered = false;
  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">‹</button>
      <div><h1>听力跟读</h1><p>Ouvir e repetir · 先听，再开口跟读</p></div>
      <button class="icon-btn" id="ls-dark" aria-label="深色模式">◐</button>
    </header>

    <div class="pv-chips" id="ls-levels">
      ${LEVELS.map(l => `<button class="pv-chip ${l === level ? 'is-on' : ''}" data-level="${l}">${l === '全部' ? '全部等级' : l}</button>`).join('')}
    </div>

    <div class="pv-grid">
      <button class="pv-type card" data-mode="shadow">
        <span class="pv-type__icon">🎧</span>
        <span class="pv-type__name">听音跟读</span>
        <span class="pv-type__desc">听发音，大声跟读，再点「认识 / 不认识」</span>
      </button>
      <button class="pv-type card" data-mode="dictate">
        <span class="pv-type__icon">✍️</span>
        <span class="pv-type__name">听写</span>
        <span class="pv-type__desc">只听发音，把整个词写出来（不计重音和大小写）</span>
      </button>
      <a class="pv-type card" href="${PRINCE_URL}" target="_blank" rel="noopener noreferrer"
         style="grid-column:1/-1;text-decoration:none">
        <span class="pv-type__icon">🤴</span>
        <span class="pv-type__name">小王子分集跟读 ↗</span>
        <span class="pv-type__desc">sbroing 朗读的欧葡版《小王子》O Principezinho，共 14 集。
        建议每天跟读一集：先听一遍，再暂停逐句跟读，最后整集连读一遍。</span>
      </a>
    </div>
    <p class="pv-note">每轮 ${ROUND_SIZE} 个词 · 不认识的词自动进错词本 · 认识的记为已学</p>
    <div id="ls-stage"></div>
  </div>`;

  $('ls-dark').onclick = () => { store.toggleDarkMode(); render(); };
  document.querySelectorAll('#ls-levels .pv-chip').forEach(b => b.onclick = () => {
    level = b.dataset.level;
    document.querySelectorAll('#ls-levels .pv-chip').forEach(x => x.classList.toggle('is-on', x === b));
  });
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => start(b.dataset.mode));
}

async function start(m) {
  mode = m;
  const stage = $('ls-stage');
  stage.innerHTML = '<div class="card pv-loading">正在抽词…</div>';
  stage.scrollIntoView({ behavior: 'smooth' });

  let words = level === '全部'
    ? await getRandomWords(60)
    : await getWordsByFilter({ type: 'level', value: level }, 60);
  words = words.filter(w => w.pt && w.cn);
  fellBack = false;
  if (words.length < ROUND_SIZE) { // 该等级样本不足时用随机词补齐
    const extra = (await getRandomWords(60)).filter(w => w.pt && w.cn);
    const seen = new Set(words.map(w => w.id));
    words = words.concat(extra.filter(w => !seen.has(w.id)));
    fellBack = level !== '全部';
  }
  // 去重后抽 10 个
  const uniq = [...new Map(words.map(w => [w.id, w])).values()];
  queue = shuffle(uniq).slice(0, ROUND_SIZE);
  idx = 0; results = [];
  renderWord();
}

function progressHtml() {
  const pct = Math.round(idx / queue.length * 100);
  return `
    <div class="pv-card__top">
      <span class="pv-badge">${mode === 'shadow' ? '🎧 听音跟读' : '✍️ 听写'}${level !== '全部' ? ' · ' + level : ''}</span>
      <span class="pv-count">${Math.min(idx + 1, queue.length)} / ${queue.length}</span>
    </div>
    <div class="pv-progress"><div style="width:${pct}%"></div></div>
    ${fellBack ? '<p class="pv-sub" style="margin-top:-8px">该等级词不够，已用随机词补齐</p>' : ''}`;
}

function renderWord() {
  const stage = $('ls-stage');
  if (!stage) return;
  if (idx >= queue.length) return renderResult();
  answered = false;
  const word = queue[idx];
  const starred = !!store.state.starred[word.id];

  if (mode === 'shadow') {
    stage.innerHTML = `
    <div class="card pv-card">
      ${progressHtml()}
      <button class="pv-audio" id="ls-play" aria-label="播放发音">🔊<span>再听一遍</span></button>
      <div class="pv-prompt-pt">${esc(word.pt)}</div>
      <p class="pv-sub" style="font-size:17px;color:var(--c-ink-secondary);margin-bottom:6px">${esc(word.cn)}</p>
      <p class="pv-sub">
        ${word.level ? `<span class="pv-tag">${esc(word.level)}</span>` : ''}
        ${word.pos ? `<span class="pv-tag">${esc(word.pos)}</span>` : ''}
        ${word.cat ? `<span class="pv-tag">${esc(word.cat)}</span>` : ''}
        <button class="pv-mini-audio" id="ls-star" aria-label="收藏" style="color:var(--pv-accent)">${starred ? '★' : '☆'}</button>
      </p>
      <p class="pv-sub">先听，再大声跟读三遍，然后如实点：</p>
      <div style="display:flex;gap:12px">
        <button class="btn btn--no" id="ls-no" style="flex:1;min-height:56px;font-size:17px">不认识</button>
        <button class="btn btn--yes" id="ls-yes" style="flex:1;min-height:56px;font-size:17px">认识 ✓</button>
      </div>
    </div>`;
    $('ls-play').onclick = () => playAudio(word);
    $('ls-star').onclick = e => {
      store.toggleStar(word.id);
      e.currentTarget.textContent = store.state.starred[word.id] ? '★' : '☆';
    };
    $('ls-yes').onclick = () => judgeShadow(word, true);
    $('ls-no').onclick = () => judgeShadow(word, false);
  } else {
    stage.innerHTML = `
    <div class="card pv-card">
      ${progressHtml()}
      <button class="pv-audio" id="ls-play" aria-label="播放发音">🔊<span>点击播放</span></button>
      <p class="pv-sub">Ouves e escreve a palavra · 听发音，写出这个词<br>
      <span style="font-size:13px">提示：${esc(word.pos || '单词')}${word.level ? ' · ' + esc(word.level) : ''} · 共 ${word.pt.replace(/\s/g, '').length} 个字母</span></p>
      <div class="pv-input-row">
        <input class="pv-input" id="ls-input" type="text" autocomplete="off" autocapitalize="none"
               autocorrect="off" spellcheck="false" placeholder="Escreve aqui… 在这里输入">
        <button class="btn btn--primary" id="ls-submit" style="flex:0 0 auto">判定</button>
      </div>
      <div id="ls-feedback"></div>
    </div>`;
    $('ls-play').onclick = () => playAudio(word);
    $('ls-submit').onclick = () => judgeDictate(word);
    $('ls-input').addEventListener('keydown', e => { if (e.key === 'Enter') judgeDictate(word); });
    setTimeout(() => $('ls-input')?.focus(), 50);
  }
  playAudio(word); // 进入新词自动播放一遍（点模式卡片已构成用户手势）
}

function judgeShadow(word, known) {
  if (known) store.markLearned(word.id);
  else store.addWrong(word.id);
  results.push({ word, ok: known });
  idx += 1;
  renderWord();
}

function judgeDictate(word) {
  if (answered) return;
  const input = $('ls-input');
  const val = input.value.trim();
  if (!val) { input.focus(); return; }
  answered = true;
  const ok = norm(val) === norm(word.pt);
  if (ok) store.markLearned(word.id);
  else store.addWrong(word.id);
  results.push({ word, ok });

  const accentNote = ok && val.toLowerCase() !== word.pt.toLowerCase()
    ? `<div style="color:var(--c-ink-secondary);margin-top:4px">拼写对了，注意重音符号：<b>${esc(word.pt)}</b></div>` : '';
  $('ls-feedback').innerHTML = `
    <div class="pv-feedback ${ok ? 'is-right' : 'is-wrong'}">
      <div class="pv-feedback__title">${ok ? '✓ 听写正确！' : '✗ 不对，正确拼写是：'}</div>
      <div class="pv-feedback__word">${esc(word.pt)}
        <button class="pv-mini-audio" id="ls-replay" aria-label="再听一遍">🔊</button>
        ${word.level ? `<span class="pv-tag">${esc(word.level)}</span>` : ''}
        ${word.pos ? `<span class="pv-tag">${esc(word.pos)}</span>` : ''}
      </div>
      ${accentNote}
      <div class="pv-feedback__cn">${esc(word.cn)}</div>
      <button class="btn btn--primary btn--block" id="ls-next">${idx + 1 >= queue.length ? '看结果' : '下一个 →'}</button>
    </div>`;
  input.disabled = true;
  $('ls-submit').disabled = true;
  $('ls-replay').onclick = () => playAudio(word);
  $('ls-next').onclick = () => { idx += 1; renderWord(); };
  $('ls-next').focus();
}

function renderResult() {
  store.updateStreak();
  const okCount = results.filter(r => r.ok).length;
  const msg = okCount === queue.length ? '全部拿下，耳朵很灵！🎉'
    : okCount >= queue.length * 0.7 ? '不错，继续保持这个节奏。'
    : okCount >= queue.length * 0.4 ? '有点难，没关系，错词已进错词本，之后会再遇到。'
    : '这一轮偏难，试试降一个等级再来一轮。';
  $('ls-stage').innerHTML = `
  <div class="card pv-card pv-result">
    <div class="pv-result__score">${okCount} / ${queue.length}</div>
    <p style="color:var(--c-ink-secondary);margin:6px 0 4px">${mode === 'shadow' ? '认识' : '听写正确'} ${okCount} 个词</p>
    <p class="pv-sub">${msg}</p>
    <div class="pv-review">
      ${results.map(r => `
        <div class="pv-review__row">
          <b>${r.ok ? '✓' : '✗'} ${esc(r.word.pt)}</b>
          <span>${esc(String(r.word.cn).split(/[；;。]/)[0])}</span>
        </div>`).join('')}
    </div>
    <button class="btn btn--primary btn--block" id="ls-again">再来一轮</button>
    <button class="btn btn--ghost btn--block" onclick="router.navigate('/')">返回首页</button>
  </div>`;
  $('ls-again').onclick = () => start(mode);
  $('ls-stage').scrollIntoView({ behavior: 'smooth' });
}
