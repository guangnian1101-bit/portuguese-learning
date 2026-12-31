// ============================================
// pages/diary.js — 写作日记（路由 /diary，协调者在 app.js 注册）
// 每日 3 句葡语 + 规则批改（重音/性数一致/介词搭配/不定式/大小写标点）
// 历史存 store.state.diary = { 'YYYY-MM-DD': { sentences:[], issues:[], xpAwarded } }
// XP 累加到 store.state.xp（每句 10 分，零错误奖励 15，同日重存只补差额）
// ============================================
import { store } from '../store.js?v=46';
import { router } from '../router.js?v=46';
import { speak } from '../audio.js?v=46';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);

// ---- 今日话题（16 个，按日期轮换，可手动换）----
export const TOPICS = [
  ['O meu dia de hoje', '我今天的一天', 'Hoje acordei às… Depois fui…'],
  ['A minha família', '我的家人', 'A minha família é… O meu pai…'],
  ['O que comi hoje', '我今天吃了什么', 'Ao pequeno-almoço comi…'],
  ['A minha casa', '我的家', 'A minha casa fica… Tem…'],
  ['Um plano para o fim de semana', '周末计划', 'No fim de semana vou…'],
  ['O tempo em Sintra', '辛特拉的天气', 'Hoje está… Parece que vai…'],
  ['Aprender português', '学葡语', 'Estou a aprender português porque…'],
  ['Uma viagem que quero fazer', '我想去的一次旅行', 'Quero viajar para… porque…'],
  ['O meu trabalho ou os meus estudos', '我的工作/学习', 'Trabalho/Estudo… Todos os dias…'],
  ['Uma coisa de que gosto muito', '我很喜欢的一件事', 'Gosto muito de… porque…'],
  ['Ontem à noite', '昨晚', 'Ontem à noite eu… Depois…'],
  ['A minha comida preferida', '我最喜欢的食物', 'A minha comida preferida é…'],
  ['Um amigo ou uma amiga', '一位朋友', 'O meu amigo/A minha amiga chama-se…'],
  ['O que preciso de fazer amanhã', '我明天需要做的事', 'Amanhã preciso de… Também tenho de…'],
  ['A minha cidade', '我的城市', 'Vivo em… A cidade é…'],
  ['Um sonho para o futuro', '未来的一个梦想', 'No futuro, quero… Espero…'],
];
function topicOfDay(offset = 0) {
  const d = new Date();
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return TOPICS[((day + offset) % TOPICS.length + TOPICS.length) % TOPICS.length];
}

// ---- 重音缺失常见词（无重音 -> 正确形式）----
const ACCENT = {
  tambem: 'também', voce: 'você', voces: 'vocês', portugues: 'português', nao: 'não',
  entao: 'então', ja: 'já', ate: 'até', tres: 'três', mes: 'mês', cafe: 'café',
  cha: 'chá', aviao: 'avião', coracao: 'coração', licao: 'lição', informacao: 'informação',
  estacao: 'estação', manha: 'manhã', irmao: 'irmão', irma: 'irmã', mae: 'mãe',
  agua: 'água', arvore: 'árvore', facil: 'fácil', dificil: 'difícil', otimo: 'ótimo',
  proximo: 'próximo', ultimo: 'último', numero: 'número', familia: 'família',
  historia: 'história', memoria: 'memória', aniversario: 'aniversário', parabens: 'parabéns',
  comeco: 'começo', almoco: 'almoço', sabado: 'sábado', terca: 'terça', ingles: 'inglês',
  frances: 'francês', alemao: 'alemão', japones: 'japonês', chines: 'chinês', saude: 'saúde',
  remedio: 'remédio', medico: 'médico', farmacia: 'farmácia', telemovel: 'telemóvel',
  musica: 'música', publico: 'público', rapido: 'rápido', onibus: 'autocarro',
  ginásio: 'ginásio', ginasio: 'ginásio', obrigado: 'obrigado', pagina: 'página',
  ideia: 'ideia', serie: 'série', area: 'área', maos: 'mãos',
  pao: 'pão', cao: 'cão', mao: 'mão', limao: 'limão', verao: 'verão', alema: 'alemã',
};
Object.assign(ACCENT,{sao:'são',estao:'estão',vao:'vão',dao:'dão',comeca:'começa',comecar:'começar',
 almoca:'almoça',almocar:'almoçar',praca:'praça',cabeca:'cabeça',servico:'serviço',preco:'preço',
 endereco:'endereço',crianca:'criança',esperanca:'esperança',mudanca:'mudança',danca:'dança',forca:'força'});
delete ACCENT.obrigado; delete ACCENT.ginásio; delete ACCENT.ideia;

// ---- 常见名词阴阳性 ----
const NOUNS = {};
[['casa','f'],['mesa','f'],['escola','f'],['cidade','f'],['noite','f'],['manhã','f'],['tarde','f'],
 ['mulher','f'],['amiga','f'],['água','f'],['carne','f'],['fruta','f'],['maçã','f'],['banana','f'],
 ['porta','f'],['janela','f'],['rua','f'],['praia','f'],['lua','f'],['flor','f'],['árvore','f'],
 ['mão','f'],['lição','f'],['estação','f'],['informação','f'],['viagem','f'],['semana','f'],
 ['hora','f'],['palavra','f'],['frase','f'],['pergunta','f'],['resposta','f'],['chave','f'],
 ['bicicleta','f'],['loja','f'],['cama','f'],['cadeira','f'],['comida','f'],['roupa','f'],
 ['família','f'],['mãe','f'],['irmã','f'],['pessoa','f'],['criança','f'],['cozinha','f'],
 ['livro','m'],['carro','m'],['dia','m'],['homem','m'],['amigo','m'],['cão','m'],['gato','m'],
 ['café','m'],['pão','m'],['peixe','m'],['mar','m'],['sol','m'],['problema','m'],['mapa','m'],
 ['coração','m'],['trabalho','m'],['tempo','m'],['ano','m'],['mês','m'],['minuto','m'],
 ['nome','m'],['telemóvel','m'],['computador','m'],['autocarro','m'],['comboio','m'],
 ['avião','m'],['dinheiro','m'],['preço','m'],['mercado','m'],['supermercado','m'],
 ['restaurante','m'],['hotel','m'],['quarto','m'],['pai','m'],['irmão','m'],['filho','m'],
 ['filha','f'],['parque','m'],['banco','m'],['hospital','m'],['ginásio','m'],['aeroporto','m'],
].forEach(([w, g]) => { NOUNS[w] = g; });

// 冠词/限定词各性数形式 [阳单, 阴单, 阳复, 阴复]
const ARTICLE_GROUPS = [
  ['o','a','os','as'], ['um','uma','uns','umas'], ['este','esta','estes','estas'],
  ['esse','essa','esses','essas'], ['aquele','aquela','aqueles','aquelas'],
  ['meu','minha','meus','minhas'], ['teu','tua','teus','tuas'], ['seu','sua','seus','suas'],
  ['nosso','nossa','nossos','nossas'], ['muito','muita','muitos','muitas'],
  ['pouco','pouca','poucos','poucas'], ['todo','toda','todos','todas'],
  ['outro','outra','outros','outras'], ['algum','alguma','alguns','algumas'],
  ['nenhum','nenhuma','nenhuns','nenhumas'], ['primeiro','primeira','primeiros','primeiras'],
  ['último','última','últimos','últimas'], ['mesmo','mesma','mesmos','mesmas'],
];
const ARTICLE_OF = {}; // 形式 -> {forms, gender, plural}
ARTICLE_GROUPS.forEach(forms => forms.forEach((f, i) => {
  ARTICLE_OF[f] = { forms, gender: i % 2 === 0 ? 'm' : 'f', plural: i >= 2 };
}));

// 形容词各性数形式（词干 -> [阳单,阴单,阳复,阴复]）
const ADJ_FORMS = {};
[['bonito','bonita'],['novo','nova'],['velho','velha'],['pequeno','pequena'],['caro','cara'],
 ['barato','barata'],['cansado','cansada'],['contente','contente'],['bom','boa'],['mau','má'],
 ['português','portuguesa'],['chinês','chinesa'],['inglês','inglesa'],['francês','francesa'],
 ['alemão','alemã'],['primeiro','primeira'],['último','última'],['próximo','próxima'],
 ['mesmo','mesma'],['outro','outra'],['todo','toda'],['muito','muita'],['pouco','pouca'],
 ['aberto','aberta'],['fechado','fechada'],['limpo','limpa'],['sujo','suja'],['cheio','cheia'],
 ['vazio','vazia'],['quente','quente'],['frio','fria'],['alto','alta'],['baixo','baixa'],
 ['longo','longa'],['curto','curta'],['rápido','rápida'],['lento','lenta'],['fácil','fácil'],
 ['difícil','difícil'],['feliz','feliz'],['triste','triste'],['grande','grande'],
].forEach(([m, f]) => {
  const PL_EX = { 'bom':'bons', 'fácil':'fáceis', 'difícil':'difíceis', 'feliz':'felizes',
    'português':'portugueses', 'chinês':'chineses', 'inglês':'ingleses', 'francês':'franceses' };
  const pl = w => PL_EX[w] || (w.endsWith('o') || w.endsWith('a') || w.endsWith('e') ? w + 's'
    : w.endsWith('ão') ? w.slice(0, -2) + 'ões' : w + 's');
  ADJ_FORMS[m] = [m, f, pl(m), pl(f)];
  ADJ_FORMS[f] = [m, f, pl(m), pl(f)];
  ADJ_FORMS[pl(m)] = [m, f, pl(m), pl(f)];
  ADJ_FORMS[pl(f)] = [m, f, pl(m), pl(f)];
});

// 变位形 -> 不定式（情态/介词后误用变位时纠正）
const CONJ2INF = {
  vou:'ir', vais:'ir', vai:'ir', vamos:'ir', vão:'ir', como:'comer', comes:'comer', come:'comer',
  falo:'falar', falas:'falar', fala:'falar', estudo:'estudar', estudas:'estudar', estuda:'estudar',
  trabalho:'trabalhar', trabalha:'trabalhar', compro:'comprar', compra:'comprar', bebo:'beber',
  bebe:'beber', leio:'ler', lê:'ler', escrevo:'escrever', escreve:'escrever', durmo:'dormir',
  dorme:'dormir', acordo:'acordar', acorda:'acordar', saio:'sair', sai:'sair', chego:'chegar',
  chega:'chegar', volto:'voltar', volta:'voltar', fico:'ficar', fica:'ficar', moro:'morar',
  mora:'morar', gosto:'gostar', gosta:'gostar', aprendo:'aprender', aprende:'aprender',
  ensino:'ensinar', ensina:'ensinar', cozinho:'cozinhar', cozinha:'cozinhar', viajo:'viajar',
  viaja:'viajar', jogo:'jogar', joga:'jogar', ouço:'ouvir', ouve:'ouvir', vejo:'ver', vê:'ver',
  faço:'fazer', faz:'fazer', digo:'dizer', diz:'dizer', trago:'trazer', traz:'trazer',
  ponho:'pôr', põe:'pôr', conheço:'conhecer', conhece:'conhecer', visito:'visitar',
  visita:'visitar', pago:'pagar', paga:'pagar', procuro:'procurar', procura:'procurar',
  encontro:'encontrar', encontra:'encontrar', ajudo:'ajudar', ajuda:'ajudar', começo:'começar',
  começa:'começar', termino:'terminar', termina:'terminar', descanso:'descansar',
  descansa:'descansar', passeio:'passear', passeia:'passear', nado:'nadar', nada:'nadar',
  corro:'correr', corre:'correr', ando:'andar', anda:'andar', tomo:'tomar', toma:'tomar',
  abro:'abrir', abre:'abrir', fecho:'fechar', fecha:'fechar', espero:'esperar', espera:'esperar',
};
const MODALS = new Set(['quero','queres','quer','queremos','querem','querer','posso','podes','pode',
  'podemos','podem','poder','devo','deves','deve','devemos','devem','dever','consigo','consegues',
  'consegue','conseguimos','conseguem','conseguir','sei','sabes','sabe','sabemos','sabem','saber',
  'prefiro','preferes','prefere','preferir','desejo','deseja','desejar','tento','tenta','tentar',
  'vou','vais','vai','vamos','vão']);
const ESTAR = new Set(['estou','estás','está','estamos','estão','estava','estavam']);
const PLACES = new Set(['escola','casa','trabalho','mercado','supermercado','praia','cidade','loja',
  'restaurante','hotel','parque','ginásio','hospital','banco','estação','aeroporto','universidade']);
// 动词 -> 必带介词（next 为不定式时才触发的标 infOnly）
const PREP_RULES = [
  { forms:['gosto','gostas','gosta','gostamos','gostam','gostava','gostei','gostar'], prep:'de', ok:['de','do','da','dos','das','dele','dela','deles','delas','disto','disso','daquilo'], label:'gostar de' },
  { forms:['preciso','precisas','precisa','precisamos','precisam','precisar','precisei'], prep:'de', ok:['de','do','da','dos','das','dele','dela','disto','disso'], label:'precisar de' },
  { forms:['dependo','depende','depender'], prep:'de', ok:['de','do','da','dos','das'], label:'depender de' },
  { forms:['lembro-me','lembras-te','lembra-se','lembrar-se'], prep:'de', ok:['de','do','da','dos','das'], label:'lembrar-se de' },
  { forms:['esqueço-me','esquece-se','esquecer-se'], prep:'de', ok:['de','do','da','dos','das'], label:'esquecer-se de' },
  { forms:['começo','começas','começa','começamos','começam','começar','comecei'], prep:'a', ok:['a','ao','à'], label:'começar a', infOnly:true },
  { forms:['aprendo','aprendes','aprende','aprendemos','aprendem','aprender'], prep:'a', ok:['a','ao','à'], label:'aprender a', infOnly:true },
  { forms:['ensino','ensinas','ensina','ensinar'], prep:'a', ok:['a','ao','à'], label:'ensinar a', infOnly:true },
  { forms:['ajudo','ajudas','ajuda','ajudar'], prep:'a', ok:['a','ao','à'], label:'ajudar a', infOnly:true },
  { forms:['acabei','acabou','acabar'], prep:'de', ok:['de','do','da'], label:'acabar de（刚刚）', infOnly:true },
  { forms:['volto','voltas','volta','voltamos','voltam','voltar'], prep:'a', ok:['a','ao','à'], label:'voltar a（再次）', infOnly:true },
  { forms:['convido','convida','convidar'], prep:'para', ok:['para'], label:'convidar para', infOnly:true },
  { forms:['penso','pensas','pensa','pensamos','pensam','pensar'], prep:'em', ok:['em','no','na','nos','nas','nele','nela','nisto','nisso','que'], label:'pensar em' },
  { forms:['sonho','sonhas','sonha','sonhar'], prep:'com', ok:['com','que'], label:'sonhar com' },
  { forms:['casei','casou','casar'], prep:'com', ok:['com'], label:'casar com' },
];
const IR_FORMS = new Set(['vou','vais','vai','vamos','vão','ir','fui','foi','fomos','foram','ia','ias','iam']);
const CHEGAR = new Set(['chego','chegas','chega','chegamos','chegam','chegar','cheguei','chegou']);
const EM_TO_A = { em:'a', no:'ao', na:'à', nos:'aos', nas:'às' };
const CONTRACTIONS = { 'a a':'à','a o':'ao','a as':'às','a os':'aos','de a':'da','de o':'do',
  'de as':'das','de os':'dos','em a':'na','em o':'no','em as':'nas','em os':'nos',
  'por a':'pela','por o':'pelo','por as':'pelas','por os':'pelos' };
const WEEK_MONTH = new Set(['segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira',
  'sábado','domingo','janeiro','fevereiro','março','abril','maio','junho','julho','agosto',
  'setembro','outubro','novembro','dezembro']);
const isInf = w => /(ar|er|ir|ôr)$/.test(w) && w.length > 2;
const capLike = (orig, repl) => /^[A-ZÀ-Þ]/.test(orig) ? repl.charAt(0).toUpperCase() + repl.slice(1) : repl;

function nounInfo(w) {
  if (NOUNS[w]) return { gender: NOUNS[w], plural: false };
  const stems = [w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ões$/, 'ão'), w.replace(/ães$/, 'ão')];
  for (const s of stems) if (s !== w && NOUNS[s]) return { gender: NOUNS[s], plural: true };
  return null;
}
const formIdx = (gender, plural) => (gender === 'f' ? 1 : 0) + (plural ? 2 : 0);

// 批改一句，返回 { issues:[{type,from,to,msg}], corrected, edits, tokens }
export function checkSentence(raw) {
  const s = String(raw || '').trim();
  const tokens = s.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)?|\d+|[^\sA-Za-zÀ-ÖØ-öø-ÿ\d]/g) || [];
  const low = tokens.map(t => t.toLowerCase());
  const edits = new Map();   // tokenIdx -> {to, type, msg}
  const inserts = new Map(); // tokenIdx(之前) -> [{to,type,msg}]
  const extra = [];          // 无 token 修改的提示
  const edit = (i, to, type, msg) => { if (!edits.has(i) && low[i] !== to.toLowerCase()) edits.set(i, { to: capLike(tokens[i], to), type, msg }); };
  const insert = (i, to, type, msg) => { if (!inserts.has(i)) inserts.set(i, []); inserts.get(i).push({ to, type, msg }); };

  tokens.forEach((tok, i) => {
    const w = low[i], next = low[i + 1], prev = low[i - 1];
    const ew = ACCENT[w] || w; // 补重音后的形式，供搭配规则匹配（如 comeca->começa）
    // 1) 重音缺失
    if (ACCENT[w]) edit(i, ACCENT[w], '重音', `「${tok}」缺少重音，应写作「${ACCENT[w]}」`);
    // 2) 冠词 + 名词 性数一致
    if (ARTICLE_OF[w] && next && nounInfo(next)) {
      const n = nounInfo(next), want = ARTICLE_OF[w].forms[formIdx(n.gender, n.plural)];
      if (want !== w) edit(i, want, '性数一致', `「${next}」是${n.gender === 'f' ? '阴' : '阳'}性${n.plural ? '复数' : '单数'}，冠词应为「${want}」`);
    }
    // 3) 名词 + 形容词 / 冠词+形容词+名词
    if (ADJ_FORMS[w]) {
      const before = prev && nounInfo(prev) ? nounInfo(prev)
        : (low[i + 1] && nounInfo(low[i + 1]) && prev && ARTICLE_OF[prev]) ? nounInfo(low[i + 1]) : null;
      if (before) {
        const want = ADJ_FORMS[w][formIdx(before.gender, before.plural)];
        if (want !== w) edit(i, want, '性数一致', `形容词要与名词${before.gender === 'f' ? '阴' : '阳'}性${before.plural ? '复数' : '单数'}一致，应为「${want}」`);
      } else if (['é','e','está','esta','era','foi','estava','são','sao','estão','estao'].includes(prev)) {
        const compound = low.slice(Math.max(0, i - 5), i).filter(x => nounInfo(x)).length >= 2;
        for (let j = compound ? -1 : i - 2; j >= Math.max(0, i - 4); j--) {
          if (nounInfo(low[j])) {
            const n = nounInfo(low[j]), want = ADJ_FORMS[w][formIdx(n.gender, n.plural)];
            if (want !== w) edit(i, want, '性数一致', `表语形容词要与「${tokens[j]}」一致，应为「${want}」`);
            break;
          }
        }
      }
    }
    // 4) 介词搭配
    for (const r of PREP_RULES) {
      if (!r.forms.includes(ew)) continue;
      let j = i + 1;
      if (['muito','pouco','tanto','mais','mesmo'].includes(low[j])) j++;
      const t = low[j];
      if (!t || /[,.!?;:]/.test(t) || r.ok.includes(t)) break;
      if (r.infOnly && !isInf(t) && !CONJ2INF[t]) break;
      if (t === 'que' || t === 'não') break;
      insert(j, r.prep, '介词搭配', `「${r.label}」是固定搭配，中间不能省「${r.prep}」`);
      break;
    }
    if ((IR_FORMS.has(ew) || CHEGAR.has(ew)) && next) {
      if (EM_TO_A[next]) {
        const art = low[i + 2];
        if (next === 'em' && ['a','o','as','os'].includes(art)) {
          const to = CONTRACTIONS[`a ${art}`];
          edit(i + 1, to, '介词搭配', `表示去向/到达用 a 并与冠词缩合：「${to}」，不用 em`);
          if (!edits.has(i + 2)) edits.set(i + 2, { to: '', type: '介词缩合', msg: '' });
        } else {
          const to = (next === 'em' && art === 'casa') ? 'para' : EM_TO_A[next];
          edit(i + 1, to, '介词搭配', `表示去向/到达用 a（para casa），不用 em：「${to}」`);
        }
      } else if (PLACES.has(next)) {
        insert(i + 1, next === 'casa' ? 'para' : 'a', '介词搭配', `「${tok}」后接地点要加介词 a/para`);
      } else if (/^[A-ZÀ-Þ]/.test(tokens[i + 1]) && i + 1 > 0 && !ARTICLE_OF[next]) {
        insert(i + 1, 'a', '介词搭配', `「${tok}」后接地点（专有名词）要加介词 a`);
      }
    }
    // 介词 + 冠词缩合（a+a=à, de+o=do, em+a=na…）
    // a+冠词有歧义（começa a aula 的 a 是冠词），只在 ir/chegar 后才判缩合
    if (next && CONTRACTIONS[`${w} ${next}`] && ['de','em','por'].includes(w) ||
        next && CONTRACTIONS[`${w} ${next}`] && w === 'a' && prev && (IR_FORMS.has(prev) || CHEGAR.has(prev))) {
      edit(i, CONTRACTIONS[`${w} ${next}`], '介词缩合', `「${w} + ${next}」要缩合为「${CONTRACTIONS[`${w} ${next}`]}」`);
      if (!edits.has(i + 1)) edits.set(i + 1, { to: '', type: '介词缩合', msg: '' });
    }
    if (w === 'a' && next === 'as' && ['uma','duas','três','tres','quatro','cinco','seis','sete','oito','nove','dez','onze','doze'].includes(low[i + 2]) || w === 'a' && next === 'as' && /^\d+$/.test(low[i + 2] || '')) {
      edit(i, 'às', '介词缩合', '表示钟点用「às + 小时」（a + as 缩合）');
      if (!edits.has(i + 1)) edits.set(i + 1, { to: '', type: '介词缩合', msg: '' });
    }
    // 5) 动词后不定式
    if (next && CONJ2INF[next] && (MODALS.has(ew) || ['para','de','a','sem','antes'].includes(w))) {
      // de/a 后若是名词短语（如 gosto de casa）CONJ2INF 不会命中；此处命中即变位误用
      if (!(w === 'a' && prev && ESTAR.has(prev))) {
        edit(i + 1, CONJ2INF[next], '不定式', `「${tok}」后接动词要用不定式「${CONJ2INF[next]}」，不用变位「${tokens[i + 1]}」`);
      }
    }
    if (['tenho','tens','tem','temos','têm'].includes(w) && next === 'que') {
      edit(i + 1, 'de', '欧葡表达', '欧葡更常用「ter de + 不定式」表示“必须”');
    }
    // 欧葡进行时 estar a + 不定式（不用巴葡 gerúndio）
    if (ESTAR.has(ew) && next && /(ando|endo|indo)$/.test(next)) {
      const special = { vindo:'vir', pondo:'pôr', sendo:'ser', tendo:'ter', indo:'ir' };
      const inf = special[next] || next.replace(/ando$/, 'ar').replace(/endo$/, 'er').replace(/indo$/, 'ir');
      edit(i + 1, `a ${inf}`, '欧葡表达', `欧葡进行时用「estar a + 不定式」，即「a ${inf}」，不用「${tokens[i + 1]}」`);
    }
    // 名词 + e/esta + 形容词：多半是 é/está 漏了重音
    if (w === 'e' && prev && nounInfo(prev) && next && ADJ_FORMS[next]) {
      edit(i, 'é', '重音', '这里是系动词「é」（是），不是连词 e（和）');
    }
    if (w === 'esta' && prev && nounInfo(prev) && next && ADJ_FORMS[next]) {
      edit(i, 'está', '重音', '这里是「está」（处于…状态），不是指示词 esta');
    }
    // 6) 星期/月份小写（句首除外）
    if (i > 0 && (WEEK_MONTH.has(w) || WEEK_MONTH.has(ACCENT[w] || '')) && /^[A-ZÀ-Þ]/.test(tok)) {
      edits.set(i, { to: ACCENT[w] || w, type: '大小写', msg: '葡语星期和月份不大写' });
    }
  });

  // 句首大写 + 句末标点 + 空格
  const firstWord = tokens.findIndex(t => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t));
  if (firstWord >= 0 && /^[a-zà-öø-ÿ]/.test(tokens[firstWord]) && !edits.has(firstWord)) {
    edits.set(firstWord, { to: capLike('A', tokens[firstWord]), type: '大小写', msg: '句首字母要大写' });
  }
  if (s && !/[.!?…]$/.test(s)) insert(tokens.length, '.', '标点', '句末别忘了标点（. ! ?）');
  if (/\s+[,.!?;:]/.test(s)) extra.push({ type: '标点', from: ' ,', to: ',', msg: '葡语标点前不加空格' });
  if (/\s{2,}/.test(s)) extra.push({ type: '标点', from: '␣␣', to: '␣', msg: '词间只留一个空格' });
  if (tokens.filter(t => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t)).length > 0 &&
      tokens.filter(t => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t)).length < 3) {
    extra.push({ type: '提示', from: s, to: '', msg: '句子有点短，试着写满主谓宾（谁 + 做什么 + 在哪/什么时候）' });
  }

  // 组装修改后句子
  const parts = [];
  tokens.forEach((tok, i) => {
    (inserts.get(i) || []).forEach(x => parts.push(x.to));
    const e = edits.get(i);
    if (e) { if (e.to) parts.push(e.to); } else parts.push(tok);
  });
  (inserts.get(tokens.length) || []).forEach(x => parts.push(x.to));
  const corrected = parts.join(' ').replace(/\s+([,.!?;:])/g, '$1').replace(/([,.!?;:])(?=[A-Za-zÀ-ÖØ-öø-ÿ])/g, '$1 ');

  const issues = [];
  edits.forEach((e, i) => { if (e.msg) issues.push({ type: e.type, from: tokens[i], to: e.to, msg: e.msg }); });
  inserts.forEach(list => list.forEach(x => issues.push({ type: x.type, from: '∅', to: x.to, msg: x.msg })));
  issues.push(...extra);
  return { issues, corrected, edits, inserts, tokens };
}

function diffHtml(result) {
  const { tokens, edits, inserts } = result;
  const orig = tokens.map((t, i) => edits.has(i) && edits.get(i).msg
    ? `<span class="dy-del">${esc(t)}</span>` : esc(t)).join(' ')
    .replace(/\s+([,.!?;:])/g, '$1');
  const corrParts = [];
  tokens.forEach((t, i) => {
    (inserts.get(i) || []).forEach(x => corrParts.push(`<span class="dy-add">${esc(x.to)}</span>`));
    const e = edits.get(i);
    if (e) { if (e.to) corrParts.push(e.msg ? `<span class="dy-add">${esc(e.to)}</span>` : esc(e.to)); }
    else corrParts.push(esc(t));
  });
  (inserts.get(tokens.length) || []).forEach(x => corrParts.push(`<span class="dy-add">${esc(x.to)}</span>`));
  const corr = corrParts.join(' ').replace(/\s+([,.!?;:])/g, '$1');
  return `<div class="dy-diff"><div>原句：${orig}</div><div>建议：${corr}</div></div>`;
}

function ensureStyle() {
  if (document.getElementById('dy-style')) return;
  const st = document.createElement('style'); st.id = 'dy-style';
  st.textContent = `
    .dy-input{width:100%;box-sizing:border-box;padding:14px 16px;font-size:16px;line-height:1.5;resize:vertical}
    .dy-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}
    .dy-btn{padding:11px 20px;border-radius:999px;border:1px solid var(--c-border);background:var(--c-surface);
      color:var(--c-ink);font-size:15px;cursor:pointer}
    .dy-btn--main{background:var(--c-brand,#6c5ce7);color:#fff;border-color:transparent;font-weight:700}
    .dy-muted{color:var(--c-muted);font-size:13px}
    .dy-del{color:var(--c-danger,#e03131);text-decoration:line-through;background:var(--c-danger-soft,#ffe3e3);
      padding:0 3px;border-radius:4px}
    .dy-add{color:var(--c-success,#1a9e54);font-weight:700;background:var(--c-success-soft,#e0f7e9);
      padding:0 3px;border-radius:4px}
    .dy-diff{line-height:1.9;margin:8px 0}
    .dy-issue{margin:4px 0;font-size:14px}
    .dy-tag{display:inline-block;padding:1px 8px;border-radius:999px;background:var(--c-brand-soft,#ece9ff);
      font-size:12px;margin-right:6px}
    .dy-hist{cursor:pointer;text-align:left;width:100%}`;
  document.head.appendChild(st);
}

export function render() {
  ensureStyle();
  const app = document.getElementById('app');
  store.state.diary = store.state.diary || {};
  const saved = store.state.diary[today()];
  let topicOffset = 0;

  app.innerHTML = `<div class="page container pv-page">
    <header class="pv-head"><button class="icon-btn" id="dy-back" aria-label="返回">‹</button>
      <div><h1>✍️ 写作日记 · Diário</h1><p>每天写 3 句葡语，规则批改即时反馈 · XP ${store.state.xp || 0}</p></div></header>
    <section class="pv-card card" style="padding:18px;margin-bottom:16px">
      <div class="dy-muted">今日话题 · Tema do dia</div>
      <h2 id="dy-topic" style="margin:6px 0 2px"></h2>
      <p class="dy-muted" id="dy-topic-cn" style="margin:0"></p>
      <p style="margin:10px 0 0">开头参考：<b id="dy-starter"></b></p>
      <div class="dy-row"><button class="dy-btn" id="dy-change-topic">🔀 换一个话题</button>
      <span class="dy-muted">重音小抄：também · não · você · português · manhã · coração</span></div>
    </section>
    <section class="pv-card card" style="padding:18px;margin-bottom:16px">
      ${[0, 1, 2].map(i => `<label class="dy-muted" style="display:block;margin:${i ? '14px' : '0'} 0 6px">第 ${i + 1} 句</label>
        <textarea class="pv-input dy-input" id="dy-s${i}" rows="2" maxlength="300"
          placeholder="Escreve uma frase em português…" data-no-immersion>${esc(saved?.sentences?.[i] || '')}</textarea>`).join('')}
      <div class="dy-row">
        <button class="dy-btn dy-btn--main" id="dy-check">✅ 批改并保存</button>
        <button class="dy-btn" id="dy-speak">🔊 朗读三句</button>
        <span class="dy-muted" id="dy-status">${saved ? '今天已保存，改完可重新批改（XP 只补差额）' : '每句 +10 XP，零错误额外 +15 XP'}</span>
      </div>
      <div id="dy-result"></div>
    </section>
    <section class="pv-card card" style="padding:18px">
      <h2 style="margin-top:0">📚 历史日记</h2><div id="dy-history"></div>
    </section>
  </div>`;

  const paintTopic = () => {
    const [pt, cn, starter] = topicOfDay(topicOffset);
    document.getElementById('dy-topic').textContent = pt;
    document.getElementById('dy-topic-cn').textContent = cn;
    document.getElementById('dy-starter').textContent = starter;
  };
  paintTopic();
  document.getElementById('dy-change-topic').onclick = () => { topicOffset++; paintTopic(); };
  document.getElementById('dy-back').onclick = () => router.navigate('/');
  document.getElementById('dy-speak').onclick = () => {
    const text = [0, 1, 2].map(i => document.getElementById(`dy-s${i}`).value.trim()).filter(Boolean).join(' ');
    if (text) speak(text);
  };

  const paintHistory = () => {
    const box = document.getElementById('dy-history');
    const dates = Object.keys(store.state.diary).sort().reverse();
    if (!dates.length) { box.innerHTML = '<p class="dy-muted">还没有日记，写下今天的第一篇吧。</p>'; return; }
    box.innerHTML = dates.map(d => {
      const e = store.state.diary[d];
      return `<div style="border-top:1px solid var(--c-border);padding:10px 0">
        <button class="dy-btn dy-hist" data-date="${d}">📅 ${d} · ${e.sentences.filter(Boolean).length} 句 ·
          ${e.issues.length ? `${e.issues.length} 处建议` : '零错误 🎉'} <span class="dy-muted">点开查看</span></button>
        <div id="dy-h-${d}" hidden style="padding:8px 4px" data-no-immersion>
          ${e.sentences.filter(Boolean).map(s => `<p style="margin:6px 0">${esc(s)}</p>`).join('')}
          ${e.issues.map(x => `<p class="dy-issue"><span class="dy-tag">${esc(x.type)}</span>${esc(x.msg)}</p>`).join('')}
          <button class="dy-btn" data-speak="${d}">🔊 朗读这天</button>
        </div></div>`;
    }).join('');
    box.querySelectorAll('[data-date]').forEach(b => b.onclick = () => {
      const el = document.getElementById(`dy-h-${b.dataset.date}`); el.hidden = !el.hidden;
    });
    box.querySelectorAll('[data-speak]').forEach(b => b.onclick = () =>
      speak(store.state.diary[b.dataset.speak].sentences.filter(Boolean).join(' ')));
  };
  paintHistory();

  document.getElementById('dy-check').onclick = () => {
    const sentences = [0, 1, 2].map(i => document.getElementById(`dy-s${i}`).value.trim());
    const filled = sentences.filter(Boolean);
    const box = document.getElementById('dy-result');
    if (!filled.length) { box.innerHTML = '<p class="dy-muted" style="margin-top:12px">先写至少一句再批改哦。</p>'; return; }
    const results = sentences.map(s => s ? checkSentence(s) : null);
    const issues = results.flatMap((r, i) => r ? r.issues.map(x => ({ ...x, sentence: i })) : []);
    // XP：每句 10 + 零错误 15；同日重存只补差额，不重复刷
    const prev = store.state.diary[today()];
    const earned = filled.length * 10 + (issues.length === 0 ? 15 : Math.max(0, 10 - issues.length));
    const delta = Math.max(0, earned - (prev?.xpAwarded || 0));
    store.state.xp = (store.state.xp || 0) + delta;
    store.state.diary[today()] = { sentences, issues, xpAwarded: Math.max(earned, prev?.xpAwarded || 0) };
    store.updateStreak();
    store.emit();
    box.innerHTML = `<div style="margin-top:16px">
      <h3 style="margin:0 0 4px">${issues.length ? `批改完成：${issues.length} 处建议` : '🎉 零错误，写得漂亮！'}
        <span class="dy-tag">+${delta} XP</span></h3>
      ${results.map((r, i) => r ? `<div style="border-top:1px solid var(--c-border);padding:10px 0">
        <b>第 ${i + 1} 句</b> ${r.issues.length ? '' : '<span class="dy-add">✓ 无问题</span>'}
        ${r.issues.length ? diffHtml(r) : `<div class="dy-diff">${esc(r.corrected)}</div>`}
        ${r.issues.map(x => `<p class="dy-issue"><span class="dy-tag">${esc(x.type)}</span>${esc(x.msg)}</p>`).join('')}
        <button class="dy-btn" data-dy-speak="${i}">🔊 朗读建议句</button></div>` : '').join('')}
      <p class="dy-muted">已保存到历史。规则批改只查常见问题，拿不准的句子可以再查词典核对。</p></div>`;
    box.querySelectorAll('[data-dy-speak]').forEach(b => b.onclick = () =>
      speak(results[Number(b.dataset.dySpeak)].corrected));
    document.getElementById('dy-status').textContent = `已保存 · 总 XP ${store.state.xp}`;
    paintHistory();
  };
}
