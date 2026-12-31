// pages/wrong.js — 错词本（强化：按错误次数排序/错因标签/专项重练/掌握移出）
import { playAudio } from '../audio.js?v=46';
import { getWordById } from '../data.js?v=46';
import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { Icons } from '../icons.js?v=46';

const REASONS = ['全部', '拼写', '词义', '变位', '听力', '未标记'];
let wrongList = [], filter = '全部', quiz = null;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export async function render() {
  document.getElementById('app').innerHTML = `
  <div class="page container pv-page" style="max-width:760px;margin:0 auto">
    <h1 style="margin:24px 0 8px">错词本</h1>
    <p style="color:var(--c-muted);margin-bottom:20px">按错误次数排序 · 标错因 · 专项重练答对两次自动毕业 🎓</p>
    <div class="card" style="margin-bottom:16px;display:flex;justify-content:space-around;text-align:center">
      <div><div style="font-size:24px;font-weight:700" id="wrong-count">0</div><div class="fx-muted">总错词</div></div>
      <div><div style="font-size:24px;font-weight:700" id="today-count">0</div><div class="fx-muted">今天新增</div></div>
      <div><div style="font-size:24px;font-weight:700" id="hard-count">0</div><div class="fx-muted">错≥3次</div></div>
    </div>
    <div class="pv-chips" id="wrong-filters" style="margin-bottom:14px">
      ${REASONS.map(r => `<button class="pv-chip ${r === filter ? 'is-on' : ''}" data-r="${r}">${r}</button>`).join('')}
    </div>
    <button class="btn btn--primary btn--block" style="margin-bottom:10px" id="wrong-start">🎯 专项重练（当前筛选）</button>
    <button class="btn btn--ghost btn--block" style="margin-bottom:20px" id="wrong-repair">🩹 错题修复课（规则讲解 + 同类题 10 道）</button>
    <div id="wrong-quiz"></div>
    <div id="wrong-list"><div class="empty-state"><div class="empty-state__icon">🎉</div>
      <div class="empty-state__title">太棒了！</div><div class="empty-state__desc">你还没有错词，继续保持！</div></div></div>
    <nav class="tabbar">
      <button class="tabbar__item" onclick="router.navigate('/')">${Icons.home}首页</button>
      <button class="tabbar__item" onclick="router.navigate('/learn')">${Icons.book}学习</button>
      <button class="tabbar__item" onclick="router.navigate('/dict')">${Icons.search}词典</button>
      <button class="tabbar__item is-active" onclick="router.navigate('/wrong')">${Icons.alert}错词</button>
      <button class="tabbar__item" onclick="router.navigate('/stats')">${Icons.chart}统计</button>
    </nav>
  </div>`;
  document.querySelectorAll('#wrong-filters .pv-chip').forEach(b => b.onclick = () => {
    filter = b.dataset.r;
    document.querySelectorAll('#wrong-filters .pv-chip').forEach(x => x.classList.toggle('is-on', x === b));
    drawList();
  });
  document.getElementById('wrong-start').onclick = startQuiz;
  document.getElementById('wrong-repair').onclick = () => router.navigate('/repair');
  await loadWrongList();
}

async function loadWrongList() {
  const ids = store.getWrongList().sort((a, b) => b.count - a.count || String(b.last).localeCompare(String(a.last)));
  document.getElementById('wrong-count').textContent = ids.length;
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('today-count').textContent = ids.filter(w => w.last === today).length;
  document.getElementById('hard-count').textContent = ids.filter(w => w.count >= 3).length;
  wrongList = [];
  for (const w of ids) {
    const word = await getWordById(w.id);
    if (word) wrongList.push({ ...word, wrongCount: w.count, lastWrong: w.last, reason: w.reason || '', mastered: w.mastered || 0 });
  }
  drawList();
}

const filtered = () => wrongList.filter(w =>
  filter === '全部' || (filter === '未标记' ? !w.reason : w.reason === filter));

function drawList() {
  const box = document.getElementById('wrong-list');
  const list = filtered();
  if (!list.length) {
    box.innerHTML = `<div class="empty-state"><div class="empty-state__icon">🎉</div>
      <div class="empty-state__title">${wrongList.length ? '这个分类没有错词' : '太棒了！'}</div>
      <div class="empty-state__desc">${wrongList.length ? '换个错因筛选看看' : '你还没有错词，继续保持！'}</div></div>`;
    return;
  }
  box.innerHTML = list.map(w => {
    const i = wrongList.indexOf(w);
    return `<div class="word-item" style="align-items:flex-start">
      <div style="flex:1;min-width:0">
        <div class="word-item__pt">${esc(w.pt)}${w.wrongCount >= 3 ? '<span class="fx-tag">高频错</span>' : ''}</div>
        <div class="word-item__cn">${esc(w.cn || '暂无释义')}</div>
        <div class="fx-muted" style="margin:4px 0 8px">错 ${w.wrongCount} 次 · 最后 ${esc(w.lastWrong || '未知')}${w.mastered ? ' · 已掌握 ' + w.mastered + '/2' : ''}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${REASONS.slice(1, 5).map(r =>
          `<button class="fx-reason ${w.reason === r ? 'is-on' : ''}" onclick="setReason(${i},'${r}')">${r}</button>`).join('')}</div>
      </div>
      <button class="btn btn--ghost" style="min-height:36px;padding:0 12px" onclick="playWrongWord(${i})" aria-label="发音">
        <span style="width:16px;height:16px">${Icons.sound}</span></button>
      <button class="btn btn--ghost" style="min-height:36px;padding:0 12px;color:var(--c-danger)" onclick="removeWrong(${i})">移除</button>
    </div>`;
  }).join('');
}

// 专项重练：看中文选葡语四选一，答对记掌握（2次毕业），答错次数+1
function startQuiz() {
  const pool = filtered();
  const box = document.getElementById('wrong-quiz');
  if (!pool.length) { box.innerHTML = '<div class="card fx-panel">当前筛选没有错词可练 🎉</div>'; return; }
  quiz = { queue: [...pool].sort(() => .5 - Math.random()).slice(0, 10), idx: 0, right: 0 };
  drawQuiz();
}
function drawQuiz() {
  const box = document.getElementById('wrong-quiz');
  if (quiz.idx >= quiz.queue.length) {
    box.innerHTML = `<div class="card fx-panel" style="text-align:center">
      <div class="pv-result__score" style="font-size:36px;font-weight:800">${quiz.right}/${quiz.queue.length}</div>
      <p class="fx-muted">答对的词掌握进度+1，连续答对两次自动移出错词本。</p>
      <button class="btn btn--primary" onclick="document.getElementById('wrong-quiz').innerHTML=''">完成</button></div>`;
    loadWrongList(); return;
  }
  const w = quiz.queue[quiz.idx];
  const others = wrongList.filter(x => x.id !== w.id).sort(() => .5 - Math.random()).slice(0, 3);
  const opts = [w, ...others].sort(() => .5 - Math.random());
  box.innerHTML = `<div class="card fx-panel">
    <div class="fx-muted">专项重练 ${quiz.idx + 1}/${quiz.queue.length} · 错过 ${w.wrongCount} 次${w.reason ? ' · ' + esc(w.reason) : ''}</div>
    <div style="font-size:26px;font-weight:700;margin:12px 0">${esc(w.cn || w.pt)}</div>
    <div class="pv-options" style="display:grid;gap:10px">
      ${opts.map(o => `<button class="pv-option" data-id="${o.id}">${esc(o.pt)}</button>`).join('')}
    </div><div id="wrong-fb" style="margin-top:12px"></div></div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  box.querySelectorAll('.pv-option').forEach(b => b.onclick = () => {
    const ok = String(b.dataset.id) === String(w.id);
    box.querySelectorAll('.pv-option').forEach(x => {
      x.disabled = true;
      if (String(x.dataset.id) === String(w.id)) x.classList.add('is-right');
      else if (x === b) x.classList.add('is-wrong');
    });
    let msg;
    if (ok) { quiz.right++; msg = store.markWrongMastered(w.id) ? '🎓 已毕业，移出错词本！' : '✓ 答对，掌握进度 1/2'; }
    else { store.addWrong(w.id, w.reason || undefined); msg = `✗ 正确答案 ${esc(w.pt)}`; }
    document.getElementById('wrong-fb').innerHTML =
      `<div class="pv-feedback ${ok ? 'is-right' : 'is-wrong'}" style="padding:12px 16px">${msg}
       <button class="btn btn--primary" style="float:right" id="wrong-next">下一题</button></div>`;
    playAudio(w);
    document.getElementById('wrong-next').onclick = () => { quiz.idx++; drawQuiz(); };
  });
}

window.playWrongWord = i => wrongList[i] && playAudio(wrongList[i]);
window.removeWrong = i => { if (wrongList[i]) { store.removeWrong(wrongList[i].id); loadWrongList(); } };
window.setReason = (i, r) => {
  const w = wrongList[i]; if (!w) return;
  store.setWrongReason(w.id, w.reason === r ? '' : r); loadWrongList();
};
