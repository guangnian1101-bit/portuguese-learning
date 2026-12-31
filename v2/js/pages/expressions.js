// ============================================
// pages/expressions.js — 真实表达（地道欧葡口语）
// 72 句 · 6 类 · 双行对照（葡语 / 中文）· 🔊 TTS · 收藏
// 收藏存 store.state.favExpr（表达 id 数组）
// ============================================

import { router } from '../router.js?v=47';
import { speak } from '../audio.js?v=47';
import { store } from '../store.js?v=47';

// ---------- 分类 ----------
const CATS = [
  { key: 'greet', label: '打招呼寒暄', icon: '👋' },
  { key: 'shop', label: '购物餐厅', icon: '🛍️' },
  { key: 'help', label: '办事求助', icon: '🧭' },
  { key: 'emotion', label: '情绪反应', icon: '💬' },
  { key: 'connector', label: '口语连接词', icon: '🧩' },
  { key: 'farewell', label: '告别祝福', icon: '🌿' },
];

// ---------- 内容（原创整理，欧洲葡萄牙语口语） ----------
// { id, cat, pt, cn, note } note = 使用场景说明
const EXPRESSIONS = [
  // 👋 打招呼寒暄
  { id: 'g01', cat: 'greet', pt: 'Bom dia! Como está?', cn: '早上好！您好吗？', note: '白天见面的正式问候，对长辈、店员都适用。' },
  { id: 'g02', cat: 'greet', pt: 'Olá! Tudo bem?', cn: '你好！一切都好吗？', note: '熟人间最随口的问候，欧葡不用巴葡的 oi。' },
  { id: 'g03', cat: 'greet', pt: 'Então, como é que isso vai?', cn: '怎么样，最近如何？', note: '很葡式的寒暄，isso 指对方的生活近况。' },
  { id: 'g04', cat: 'greet', pt: 'Há quanto tempo!', cn: '好久不见！', note: '偶遇许久未见的朋友时脱口而出。' },
  { id: 'g05', cat: 'greet', pt: 'Que bom ver-te!', cn: '见到你真好！', note: '对熟人亲切的说法；正式场合用 Que bom vê-lo / vê-la。' },
  { id: 'g06', cat: 'greet', pt: 'Como vai a família?', cn: '家里都好吗？', note: '寒暄时顺带问候家人，显得有人情味。' },
  { id: 'g07', cat: 'greet', pt: 'Estou ótimo, obrigado. E consigo?', cn: '我很好，谢谢。您呢？', note: '正式回问对方；女性说 ótima、obrigada。' },
  { id: 'g08', cat: 'greet', pt: 'Vai-se andando.', cn: '还行，凑合过。', note: '回答“怎么样”的地道说法，不好不坏、日子照过。' },
  { id: 'g09', cat: 'greet', pt: 'Mais ou menos.', cn: '还可以吧。', note: '状态一般、不想多说时用。' },
  { id: 'g10', cat: 'greet', pt: 'Com licença, posso passar?', cn: '不好意思，我可以过去吗？', note: '借过、进门或打断别人前先说 com licença。' },
  { id: 'g11', cat: 'greet', pt: 'Desculpe, não percebi.', cn: '抱歉，我没听懂。', note: '正式地请对方再说一遍；perceber 是欧葡“听懂”。' },
  { id: 'g12', cat: 'greet', pt: 'Pode repetir, se faz favor?', cn: '能再说一遍吗？', note: 'se faz favor 是欧葡的“麻烦了/请”，比 por favor 更日常。' },

  // 🛍️ 购物餐厅
  { id: 's01', cat: 'shop', pt: 'Queria um café, se faz favor.', cn: '我想要一杯咖啡，麻烦了。', note: '点单经典句：queria 比 quero 礼貌得多。' },
  { id: 's02', cat: 'shop', pt: 'Quanto custa isto?', cn: '这个多少钱？', note: '指着东西问价；多个物品问 Quanto custam?' },
  { id: 's03', cat: 'shop', pt: 'É para levar ou para comer aqui?', cn: '打包还是堂食？', note: 'café 店员常问，听懂了选一个回答即可。' },
  { id: 's04', cat: 'shop', pt: 'A conta, se faz favor.', cn: '麻烦结账。', note: '餐厅买单；也可说 Queria pagar, se faz favor。' },
  { id: 's05', cat: 'shop', pt: 'Posso pagar com cartão?', cn: '可以刷卡吗？', note: '结账前确认；现金是 em dinheiro。' },
  { id: 's06', cat: 'shop', pt: 'Tem troco de cinquenta euros?', cn: '有五十欧元的零钱吗？', note: '付大钞时先问店员有没有零钱找。' },
  { id: 's07', cat: 'shop', pt: 'Estou só a ver, obrigado.', cn: '我只是看看，谢谢。', note: '店员上前招呼时婉拒；女性说 obrigada。' },
  { id: 's08', cat: 'shop', pt: 'Onde fica a casa de banho?', cn: '洗手间在哪？', note: '欧葡说 casa de banho，不要用巴葡 banheiro。' },
  { id: 's09', cat: 'shop', pt: 'Queria experimentar isto.', cn: '我想试一下这个。', note: '买衣服试穿；试衣间是 provador。' },
  { id: 's10', cat: 'shop', pt: 'Tem um tamanho maior?', cn: '有大一号的吗？', note: '服装店；小一号是 um tamanho mais pequeno。' },
  { id: 's11', cat: 'shop', pt: 'Fica-me bem?', cn: '我穿着好看吗？', note: '问同伴意见；夸人合身说 Fica-te muito bem!' },
  { id: 's12', cat: 'shop', pt: 'Não faz mal, fico com este.', cn: '没关系，我就要这个。', note: '没有更合适的时做决定，ficar com = 留下/买下。' },

  // 🧭 办事求助
  { id: 'h01', cat: 'help', pt: 'Pode ajudar-me, se faz favor?', cn: '能帮我一下吗？', note: '求助开场白，正式礼貌。' },
  { id: 'h02', cat: 'help', pt: 'Sabe dizer-me onde fica a estação?', cn: '您知道车站在哪吗？', note: '问路的正式说法，fica 表示“位于”。' },
  { id: 'h03', cat: 'help', pt: 'Estou perdido.', cn: '我迷路了。', note: '女性说 Estou perdida。' },
  { id: 'h04', cat: 'help', pt: 'Perdi o autocarro.', cn: '我错过了公交车。', note: '欧葡公交是 autocarro，不要用巴葡 ônibus。' },
  { id: 'h05', cat: 'help', pt: 'O meu telemóvel ficou sem bateria.', cn: '我的手机没电了。', note: '欧葡手机是 telemóvel，不要用巴葡 celular。' },
  { id: 'h06', cat: 'help', pt: 'Preciso de marcar uma consulta.', cn: '我需要预约门诊。', note: '打电话给 centro de saúde（卫生中心）时用。' },
  { id: 'h07', cat: 'help', pt: 'Queria fazer uma marcação.', cn: '我想预约。', note: '餐厅、理发、办事通用；marcação 是欧葡“预约”。' },
  { id: 'h08', cat: 'help', pt: 'Tenho uma dúvida.', cn: '我有个疑问。', note: '办事窗口、课堂提问前的开场。' },
  { id: 'h09', cat: 'help', pt: 'Onde é que se compra o bilhete?', cn: '在哪买票？', note: '车站、景点通用；bilhete 是票。' },
  { id: 'h10', cat: 'help', pt: 'É preciso esperar muito tempo?', cn: '需要等很久吗？', note: '排队办事时问等候时间。' },
  { id: 'h11', cat: 'help', pt: 'Pode falar mais devagar, se faz favor?', cn: '能说慢一点吗？', note: '听不懂时救场；devagar = 慢慢地。' },
  { id: 'h12', cat: 'help', pt: 'Não percebo nada disto.', cn: '这个我完全看不懂。', note: '看文件、表格一头雾水时说。' },

  // 💬 情绪反应
  { id: 'e01', cat: 'emotion', pt: 'Ora bem...', cn: '嗯，好吧……／那么……', note: '开始说话或思考时的口头禅，葡萄牙人超爱用。' },
  { id: 'e02', cat: 'emotion', pt: 'Pois é.', cn: '是啊，确实。', note: '附和对方，带一点感慨的语气。' },
  { id: 'e03', cat: 'emotion', pt: 'Pois claro!', cn: '当然啦！', note: '肯定回答，比 claro 更口语。' },
  { id: 'e04', cat: 'emotion', pt: 'Está bem.', cn: '好的，行。', note: '同意、答应时用；不要用巴葡 tá bom。' },
  { id: 'e05', cat: 'emotion', pt: 'Não faz mal.', cn: '没关系。', note: '对方道歉或小失误时安慰对方。' },
  { id: 'e06', cat: 'emotion', pt: 'Que pena!', cn: '太可惜了！', note: '表达遗憾，如活动取消、错过机会。' },
  { id: 'e07', cat: 'emotion', pt: 'Que bom!', cn: '太好了！', note: '为好消息高兴时脱口而出。' },
  { id: 'e08', cat: 'emotion', pt: 'Estou farto disto.', cn: '我受够这个了。', note: '不耐烦时说；女性说 Estou farta disto。' },
  { id: 'e09', cat: 'emotion', pt: 'Nem por isso.', cn: '倒也不是，并不。', note: '委婉否定，比直接说 não 柔和。' },
  { id: 'e10', cat: 'emotion', pt: 'Tanto faz.', cn: '无所谓，都行。', note: '做选择时表示哪个都可以。' },
  { id: 'e11', cat: 'emotion', pt: 'Se calhar...', cn: '说不定，也许……', note: '猜测时用，欧葡高频，相当于 talvez。' },
  { id: 'e12', cat: 'emotion', pt: 'Logo se vê.', cn: '到时候再说。', note: '不急着决定、走一步看一步。' },

  // 🧩 口语连接词
  { id: 'c01', cat: 'connector', pt: 'Então...', cn: '那么，所以……', note: '承接话题、开启新一轮对话的万能词。' },
  { id: 'c02', cat: 'connector', pt: 'Quer dizer...', cn: '也就是说……', note: '解释或修正自己刚说的话。' },
  { id: 'c03', cat: 'connector', pt: 'Ou seja...', cn: '换句话说……', note: '口语书面都常用，引出更清楚的说法。' },
  { id: 'c04', cat: 'connector', pt: 'Por acaso...', cn: '碰巧；难道……', note: '表偶然，或委婉提问：Por acaso tens...?' },
  { id: 'c05', cat: 'connector', pt: 'Afinal...', cn: '毕竟；原来……', note: '恍然大悟或总结理由时用。' },
  { id: 'c06', cat: 'connector', pt: 'Enfim...', cn: '总之；唉……', note: '收尾感叹，带一点无奈或释然。' },
  { id: 'c07', cat: 'connector', pt: 'Pronto.', cn: '好了，就这样。', note: '欧葡万能词：完成、结束话题、认了都用它。' },
  { id: 'c08', cat: 'connector', pt: 'Vá lá...', cn: '来吧，拜托啦。', note: '劝说、鼓励对方，如 Vá lá, tenta outra vez!' },
  { id: 'c09', cat: 'connector', pt: 'Olha...', cn: '你看，听我说……', note: '引起熟人注意；正式场合用 Olhe...。' },
  { id: 'c10', cat: 'connector', pt: 'Sabes...', cn: '你知道吗……', note: '熟人聊天开场，引出要说的话。' },
  { id: 'c11', cat: 'connector', pt: 'De repente...', cn: '突然……', note: '讲故事、描述意外转折。' },
  { id: 'c12', cat: 'connector', pt: 'No fundo...', cn: '说到底……', note: '总结本质，如 No fundo, ele tem razão。' },

  // 🌿 告别祝福
  { id: 'f01', cat: 'farewell', pt: 'Até já!', cn: '一会儿见！', note: '短时间内还会再见时用。' },
  { id: 'f02', cat: 'farewell', pt: 'Até logo!', cn: '回头见！', note: '当天稍后还会见面时用。' },
  { id: 'f03', cat: 'farewell', pt: 'Até amanhã!', cn: '明天见！', note: '下班、放学告别最常用。' },
  { id: 'f04', cat: 'farewell', pt: 'Adeus!', cn: '再见！', note: '较正式，或长时间不见的告别。' },
  { id: 'f05', cat: 'farewell', pt: 'Bom fim de semana!', cn: '周末愉快！', note: '周五告别标配。' },
  { id: 'f06', cat: 'farewell', pt: 'Boa viagem!', cn: '旅途愉快！', note: '送人出行时说。' },
  { id: 'f07', cat: 'farewell', pt: 'Boa sorte!', cn: '祝好运！', note: '考试、面试、比赛前祝福。' },
  { id: 'f08', cat: 'farewell', pt: 'Parabéns!', cn: '恭喜！／生日快乐！', note: '生日和喜事都用这一句。' },
  { id: 'f09', cat: 'farewell', pt: 'As melhoras!', cn: '祝早日康复！', note: '探病或听说对方生病时说。' },
  { id: 'f10', cat: 'farewell', pt: 'Bom apetite!', cn: '用餐愉快！', note: '开饭前对同桌的人说。' },
  { id: 'f11', cat: 'farewell', pt: 'Saúde!', cn: '干杯！／保重！', note: '祝酒时说；别人打喷嚏后也说 Saúde!' },
  { id: 'f12', cat: 'farewell', pt: 'Boa continuação!', cn: '祝接下来一切顺利！', note: '告别时的礼貌祝福，很有欧葡特色。' },
];

// ---------- 页面状态 ----------
let catFilter = 'all'; // all | 分类 key | fav
let query = '';

// ---------- 工具 ----------
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function favList() {
  if (!Array.isArray(store.state.favExpr)) store.state.favExpr = [];
  return store.state.favExpr;
}

function isFav(id) {
  return favList().includes(id);
}

function toggleFav(id) {
  const favs = favList();
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1);
  else favs.push(id);
  store.emit(); // 持久化到 localStorage
}

function catOf(key) {
  return CATS.find((c) => c.key === key) || { label: key, icon: '' };
}

function visibleList() {
  const q = query.trim().toLowerCase();
  return EXPRESSIONS.filter((e) => {
    if (catFilter === 'fav' && !isFav(e.id)) return false;
    if (catFilter !== 'all' && catFilter !== 'fav' && e.cat !== catFilter) return false;
    if (q && !(e.pt.toLowerCase().includes(q) || e.cn.includes(q) || e.note.includes(q))) return false;
    return true;
  });
}

const ICON_BTN = 'border:1px solid var(--c-border);background:var(--c-surface);color:var(--c-ink);' +
  'border-radius:999px;min-width:40px;height:40px;padding:0 10px;font-size:17px;cursor:pointer;flex-shrink:0';

// ---------- 入口 ----------
export function render() {
  const app = document.getElementById('app');
  if (!app) return;
  const favCount = favList().length;

  app.innerHTML = `
    <div class="page container pv-page" style="max-width:640px;margin:0 auto">
      <div class="pv-head">
        <button class="icon-btn" id="ex-home" aria-label="返回首页" style="${ICON_BTN}">←</button>
        <div>
          <h1>💬 真实表达</h1>
          <p>地道欧葡口语 · ${EXPRESSIONS.length} 句 · 双行对照</p>
        </div>
      </div>

      <div style="margin-bottom:12px">
        <input id="ex-search" class="pv-input" type="search" value="${esc(query)}"
               placeholder="搜表达：葡语 / 中文，如 pois、没关系"
               aria-label="搜索表达" style="width:100%;box-sizing:border-box">
      </div>

      <div class="pv-chips" role="tablist" aria-label="按分类筛选">
        <button class="pv-chip ${catFilter === 'all' ? 'is-on' : ''}" data-cat="all">全部 · ${EXPRESSIONS.length}</button>
        ${CATS.map((c) => `
          <button class="pv-chip ${catFilter === c.key ? 'is-on' : ''}" data-cat="${esc(c.key)}">
            ${esc(c.icon)} ${esc(c.label)} · ${EXPRESSIONS.filter((e) => e.cat === c.key).length}
          </button>`).join('')}
        <button class="pv-chip ${catFilter === 'fav' ? 'is-on' : ''}" data-cat="fav">⭐ 我的收藏 · <span id="ex-fav-count">${favCount}</span></button>
      </div>

      <div id="ex-list" style="display:flex;flex-direction:column;gap:12px"></div>
      <p class="pv-note">点 🔊 跟读，点 ☆ 收藏到「我的收藏」反复练。</p>
    </div>`;

  app.querySelector('#ex-home').addEventListener('click', () => router.navigate('/'));
  app.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    catFilter = b.dataset.cat;
    render();
  }));
  const search = app.querySelector('#ex-search');
  search.addEventListener('input', () => {
    query = search.value;
    renderList(app); // 只刷新列表，不丢输入焦点
  });

  renderList(app);
}

function renderList(app) {
  const box = app.querySelector('#ex-list');
  if (!box) return;
  const list = visibleList();

  if (!list.length) {
    box.innerHTML = `<div class="card pv-card" style="margin-top:0;text-align:center;color:var(--c-muted);padding:28px 18px">
      ${catFilter === 'fav' && !query
        ? '还没有收藏的表达。<br>在任意一句上点 ☆ 就能收藏到这里。'
        : '没有找到符合的表达，换个关键词试试。'}
    </div>`;
    return;
  }

  box.innerHTML = list.map((e) => {
    const fav = isFav(e.id);
    const cat = catOf(e.cat);
    return `
    <div class="card pv-card" style="margin-top:0;padding:15px 16px">
      <div style="display:flex;gap:10px;align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div style="font-size:18px;font-weight:700;line-height:1.45;color:var(--c-ink);word-break:break-word">${esc(e.pt)}</div>
          <div style="font-size:15px;line-height:1.55;color:var(--c-ink-secondary);margin-top:2px">${esc(e.cn)}</div>
          <div style="font-size:13px;line-height:1.6;color:var(--c-muted);margin-top:7px">
            <span class="pv-tag">${esc(cat.icon)} ${esc(cat.label)}</span>
            <span style="margin-left:6px">${esc(e.note)}</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button data-speak="${esc(e.id)}" aria-label="朗读 ${esc(e.pt)}" style="${ICON_BTN}">🔊</button>
          <button data-fav="${esc(e.id)}" aria-label="${fav ? '取消收藏' : '收藏'} ${esc(e.pt)}"
                  aria-pressed="${fav}"
                  style="${ICON_BTN};${fav ? 'color:var(--pv-accent);border-color:var(--pv-accent)' : ''}">${fav ? '⭐' : '☆'}</button>
        </div>
      </div>
    </div>`;
  }).join('');

  box.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => {
    const e = EXPRESSIONS.find((x) => x.id === b.dataset.speak);
    if (e) speak(e.pt);
  }));
  box.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', () => {
    toggleFav(b.dataset.fav);
    const countEl = app.querySelector('#ex-fav-count');
    if (countEl) countEl.textContent = String(favList().length);
    // 收藏页取消收藏需整表刷新；其他页原地更新按钮即可，不跳滚动位置
    if (catFilter === 'fav') renderList(app);
    else {
      const fav = isFav(b.dataset.fav);
      b.textContent = fav ? '⭐' : '☆';
      b.setAttribute('aria-pressed', String(fav));
      b.style.color = fav ? 'var(--pv-accent)' : '';
      b.style.borderColor = fav ? 'var(--pv-accent)' : '';
    }
  }));
}
