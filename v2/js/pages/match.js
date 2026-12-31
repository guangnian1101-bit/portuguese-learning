// ============================================
// pages/match.js — 60 秒配对竞速（路由 /match，协调者在 app.js 注册）
// 6 对葡语-中文卡片洗牌点击配对；计时/连击/得分；配对成功消除，
// 全部完成自动下一轮且难度递增（词更长更生僻、倍率更高、错扣更多）。
// 词源：优先 data.js getRandomWords，失败/不足时用内置 72 高频词。
// 最佳成绩 store.state.matchBest = { score, rounds, pairs, date }；XP 累加 store.state.xp
// ============================================
import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { speak } from '../audio.js?v=46';
import { getRandomWords } from '../data.js?v=46';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// 内置高频词（容错样本，按难度大致由易到难排列，72 词）
export const FALLBACK_WORDS = [
  ['casa','房子'],['água','水'],['pão','面包'],['livro','书'],['cão','狗'],['gato','猫'],
  ['sol','太阳'],['lua','月亮'],['mar','大海'],['rua','街道'],['porta','门'],['mesa','桌子'],
  ['carro','汽车'],['escola','学校'],['cidade','城市'],['amigo','朋友'],['família','家庭'],['tempo','时间'],
  ['dia','白天'],['noite','夜晚'],['manhã','早晨'],['tarde','下午'],['comida','食物'],['café','咖啡'],
  ['praia','海滩'],['flor','花'],['árvore','树'],['janela','窗户'],['chave','钥匙'],['dinheiro','钱'],
  ['trabalho','工作'],['viagem','旅行'],['comboio','火车'],['autocarro','公交车'],['avião','飞机'],['bicicleta','自行车'],
  ['mercado','市场'],['restaurante','餐厅'],['hospital','医院'],['farmácia','药房'],['biblioteca','图书馆'],['museu','博物馆'],
  ['telemóvel','手机'],['computador','电脑'],['coração','心脏'],['saúde','健康'],['música','音乐'],['filme','电影'],
  ['pergunta','问题'],['resposta','回答'],['palavra','单词'],['história','故事'],['lembrança','回忆'],['saudade','思念'],
  ['vizinhança','街区'],['amanhecer','黎明'],['entardecer','黄昏'],['tempestade','暴风雨'],['montanha','山'],['floresta','森林'],
  ['desenvolvimento','发展'],['conhecimento','知识'],['responsabilidade','责任'],['oportunidade','机会'],['experiência','经验'],['independência','独立'],
  ['agradecimento','感谢'],['compreensão','理解'],['preocupação','担忧'],['felicidade','幸福'],['liberdade','自由'],['criatividade','创造力'],
].map(([pt, cn]) => ({ pt, cn }));

const ROUND_SECONDS = 60, PAIRS = 6;
let timer = null;

function ensureStyle() {
  if (document.getElementById('mt-style')) return;
  const st = document.createElement('style'); st.id = 'mt-style';
  st.textContent = `
    .mt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
    @media(min-width:640px){.mt-grid{grid-template-columns:repeat(4,1fr)}}
    .mt-card{min-height:74px;padding:12px 8px;border-radius:16px;border:2px solid var(--c-border);
      background:var(--c-surface);color:var(--c-ink);font-size:17px;font-weight:600;cursor:pointer;
      transition:transform .15s ease,opacity .3s ease,border-color .15s ease;word-break:break-word}
    .mt-card:active{transform:scale(.96)}
    .mt-card.is-cn{font-weight:500}
    .mt-card.is-sel{border-color:var(--c-brand,#6c5ce7);background:var(--c-brand-soft,#ece9ff)}
    .mt-card.is-gone{opacity:0;pointer-events:none;transform:scale(.8)}
    .mt-card.is-bad{border-color:var(--c-danger,#e03131);background:var(--c-danger-soft,#ffe3e3);animation:mt-shake .35s ease}
    @keyframes mt-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
    .mt-bar{height:10px;border-radius:999px;background:var(--c-border);overflow:hidden;margin-top:10px}
    .mt-bar>i{display:block;height:100%;background:var(--c-brand,#6c5ce7);border-radius:999px;transition:width .25s linear}
    .mt-bar>i.is-low{background:var(--c-danger,#e03131)}
    .mt-stats{display:flex;gap:16px;flex-wrap:wrap;font-size:15px;margin-top:6px}
    .mt-btn{padding:11px 20px;border-radius:999px;border:1px solid var(--c-border);background:var(--c-surface);
      color:var(--c-ink);font-size:15px;cursor:pointer}
    .mt-btn--main{background:var(--c-brand,#6c5ce7);color:#fff;border-color:transparent;font-weight:700}
    .mt-muted{color:var(--c-muted);font-size:13px}`;
  document.head.appendChild(st);
}

async function pickWords(round, used) {
  // 难度递增：轮次越高，要求词长下限越高
  const minLen = Math.min(3 + round, 8);
  let pool = [];
  try {
    const raw = await getRandomWords(40);
    pool = (raw || []).filter(w => w && w.pt && w.cn && String(w.cn).length <= 8)
      .map(w => ({ pt: String(w.pt), cn: String(w.cn).split(/[；;，,]/)[0] }));
  } catch { pool = []; }
  const seenPt = new Set(), seenCn = new Set();
  pool = pool.filter(w => {
    if (used.has(w.pt) || seenPt.has(w.pt) || seenCn.has(w.cn)) return false;
    seenPt.add(w.pt); seenCn.add(w.cn); return true;
  });
  if (pool.length < PAIRS) {
    // 内置词表：按轮次取更靠后（更难）的区间，循环取用
    const start = Math.min((round - 1) * 12, FALLBACK_WORDS.length - 18);
    const slice = shuffle(FALLBACK_WORDS.slice(start).filter(w => !used.has(w.pt)));
    const rest = shuffle(FALLBACK_WORDS.filter(w => !used.has(w.pt) && !slice.includes(w)));
    pool = [...pool, ...slice, ...rest];
  }
  const hard = pool.filter(w => w.pt.length >= minLen);
  return shuffle([...hard, ...pool.filter(w => !hard.includes(w))]).slice(0, PAIRS);
}

export function render() {
  ensureStyle();
  if (timer) { clearInterval(timer); timer = null; }
  const app = document.getElementById('app');
  const best = store.state.matchBest;
  const bestScore = typeof best === 'number' ? best : (best?.score || 0);

  app.innerHTML = `<div class="page container pv-page">
    <header class="pv-head"><button class="icon-btn" id="mt-back" aria-label="返回">‹</button>
      <div><h1>⚡ 配对竞速 · Jogo de Pares</h1>
      <p>60 秒内把葡语和中文配成对，连击加分，轮次越后词越难</p></div></header>
    <section class="pv-card card" style="padding:18px" id="mt-panel">
      <div class="mt-stats">
        <span>🏆 最佳 <b id="mt-best">${bestScore}</b></span>
        <span>⭐ XP ${store.state.xp || 0}</span>
        <span class="mt-muted">点葡语卡会朗读；配错扣分并断连击</span>
      </div>
      <div id="mt-body" style="margin-top:16px;text-align:center;padding:18px 0">
        <p style="font-size:17px">6 对卡片 · 60 秒一轮 · 全部配完自动进下一轮</p>
        <button class="mt-btn mt-btn--main" id="mt-start" style="font-size:17px;padding:13px 34px">▶ 开始</button>
      </div>
    </section>
  </div>`;
  document.getElementById('mt-back').onclick = () => router.navigate('/');

  const body = document.getElementById('mt-body');
  let round, score, combo, pairsDone, totalPairs, timeLeft, selected, lock, used, alive;

  async function startGame() {
    round = 1; score = 0; combo = 0; totalPairs = 0; used = new Set(); alive = true;
    await startRound();
  }

  async function startRound() {
    timeLeft = ROUND_SECONDS; pairsDone = 0; selected = null; lock = false;
    body.innerHTML = '<p class="mt-muted">正在抽词…</p>';
    const words = await pickWords(round, used);
    if (!alive || !document.body.contains(body)) return;
    words.forEach(w => used.add(w.pt));
    const cards = shuffle(words.flatMap((w, i) => [
      { id: i, lang: 'pt', text: w.pt }, { id: i, lang: 'cn', text: w.cn },
    ]));
    body.innerHTML = `
      <div class="mt-stats" style="justify-content:space-between">
        <span>第 <b>${round}</b> 轮</span><span>⏱ <b id="mt-time">${timeLeft}</b>s</span>
        <span>得分 <b id="mt-score">${score}</b></span>
        <span id="mt-combo">${combo > 1 ? `🔥 连击 x${combo}` : ''}</span>
        <span>剩余 <b id="mt-left">${PAIRS}</b> 对</span>
      </div>
      <div class="mt-bar"><i id="mt-barfill" style="width:100%"></i></div>
      <div class="mt-grid">${cards.map((c, i) =>
        `<button class="mt-card ${c.lang === 'cn' ? 'is-cn' : ''}" data-i="${i}" data-id="${c.id}" data-lang="${c.lang}">${esc(c.text)}</button>`).join('')}
      </div>
      <div style="margin-top:16px"><button class="mt-btn" id="mt-quit">结束并结算</button></div>`;
    body.querySelectorAll('.mt-card').forEach(el => el.onclick = () => onCard(el));
    document.getElementById('mt-quit').onclick = () => finish('提前结束');
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 250);
    var lastTick = Date.now();
    function tick() {
      if (!document.body.contains(body)) { clearInterval(timer); timer = null; alive = false; return; }
      const now = Date.now();
      timeLeft -= (now - lastTick) / 1000; lastTick = now;
      const tEl = document.getElementById('mt-time'), bar = document.getElementById('mt-barfill');
      if (tEl) tEl.textContent = Math.max(0, Math.ceil(timeLeft));
      if (bar) { bar.style.width = `${Math.max(0, timeLeft / ROUND_SECONDS * 100)}%`; bar.classList.toggle('is-low', timeLeft <= 10); }
      if (timeLeft <= 0) finish('⏰ 时间到');
    }
  }

  function paintStats() {
    const s = document.getElementById('mt-score'), c = document.getElementById('mt-combo'), l = document.getElementById('mt-left');
    if (s) s.textContent = score;
    if (c) c.textContent = combo > 1 ? `🔥 连击 x${combo}` : '';
    if (l) l.textContent = PAIRS - pairsDone;
  }

  function onCard(el) {
    if (lock || el.classList.contains('is-gone') || el === selected) return;
    if (el.dataset.lang === 'pt') speak(el.textContent);
    if (!selected) { selected = el; el.classList.add('is-sel'); return; }
    const first = selected; selected = null;
    if (first.dataset.id === el.dataset.id && first.dataset.lang !== el.dataset.lang) {
      combo++; pairsDone++; totalPairs++;
      score += (100 + (combo - 1) * 20) * round; // 轮次倍率 = 难度递增的回报
      [first, el].forEach(x => { x.classList.remove('is-sel'); x.classList.add('is-gone'); });
      paintStats();
      if (pairsDone === PAIRS) {
        lock = true;
        const bonus = Math.round(Math.max(0, timeLeft)) * 5;
        score += bonus;
        if (timer) { clearInterval(timer); timer = null; }
        body.insertAdjacentHTML('beforeend',
          `<p style="font-size:18px;font-weight:700;margin-top:14px">🎉 第 ${round} 轮完成！时间奖励 +${bonus}，下一轮更难…</p>`);
        round++;
        setTimeout(() => { if (alive && document.body.contains(body)) startRound(); }, 1300);
      }
    } else {
      combo = 0;
      score = Math.max(0, score - (20 + (round - 1) * 10));
      lock = true;
      [first, el].forEach(x => x.classList.add('is-bad'));
      paintStats();
      setTimeout(() => {
        [first, el].forEach(x => x.classList.remove('is-bad', 'is-sel'));
        lock = false;
      }, 550);
    }
  }

  function finish(reason) {
    if (timer) { clearInterval(timer); timer = null; }
    alive = false;
    const xpGain = Math.round(score / 10);
    store.state.xp = (store.state.xp || 0) + xpGain;
    const prevBest = typeof store.state.matchBest === 'number' ? store.state.matchBest : (store.state.matchBest?.score || 0);
    const isRecord = score > prevBest;
    if (isRecord) {
      store.state.matchBest = { score, rounds: round, pairs: totalPairs, date: new Date().toISOString().slice(0, 10) };
    }
    store.updateStreak();
    store.emit();
    body.innerHTML = `<div style="padding:10px 0">
      <h2 style="margin:6px 0">${reason} · 结算</h2>
      <p style="font-size:34px;font-weight:800;margin:8px 0">${score} 分 ${isRecord ? '🏆 新纪录！' : ''}</p>
      <p>完成 ${totalPairs} 对 · 打到第 ${round} 轮 · 最佳 ${Math.max(prevBest, score)} 分 · +${xpGain} XP</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">
        <button class="mt-btn mt-btn--main" id="mt-again">🔁 再来一局</button>
        <button class="mt-btn" id="mt-home">返回首页</button>
      </div></div>`;
    const bestEl = document.getElementById('mt-best');
    if (bestEl) bestEl.textContent = Math.max(prevBest, score);
    document.getElementById('mt-again').onclick = startGame;
    document.getElementById('mt-home').onclick = () => router.navigate('/');
  }

  document.getElementById('mt-start').onclick = startGame;
}
