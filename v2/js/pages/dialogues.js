// pages/dialogues.js — 短对话库（路由 /dialogues，协调者在 app.js 注册）
// 14 篇原创欧葡日常对话：逐句葡中对照（可开关）/ 逐句 speak / 整篇连播 / 跟读评分（features.shadowPanel）
// 挖空模式（隐藏关键词点击显示）/ 收藏句子 store.state.favDialogues [{dialogueId,lineIdx,pt,cn}]
// 收藏句音频复习：连续播放 / 暂停 / 下一句 / 停止 / 循环
import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { speak } from '../audio.js?v=46';
import { shadowPanel } from '../features.js?v=46';

// lines: [角色下标, 葡语, 中文, 挖空关键词（须为葡语句中原文）]
export const DIALOGUES = [
  { id: 'cafe', icon: '☕', title: 'No café', titleCn: '在咖啡馆', scene: '咖啡馆', level: 'A1',
    roles: ['Cliente 顾客', 'Empregada 店员'], lines: [
    [0, 'Bom dia! Queria um café e um pastel de nata, por favor.', '早上好！我想要一杯咖啡和一个蛋挞。', 'pastel de nata'],
    [1, 'Bom dia! O café é cheio ou curto?', '早上好！咖啡要满杯还是小杯浓缩？', 'cheio'],
    [0, 'Cheio, se faz favor. E o pastel ainda está morno?', '满杯，谢谢。蛋挞还是温的吗？', 'morno'],
    [1, 'Saiu do forno há cinco minutos. Quer canela por cima?', '五分钟前刚出炉。要撒点肉桂粉吗？', 'canela'],
    [0, 'Sim, um bocadinho. Posso sentar-me na esplanada?', '好，来一点。我可以坐在露天座位吗？', 'esplanada'],
    [1, 'Claro, esteja à vontade. Já lhe levo o pedido.', '当然，请随意。我马上把您点的送过去。', 'pedido'],
    [0, 'Obrigado. Quanto é tudo?', '谢谢。一共多少钱？', 'Quanto'],
    [1, 'São três euros e vinte. Pode pagar no balcão.', '三欧元二十。在柜台付款就可以。', 'balcão'],
  ]},
  { id: 'supermercado', icon: '🛒', title: 'No supermercado', titleCn: '在超市', scene: '超市', level: 'A1',
    roles: ['Cliente 顾客', 'Funcionário 员工'], lines: [
    [0, 'Desculpe, onde fica o azeite?', '打扰一下，橄榄油在哪里？', 'azeite'],
    [1, 'No corredor quatro, ao lado do vinagre.', '在四号货架过道，醋的旁边。', 'corredor'],
    [0, 'Obrigada. E têm pão integral hoje?', '谢谢。你们今天有全麦面包吗？', 'integral'],
    [1, 'Temos, acabou de chegar. Está junto à padaria.', '有，刚送到。在面包区那边。', 'padaria'],
    [0, 'Ótimo. Este queijo está em promoção?', '太好了。这款奶酪在促销吗？', 'promoção'],
    [1, 'Está com trinta por cento de desconto até domingo.', '到周日为止打七折。', 'desconto'],
    [0, 'Então levo dois. Onde pago, por favor?', '那我拿两个。请问在哪里付款？', 'pago'],
    [1, 'Nas caixas do fundo. A caixa três está livre.', '在后面的收银台。三号台没人。', 'caixas'],
  ]},
  { id: 'camara', icon: '🏛️', title: 'Na câmara municipal', titleCn: '在市政厅办事', scene: '市政厅', level: 'A2',
    roles: ['Cidadão 市民', 'Funcionária 工作人员'], lines: [
    [0, 'Bom dia. Venho renovar o meu cartão de residência.', '早上好。我来更新我的居留卡。', 'renovar'],
    [1, 'Bom dia. Trouxe o passaporte e uma fotografia?', '早上好。您带护照和照片了吗？', 'passaporte'],
    [0, 'Trouxe. Também tenho o comprovativo de morada.', '带了。我还有地址证明。', 'comprovativo de morada'],
    [1, 'Perfeito. Preencha este formulário, por favor.', '很好。请填写这张表格。', 'formulário'],
    [0, 'Desculpe, não percebo esta parte. O que devo escrever aqui?', '不好意思，这部分我看不懂。这里要写什么？', 'escrever'],
    [1, 'Aí escreve a sua profissão e o número de telemóvel.', '那里写您的职业和手机号码。', 'profissão'],
    [0, 'Já está. Quanto tempo demora o cartão novo?', '写好了。新卡要多久？', 'demora'],
    [1, 'Cerca de duas semanas. Avisamos por mensagem.', '大约两周。我们会发短信通知您。', 'mensagem'],
  ]},
  { id: 'medico', icon: '🩺', title: 'No médico', titleCn: '去看医生', scene: '健康', level: 'A2',
    roles: ['Paciente 病人', 'Médica 医生'], lines: [
    [0, 'Bom dia, doutora. Não me sinto bem há três dias.', '早上好，医生。我不舒服已经三天了。', 'sinto'],
    [1, 'Bom dia. O que sente exatamente?', '早上好。您具体有什么症状？', 'sente'],
    [0, 'Dói-me a garganta e tenho um pouco de febre.', '我喉咙痛，还有点发烧。', 'garganta'],
    [1, 'Abra a boca, por favor. Está muito vermelha.', '请张开嘴。喉咙很红。', 'vermelha'],
    [0, 'É grave? Preciso de antibiótico?', '严重吗？需要吃抗生素吗？', 'antibiótico'],
    [1, 'Não, parece só uma constipação forte.', '不严重，看起来只是重感冒。', 'constipação'],
    [0, 'O que devo fazer então?', '那我该怎么做？', 'fazer'],
    [1, 'Descanse, beba muita água e tome este xarope à noite.', '多休息，多喝水，晚上喝这个糖浆。', 'xarope'],
  ]},
  { id: 'direcoes', icon: '🧭', title: 'Pedir direções', titleCn: '问路', scene: '问路', level: 'A1',
    roles: ['Turista 游客', 'Transeunte 路人'], lines: [
    [0, 'Desculpe, como vou para a estação de comboios?', '打扰一下，去火车站怎么走？', 'estação'],
    [1, 'Siga sempre em frente até ao semáforo.', '一直往前走到红绿灯那里。', 'semáforo'],
    [0, 'E depois? Viro à esquerda ou à direita?', '然后呢？向左转还是向右转？', 'esquerda'],
    [1, 'Vire à direita, na rua da farmácia.', '在药房那条街向右转。', 'farmácia'],
    [0, 'Fica longe daqui?', '离这里远吗？', 'longe'],
    [1, 'Não, são só cinco minutos a pé.', '不远，步行只要五分钟。', 'a pé'],
    [0, 'Muito obrigado pela ajuda!', '非常感谢您的帮助！', 'ajuda'],
    [1, 'De nada. Boa viagem!', '不客气。祝您旅途愉快！', 'viagem'],
  ]},
  { id: 'arrendar', icon: '🏠', title: 'Arrendar casa', titleCn: '租房看房', scene: '租房', level: 'B1',
    roles: ['Inquilino 租客', 'Senhorio 房东'], lines: [
    [0, 'Boa tarde. Venho ver o apartamento do anúncio.', '下午好。我来看广告上的那套公寓。', 'anúncio'],
    [1, 'Boa tarde, entre. A sala tem muita luz natural.', '下午好，请进。客厅采光很好。', 'luz natural'],
    [0, 'A cozinha está equipada?', '厨房配齐电器了吗？', 'equipada'],
    [1, 'Sim, tem fogão, frigorífico e máquina de lavar roupa.', '是的，有炉灶、冰箱和洗衣机。', 'frigorífico'],
    [0, 'A renda inclui água e luz?', '房租包含水电吗？', 'renda'],
    [1, 'Não, as despesas são à parte, cerca de sessenta euros.', '不包含，水电另算，大约六十欧元。', 'despesas'],
    [0, 'Posso ficar com ele a partir do próximo mês?', '我可以从下个月开始租吗？', 'próximo mês'],
    [1, 'Pode. Preciso de dois meses de caução.', '可以。我需要两个月押金。', 'caução'],
  ]},
  { id: 'trabalho', icon: '💼', title: 'No trabalho', titleCn: '工作安排', scene: '工作', level: 'A2',
    roles: ['Tiago 同事', 'Marta 同事'], lines: [
    [0, 'Olá, Marta. Já viste o e-mail do chefe?', '你好，Marta。你看到老板的邮件了吗？', 'chefe'],
    [1, 'Ainda não. O que é que ele quer?', '还没。他想要什么？', 'quer'],
    [0, 'Quer o relatório pronto até sexta-feira.', '他要报告在周五之前完成。', 'relatório'],
    [1, 'Sexta? Temos muito pouco tempo.', '周五？我们时间很少啊。', 'tempo'],
    [0, 'Eu trato dos números e tu escreves o texto, pode ser?', '我处理数据，你写文字，可以吗？', 'números'],
    [1, 'Pode ser. Começamos já depois do almoço?', '可以。我们午饭后就开始？', 'almoço'],
    [0, 'Sim. Reserva uma sala de reuniões, por favor.', '好。请预订一间会议室。', 'reuniões'],
    [1, 'Já reservei. Sala dois, às duas e meia.', '已经订好了。二号会议室，两点半。', 'reservei'],
  ]},
  { id: 'tempo', icon: '🌦️', title: 'Falar do tempo', titleCn: '聊天气', scene: '天气', level: 'A1',
    roles: ['Inês 朋友', 'Rui 朋友'], lines: [
    [0, 'Que calor está hoje!', '今天真热啊！', 'calor'],
    [1, 'Pois é, estão trinta e dois graus.', '是啊，32 度了。', 'graus'],
    [0, 'Amanhã também vai estar assim?', '明天也会这样吗？', 'Amanhã'],
    [1, 'Não, dizem que vai chover à tarde.', '不会，听说下午要下雨。', 'chover'],
    [0, 'Então levo o guarda-chuva na mochila.', '那我把伞放进背包里。', 'guarda-chuva'],
    [1, 'Boa ideia. O vento também vai aumentar.', '好主意。风也会变大。', 'vento'],
    [0, 'No fim de semana quero ir à praia.', '周末我想去海滩。', 'praia'],
    [1, 'Domingo vai estar sol outra vez, aproveita!', '周日又会出太阳，好好享受吧！', 'sol'],
  ]},
  { id: 'transportes', icon: '🚌', title: 'Nos transportes', titleCn: '坐公交车', scene: '交通', level: 'A2',
    roles: ['Passageiro 乘客', 'Motorista 司机'], lines: [
    [0, 'Bom dia. Este autocarro vai para o centro?', '早上好。这辆公交车去市中心吗？', 'autocarro'],
    [1, 'Vai, sim. São vinte minutos até ao Rossio.', '去的。到罗西奥广场二十分钟。', 'minutos'],
    [0, 'Quanto custa o bilhete?', '车票多少钱？', 'bilhete'],
    [1, 'Dois euros. Pode pagar com cartão.', '两欧元。可以刷卡。', 'cartão'],
    [0, 'Obrigado. A que horas passa o próximo?', '谢谢。下一班几点来？', 'próximo'],
    [1, 'Daqui a quinze minutos, mais ou menos.', '大约十五分钟后。', 'quinze'],
    [0, 'E ao domingo há autocarros de noite?', '周日有夜班车吗？', 'noite'],
    [1, 'Há, mas só de hora a hora.', '有，但每小时才一班。', 'hora a hora'],
  ]},
  { id: 'restaurante', icon: '🍽️', title: 'No restaurante', titleCn: '在餐厅', scene: '餐厅', level: 'A2',
    roles: ['Cliente 顾客', 'Empregado 服务员'], lines: [
    [0, 'Boa noite. Temos reserva em nome de Silva.', '晚上好。我们以 Silva 的名字订了位。', 'reserva'],
    [1, 'Boa noite! A vossa mesa é junto à janela.', '晚上好！你们的桌子在窗边。', 'janela'],
    [0, 'Obrigado. O que recomenda para hoje?', '谢谢。您今天推荐什么？', 'recomenda'],
    [1, 'O bacalhau à brás está muito bom hoje.', '今天的鳕鱼炒蛋丝很不错。', 'bacalhau'],
    [0, 'Então quero esse prato e uma salada.', '那我要那道菜，再加一份沙拉。', 'salada'],
    [1, 'E para beber? Temos vinho da casa.', '喝点什么？我们有自酿葡萄酒。', 'vinho'],
    [0, 'Só água, por favor. Estou a conduzir.', '只要水，谢谢。我要开车。', 'conduzir'],
    [1, 'Com certeza. Já trago o pão e as azeitonas.', '好的。我马上端面包和橄榄来。', 'azeitonas'],
  ]},
  { id: 'telefone', icon: '📞', title: 'Ao telefone', titleCn: '打电话预约', scene: '电话', level: 'B1',
    roles: ['Rececionista 前台', 'Cliente 来电者'], lines: [
    [0, 'Clínica Sorriso, bom dia. Em que posso ajudar?', '微笑诊所，早上好。有什么可以帮您？', 'ajudar'],
    [1, 'Bom dia. Queria marcar uma consulta de dentista.', '早上好。我想预约看牙医。', 'dentista'],
    [0, 'Tem preferência por algum dia?', '您有偏好的日期吗？', 'preferência'],
    [1, 'Quinta ou sexta de manhã, se for possível.', '如果可以的话，周四或周五上午。', 'manhã'],
    [0, 'Sexta às dez e meia está livre. Serve-lhe?', '周五十点半有空。可以吗？', 'livre'],
    [1, 'Serve perfeitamente. O meu nome é João Pereira.', '完全可以。我叫 João Pereira。', 'nome'],
    [0, 'Ficou marcado. Recebe uma mensagem de confirmação.', '已经预约好了。您会收到确认短信。', 'confirmação'],
    [1, 'Muito obrigado. Até sexta, então!', '非常感谢。那周五见！', 'sexta'],
  ]},
  { id: 'vizinhos', icon: '🏘️', title: 'Com a vizinha', titleCn: '和邻居聊天', scene: '邻居', level: 'A2',
    roles: ['Ana 邻居', 'Dona Rosa 邻居'], lines: [
    [0, 'Olá, vizinha! Tudo bem por aí?', '你好，邻居！一切都好吗？', 'vizinha'],
    [1, 'Tudo bem, obrigada. E vocês, já se habituaram à casa nova?', '都好，谢谢。你们呢，习惯新家了吗？', 'habituaram'],
    [0, 'Já sim. O bairro é muito calmo.', '已经习惯了。这个社区很安静。', 'bairro'],
    [1, 'Ao sábado há um mercado aqui perto, sabias?', '周六附近有个集市，你知道吗？', 'mercado'],
    [0, 'Não sabia! Vende fruta e legumes frescos?', '不知道！卖新鲜水果和蔬菜吗？', 'legumes'],
    [1, 'Vende, e também flores e queijo da região.', '卖，还有鲜花和本地奶酪。', 'flores'],
    [0, 'Que bom. No sábado vou lá contigo.', '太好了。周六我跟你一起去。', 'contigo'],
    [1, 'Combinado! Encontramo-nos às nove à porta.', '说定了！九点在门口见。', 'porta'],
  ]},
  { id: 'farmacia', icon: '💊', title: 'Na farmácia', titleCn: '在药房', scene: '药房', level: 'A2',
    roles: ['Cliente 顾客', 'Farmacêutica 药剂师'], lines: [
    [0, 'Boa tarde. Tem alguma coisa para a dor de cabeça?', '下午好。有什么治头痛的药吗？', 'dor de cabeça'],
    [1, 'Tem febre também, ou é só a dor?', '您也发烧吗，还是只是头痛？', 'febre'],
    [0, 'Só a dor. Começou esta manhã.', '只是头痛。今天早上开始的。', 'manhã'],
    [1, 'Então tome um comprimido de oito em oito horas.', '那每八小时吃一片。', 'comprimido'],
    [0, 'Posso tomar com o estômago vazio?', '可以空腹吃吗？', 'estômago'],
    [1, 'É melhor comer qualquer coisa antes.', '最好先吃点东西。', 'comer'],
    [0, 'Entendido. Quanto custa a caixa?', '明白了。一盒多少钱？', 'caixa'],
    [1, 'Quatro euros e cinquenta. As melhoras!', '四欧元五十。祝您早日康复！', 'melhoras'],
  ]},
  { id: 'planos', icon: '🎬', title: 'Planos para o fim de semana', titleCn: '周末计划', scene: '邀约', level: 'B1',
    roles: ['Miguel 朋友', 'Sofia 朋友'], lines: [
    [0, 'O que vais fazer no fim de semana?', '你周末打算做什么？', 'fim de semana'],
    [1, 'Ainda não sei. Talvez fique em casa a descansar.', '还不知道。可能在家休息。', 'descansar'],
    [0, 'Não queres vir comigo ao cinema no sábado?', '周六你不想跟我去看电影吗？', 'cinema'],
    [1, 'Boa ideia! Que filme está em cartaz?', '好主意！现在上映什么电影？', 'cartaz'],
    [0, 'Um filme português novo, dizem que é ótimo.', '一部新的葡萄牙电影，听说很棒。', 'filme'],
    [1, 'Compramos os bilhetes online ou na bilheteira?', '我们在网上买票还是在售票处买？', 'bilheteira'],
    [0, 'Online é mais barato. Eu compro e depois pagas-me.', '网上更便宜。我来买，你之后把钱给我。', 'barato'],
    [1, 'Combinado. Encontramo-nos à porta às oito.', '说定了。八点在门口见。', 'porta'],
  ]},
];

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = id => document.getElementById(id);
const TTS = 'speechSynthesis' in window;

let view = 'list';            // 'list' | dialogue id
let showCn = true, cloze = false, rate = 0.85, favLoop = false;
let revealed = new Set();     // 挖空已揭示 "dlgId:lineIdx"
let shadowLine = -1;          // 当前展开跟读的句下标
let cleanup = null;

const favs = () => store.state.favDialogues || (store.state.favDialogues = []);
const isFav = (id, i) => favs().some(f => f.dialogueId === id && f.lineIdx === i);
const dlgById = id => DIALOGUES.find(d => d.id === id);

// ---- 连播队列（speechSynthesis 逐句，speak() 会 cancel 前句故连播不用它）----
const q = { kind: null, items: [], idx: -1, playing: false, paused: false, gen: 0, loop: false, onIdx: null };
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  return vs.find(v => v.lang && v.lang.toLowerCase().startsWith('pt-pt')) ||
         vs.find(v => v.lang && v.lang.toLowerCase().startsWith('pt')) || null;
}
function qStart(kind, items, loop, onIdx) {
  if (!TTS || !items.length) return;
  qStop();
  Object.assign(q, { kind, items, idx: -1, playing: true, paused: false, loop: !!loop, onIdx });
  qNext();
}
function qNext() {
  const gen = ++q.gen;
  q.idx++;
  if (q.idx >= q.items.length) {
    if (q.loop && q.items.length) q.idx = 0;
    else { qFinish(); return; }
  }
  q.onIdx && q.onIdx(q.idx);
  refreshPlayerUI();
  const u = new SpeechSynthesisUtterance(q.items[q.idx].pt);
  u.lang = 'pt-PT'; u.rate = rate;
  const v = pickVoice(); if (v) u.voice = v;
  u.onend = () => { if (gen === q.gen && q.playing && !q.paused)
    setTimeout(() => { if (gen === q.gen && q.playing) qNext(); }, 380); };
  u.onerror = e => { if (gen === q.gen && q.playing && e.error !== 'canceled' && e.error !== 'interrupted') qNext(); };
  speechSynthesis.speak(u);
}
function qPauseToggle() {
  if (!q.playing) return;
  if (q.paused) { speechSynthesis.resume(); q.paused = false; }
  else { speechSynthesis.pause(); q.paused = true; }
  refreshPlayerUI();
}
function qSkip() { // 下一句
  if (!q.playing) return;
  q.gen++; speechSynthesis.cancel(); speechSynthesis.resume(); q.paused = false;
  qNext();
}
function qFinish() { q.playing = false; q.paused = false; q.idx = -1; q.onIdx && q.onIdx(-1); refreshPlayerUI(); }
function qStop() {
  q.gen++;
  if (TTS) { speechSynthesis.cancel(); speechSynthesis.resume(); }
  if (q.playing || q.idx >= 0) { q.playing = false; q.paused = false; q.idx = -1; q.onIdx && q.onIdx(-1); }
  refreshPlayerUI();
}
function highlight(prefix, idx) {
  document.querySelectorAll(`[id^="${prefix}"]`).forEach(el => {
    const on = el.id === prefix + idx;
    el.style.boxShadow = on ? '0 0 0 3px var(--d-primary,#5645d4)' : '';
    if (on) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}
function refreshPlayerUI() {
  const dlgBtn = $('dlg-play'), dlgPause = $('dlg-pause'), dlgStatus = $('dlg-status');
  if (dlgBtn) {
    const active = q.playing && q.kind === 'dlg';
    dlgBtn.textContent = active ? '⏹ 停止连播' : '▶ 整篇连播';
    if (dlgPause) { dlgPause.disabled = !active; dlgPause.textContent = q.paused ? '▶ 继续' : '⏸ 暂停'; }
    if (dlgStatus) dlgStatus.textContent = active && q.idx >= 0
      ? `正在播第 ${q.idx + 1} / ${q.items.length} 句${q.paused ? '（已暂停）' : ''}` : '';
  }
  const favBtn = $('fav-play'), favPause = $('fav-pause'), favNext = $('fav-next'), favStatus = $('fav-status');
  if (favBtn) {
    const active = q.playing && q.kind === 'fav';
    favBtn.textContent = active ? '⏹ 停止' : '▶ 连续播放';
    if (favPause) { favPause.disabled = !active; favPause.textContent = q.paused ? '▶ 继续' : '⏸ 暂停'; }
    if (favNext) favNext.disabled = !active;
    if (favStatus) favStatus.textContent = active && q.idx >= 0
      ? `第 ${q.idx + 1} / ${q.items.length} 句${q.paused ? '（已暂停）' : ''}` : '';
  }
}

const btnSm = 'border:1px solid var(--c-border,#ddd);background:transparent;color:inherit;border-radius:999px;' +
  'padding:5px 12px;font-size:13px;cursor:pointer;min-height:32px';
const btnSmOn = btnSm + ';background:#ffc107;color:#000;border-color:#ffc107;font-weight:700';

function ptHtml(d, i) {
  const pt = d.lines[i][1], kw = d.lines[i][3];
  if (!cloze || revealed.has(d.id + ':' + i)) return esc(pt);
  const at = pt.indexOf(kw);
  if (at < 0) return esc(pt);
  const blank = '＿'.repeat(Math.max(2, Math.min(10, kw.length)));
  return esc(pt.slice(0, at)) +
    `<button data-blank="${i}" title="点击显示" style="border:0;border-bottom:2px dashed var(--d-primary,#5645d4);` +
    `background:var(--d-tint-yellow,#fef7d6);color:var(--d-primary,#5645d4);border-radius:6px;padding:0 8px;` +
    `font:inherit;cursor:pointer">${blank}</button>` + esc(pt.slice(at + kw.length));
}

function lineHtml(d, i) {
  const [r, pt, cn] = d.lines[i];
  const right = r === 1;
  const fav = isFav(d.id, i);
  return `<div style="display:flex;flex-direction:column;align-items:${right ? 'flex-end' : 'flex-start'}">
    <div style="font-size:12px;color:var(--c-muted,#888);margin:0 6px 4px">${esc(d.roles[r])}</div>
    <div id="dlg-line-${i}" style="max-width:min(88%,560px);padding:12px 16px;border-radius:18px;transition:box-shadow .2s;
      ${right ? 'border-bottom-right-radius:6px;background:var(--d-tint-lavender,#e6e0f5)'
              : 'border-bottom-left-radius:6px;background:var(--d-tint-sky,#dcecfa)'}">
      <div style="font-size:17px;line-height:1.55;font-weight:600">${ptHtml(d, i)}</div>
      ${showCn ? `<div style="font-size:14px;line-height:1.6;color:var(--c-ink-secondary,#555);margin-top:4px">${esc(cn)}</div>` : ''}
    </div>
    <div style="display:flex;gap:8px;margin:6px 2px 0;flex-wrap:wrap;justify-content:${right ? 'flex-end' : 'flex-start'}">
      <button style="${btnSm}" data-act="speak" data-i="${i}">🔊 播放</button>
      <button style="${btnSm}" data-act="shadow" data-i="${i}">🎙️ 跟读评分</button>
      <button style="${fav ? btnSmOn : btnSm}" data-act="fav" data-i="${i}">${fav ? '★ 已收藏' : '☆ 收藏句'}</button>
    </div>
    <div id="dlg-shadow-${i}"></div>
  </div>`;
}

function favSectionHtml() {
  const list = favs();
  const items = list.map((f, i) => {
    const d = dlgById(f.dialogueId);
    return `<div id="fav-item-${i}" style="display:flex;gap:10px;align-items:flex-start;padding:12px 14px;
      border:1px solid var(--c-border,#eee);border-radius:14px;margin-bottom:10px;transition:box-shadow .2s">
      <div style="flex:1;min-width:0">
        <div style="font-weight:600;line-height:1.5">${esc(f.pt)}</div>
        <div style="font-size:13px;color:var(--c-muted,#888);line-height:1.6">${esc(f.cn)}${d ? ` · 《${esc(d.titleCn)}》` : ''}</div>
      </div>
      <button style="${btnSm}" data-fav-act="speak" data-i="${i}" aria-label="播放">🔊</button>
      <button style="${btnSm}" data-fav-act="del" data-i="${i}" aria-label="取消收藏">✕</button>
    </div>`;
  }).join('');
  return `<section class="card fx-panel" id="fav-review" style="margin-top:28px">
    <h2>⭐ 收藏句音频复习（${list.length} 句）</h2>
    <p class="fx-muted">在对话里点「☆ 收藏句」收集难句，这里可以像听力歌单一样连续播放复习。</p>
    ${list.length ? `
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0">
      <button class="fx-btn" id="fav-play">▶ 连续播放</button>
      <button class="pv-chip" id="fav-pause" disabled>⏸ 暂停</button>
      <button class="pv-chip" id="fav-next" disabled>⏭ 下一句</button>
      <button class="pv-chip ${favLoop ? 'is-on' : ''}" id="fav-loop">🔁 循环</button>
      <span class="fx-muted" id="fav-status"></span>
    </div>${items}` : '<p class="fx-muted" style="margin-top:10px">还没有收藏句。打开任意一篇对话，点句子下方的「☆ 收藏句」。</p>'}
  </section>`;
}

function listHtml() {
  const totalLines = DIALOGUES.reduce((n, d) => n + d.lines.length, 0);
  return `
    <p class="pv-note" style="margin:4px 0 16px">${DIALOGUES.length} 篇日常对话 · 共 ${totalLines} 句 · 逐句听、跟读打分、挖空自测，难句收藏后连播复习</p>
    <div class="pv-grid">
      ${DIALOGUES.map(d => {
        const n = favs().filter(f => f.dialogueId === d.id).length;
        return `<button class="pv-type card" data-dlg="${d.id}" style="text-align:left">
          <span class="pv-type__icon">${d.icon}</span>
          <span class="pv-type__name">${esc(d.title)}</span>
          <span class="pv-type__desc">${esc(d.titleCn)} · ${d.lines.length} 句${n ? ` · ★ 已收藏 ${n} 句` : ''}</span>
          <span style="margin-top:8px"><span class="fx-tag" style="margin:0">${esc(d.scene)}</span>
          <span class="fx-tag">${d.level}</span></span>
        </button>`;
      }).join('')}
    </div>
    ${favSectionHtml()}`;
}

function detailHtml(d) {
  return `
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 6px">
      <button class="pv-chip" id="dlg-back">‹ 对话库</button>
      <span style="font-size:22px">${d.icon}</span>
      <b style="font-size:19px">${esc(d.title)}</b><span class="fx-muted">${esc(d.titleCn)}</span>
      <span class="fx-tag" style="margin:0">${esc(d.scene)}</span><span class="fx-tag">${d.level}</span>
    </div>
    <p class="fx-muted" style="margin-bottom:12px">${esc(d.roles[0])} ⇄ ${esc(d.roles[1])} · 每句可单独播放、跟读评分或收藏</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:18px">
      <button class="fx-btn" id="dlg-play">▶ 整篇连播</button>
      <button class="pv-chip" id="dlg-pause" disabled>⏸ 暂停</button>
      <button class="pv-chip ${showCn ? 'is-on' : ''}" id="dlg-cn">中文对照</button>
      <button class="pv-chip ${cloze ? 'is-on' : ''}" id="dlg-cloze">🕳️ 挖空模式</button>
      <button class="pv-chip" id="dlg-rate">语速 ${rate}×</button>
      <span class="fx-muted" id="dlg-status"></span>
    </div>
    ${cloze ? '<p class="fx-muted" style="margin:-8px 0 14px">关键词已隐藏，先自己想一想，再点空格显示答案。</p>' : ''}
    <div style="display:flex;flex-direction:column;gap:16px;max-width:760px">
      ${d.lines.map((_, i) => lineHtml(d, i)).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:24px">
      <button class="pv-chip" id="dlg-back2">‹ 返回对话库</button>
      <button class="pv-chip" id="dlg-next">下一篇 ›</button>
    </div>`;
}

let lastView = null;
export function render() {
  if (cleanup) cleanup();
  if (view !== lastView) qStop(); // 同页内切换中文/挖空不中断连播
  lastView = view;
  shadowLine = -1;
  const d = view === 'list' ? null : dlgById(view);
  $('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">‹</button>
      <div><h1>💬 短对话库</h1><p>Diálogos do dia a dia · 听一句、说一句、藏一句</p></div>
      <button class="icon-btn" id="dlg-dark" aria-label="深色模式">◐</button>
    </header>
    ${d ? detailHtml(d) : listHtml()}
    ${TTS ? '' : '<p class="pv-note">当前浏览器不支持语音合成，播放功能不可用（建议用 Chrome/Edge）。</p>'}
  </div>`;
  $('dlg-dark').onclick = () => store.toggleDarkMode();

  const onHash = () => {
    if (location.hash.slice(1) !== '/dialogues') {
      qStop(); view = 'list'; lastView = null;
      window.removeEventListener('hashchange', onHash);
    }
  };
  window.addEventListener('hashchange', onHash);
  cleanup = () => window.removeEventListener('hashchange', onHash);

  if (!d) { // 列表页
    document.querySelectorAll('[data-dlg]').forEach(b => b.onclick = () => {
      view = b.dataset.dlg; revealed.clear(); render(); window.scrollTo(0, 0);
    });
    bindFavSection();
    return;
  }
  // 详情页
  const back = () => { qStop(); view = 'list'; render(); };
  $('dlg-back').onclick = back;
  $('dlg-back2').onclick = back;
  $('dlg-next').onclick = () => {
    qStop();
    view = DIALOGUES[(DIALOGUES.indexOf(d) + 1) % DIALOGUES.length].id;
    revealed.clear(); render(); window.scrollTo(0, 0);
  };
  $('dlg-play').onclick = () => {
    if (q.playing && q.kind === 'dlg') qStop();
    else qStart('dlg', d.lines.map(l => ({ pt: l[1] })), false, i => highlight('dlg-line-', i));
  };
  $('dlg-pause').onclick = qPauseToggle;
  $('dlg-cn').onclick = () => { showCn = !showCn; render(); };
  $('dlg-cloze').onclick = () => { cloze = !cloze; revealed.clear(); render(); };
  $('dlg-rate').onclick = e => {
    rate = rate === 0.7 ? 0.85 : rate === 0.85 ? 1 : 0.7;
    e.target.textContent = `语速 ${rate}×`;
  };
  document.querySelectorAll('[data-blank]').forEach(b => b.onclick = () => {
    revealed.add(d.id + ':' + b.dataset.blank); render();
  });
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, line = d.lines[i];
    if (b.dataset.act === 'speak') { qStop(); speak(line[1]); }
    else if (b.dataset.act === 'fav') {
      const list = favs(), at = list.findIndex(f => f.dialogueId === d.id && f.lineIdx === i);
      if (at >= 0) list.splice(at, 1);
      else list.push({ dialogueId: d.id, lineIdx: i, pt: line[1], cn: line[2] });
      store.emit();
      b.textContent = at >= 0 ? '☆ 收藏句' : '★ 已收藏';
      b.setAttribute('style', at >= 0 ? btnSm : btnSmOn);
    } else if (b.dataset.act === 'shadow') {
      const box = $('dlg-shadow-' + i);
      if (shadowLine === i) { box.innerHTML = ''; shadowLine = -1; return; }
      if (shadowLine >= 0 && $('dlg-shadow-' + shadowLine)) $('dlg-shadow-' + shadowLine).innerHTML = '';
      shadowLine = i;
      // shadowPanel 的降级提示是白字，放深色底保证可读
      box.innerHTML = `<div style="margin-top:10px;padding:4px 16px 16px;border-radius:16px;color:#fff;max-width:min(88vw,560px);
        background:linear-gradient(135deg,#5645d4,#7b3ff2 55%,#1a2a52)"><div id="dlg-shadow-inner"></div></div>`;
      shadowPanel($('dlg-shadow-inner'), line[1]);
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
  refreshPlayerUI();
  if (q.playing && q.kind === 'dlg' && q.idx >= 0) highlight('dlg-line-', q.idx);
}

function bindFavSection() {
  const play = $('fav-play');
  if (play) {
    play.onclick = () => {
      if (q.playing && q.kind === 'fav') qStop();
      else qStart('fav', favs().map(f => ({ pt: f.pt })), favLoop, i => highlight('fav-item-', i));
    };
    $('fav-pause').onclick = qPauseToggle;
    $('fav-next').onclick = qSkip;
    $('fav-loop').onclick = e => {
      favLoop = !favLoop; q.loop = favLoop;
      e.target.classList.toggle('is-on', favLoop);
    };
  }
  document.querySelectorAll('[data-fav-act]').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (b.dataset.favAct === 'speak') { qStop(); speak(favs()[i].pt); }
    else { qStop(); favs().splice(i, 1); store.emit(); render(); }
  });
  refreshPlayerUI();
}
