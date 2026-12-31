// ============================================
// pages/cloze.js — 句中挖空（路由 /cloze，协调者集成）
// graded.js / expressions.js 的句子未导出，故内置原创欧葡句库 60 句
// （A1–C1 各 12 句，带中文对照 + 空缺词释义 + 三个干扰项）。
// 模式：四选一 / 输入填空 / 听力（先听整句、隐藏文本、听后填，可看选项）
// 状态字段（经 store.emit() 持久化）：
//   store.state.xp          经验值累计（答对 +10，听力 +15；无此字段时新建）
//   store.state.clozeStats  { done, right } 累计答题
//   store.state.clozeWrong  [{word, pt, cn, level, at}] 词库映射不到 id 的错词记录
//   答错且能按词形映射到词库 id 时 → store.addWrong(id, '词义'|'听力')
// ============================================

import { router } from '../router.js?v=46';
import { store } from '../store.js?v=46';
import { speak } from '../audio.js?v=46';
import { loadWordsByLetter } from '../data.js?v=46';

// [等级, 葡语句（___ 为空缺）, 中文, 答案, 答案释义, 干扰项×3]
const BANK = [
  // ---- A1 ----
  ['A1', 'De manhã, bebo um ___ com leite.', '早上我喝一杯加奶咖啡。', 'café', '咖啡', ['livro', 'janela', 'sapato']],
  ['A1', 'A minha casa fica perto da ___.', '我家离学校很近。', 'escola', '学校', ['sopa', 'camisa', 'nuvem']],
  ['A1', 'Hoje está sol e o céu está ___.', '今天有太阳，天空是蓝的。', 'azul', '蓝色的', ['cansado', 'fechado', 'caro']],
  ['A1', 'Preciso de comprar pão e ___ no supermercado.', '我需要在超市买面包和牛奶。', 'leite', '牛奶', ['cadeira', 'comboio', 'relógio']],
  ['A1', 'O meu irmão tem dez ___.', '我弟弟十岁。', 'anos', '年；岁', ['casas', 'carros', 'ruas']],
  ['A1', 'Ao fim de semana, vamos nadar na ___.', '周末我们去海滩游泳。', 'praia', '海滩', ['biblioteca', 'farmácia', 'estação']],
  ['A1', 'Ela fala português muito ___.', '她葡语说得很好。', 'bem', '好地', ['ontem', 'aqui', 'azul']],
  ['A1', 'O autocarro chega às oito ___.', '公交车八点到。', 'horas', '点；小时', ['casas', 'pessoas', 'cores']],
  ['A1', 'Quero uma sandes de ___ e queijo.', '我想要火腿奶酪三明治。', 'fiambre', '火腿', ['papel', 'vidro', 'sabão']],
  ['A1', 'Está frio hoje, veste um ___.', '今天冷，穿件外套。', 'casaco', '外套', ['copo', 'prato', 'mapa']],
  ['A1', 'A criança está a ___ um livro de histórias.', '孩子正在读一本故事书。', 'ler', '读', ['beber', 'vestir', 'comer']],
  ['A1', 'Onde fica a casa de ___?', '洗手间在哪里？', 'banho', '洗澡（casa de banho 洗手间）', ['pão', 'sol', 'leite']],
  // ---- A2 ----
  ['A2', 'Ontem fui ao médico porque tinha dores de ___.', '昨天我去看医生，因为头疼。', 'cabeça', '头', ['janela', 'viagem', 'música']],
  ['A2', 'Se chover amanhã, ficamos em ___ a ver um filme.', '如果明天下雨，我们待在家看电影。', 'casa', '家', ['praia', 'loja', 'rua']],
  ['A2', 'Ele perdeu o comboio e chegou ___ ao trabalho.', '他错过火车，上班迟到了。', 'atrasado', '迟到的', ['cedo', 'amanhã', 'azul']],
  ['A2', 'A sopa está quente, espera um ___ antes de comer.', '汤很烫，吃之前等一会儿。', 'bocadinho', '一小会儿', ['comboio', 'casaco', 'mapa']],
  ['A2', 'Vou ___ uma mesa para duas pessoas no restaurante.', '我要在餐厅订一张两人桌。', 'reservar', '预订', ['beber', 'vestir', 'ouvir']],
  ['A2', 'O telemóvel ficou sem ___, preciso de o carregar.', '手机没电了，我需要充电。', 'bateria', '电池', ['água', 'porta', 'cor']],
  ['A2', 'Ela aprendeu a ___ de bicicleta quando tinha seis anos.', '她六岁学会了骑自行车。', 'andar', '骑（andar de bicicleta）', ['comer', 'beber', 'ler']],
  ['A2', 'O preço da renda ___ muito nos últimos anos.', '近几年房租涨了很多。', 'subiu', '上涨了', ['dormiu', 'cantou', 'nadou']],
  ['A2', 'Não te esqueças de ___ a porta à chave.', '别忘了锁门。', 'fechar', '关上', ['beber', 'ler', 'vestir']],
  ['A2', 'Fomos passear junto ao ___ e vimos os barcos.', '我们沿河散步，看见了船。', 'rio', '河', ['livro', 'relógio', 'sapato']],
  ['A2', 'Ele trabalha numa empresa e tem reuniões todos os ___.', '他在一家公司工作，每天都有会议。', 'dias', '天；日子', ['copos', 'chapéus', 'peixes']],
  ['A2', 'A viagem de Lisboa ao Porto demora cerca de três ___.', '从里斯本到波尔图约三小时。', 'horas', '小时', ['casas', 'cores', 'pessoas']],
  // ---- B1 ----
  ['B1', 'Apesar do trânsito, conseguimos chegar a ___ da reunião.', '尽管堵车，我们还是准时赶到会议。', 'horas', '准时（a horas）', ['casas', 'ruas', 'cores']],
  ['B1', 'Ela decidiu ___ o emprego para viajar durante um ano.', '她决定辞职去旅行一年。', 'deixar', '离开；辞掉', ['começar', 'comprar', 'ler']],
  ['B1', 'O livro que me emprestaste é tão interessante que o li de uma ___.', '你借我的书太有趣，我一口气读完了。', 'vez', '次（de uma vez 一口气）', ['casa', 'mesa', 'rua']],
  ['B1', 'É importante ___ os documentos antes de assinar o contrato.', '签合同前仔细读文件很重要。', 'ler', '阅读', ['comer', 'vestir', 'ouvir']],
  ['B1', 'A empresa anunciou que vai ___ novos trabalhadores no próximo mês.', '公司宣布下月招聘新员工。', 'contratar', '雇佣', ['beber', 'fechar', 'nadar']],
  ['B1', 'Quando era criança, passava os verões na ___ dos avós.', '小时候我在祖父母家过夏天。', 'casa', '房子；家', ['sopa', 'camisa', 'nuvem']],
  ['B1', 'O médico aconselhou-me a fazer exercício e a evitar o ___.', '医生建议我运动并少吃糖。', 'açúcar', '糖', ['comboio', 'mapa', 'chapéu']],
  ['B1', 'Se tiveres dúvidas, não hesites em ___ ajuda.', '有疑问别犹豫，尽管求助。', 'pedir', '请求', ['beber', 'vestir', 'fechar']],
  ['B1', 'A notícia espalhou-se rapidamente pelas redes ___.', '消息在社交网络上迅速传播。', 'sociais', '社交的', ['fechadas', 'caras', 'azuis']],
  ['B1', 'Ele tem medo de ___ de avião, por isso prefere o comboio.', '他怕坐飞机，所以更喜欢火车。', 'viajar', '旅行', ['comer', 'ler', 'cantar']],
  ['B1', 'A reunião foi ___ para a próxima semana por falta de tempo.', '会议因时间不够推迟到下周。', 'adiada', '推迟的', ['bebida', 'vestida', 'lida']],
  ['B1', 'Quanto mais praticas, mais ___ ficas a falar português.', '你练得越多，葡语说得越流利。', 'fluente', '流利的', ['cansado', 'fechado', 'caro']],
  // ---- B2 ----
  ['B2', 'O governo apresentou medidas para ___ o custo da habitação nas grandes cidades.', '政府提出措施降低大城市住房成本。', 'reduzir', '减少；降低', ['beber', 'vestir', 'ouvir']],
  ['B2', 'Embora o projeto fosse arriscado, a equipa decidiu ___ em frente.', '尽管项目有风险，团队决定继续推进。', 'seguir', '继续（seguir em frente）', ['comer', 'dormir', 'voltar']],
  ['B2', 'A investigação revelou que a falta de sono afeta a ___ e a memória.', '研究表明睡眠不足影响注意力和记忆。', 'concentração', '专注力', ['janela', 'camisa', 'viagem']],
  ['B2', 'É fundamental que todos ___ as regras de segurança no local de trabalho.', '工作场所人人遵守安全规则至关重要。', 'respeitem', '遵守（虚拟式）', ['respeitam', 'respeitar', 'respeitou']],
  ['B2', 'O autor descreve a cidade com tantos detalhes que o leitor quase consegue ___ as ruas.', '作者描写细致，读者几乎能想象出那些街道。', 'imaginar', '想象', ['beber', 'vestir', 'fechar']],
  ['B2', 'Apesar das dificuldades, ela nunca ___ do seu objetivo.', '尽管困难重重，她从未放弃目标。', 'desistiu', '放弃了（desistir de）', ['bebeu', 'vestiu', 'leu']],
  ['B2', 'A empresa teve de ___ os preços devido ao aumento dos custos de produção.', '由于生产成本上升，公司不得不涨价。', 'aumentar', '提高', ['dormir', 'cantar', 'nadar']],
  ['B2', 'O relatório aponta várias falhas que precisam de ser ___ com urgência.', '报告指出多处需要紧急纠正的问题。', 'corrigidas', '纠正的', ['bebidas', 'vestidas', 'ouvidas']],
  ['B2', 'Quem quiser participar deve ___ o formulário até sexta-feira.', '想参加的人须在周五前填表。', 'preencher', '填写', ['beber', 'vestir', 'fechar']],
  ['B2', 'A tecnologia mudou profundamente a forma como nos ___.', '科技深刻改变了我们的沟通方式。', 'comunicamos', '沟通', ['vestimos', 'sentamos', 'chamamos']],
  ['B2', 'O museu fica num edifício antigo que foi ___ no século passado.', '博物馆位于一座上世纪建成的老建筑里。', 'construído', '建成的', ['bebido', 'vestido', 'lido']],
  ['B2', 'Para evitar mal-entendidos, convém ___ tudo por escrito.', '为避免误解，最好书面确认一切。', 'confirmar', '确认', ['beber', 'vestir', 'nadar']],
  // ---- C1 ----
  ['C1', 'A obra do escritor é marcada por uma profunda ___ sobre a identidade nacional.', '这位作家的作品以对民族认同的深刻反思为标志。', 'reflexão', '反思', ['janela', 'camisa', 'viagem']],
  ['C1', 'O acordo foi alcançado após meses de negociações ___ e complexas.', '经过数月紧张复杂的谈判才达成协议。', 'intensas', '紧张激烈的', ['azuis', 'fechadas', 'caras']],
  ['C1', 'Cabe ao Estado garantir que nenhum cidadão fique ___ dos seus direitos fundamentais.', '国家应保障公民不被剥夺基本权利。', 'privado', '被剥夺的（privado de）', ['bebido', 'vestido', 'lido']],
  ['C1', 'A linguagem jurídica tende a ser ___, o que dificulta a compreensão por parte dos leigos.', '法律语言往往晦涩难懂，令外行难以理解。', 'hermética', '晦涩的', ['saborosa', 'barulhenta', 'luminosa']],
  ['C1', 'O historiador sustenta que a memória coletiva é, em grande medida, uma ___ social.', '历史学家认为集体记忆很大程度上是社会建构。', 'construção', '建构', ['janela', 'camisa', 'sopa']],
  ['C1', 'Não obstante os avanços registados, persistem ___ significativas entre regiões.', '尽管取得进展，地区间仍存在显著不平等。', 'desigualdades', '不平等', ['janelas', 'camisas', 'viagens']],
  ['C1', 'A decisão do tribunal veio ___ um precedente importante para casos futuros.', '法院的决定为未来案件确立了重要先例。', 'estabelecer', '确立', ['beber', 'vestir', 'nadar']],
  ['C1', 'O poeta recorre a imagens do mar para ___ a saudade e a distância.', '诗人借海洋意象唤起思念与距离感。', 'evocar', '唤起', ['beber', 'vestir', 'fechar']],
  ['C1', 'É imperativo repensar o modelo de crescimento à luz dos ___ ambientais atuais.', '必须根据当前环境挑战重新思考增长模式。', 'desafios', '挑战', ['copos', 'chapéus', 'peixes']],
  ['C1', 'A tese central do ensaio é que a liberdade pressupõe ___ pelos outros.', '文章核心论点是自由以对他人的责任为前提。', 'responsabilidade', '责任', ['janela', 'camisa', 'sopa']],
  ['C1', 'O discurso foi recebido com ceticismo, pois as promessas soavam demasiado ___.', '演讲受到怀疑，因为承诺听起来太含糊。', 'vagas', '含糊的', ['azuis', 'fechadas', 'caras']],
  ['C1', 'A preservação do património exige um equilíbrio delicado entre tradição e ___.', '遗产保护需要在传统与创新之间取得微妙平衡。', 'inovação', '创新', ['sopa', 'camisa', 'nuvem']],
];

const SENTENCES = BANK.map(([level, pt, cn, answer, gloss, distractors], i) => ({
  id: i, level, pt, cn, answer, gloss, distractors,
  full: pt.replace('___', answer),
}));

const LEVELS = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1'];
const MODES = [
  { key: 'choice', label: '🅰️ 四选一' },
  { key: 'type', label: '⌨️ 输入填空' },
  { key: 'listen', label: '🎧 听力填空' },
];
const SESSION_SIZE = 10;

// ---------- 工具 ----------
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function norm(w) {
  return String(w || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function shuffle(a) {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 防御式初始化（storage.js 默认状态尚无 xp/cloze* 时也能用）
function xp() {
  if (typeof store.state.xp !== 'number' || !Number.isFinite(store.state.xp)) store.state.xp = 0;
  return store.state.xp;
}
function clozeStats() {
  const s = store.state.clozeStats;
  if (!s || typeof s !== 'object') store.state.clozeStats = { done: 0, right: 0 };
  return store.state.clozeStats;
}

// 答错 → 尽量映射词库 id 进错词本；映射不到则记录到 clozeWrong
const idCache = new Map();
async function recordWrong(q, mode) {
  const key = norm(q.answer);
  let id = idCache.get(key);
  if (id === undefined) {
    id = null;
    try {
      const shard = await loadWordsByLetter(key[0]);
      const hit = (shard || []).find((w) => w && norm(w.pt) === key);
      if (hit) id = hit.id;
    } catch { /* 本地缺分片时静默走记录分支 */ }
    idCache.set(key, id);
  }
  if (id != null) {
    store.addWrong(id, mode === 'listen' ? '听力' : '词义');
    return '已加入错词本 📕';
  }
  if (!Array.isArray(store.state.clozeWrong)) store.state.clozeWrong = [];
  store.state.clozeWrong.unshift({
    word: q.answer, pt: q.full, cn: q.cn, level: q.level, at: todayStr(),
  });
  store.state.clozeWrong = store.state.clozeWrong.slice(0, 100);
  store.emit();
  return '已记录到挖空错词（词库暂未映射到该词形）';
}

// ---------- 页面状态 ----------
let levelFilter = '全部';
let mode = 'choice';
let session = null; // { queue, idx, right, xpGain, streak, answered, picked, wrongList }

function startSession() {
  const pool = SENTENCES.filter((s) => levelFilter === '全部' || s.level === levelFilter);
  const queue = shuffle(pool).slice(0, Math.min(SESSION_SIZE, pool.length))
    .map((s) => ({ ...s, options: shuffle([s.answer, ...s.distractors]) }));
  session = { queue, idx: 0, right: 0, xpGain: 0, streak: 0, answered: false, picked: '', showOpts: false, showHint: false, wrongList: [] };
}

// ---------- 入口 ----------
export function render() {
  const app = document.getElementById('app');
  if (!app) return;
  xp(); clozeStats();
  if (!session) startSession();

  app.innerHTML = `
  <div class="page container pv-page" style="max-width:720px;margin:0 auto">
    <div class="pv-head">
      <button class="icon-btn" id="cz-home" aria-label="返回首页"
        style="border:1px solid var(--c-border);background:var(--c-surface);color:var(--c-ink);border-radius:999px;min-width:40px;height:40px;padding:0 10px;font-size:17px;cursor:pointer;flex-shrink:0">←</button>
      <div>
        <h1>🧩 句中挖空</h1>
        <p>原创欧葡句库 ${SENTENCES.length} 句 · A1–C1 · 双行对照反馈</p>
      </div>
      <div style="margin-left:auto;text-align:right;flex-shrink:0">
        <div style="font-size:20px;font-weight:800;color:var(--c-ink)">⭐ <span id="cz-xp">${xp()}</span> XP</div>
        <div style="font-size:12px;color:var(--c-muted)">累计答对 ${clozeStats().right}/${clozeStats().done}</div>
      </div>
    </div>

    <div class="pv-chips" role="tablist" aria-label="按等级筛选">
      ${LEVELS.map((lv) => `<button class="pv-chip ${levelFilter === lv ? 'is-on' : ''}" data-level="${esc(lv)}">
        ${esc(lv)}${lv === '全部' ? ` · ${SENTENCES.length}` : ` · ${SENTENCES.filter((s) => s.level === lv).length}`}</button>`).join('')}
    </div>
    <div class="pv-chips" role="tablist" aria-label="练习模式" style="margin-top:8px">
      ${MODES.map((m) => `<button class="pv-chip ${mode === m.key ? 'is-on' : ''}" data-mode="${m.key}">${m.label}</button>`).join('')}
    </div>

    <div id="cz-box" style="margin-top:14px"></div>
    <p class="pv-note">每组 ${SESSION_SIZE} 题 · 答对 +10 XP（听力 +15）· 答错的词会自动进错词本。输入模式不计重音符号，写对词形即可。</p>
  </div>`;

  app.querySelector('#cz-home').addEventListener('click', () => router.navigate('/'));
  app.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => {
    levelFilter = b.dataset.level; startSession(); render();
  }));
  app.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode; startSession(); render();
  }));

  drawQuestion(app);
}

function drawQuestion(app) {
  const box = app.querySelector('#cz-box');
  if (!box || !session) return;
  const { queue, idx } = session;

  if (idx >= queue.length) { drawResult(app); return; }
  const q = queue[idx];
  const answered = session.answered;
  const blankHtml = answered
    ? `<span style="background:rgba(46,204,113,.3);border-radius:6px;padding:0 8px;font-weight:800">${esc(q.answer)}</span>`
    : `<span style="display:inline-block;min-width:84px;text-align:center;border-bottom:3px solid var(--pv-brand);color:var(--c-muted)">＿＿＿</span>`;
  const sentenceHtml = esc(q.pt).replace('___', blankHtml);

  const head = `
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--c-muted)">
      <span class="pv-tag">${esc(q.level)}</span>
      <span>第 ${idx + 1} / ${queue.length} 题</span>
      <span>得分 ${session.right}</span>
      ${session.streak >= 2 ? `<span>🔥 连对 ${session.streak}</span>` : ''}
      <span style="margin-left:auto">本组 +${session.xpGain} XP</span>
    </div>
    <div class="pv-progress" style="margin:10px 0 16px"><div style="width:${Math.round((idx / queue.length) * 100)}%"></div></div>`;

  let body = '';
  if (mode === 'listen' && !answered) {
    body = `
      <div style="text-align:center;padding:10px 0 4px">
        <div style="font-size:44px">🎧</div>
        <p style="color:var(--c-ink-secondary);line-height:1.6;margin:8px 0">先听整句，把听到的空缺词填出来。<br>文本已隐藏，答完才揭晓。</p>
        <button class="btn btn--primary" id="cz-play" style="min-height:46px;padding:0 22px">🔊 播放整句</button>
        <button class="btn btn--ghost" id="cz-hint" style="min-height:46px">💡 中文提示</button>
        ${session.showHint ? `<p style="margin-top:12px;color:var(--c-muted)">${esc(q.cn)}</p>` : ''}
      </div>
      ${inputHtml()}
      <div style="text-align:center;margin-top:10px">
        <button class="btn btn--ghost" id="cz-show-opts">${session.showOpts ? '收起选项' : '太难了，看选项'}</button>
      </div>
      ${session.showOpts ? optionsHtml(q) : ''}`;
  } else if (mode === 'type' && !answered) {
    body = `
      <div style="font-size:21px;line-height:1.75;color:var(--c-ink)">${sentenceHtml}</div>
      <div style="font-size:15px;color:var(--c-muted);margin-top:6px">${esc(q.cn)}</div>
      ${inputHtml()}`;
  } else {
    body = `
      <div style="font-size:21px;line-height:1.75;color:var(--c-ink)">${sentenceHtml}</div>
      <div style="font-size:15px;color:var(--c-muted);margin-top:6px">${esc(q.cn)}</div>
      ${optionsHtml(q)}`;
  }

  box.innerHTML = `<div class="card pv-card" style="margin-top:0;padding:18px">
    ${head}${body}<div id="cz-feedback" style="margin-top:16px"></div></div>`;

  if (mode === 'listen' && !answered) {
    box.querySelector('#cz-play').addEventListener('click', () => speak(q.full));
    box.querySelector('#cz-hint').addEventListener('click', () => { session.showHint = true; drawQuestion(app); });
    box.querySelector('#cz-show-opts').addEventListener('click', () => { session.showOpts = !session.showOpts; drawQuestion(app); });
    if (session.autoPlayedIdx !== idx) { // 每题只自动播一遍，点提示/选项重绘不重播
      session.autoPlayedIdx = idx;
      speak(q.full);
    }
  }
  const input = box.querySelector('#cz-input');
  if (input && !answered) {
    const submit = () => { if (input.value.trim()) answer(app, input.value); };
    box.querySelector('#cz-submit').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    if (mode === 'type') input.focus();
  }
  box.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
    if (!session.answered) answer(app, b.dataset.opt);
  }));
  if (answered) drawFeedback(app, session.lastOk, session.lastNote);
}

function inputHtml() {
  return `<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
    <input id="cz-input" class="pv-input" type="text" autocomplete="off" autocapitalize="none"
      placeholder="输入空缺的葡语词…" aria-label="输入空缺的葡语词"
      style="flex:1;min-width:180px;padding:13px 16px;font-size:17px;box-sizing:border-box">
    <button class="btn btn--primary" id="cz-submit" style="min-height:48px;padding:0 22px">提交</button>
  </div>`;
}

function optionsHtml(q) {
  return `<div class="pv-options" style="display:grid;gap:10px;margin-top:16px">
    ${q.options.map((o) => {
      let cls = 'pv-option';
      if (session.answered) {
        if (norm(o) === norm(q.answer)) cls += ' is-right';
        else if (norm(o) === norm(session.picked)) cls += ' is-wrong';
      }
      return `<button class="${cls}" data-opt="${esc(o)}" ${session.answered ? 'disabled' : ''}
        style="text-align:left;padding:14px 16px;font-size:17px">${esc(o)}</button>`;
    }).join('')}
  </div>`;
}

async function answer(app, pickedRaw) {
  const q = session.queue[session.idx];
  const picked = String(pickedRaw || '').trim();
  const ok = norm(picked) === norm(q.answer);
  const accentNote = ok && picked.toLowerCase() !== q.answer.toLowerCase()
    ? `注意重音/拼写：正确写法是 ${q.answer}。` : '';
  session.answered = true;
  session.picked = picked;
  session.lastOk = ok;
  session.lastNote = accentNote;

  const st = clozeStats();
  st.done += 1;
  if (ok) {
    st.right += 1;
    session.right += 1;
    session.streak += 1;
    const gain = mode === 'listen' ? 15 : 10;
    session.xpGain += gain;
    store.state.xp = xp() + gain;
    session.lastNote = `+${gain} XP${accentNote ? ' · ' + accentNote : ''}`;
    store.emit();
  } else {
    session.streak = 0;
    session.wrongList.push(q);
    store.emit();
    session.lastNote = '正在记入错词本…';
  }
  const xpEl = app.querySelector('#cz-xp');
  if (xpEl) xpEl.textContent = String(xp());
  drawQuestion(app);
  speak(q.full);

  if (!ok) {
    const note = await recordWrong(q, mode);
    // 若用户已进入下一题，不再回写旧反馈
    if (session.queue[session.idx] === q && session.answered) {
      session.lastNote = note;
      drawFeedback(app, false, note);
    }
  }
}

function drawFeedback(app, ok, note) {
  const box = app.querySelector('#cz-feedback');
  if (!box || !session) return;
  const q = session.queue[session.idx];
  const last = session.idx + 1 >= session.queue.length;
  box.innerHTML = `
  <div class="pv-feedback ${ok ? 'is-right' : 'is-wrong'}" style="padding:14px 16px">
    <div style="font-weight:800;font-size:17px;color:var(--c-ink)">
      ${ok ? '✅ 答对了！' : `❌ 不对，正确答案是 ${esc(q.answer)}`}
      ${note ? `<span style="font-weight:400;font-size:14px;color:var(--c-muted)"> · ${esc(note)}</span>` : ''}
    </div>
    <div style="font-size:18px;line-height:1.6;color:var(--c-ink);margin-top:8px">${esc(q.full)}</div>
    <div style="font-size:15px;line-height:1.6;color:var(--c-ink-secondary)">${esc(q.cn)}</div>
    <div style="font-size:14px;color:var(--c-muted);margin-top:6px">空缺词 <b>${esc(q.answer)}</b>：${esc(q.gloss)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn btn--ghost" id="cz-replay" style="min-height:42px">🔊 再听整句</button>
      <button class="btn btn--primary" id="cz-next" style="min-height:42px;padding:0 20px">${last ? '看结果 →' : '下一题 →'}</button>
    </div>
  </div>`;
  box.querySelector('#cz-replay').addEventListener('click', () => speak(q.full));
  box.querySelector('#cz-next').addEventListener('click', () => {
    session.idx += 1;
    session.answered = false;
    session.picked = '';
    session.showOpts = false;
    session.showHint = false;
    session.lastNote = '';
    drawQuestion(app);
    const card = app.querySelector('#cz-box');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function drawResult(app) {
  const box = app.querySelector('#cz-box');
  if (!box) return;
  const n = session.queue.length;
  const acc = n ? Math.round((session.right / n) * 100) : 0;
  const grade = acc >= 90 ? '太棒了，接近母语者直觉！' : acc >= 70 ? '很好，继续保持这个节奏。'
    : acc >= 40 ? '不错，错词已进错词本，复习一遍再来。' : '慢慢来，先去分级阅读里熟悉这些句型。';
  box.innerHTML = `
  <div class="card pv-card" style="margin-top:0;padding:22px;text-align:center">
    <div style="font-size:44px;font-weight:800;color:var(--c-ink)">${session.right} / ${n}</div>
    <p style="color:var(--c-ink-secondary);line-height:1.7;margin:8px 0">
      正确率 ${acc}% · 本组获得 ⭐ +${session.xpGain} XP（累计 ${xp()} XP）<br>${grade}</p>
    ${session.wrongList.length ? `
      <div style="text-align:left;margin:16px 0">
        <b style="color:var(--c-ink)">📕 本组错词回顾</b>
        ${session.wrongList.map((q) => `
          <div style="padding:10px 0;border-top:1px solid var(--c-border)">
            <div style="font-size:16px;color:var(--c-ink)">${esc(q.full)}</div>
            <div style="font-size:14px;color:var(--c-muted)">${esc(q.cn)} · <b>${esc(q.answer)}</b>：${esc(q.gloss)}</div>
          </div>`).join('')}
      </div>` : '<p style="color:var(--c-muted)">全对，没有错词 🎉</p>'}
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
      <button class="btn btn--primary" id="cz-again" style="min-height:46px;padding:0 22px">🔁 再来一组</button>
      <button class="btn btn--ghost" id="cz-wrong" style="min-height:46px">📕 去错词本</button>
      <button class="btn btn--ghost" id="cz-home2" style="min-height:46px">回首页</button>
    </div>
  </div>`;
  box.querySelector('#cz-again').addEventListener('click', () => { startSession(); render(); });
  box.querySelector('#cz-wrong').addEventListener('click', () => router.navigate('/wrong'));
  box.querySelector('#cz-home2').addEventListener('click', () => router.navigate('/'));
}
