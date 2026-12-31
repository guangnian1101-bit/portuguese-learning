// features.js — 每日一句 / 全站搜索 / 发音跟读评分（注入式，不改 home/design/roots）
import { store } from './store.js?v=46';
import { router } from './router.js?v=46';
import { speak } from './audio.js?v=46';
import { searchWords } from './data.js?v=46';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();

// 60 句原创欧葡日常句 [葡语, 中文, 场景]
export const SENTENCES = [
['Bom dia! Como está hoje?','早上好！您今天怎么样？','问候'],['Muito obrigado pela sua ajuda.','非常感谢您的帮助。','礼貌'],
['Pode falar mais devagar, por favor?','您能说慢一点吗？','沟通'],['Estou a aprender português europeu.','我正在学欧洲葡萄牙语。','学习'],
['Onde fica a estação mais próxima?','最近的车站在哪里？','问路'],['Quanto custa isto?','这个多少钱？','购物'],
['Queria um café e um pastel de nata.','我想要一杯咖啡和一个蛋挞。','咖啡馆'],['A conta, por favor.','请结账。','餐厅'],
['Tem mesa para duas pessoas?','有两人桌吗？','餐厅'],['O que recomenda para hoje?','您今天推荐什么？','餐厅'],
['Preciso de ir ao supermercado.','我需要去一趟超市。','日常'],['Hoje está um dia lindo.','今天天气真好。','天气'],
['Parece que vai chover à tarde.','看来下午要下雨。','天气'],['Vivo em Sintra, perto de Lisboa.','我住在辛特拉，离里斯本不远。','介绍'],
['Trabalho a partir de casa.','我居家办公。','工作'],['Tenho uma reunião às dez horas.','我十点有个会。','工作'],
['Podemos falar amanhã de manhã?','我们明天上午能谈吗？','工作'],['Estou com um pouco de pressa.','我有点赶时间。','日常'],
['Não percebi, pode repetir?','我没听懂，能再说一遍吗？','沟通'],['Como se diz isto em português?','这个用葡语怎么说？','学习'],
['Gosto muito de passear junto ao mar.','我很喜欢在海边散步。','休闲'],['Ao fim de semana vou à praia.','周末我去海滩。','休闲'],
['O comboio chega daqui a dez minutos.','火车十分钟后到。','交通'],['Queria um bilhete de ida e volta.','我想要一张往返票。','交通'],
['Onde posso carregar o telemóvel?','我在哪里可以给手机充电？','日常'],['A bateria está quase a acabar.','电池快没电了。','日常'],
['Tenho de marcar uma consulta.','我得预约看诊。','健康'],['Não me sinto muito bem hoje.','我今天不太舒服。','健康'],
['Dói-me a cabeça desde ontem.','我从昨天起头疼。','健康'],['É preciso beber muita água.','要多喝水。','健康'],
['A minha casa fica perto da escola.','我家离学校很近。','日常'],['Vou cozinhar peixe grelhado ao jantar.','晚餐我打算烤鱼。','饮食'],
['Prefiro chá sem açúcar.','我喜欢不加糖的茶。','饮食'],['Este pão está fresquinho.','这面包很新鲜。','饮食'],
['Vamos jantar fora esta noite?','今晚我们出去吃吗？','邀约'],['Queres vir comigo ao cinema?','你想和我一起去看电影吗？','邀约'],
['Parabéns pelo teu aniversário!','祝你生日快乐！','祝福'],['Boa sorte para o exame!','祝考试顺利！','祝福'],
['Tenho saudades da minha família.','我想念我的家人。','情感'],['Estou muito contente com a notícia.','我对这个消息很高兴。','情感'],
['Não faz mal, acontece a todos.','没关系，谁都会这样。','安慰'],['Calma, vai correr tudo bem.','别急，一切都会好的。','安慰'],
['Preciso de pensar um bocadinho.','我需要想一想。','表达'],['Na minha opinião, é uma boa ideia.','在我看来，这是个好主意。','表达'],
['Concordo contigo, faz sentido.','我同意你，很有道理。','表达'],['Não tenho a certeza, vou confirmar.','我不确定，我确认一下。','表达'],
['O banco fecha às três da tarde.','银行下午三点关门。','办事'],['Preciso de renovar o meu documento.','我需要更新我的证件。','办事'],
['Onde assino, por favor?','请问我在哪里签名？','办事'],['Pode enviar-me por correio eletrónico?','您可以发邮件给我吗？','办事'],
['A casa tem três quartos e uma varanda.','这房子有三间卧室和一个阳台。','住房'],['A renda inclui água e luz?','房租包含水电吗？','住房'],
['O bairro é calmo e seguro.','这个社区安静又安全。','住房'],['Vou apanhar o elétrico vinte e oito.','我要坐28路电车。','交通'],
['Lisboa tem muitos miradouros bonitos.','里斯本有很多漂亮的观景台。','文化'],['O fado é a alma de Lisboa.','法朵是里斯本的灵魂。','文化'],
['Aprender uma língua leva tempo e paciência.','学一门语言需要时间和耐心。','学习'],['Pratico um bocadinho todos os dias.','我每天练一点点。','学习'],
['Errar faz parte do caminho.','犯错是必经之路。','学习'],['Até logo, vemo-nos amanhã!','回头见，明天见！','告别'],
];

export function dailySentence(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const i = ((day % SENTENCES.length) + SENTENCES.length) % SENTENCES.length;
  const [pt, cn, scene] = SENTENCES[i];
  return { id: i, pt, cn, scene };
}

function favList() { return store.state.favSentences || (store.state.favSentences = []); }

function injectDaily() {
  const hash = location.hash.slice(1) || '/';
  if (hash !== '/' || document.querySelector('.fx-daily')) return;
  const page = document.querySelector('#app .page, #app .container, #app');
  if (!page) return;
  const s = dailySentence();
  const fav = favList().includes(s.id);
  const el = document.createElement('section');
  el.className = 'fx-daily';
  el.innerHTML = `<div class="fx-daily__tag">✨ FRASE DO DIA · 每日一句 · ${esc(s.scene)}</div>
    <div class="fx-daily__pt">${esc(s.pt)}</div><div class="fx-daily__cn">${esc(s.cn)}</div>
    <div class="fx-daily__row">
      <button class="fx-btn" data-fx="speak">🔊 朗读</button>
      <button class="fx-btn fx-btn--ghost ${fav ? 'is-on' : ''}" data-fx="fav">${fav ? '★ 已收藏' : '☆ 收藏'}</button>
      <button class="fx-btn fx-btn--ghost" data-fx="shadow">🎙️ 跟读评分</button>
    </div><div data-fx="shadow-box"></div>`;
  // 插在 Hero 之后（没有 Hero 就插页首）
  const hero = page.querySelector('.pv-hero');
  if (hero && hero.parentNode === page) hero.after(el); else page.prepend(el);
  el.querySelector('[data-fx=speak]').onclick = () => speak(s.pt);
  el.querySelector('[data-fx=fav]').onclick = (e) => {
    const list = favList(); const i = list.indexOf(s.id);
    if (i >= 0) list.splice(i, 1); else list.push(s.id);
    store.emit(); e.target.classList.toggle('is-on', i < 0);
    e.target.textContent = i < 0 ? '★ 已收藏' : '☆ 收藏';
  };
  el.querySelector('[data-fx=shadow]').onclick = () =>
    shadowPanel(el.querySelector('[data-fx=shadow-box]'), s.pt);
}

// ---- 发音跟读评分（Web Speech API, pt-PT；不支持优雅降级）----
export function scoreSpeech(target, heard) {
  const t = norm(target).split(' ').filter(Boolean), h = norm(heard).split(' ').filter(Boolean);
  const pool = [...h]; let hit = 0;
  const marks = t.map(w => { const i = pool.indexOf(w); if (i >= 0) { pool.splice(i, 1); hit++; return true; } return false; });
  return { score: t.length ? Math.round(hit / t.length * 100) : 0, marks, words: t };
}

export function shadowPanel(box, target) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    box.innerHTML = `<p class="fx-muted" style="color:#fff;opacity:.9;margin-top:12px">
      当前浏览器不支持语音识别（建议用 Chrome/Edge）。可以先点 🔊 朗读，大声跟读三遍。</p>`;
    return;
  }
  box.innerHTML = `<p style="margin:14px 0 8px">🎙️ 请跟读：<b>${esc(target)}</b></p>
    <button class="fx-btn" data-fx="rec">开始录音</button> <span data-fx="out"></span>`;
  const btn = box.querySelector('[data-fx=rec]'), out = box.querySelector('[data-fx=out]');
  btn.onclick = () => {
    const rec = new SR(); rec.lang = 'pt-PT'; rec.interimResults = false; rec.maxAlternatives = 1;
    btn.textContent = '🔴 录音中…请说话'; btn.classList.add('fx-recording'); btn.disabled = true;
    rec.onresult = (e) => {
      const heard = e.results[0][0].transcript;
      const { score, marks, words } = scoreSpeech(target, heard);
      const grade = score >= 90 ? '非常棒，接近母语者！' : score >= 70 ? '很好，再练一遍更流畅' :
        score >= 40 ? '不错，注意红色漏读的词' : '慢慢来，先听一遍再跟读';
      out.innerHTML = `<div style="margin-top:10px"><span class="fx-score" style="color:#1ed760">${score}</span> 分 · ${grade}
        <div class="fx-diff">${words.map((w, i) => `<span class="${marks[i] ? 'ok' : 'miss'}">${esc(w)}</span>`).join(' ')}</div>
        <div class="fx-muted" style="color:#fff;opacity:.85">识别到：${esc(heard)}</div></div>`;
      store.state.shadowLog = store.state.shadowLog || [];
      store.state.shadowLog.push({ date: new Date().toISOString().slice(0, 10), score });
      store.emit();
    };
    rec.onerror = (e) => { out.innerHTML = `<span>识别失败（${esc(e.error)}），请检查麦克风权限后重试。</span>`; };
    rec.onend = () => { btn.textContent = '再录一次'; btn.classList.remove('fx-recording'); btn.disabled = false; };
    try { rec.start(); } catch { out.textContent = '无法启动录音，请重试。'; btn.disabled = false; }
  };
}

function injectShadow() {
  const hash = location.hash.slice(1);
  if (!['/listening', '/speaking'].includes(hash) || document.querySelector('.fx-shadow-card')) return;
  const page = document.querySelector('#app .page');
  if (!page) return;
  const s = dailySentence();
  const el = document.createElement('section');
  el.className = 'card fx-panel fx-shadow-card';
  el.innerHTML = `<h2>🎙️ 发音跟读评分</h2>
    <p class="fx-muted">听一句、跟读一句，浏览器语音识别（pt-PT）即时打分，红色是漏读/读错的词。</p>
    <p style="font-size:18px;font-weight:700;margin:12px 0 2px">${esc(s.pt)}</p>
    <p class="fx-muted">${esc(s.cn)}</p>
    <div class="fx-daily__row"><button class="fx-btn" data-fx="speak">🔊 先听一遍</button></div>
    <div data-fx="box"></div>`;
  page.appendChild(el);
  el.querySelector('[data-fx=speak]').onclick = () => speak(s.pt);
  shadowPanel(el.querySelector('[data-fx=box]'), s.pt);
}

// ---- 全站搜索 ----
const STATIC_INDEX = [
  ...['名词阴阳性与复数','定冠词与不定冠词','ser 与 estar','现在时规则变位','高频不规则动词','疑问句与疑问词','介词与缩合入门',
    '简单过去时','过去未完成时','将来表达','宾语代词与代词位置','比较级与最高级','命令式','虚拟式现在时','条件式',
    '人称不定式','代词位置进阶','虚拟式过去时','被动语态','间接引语'].map(n => ({ type: '语法', title: n, route: '/grammar-system' })),
  ...[['Um café em Sintra','在辛特拉喝咖啡'],['No supermercado','在超市'],['Uma ida ao médico','去看医生'],
    ['O elétrico 28','里斯本28路电车'],['Procurar casa para arrendar','找房子租'],['Sintra, entre a serra e o mar','辛特拉山海之间'],
    ['Um dia de chuva','下雨的一天'],['Um passeio à praia','去海滩游玩'],['De comboio para o Porto','坐火车去波尔图'],
    ['A festa de Santo António','圣安东尼节'],['Os azulejos','瓷砖'],['Trabalhar a partir de casa','在家工作'],
    ['O fado','法朵'],['A inteligência artificial','人工智能'],['Alterações climáticas','气候变化'],
    ['A democracia depois do 25 de Abril','四二五之后的民主']]
    .map(([t, c]) => ({ type: '阅读', title: t, sub: c, route: '/graded' })),
  ...[['咖啡馆点单','No café'],['餐厅吃饭','No restaurante'],['超市购物','No supermercado'],
    ['办事·市政厅','Na câmara'],['问路','Pedir direções'],['朋友闲聊','Conversa fiada']]
    .map(([t, c]) => ({ type: '场景', title: t, sub: c, route: '/speaking' })),
  { type: '功能', title: '词根类别与词尾速查', sub: '-ção 名词化等', route: '/roots' },
  { type: '功能', title: '动词变位与时态练习', route: '/conj' },
  { type: '功能', title: '间隔复习 SRS', route: '/srs' },
  { type: '功能', title: '真实表达', route: '/expressions' },
  { type: '功能', title: '学习路径 A1→C2', route: '/path' },
  { type: '功能', title: '导入文本阅读', sub: '生词高亮 已知词量', route: '/import' },
  { type: '功能', title: '短对话库', sub: '日常对话跟读', route: '/dialogues' },
  { type: '功能', title: '句中挖空 Cloze', route: '/cloze' },
  { type: '功能', title: '开口反射训练', route: '/reflex' },
  { type: '功能', title: '错题修复课', route: '/repair' },
  { type: '功能', title: '每日任务 XP 打卡冻结', route: '/quests' },
  { type: '功能', title: '写作日记批改', route: '/diary' },
  { type: '功能', title: '配对竞速 Match', route: '/match' },
];

export function renderSearch() {
  const app = document.getElementById('app');
  app.innerHTML = `<div class="page container pv-page">
    <header class="pv-head"><button class="icon-btn" onclick="router.navigate('/')" aria-label="返回">‹</button>
    <div><h1>🔍 全站搜索</h1><p>词条 · 语法点 · 阅读 · 场景，一处直达</p></div></header>
    <input id="fx-q" class="pv-input" style="width:100%;padding:14px 18px;font-size:16px"
      placeholder="输入葡语词、中文或关键词，如 casa / 虚拟式 / 电车" autocomplete="off">
    <div id="fx-results" style="margin-top:16px"><p class="fx-muted">试试搜：obrigado、时态、法朵、超市…</p></div>
  </div>`;
  const input = document.getElementById('fx-q'), box = document.getElementById('fx-results');
  input.focus();
  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim();
      if (!q) { box.innerHTML = '<p class="fx-muted">输入关键词开始搜索</p>'; return; }
      const qn = norm(q);
      const statics = STATIC_INDEX.filter(x =>
        norm(x.title).includes(qn) || (x.sub || '').includes(q) || x.title.includes(q));
      let words = [];
      try { words = await searchWords(q, 12); } catch {}
      const wordHtml = words.map(w => `<button class="card fx-result" data-route="/dict" style="margin-bottom:10px;padding:14px 18px">
        <span class="fx-tag" style="margin:0 8px 0 0">词条</span><b>${esc(w.pt)}</b>
        <span class="fx-muted">${esc(w.cn || '')} ${esc(w.level || '')}</span></button>`).join('');
      const staticHtml = statics.map(x => `<button class="card fx-result" data-route="${x.route}" style="margin-bottom:10px;padding:14px 18px">
        <span class="fx-tag" style="margin:0 8px 0 0">${x.type}</span><b>${esc(x.title)}</b>
        <span class="fx-muted">${esc(x.sub || '')}</span></button>`).join('');
      box.innerHTML = (wordHtml + staticHtml) || '<p class="fx-muted">没找到，换个关键词试试（葡语词按开头匹配）。</p>';
      box.querySelectorAll('[data-route]').forEach(b => b.onclick = () => router.navigate(b.dataset.route));
    }, 220);
  });
}

export function initFeatures() {
  if (!document.querySelector('.fx-search-fab')) {
    const fab = document.createElement('button');
    fab.className = 'fx-search-fab'; fab.textContent = '🔍';
    fab.setAttribute('aria-label', '全站搜索'); fab.title = '全站搜索';
    fab.onclick = () => router.navigate('/search');
    document.body.appendChild(fab);
  }
  const run = () => { injectDaily(); injectShadow(); };
  run();
  window.addEventListener('hashchange', () => setTimeout(run, 60));
  new MutationObserver(() => run()).observe(document.getElementById('app'), { childList: true });
}
