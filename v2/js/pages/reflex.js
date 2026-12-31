// pages/reflex.js — 开口反射训练（路由 /reflex，协调者在 app.js 注册）
// 流程：中文提示 → 倒计时 3 秒自己说 → 录音识别评分（features.scoreSpeech，pt-PT；
// 不支持语音识别时降级为自评按钮）→ 播放标准音频 → 下一题。
// hands-free 连播模式自动推进（可暂停）；得分存 store.state.reflexLog，XP 累加到 store.state.xp。
import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { scoreSpeech } from '../features.js?v=46';

// 题库 [中文提示, 葡语答案, 场景, 等级]（原创，A1–B1）
export const REFLEX_BANK = [
  // A1
  ['我想要一杯咖啡。', 'Queria um café, por favor.', '咖啡馆', 'A1'],
  ['这个多少钱？', 'Quanto custa isto?', '购物', 'A1'],
  ['洗手间在哪里？', 'Onde fica a casa de banho?', '问路', 'A1'],
  ['我住在辛特拉。', 'Vivo em Sintra.', '介绍', 'A1'],
  ['我没听懂，请再说一遍。', 'Não percebi, pode repetir?', '沟通', 'A1'],
  ['今天天气很好。', 'Hoje está bom tempo.', '天气', 'A1'],
  ['我需要去一趟超市。', 'Preciso de ir ao supermercado.', '日常', 'A1'],
  ['请结账。', 'A conta, por favor.', '餐厅', 'A1'],
  ['我有点赶时间。', 'Estou com pressa.', '日常', 'A1'],
  ['你叫什么名字？', 'Como te chamas?', '介绍', 'A1'],
  ['我每天学一点葡语。', 'Estudo português todos os dias.', '学习', 'A1'],
  ['火车几点出发？', 'A que horas parte o comboio?', '交通', 'A1'],
  ['我喜欢在海边散步。', 'Gosto de passear junto ao mar.', '休闲', 'A1'],
  ['明天见！', 'Até amanhã!', '告别', 'A1'],
  ['我想要一张往返票。', 'Queria um bilhete de ida e volta.', '交通', 'A1'],
  ['这面包很新鲜。', 'Este pão está fresco.', '饮食', 'A1'],
  // A2
  ['我得预约看医生。', 'Tenho de marcar uma consulta no médico.', '健康', 'A2'],
  ['房租包含水电吗？', 'A renda inclui água e luz?', '住房', 'A2'],
  ['您能说慢一点吗？', 'Pode falar mais devagar, por favor?', '沟通', 'A2'],
  ['我十点有个会。', 'Tenho uma reunião às dez horas.', '工作', 'A2'],
  ['周末我打算去海滩。', 'No fim de semana vou à praia.', '休闲', 'A2'],
  ['我的手机快没电了。', 'A bateria do meu telemóvel está a acabar.', '日常', 'A2'],
  ['这附近有药房吗？', 'Há uma farmácia aqui perto?', '问路', 'A2'],
  ['我想订一张两人桌。', 'Queria reservar uma mesa para duas pessoas.', '餐厅', 'A2'],
  ['银行下午三点关门。', 'O banco fecha às três da tarde.', '办事', 'A2'],
  ['我从昨天起头疼。', 'Dói-me a cabeça desde ontem.', '健康', 'A2'],
  ['我们明天上午能谈吗？', 'Podemos falar amanhã de manhã?', '工作', 'A2'],
  ['看来下午要下雨。', 'Parece que vai chover à tarde.', '天气', 'A2'],
  ['我在等公交车。', 'Estou à espera do autocarro.', '交通', 'A2'],
  ['可以刷卡付款吗？', 'Posso pagar com cartão?', '购物', 'A2'],
  ['我家离学校很近。', 'A minha casa fica perto da escola.', '日常', 'A2'],
  ['祝你生日快乐！', 'Parabéns pelo teu aniversário!', '祝福', 'A2'],
  // B1
  ['尽管下雨，我们还是去散步了。', 'Apesar da chuva, fomos passear.', '天气', 'B1'],
  ['如果有时间，我就去看你。', 'Se tiver tempo, vou visitar-te.', '邀约', 'B1'],
  ['我正在找一套离市中心近的房子。', 'Estou à procura de uma casa perto do centro.', '住房', 'B1'],
  ['他说他明天不能来。', 'Ele disse que não podia vir amanhã.', '转述', 'B1'],
  ['这部电影比我想象的更好。', 'Este filme é melhor do que eu pensava.', '表达', 'B1'],
  ['我希望你尽快好起来。', 'Espero que melhores depressa.', '祝福', 'B1'],
  ['我们需要把会议推迟到下周。', 'Temos de adiar a reunião para a próxima semana.', '工作', 'B1'],
  ['到了之后给我发条消息。', 'Manda-me uma mensagem quando chegares.', '沟通', 'B1'],
  ['这条街以前有很多小商店。', 'Antigamente havia muitas lojas pequenas nesta rua.', '城市', 'B1'],
  ['我宁愿在家做饭也不想出去吃。', 'Prefiro cozinhar em casa a comer fora.', '饮食', 'B1'],
  ['请把文件发到我的邮箱。', 'Pode enviar-me o documento por correio eletrónico?', '办事', 'B1'],
  ['只要你努力，就能学会。', 'Se te esforçares, consegues aprender.', '学习', 'B1'],
  ['交通太堵了，我迟到了半小时。', 'Havia muito trânsito e cheguei com meia hora de atraso.', '交通', 'B1'],
  ['这个消息让我很惊讶。', 'A notícia surpreendeu-me muito.', '情感', 'B1'],
  ['你介意我开窗吗？', 'Importas-te que abra a janela?', '日常', 'B1'],
  ['学一门语言需要时间和耐心。', 'Aprender uma língua leva tempo e paciência.', '学习', 'B1'],
];

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = id => document.getElementById(id);
const shuffle = a => [...a].sort(() => 0.5 - Math.random());
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const TTS = 'speechSynthesis' in window;
const LEVELS = ['全部', 'A1', 'A2', 'B1'];
const COUNTDOWN = 3; // 秒

let level = '全部', handsFree = false, hfPaused = false;
let phase = 'idle';           // idle | count | record | self | reveal
let queue = [], pos = 0, cur = null, scored = false;
let session = { n: 0, scoreSum: 0, scoredN: 0, xp: 0 };
let timer = null, rec = null, recTimeout = null, gen = 0, cleanup = null;

const log = () => store.state.reflexLog || (store.state.reflexLog = []);
const xpTotal = () => store.state.xp || 0;
const xpFor = s => s == null ? 0 : s >= 90 ? 10 : s >= 70 ? 7 : s >= 40 ? 4 : s >= 1 ? 2 : 1;

function stopAll() {
  gen++;
  clearInterval(timer); clearTimeout(timer); clearTimeout(recTimeout);
  timer = recTimeout = null;
  if (rec) { try { rec.abort(); } catch {} rec = null; }
  if (TTS) speechSynthesis.cancel();
}
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  return vs.find(v => v.lang && v.lang.toLowerCase().startsWith('pt-pt')) ||
         vs.find(v => v.lang && v.lang.toLowerCase().startsWith('pt')) || null;
}
// 播放标准音频；onDone 在播完（或不可用）时回调，hands-free 靠它推进
function speakStd(text, onDone) {
  if (!TTS) { onDone && onDone(); return; }
  speechSynthesis.cancel();
  const g = gen;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-PT'; u.rate = 0.85;
  const v = pickVoice(); if (v) u.voice = v;
  let done = false;
  const fire = () => { if (!done && g === gen) { done = true; onDone && onDone(); } };
  u.onend = fire; u.onerror = fire;
  speechSynthesis.speak(u);
  if (onDone) setTimeout(fire, 12000); // 兜底：个别浏览器 onend 不触发
}

function stats() {
  const l = log(), today = new Date().toISOString().slice(0, 10);
  const scoredL = l.filter(x => typeof x.score === 'number');
  return {
    total: l.length,
    today: l.filter(x => x.date === today).length,
    avg: scoredL.length ? Math.round(scoredL.reduce((n, x) => n + x.score, 0) / scoredL.length) : null,
    xp: xpTotal(),
  };
}

export function render() {
  if (cleanup) cleanup();
  stopAll(); phase = 'idle'; hfPaused = false;
  const s = stats();
  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">‹</button>
      <div><h1>⚡ 开口反射</h1><p>Reflexo de fala · 看中文，3 秒内开口说葡语</p></div>
      <button class="icon-btn" id="rf-dark" aria-label="深色模式">◐</button>
    </header>
    <div class="card fx-panel" style="margin-top:4px">
      <div style="display:flex;gap:18px;flex-wrap:wrap;text-align:center">
        ${[['今日练习', s.today + ' 题'], ['累计练习', s.total + ' 题'],
           ['平均得分', s.avg == null ? '—' : s.avg + ' 分'], ['总 XP', '⭐ ' + s.xp]]
          .map(([k, v]) => `<div style="flex:1;min-width:70px">
            <div style="font-size:22px;font-weight:800">${v}</div>
            <div class="fx-muted">${k}</div></div>`).join('')}
      </div>
    </div>
    <div id="rf-controls">
      <div class="pv-chips" style="margin:14px 0 10px">
        ${LEVELS.map(l => `<button class="pv-chip ${l === level ? 'is-on' : ''}" data-level="${l}">${l}</button>`).join('')}
        <button class="pv-chip ${handsFree ? 'is-on' : ''}" id="rf-hf">🎧 Hands-free 连播</button>
      </div>
      <p class="fx-muted" style="margin-bottom:14px">
        流程：中文提示 → ${COUNTDOWN} 秒倒计时自己先说 → ${SR ? '录音识别打分' : '自评（当前浏览器不支持语音识别，建议用 Chrome/Edge）'}
        → 听标准音频 → 下一题。${handsFree ? '连播模式会自动推进，适合走路/做家务时练。' : ''}
        题库 ${REFLEX_BANK.length} 句（A1–B1）。</p>
      <button class="fx-btn" id="rf-start" style="font-size:16px;padding:14px 28px">▶ 开始训练</button>
    </div>
    <div id="rf-stage" style="margin-top:18px"></div>
  </div>`;
  $('rf-dark').onclick = () => store.toggleDarkMode();
  document.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { level = b.dataset.level; render(); });
  $('rf-hf').onclick = () => { handsFree = !handsFree; render(); };
  $('rf-start').onclick = start;

  const onHash = () => {
    if (location.hash.slice(1) !== '/reflex') {
      stopAll(); phase = 'idle';
      window.removeEventListener('hashchange', onHash);
    }
  };
  window.addEventListener('hashchange', onHash);
  cleanup = () => window.removeEventListener('hashchange', onHash);
}

function buildQueue() {
  const pool = REFLEX_BANK.filter(x => level === '全部' || x[3] === level);
  queue = shuffle(pool); pos = 0;
}
function start() {
  stopAll();
  session = { n: 0, scoreSum: 0, scoredN: 0, xp: 0 };
  hfPaused = false;
  buildQueue();
  $('rf-controls').style.display = 'none';
  nextQuestion();
}
function endSession() { stopAll(); render(); }

function sessionBar() {
  const avg = session.scoredN ? Math.round(session.scoreSum / session.scoredN) : '—';
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px">
    <span class="fx-tag" style="margin:0">第 ${session.n + (scored ? 0 : 1)} 题</span>
    <span class="fx-muted">本轮平均 ${avg} 分 · 本轮 +${session.xp} XP${handsFree ? ' · 🎧 连播中' : ''}</span>
    <span style="flex:1"></span>
    ${handsFree ? `<button class="pv-chip" id="rf-pause">${hfPaused ? '▶ 继续连播' : '⏸ 暂停'}</button>` : ''}
    <button class="pv-chip" id="rf-end">结束</button>
  </div>`;
}
function bindBar() {
  const end = $('rf-end'); if (end) end.onclick = endSession;
  const p = $('rf-pause');
  if (p) p.onclick = () => {
    if (!hfPaused) { // 暂停：停掉当前推进（倒计时/录音/朗读），停在当前题
      hfPaused = true; stopAll();
      $('rf-stage').innerHTML = sessionBar() +
        `<div class="card fx-panel" style="text-align:center;padding:36px 20px">
           <div style="font-size:40px">⏸</div><p class="fx-muted">连播已暂停，点「继续连播」从${scored ? '下一题' : '这一题'}接着练。</p></div>`;
      bindBar();
    } else {
      hfPaused = false;
      if (scored) { pos++; nextQuestion(); } else nextQuestion(true);
    }
  };
}
function stage(html) { $('rf-stage').innerHTML = sessionBar() + html; bindBar(); }

function nextQuestion(same) {
  stopAll(); scored = false;
  if (!same) {
    if (pos >= queue.length) { const last = cur; buildQueue(); if (queue[0] === last && queue.length > 1) queue.push(queue.shift()); }
    cur = queue[pos];
  }
  phase = 'count';
  const [cn, , scene, lv] = cur;
  stage(`<div class="card fx-panel" style="text-align:center;padding:30px 20px">
    <div><span class="fx-tag" style="margin:0">${esc(scene)}</span><span class="fx-tag">${lv}</span></div>
    <div style="font-size:clamp(24px,5vw,34px);font-weight:800;line-height:1.5;margin:18px 0 6px">${esc(cn)}</div>
    <p class="fx-muted">🗣️ ${COUNTDOWN} 秒内大声说出葡语，别看答案（答案随后揭晓）</p>
    <div id="rf-count" style="font-size:56px;font-weight:800;color:var(--d-primary,#5645d4);line-height:1.2">${COUNTDOWN}</div>
    <div class="pv-progress" style="max-width:420px;margin:10px auto 18px"><div id="rf-bar" style="width:100%"></div></div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button class="fx-btn" id="rf-said">我说完了，开始识别</button>
      <button class="pv-chip" id="rf-skip">看答案</button>
    </div></div>`);
  $('rf-said').onclick = () => beginAnswer();
  $('rf-skip').onclick = () => finish(null, '', 'skip');
  const g = gen, t0 = Date.now();
  timer = setInterval(() => {
    if (g !== gen) return;
    const left = COUNTDOWN - (Date.now() - t0) / 1000;
    const c = $('rf-count'), bar = $('rf-bar');
    if (c) c.textContent = Math.max(0, Math.ceil(left));
    if (bar) bar.style.width = Math.max(0, left / COUNTDOWN * 100) + '%';
    if (left <= 0) { clearInterval(timer); timer = null; beginAnswer(); }
  }, 100);
}

function beginAnswer() {
  clearInterval(timer); timer = null;
  if (SR) startRecord();
  else selfEval();
}

function startRecord(note) {
  phase = 'record';
  const [cn] = cur;
  stage(`<div class="card fx-panel" style="text-align:center;padding:30px 20px">
    <div style="font-size:clamp(22px,4.5vw,30px);font-weight:800;line-height:1.5">${esc(cn)}</div>
    <div class="fx-recording" style="font-size:44px;margin:16px 0 4px">🔴</div>
    <p class="fx-muted">${note || '正在听…请用葡语说出来'}</p>
    <div id="rf-heard" style="min-height:28px;font-size:18px;font-weight:600;margin:8px 0"></div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button class="pv-chip" id="rf-self">改自评</button>
      <button class="pv-chip" id="rf-skip2">看答案</button>
    </div></div>`);
  $('rf-self').onclick = () => { stopAll(); selfEval(); };
  $('rf-skip2').onclick = () => finish(null, '', 'skip');

  const g = gen;
  rec = new SR();
  rec.lang = 'pt-PT'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
  let finalText = '', settled = false;
  rec.onresult = e => {
    let interim = '';
    for (const r of e.results) { if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript; }
    const h = $('rf-heard'); if (h) h.textContent = finalText || interim;
    if (finalText && !settled) { settled = true; finish(scoreSpeech(cur[1], finalText).score, finalText, 'rec'); }
  };
  rec.onerror = e => {
    if (g !== gen || settled) return;
    settled = true;
    if (handsFree) finish(0, '', 'rec');
    else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') selfEval('麦克风权限被拒绝，改用自评：');
    else recordRetry('没听清（' + e.error + '），再试一次？');
  };
  rec.onend = () => {
    if (g !== gen || settled) return;
    settled = true;
    if (handsFree) finish(finalText ? scoreSpeech(cur[1], finalText).score : 0, finalText, 'rec');
    else if (finalText) finish(scoreSpeech(cur[1], finalText).score, finalText, 'rec');
    else recordRetry('没听到声音，再试一次？');
  };
  try { rec.start(); } catch { if (handsFree) finish(0, '', 'rec'); else selfEval('无法启动录音，改用自评：'); return; }
  recTimeout = setTimeout(() => { try { rec && rec.stop(); } catch {} }, 9000);
}

function recordRetry(msg) {
  phase = 'record';
  stage(`<div class="card fx-panel" style="text-align:center;padding:30px 20px">
    <div style="font-size:36px">🎙️</div>
    <p class="fx-muted" style="margin:10px 0 18px">${esc(msg)}</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button class="fx-btn" id="rf-retry">重新录音</button>
      <button class="pv-chip" id="rf-self2">改自评</button>
      <button class="pv-chip" id="rf-skip3">看答案</button>
    </div></div>`);
  $('rf-retry').onclick = () => startRecord();
  $('rf-self2').onclick = selfEval;
  $('rf-skip3').onclick = () => finish(null, '', 'skip');
}

function selfEval(note) {
  phase = 'self';
  const [cn, pt] = cur;
  if (handsFree && !SR) { finish(null, '', 'listen'); return; } // 连播+无识别：直接揭晓跟读
  stage(`<div class="card fx-panel" style="text-align:center;padding:30px 20px">
    <div style="font-size:clamp(22px,4.5vw,30px);font-weight:800;line-height:1.5">${esc(cn)}</div>
    <p class="fx-muted" style="margin:14px 0 4px">${note || '对照答案，给自己打分：'}</p>
    <div style="font-size:clamp(20px,4vw,26px);font-weight:700;color:var(--d-primary,#5645d4);line-height:1.5;margin-bottom:18px">${esc(pt)}</div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <button class="fx-btn" data-self="90">✅ 完整说出来了</button>
      <button class="pv-chip" data-self="60">🟡 大概说出来了</button>
      <button class="pv-chip" data-self="20">🔴 没说出来</button>
    </div></div>`);
  document.querySelectorAll('[data-self]').forEach(b =>
    b.onclick = () => finish(+b.dataset.self, '', 'self'));
}

// score: 0–100 | null（跳过/纯听）；mode: rec | self | skip | listen
function finish(score, heard, mode) {
  stopAll();
  phase = 'reveal'; scored = true;
  const [cn, pt, scene, lv] = cur;
  const xp = mode === 'listen' ? 2 : xpFor(score);
  session.n++; session.xp += xp;
  if (typeof score === 'number') { session.scoreSum += score; session.scoredN++; }
  log().push({ date: new Date().toISOString().slice(0, 10), cn, pt, scene, level: lv, score, xp, mode });
  if (log().length > 500) store.state.reflexLog = log().slice(-500);
  if (store.addXP) store.addXP(xp, '开口反射'); // 累加 state.xp + xpLog 流水并 emit
  else store.state.xp = xpTotal() + xp;
  store.updateStreak();
  store.emit(); // 持久化 reflexLog

  const grade = score == null ? (mode === 'listen' ? '跟读一遍，下一题自动来' : '没关系，听一遍记住它')
    : score >= 90 ? '非常棒，接近母语者！' : score >= 70 ? '很好，再听一遍更流畅'
    : score >= 40 ? '不错，注意红色漏读的词' : '慢慢来，听标准音再跟读';
  let diff = '';
  if (heard) {
    const { marks, words } = scoreSpeech(pt, heard);
    diff = `<div class="fx-diff">${words.map((w, i) =>
      `<span class="${marks[i] ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ')}</div>
      <p class="fx-muted">识别到：${esc(heard)}</p>`;
  }
  stage(`<div class="card fx-panel" style="text-align:center;padding:28px 20px">
    <div class="fx-muted">${esc(cn)}</div>
    <div style="font-size:clamp(22px,4.5vw,30px);font-weight:800;line-height:1.5;margin:10px 0">${esc(pt)}</div>
    ${score == null ? '' : `<div><span class="fx-score">${score}</span> 分</div>`}
    <p style="margin:6px 0">${grade} <b style="color:var(--d-green-deep,#1aae39)">+${xp} XP</b></p>
    ${diff}
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px">
      <button class="pv-chip" id="rf-listen">🔊 再听一遍</button>
      ${handsFree ? '<span class="fx-muted" id="rf-auto">🎧 即将自动下一题…</span>'
                  : '<button class="fx-btn" id="rf-next">下一题 ›</button>'}
    </div></div>`);
  $('rf-listen').onclick = () => speakStd(pt);
  const next = $('rf-next');
  if (next) next.onclick = () => { pos++; nextQuestion(); };
  // 播放标准音频；hands-free 播完停顿后自动推进
  const g = gen;
  speakStd(pt, () => {
    if (!handsFree || hfPaused || g !== gen) return;
    timer = setTimeout(() => { if (g === gen && !hfPaused) { pos++; nextQuestion(); } }, 1400);
  });
}
