// ============================================
// pages/graded.js — 分级阅读（双行对照：葡语 / 中文）
// 6 篇原创欧葡短文：A1×2、A2×2、B1×1、B2×1
// 逐句 🔊 TTS · 点词查词库 · 生词表 · 理解题
// ============================================

import { router } from '../router.js';
import { searchWords } from '../data.js';
import { speak } from '../audio.js';

// ---------- 内容（原创，欧洲葡萄牙语） ----------
// sentences: { pt, cn } 双行对照；vocab: { pt, cn }；
// questions: { q, qCn, opts: [{ pt, cn }], ans, why }
const TEXTS = [
  {
    id: 'cafe-sintra',
    level: 'A1',
    title: 'Um café em Sintra',
    titleCn: '在辛特拉喝咖啡',
    theme: '☕ café 日常',
    sentences: [
      { pt: 'Chamo-me Li Wei e moro em Sintra.', cn: '我叫李伟，住在辛特拉。' },
      { pt: 'De manhã, vou a um café perto de casa.', cn: '早上，我去家附近的一家咖啡馆。' },
      { pt: 'O café é pequeno, mas muito simpático.', cn: '这家咖啡馆不大，但很温馨亲切。' },
      { pt: 'Peço um café e um pastel de nata.', cn: '我点一杯咖啡和一个葡式蛋挞。' },
      { pt: 'A empregada diz: «Bom dia! Está tudo bem?»', cn: '女服务员说：“早上好！一切都好吗？”' },
      { pt: 'Respondo: «Está tudo bem, obrigado.»', cn: '我回答：“一切都好，谢谢。”' },
      { pt: 'O café custa um euro e vinte.', cn: '咖啡一欧元二十欧分。' },
      { pt: 'Pago com cartão e sento-me junto à janela.', cn: '我用银行卡付款，坐在窗边。' },
      { pt: 'Lá fora, vejo a serra e as árvores verdes.', cn: '窗外，我看见山峦和绿树。' },
      { pt: 'Gosto muito de começar o dia assim.', cn: '我很喜欢这样开始一天。' },
    ],
    vocab: [
      { pt: 'morar', cn: '住，居住' },
      { pt: 'perto de', cn: '在……附近' },
      { pt: 'simpático', cn: '亲切的，讨人喜欢的' },
      { pt: 'pedir', cn: '点（餐）；请求' },
      { pt: 'empregada', cn: '女服务员' },
      { pt: 'custar', cn: '花费，价格是' },
      { pt: 'junto a', cn: '靠近，紧挨着' },
      { pt: 'serra', cn: '山脉，山峦' },
    ],
    questions: [
      {
        q: 'Onde é que o Li Wei mora?', qCn: '李伟住在哪里？',
        opts: [
          { pt: 'Em Lisboa', cn: '在里斯本' },
          { pt: 'Em Sintra', cn: '在辛特拉' },
          { pt: 'No Porto', cn: '在波尔图' },
        ],
        ans: 1, why: '第一句：moro em Sintra（我住在辛特拉）。',
      },
      {
        q: 'O que é que ele pede no café?', qCn: '他在咖啡馆点了什么？',
        opts: [
          { pt: 'Um chá e um bolo', cn: '一杯茶和一块蛋糕' },
          { pt: 'Um café e um pastel de nata', cn: '一杯咖啡和一个葡式蛋挞' },
          { pt: 'Um sumo e uma sandes', cn: '一杯果汁和一个三明治' },
        ],
        ans: 1, why: 'Peço um café e um pastel de nata.',
      },
      {
        q: 'Quanto custa o café?', qCn: '咖啡多少钱？',
        opts: [
          { pt: 'Cinquenta cêntimos', cn: '五十欧分' },
          { pt: 'Dois euros', cn: '两欧元' },
          { pt: 'Um euro e vinte', cn: '一欧元二十欧分' },
        ],
        ans: 2, why: 'O café custa um euro e vinte.',
      },
    ],
  },
  {
    id: 'supermercado',
    level: 'A1',
    title: 'No supermercado',
    titleCn: '在超市',
    theme: '🛒 超市购物',
    sentences: [
      { pt: 'Hoje é sábado e vou ao supermercado.', cn: '今天是星期六，我去超市。' },
      { pt: 'Preciso de pão, leite, ovos e fruta.', cn: '我需要面包、牛奶、鸡蛋和水果。' },
      { pt: 'Primeiro, pego num cesto à entrada.', cn: '首先，我在入口拿一个购物篮。' },
      { pt: 'O pão está ao fundo da loja.', cn: '面包在商店里面靠后的位置。' },
      { pt: 'Compro maçãs, bananas e laranjas.', cn: '我买苹果、香蕉和橙子。' },
      { pt: 'Também levo queijo e fiambre para o pequeno-almoço.', cn: '我还拿了奶酪和火腿做早餐。' },
      { pt: 'Na caixa, há uma fila pequena.', cn: '收银台有一条不长的队伍。' },
      { pt: 'A senhora da caixa pergunta se quero um saco.', cn: '收银员女士问我要不要袋子。' },
      { pt: 'Digo que não, porque trago a minha mochila.', cn: '我说不要，因为我带了背包。' },
      { pt: 'Volto para casa a pé, contente com as compras.', cn: '我步行回家，对买的东西很满意。' },
    ],
    vocab: [
      { pt: 'precisar de', cn: '需要' },
      { pt: 'cesto', cn: '篮子（购物篮）' },
      { pt: 'ao fundo', cn: '在里面靠后处' },
      { pt: 'pequeno-almoço', cn: '早餐（欧葡说法）' },
      { pt: 'caixa', cn: '收银台' },
      { pt: 'fila', cn: '队伍' },
      { pt: 'saco', cn: '袋子' },
      { pt: 'mochila', cn: '背包' },
    ],
    questions: [
      {
        q: 'Que dia é hoje?', qCn: '今天是星期几？',
        opts: [
          { pt: 'Sexta-feira', cn: '星期五' },
          { pt: 'Sábado', cn: '星期六' },
          { pt: 'Domingo', cn: '星期日' },
        ],
        ans: 1, why: 'Hoje é sábado（今天是星期六）。',
      },
      {
        q: 'Que fruta é que ele compra?', qCn: '他买了什么水果？',
        opts: [
          { pt: 'Maçãs, bananas e laranjas', cn: '苹果、香蕉和橙子' },
          { pt: 'Peras e uvas', cn: '梨和葡萄' },
          { pt: 'Morangos e limões', cn: '草莓和柠檬' },
        ],
        ans: 0, why: 'Compro maçãs, bananas e laranjas.',
      },
      {
        q: 'Porque é que ele não quer um saco?', qCn: '他为什么不要袋子？',
        opts: [
          { pt: 'Porque o saco é caro', cn: '因为袋子很贵' },
          { pt: 'Porque traz a mochila', cn: '因为他带了背包' },
          { pt: 'Porque comprou poucas coisas', cn: '因为他买的东西很少' },
        ],
        ans: 1, why: 'porque trago a minha mochila（因为我带了背包）。',
      },
    ],
  },
  {
    id: 'medico',
    level: 'A2',
    title: 'Uma ida ao médico',
    titleCn: '去看医生',
    theme: '🏥 看医生',
    sentences: [
      { pt: 'Na segunda-feira, acordei com dor de garganta e febre.', cn: '周一，我醒来时喉咙痛，还发烧。' },
      { pt: 'Telefonei para o centro de saúde e marquei uma consulta.', cn: '我打电话给社区卫生中心，预约了门诊。' },
      { pt: 'A consulta era às dez e meia da manhã.', cn: '门诊是上午十点半。' },
      { pt: 'Na sala de espera, havia poucas pessoas.', cn: '候诊室里人不多。' },
      { pt: 'A médica perguntou-me desde quando me sentia mal.', cn: '医生问我从什么时候开始不舒服。' },
      { pt: 'Disse-lhe que a dor tinha começado no dia anterior.', cn: '我告诉她，疼痛是前一天开始的。' },
      { pt: 'Ela examinou-me a garganta e ouviu-me o peito.', cn: '她检查了我的喉咙，听了我的胸部。' },
      { pt: 'Depois, receitou-me um xarope e uns comprimidos.', cn: '然后她给我开了糖浆和一些药片。' },
      { pt: 'Também me aconselhou a beber muita água e a descansar.', cn: '她还建议我多喝水、多休息。' },
      { pt: 'Comprei os medicamentos na farmácia ao lado.', cn: '我在旁边的药房买了药。' },
      { pt: 'Três dias depois, já me sentia muito melhor.', cn: '三天后，我已经感觉好多了。' },
    ],
    vocab: [
      { pt: 'dor de garganta', cn: '喉咙痛' },
      { pt: 'febre', cn: '发烧，热度' },
      { pt: 'centro de saúde', cn: '社区卫生中心' },
      { pt: 'marcar uma consulta', cn: '预约门诊' },
      { pt: 'sala de espera', cn: '候诊室' },
      { pt: 'receitar', cn: '开处方，开药' },
      { pt: 'xarope', cn: '糖浆（止咳药水）' },
      { pt: 'comprimido', cn: '药片' },
    ],
    questions: [
      {
        q: 'Porque é que ele foi ao médico?', qCn: '他为什么去看医生？',
        opts: [
          { pt: 'Tinha dor de cabeça', cn: '他头痛' },
          { pt: 'Tinha dor de garganta e febre', cn: '他喉咙痛还发烧' },
          { pt: 'Tinha partido uma perna', cn: '他摔断了腿' },
        ],
        ans: 1, why: 'acordei com dor de garganta e febre.',
      },
      {
        q: 'O que é que a médica lhe receitou?', qCn: '医生给他开了什么药？',
        opts: [
          { pt: 'Um xarope e uns comprimidos', cn: '糖浆和药片' },
          { pt: 'Só vitaminas', cn: '只有维生素' },
          { pt: 'Um antibiótico forte', cn: '一种强效抗生素' },
        ],
        ans: 0, why: 'receitou-me um xarope e uns comprimidos.',
      },
      {
        q: 'Quando é que ele se sentiu melhor?', qCn: '他什么时候感觉好多了？',
        opts: [
          { pt: 'No dia seguinte', cn: '第二天' },
          { pt: 'Uma semana depois', cn: '一周后' },
          { pt: 'Três dias depois', cn: '三天后' },
        ],
        ans: 2, why: 'Três dias depois, já me sentia muito melhor.',
      },
    ],
  },
  {
    id: 'eletrico-28',
    level: 'A2',
    title: 'O elétrico 28',
    titleCn: '里斯本 28 路电车',
    theme: '🚋 里斯本电车',
    sentences: [
      { pt: 'O elétrico 28 é um dos símbolos de Lisboa.', cn: '28 路电车是里斯本的象征之一。' },
      { pt: 'É amarelo, antigo e faz um barulho engraçado nas curvas.', cn: '它是黄色的、很旧，转弯时会发出有趣的声响。' },
      { pt: 'No sábado passado, apanhei-o na Praça Martim Moniz.', cn: '上周六，我在马丁·莫尼斯广场坐上了它。' },
      { pt: 'Comprei o bilhete ao condutor e sentei-me à janela.', cn: '我向司机买了票，坐在窗边。' },
      { pt: 'O elétrico subiu as ruas estreitas da Graça e de Alfama.', cn: '电车爬上格拉萨和阿尔法马狭窄的街道。' },
      { pt: 'Pelo caminho, vi igrejas, miradouros e casas com azulejos.', cn: '一路上，我看到教堂、观景台和贴着瓷砖的房子。' },
      { pt: 'Havia muitos turistas, mas também lisboetas a ir para o trabalho.', cn: '有很多游客，也有去上班的里斯本人。' },
      { pt: 'Perto da Sé, o elétrico parou porque um carro estava mal estacionado.', cn: '在主教座堂附近，电车停了下来，因为一辆车停得不好挡了路。' },
      { pt: 'Toda a gente esperou com paciência e até com humor.', cn: '大家都耐心地等着，甚至还带着幽默感。' },
      { pt: 'No fim da viagem, desci nos Prazeres e fui beber um café.', cn: '旅程结束时，我在普拉泽雷斯下车，去喝了杯咖啡。' },
    ],
    vocab: [
      { pt: 'elétrico', cn: '电车（欧葡说法）' },
      { pt: 'símbolo', cn: '象征，符号' },
      { pt: 'curva', cn: '弯道，转弯' },
      { pt: 'apanhar', cn: '搭乘（车）；抓住' },
      { pt: 'condutor', cn: '司机' },
      { pt: 'estreito', cn: '狭窄的' },
      { pt: 'miradouro', cn: '观景台' },
      { pt: 'azulejo', cn: '葡式彩绘瓷砖' },
    ],
    questions: [
      {
        q: 'De que cor é o elétrico 28?', qCn: '28 路电车是什么颜色？',
        opts: [
          { pt: 'Vermelho', cn: '红色' },
          { pt: 'Amarelo', cn: '黄色' },
          { pt: 'Verde', cn: '绿色' },
        ],
        ans: 1, why: 'É amarelo, antigo…（它是黄色的、很旧……）',
      },
      {
        q: 'Onde é que ele apanhou o elétrico?', qCn: '他在哪里坐上电车的？',
        opts: [
          { pt: 'Na Praça Martim Moniz', cn: '在马丁·莫尼斯广场' },
          { pt: 'Em Belém', cn: '在贝伦区' },
          { pt: 'Na estação de Santa Apolónia', cn: '在圣阿波洛尼亚车站' },
        ],
        ans: 0, why: 'apanhei-o na Praça Martim Moniz.',
      },
      {
        q: 'Porque é que o elétrico parou perto da Sé?', qCn: '电车为什么在主教座堂附近停下？',
        opts: [
          { pt: 'Porque havia um acidente', cn: '因为发生了事故' },
          { pt: 'Porque um carro estava mal estacionado', cn: '因为一辆车停得不好挡了路' },
          { pt: 'Porque o condutor estava cansado', cn: '因为司机累了' },
        ],
        ans: 1, why: 'um carro estava mal estacionado.',
      },
    ],
  },
  {
    id: 'arrendar-casa',
    level: 'B1',
    title: 'Procurar casa para arrendar',
    titleCn: '找房子租',
    theme: '🏠 租房',
    sentences: [
      { pt: 'Quando cheguei a Portugal, a primeira tarefa foi encontrar uma casa para arrendar.', cn: '刚到葡萄牙时，第一件事就是找一间出租房。' },
      { pt: 'Comecei por procurar anúncios na internet, mas os preços em Lisboa assustaram-me.', cn: '我先在网上看广告，但里斯本的价格把我吓了一跳。' },
      { pt: 'Por isso, decidi procurar em Sintra, onde as rendas são um pouco mais baixas.', cn: '因此我决定在辛特拉找，那里的租金稍微低一些。' },
      { pt: 'Vi um apartamento T2 perto da estação, com varanda e muita luz.', cn: '我看了一套车站附近的两居室公寓，有阳台，光线很好。' },
      { pt: 'A senhoria explicou-me que a renda incluía a água, mas não a eletricidade.', cn: '房东太太向我解释，租金包含水费，但不含电费。' },
      { pt: 'Antes de assinar o contrato, li todas as cláusulas com atenção.', cn: '签合同前，我仔细读了所有条款。' },
      { pt: 'Tive de pagar uma caução equivalente a dois meses de renda.', cn: '我不得不付相当于两个月租金的押金。' },
      { pt: 'Também precisei de um fiador, o que nem sempre é fácil para quem acabou de chegar.', cn: '我还需要一位担保人，这对刚来的人来说并不总是容易。' },
      { pt: 'No dia da mudança, os vizinhos ajudaram-me a subir os móveis pelas escadas.', cn: '搬家那天，邻居们帮我把家具搬上楼梯。' },
      { pt: 'Agora, ao fim do dia, gosto de tomar chá na varanda e ouvir os pássaros.', cn: '现在，每天傍晚我喜欢在阳台喝茶、听鸟叫。' },
      { pt: 'Afinal, uma casa não são só paredes: é o lugar onde a vida acontece.', cn: '毕竟，房子不只是墙壁：它是生活发生的地方。' },
    ],
    vocab: [
      { pt: 'arrendar', cn: '租（房），出租' },
      { pt: 'anúncio', cn: '广告，启事' },
      { pt: 'renda', cn: '租金' },
      { pt: 'senhoria', cn: '女房东' },
      { pt: 'cláusula', cn: '（合同）条款' },
      { pt: 'caução', cn: '押金，保证金' },
      { pt: 'fiador', cn: '担保人' },
      { pt: 'mudança', cn: '搬家；变化' },
    ],
    questions: [
      {
        q: 'Porque é que ele decidiu procurar casa em Sintra?', qCn: '他为什么决定在辛特拉找房？',
        opts: [
          { pt: 'Porque trabalha em Sintra', cn: '因为他在辛特拉工作' },
          { pt: 'Porque as rendas são mais baixas', cn: '因为那里的租金更低' },
          { pt: 'Porque não gosta de Lisboa', cn: '因为他不喜欢里斯本' },
        ],
        ans: 1, why: 'em Sintra, onde as rendas são um pouco mais baixas.',
      },
      {
        q: 'O que é que a renda incluía?', qCn: '租金包含什么？',
        opts: [
          { pt: 'A água, mas não a eletricidade', cn: '水费，但不含电费' },
          { pt: 'A água e a eletricidade', cn: '水费和电费' },
          { pt: 'Nada', cn: '什么都不含' },
        ],
        ans: 0, why: 'a renda incluía a água, mas não a eletricidade.',
      },
      {
        q: 'Quanto foi a caução?', qCn: '押金是多少？',
        opts: [
          { pt: 'Um mês de renda', cn: '一个月租金' },
          { pt: 'Dois meses de renda', cn: '两个月租金' },
          { pt: 'Três meses de renda', cn: '三个月租金' },
        ],
        ans: 1, why: 'uma caução equivalente a dois meses de renda.',
      },
    ],
  },
  {
    id: 'vila-sintra',
    level: 'B2',
    title: 'Sintra, entre a serra e o mar',
    titleCn: '辛特拉：山海之间',
    theme: '🏰 辛特拉小镇',
    sentences: [
      { pt: 'Quem visita Sintra pela primeira vez costuma ficar surpreendido com a mistura de palácios, jardins e nevoeiro.', cn: '第一次到访辛特拉的人，往往会对宫殿、花园与雾气交织的景象感到惊讶。' },
      { pt: 'A vila, classificada como Património Mundial pela UNESCO, desenvolveu-se à sombra da serra que lhe dá o nome.', cn: '这座被联合国教科文组织列为世界遗产的小镇，是在与它同名的山峦庇护下发展起来的。' },
      { pt: 'Durante séculos, reis e artistas procuraram aqui um refúgio do calor e do bulício de Lisboa.', cn: '几个世纪以来，国王和艺术家们都在这里寻找躲避里斯本炎热与喧嚣的避风港。' },
      { pt: 'Não é por acaso que Byron a descreveu como um «paraíso glorioso».', cn: '拜伦把它形容为“辉煌的天堂”，并非偶然。' },
      { pt: 'Hoje, porém, o desafio é outro: conciliar o turismo com a vida quotidiana de quem cá mora.', cn: '然而今天的挑战不同了：要协调旅游业与本地居民日常生活之间的关系。' },
      { pt: 'Nos fins de semana, as ruas estreitas enchem-se de visitantes e o trânsito torna-se quase impossível.', cn: '周末，狭窄的街道挤满游客，交通几乎瘫痪。' },
      { pt: 'Alguns moradores queixam-se de que os preços das casas subiram demasiado, empurrando os jovens para mais longe.', cn: '一些居民抱怨房价涨得太高，把年轻人推向更远的地方。' },
      { pt: 'Outros, contudo, reconhecem que o turismo cria emprego e mantém vivos os cafés e as lojas tradicionais.', cn: '不过，也有人承认旅游业创造就业，并让传统咖啡馆和商店保持活力。' },
      { pt: 'Seja como for, basta afastarmo-nos um pouco do centro para reencontrarmos o silêncio dos bosques.', cn: '无论如何，只要稍微远离中心，我们就能重新找到森林的寂静。' },
      { pt: 'É esse equilíbrio frágil — entre história, natureza e vida real — que torna Sintra tão especial.', cn: '正是这种在历史、自然与真实生活之间的脆弱平衡，让辛特拉如此特别。' },
    ],
    vocab: [
      { pt: 'nevoeiro', cn: '雾' },
      { pt: 'Património Mundial', cn: '世界遗产' },
      { pt: 'refúgio', cn: '避难所，避风港' },
      { pt: 'bulício', cn: '喧嚣，忙乱' },
      { pt: 'conciliar', cn: '协调，兼顾' },
      { pt: 'quotidiano', cn: '日常的' },
      { pt: 'queixar-se', cn: '抱怨' },
      { pt: 'frágil', cn: '脆弱的' },
    ],
    questions: [
      {
        q: 'Porque é que reis e artistas procuravam Sintra?', qCn: '国王和艺术家为什么来辛特拉？',
        opts: [
          { pt: 'Para fugir ao calor e ao bulício de Lisboa', cn: '为躲避里斯本的炎热与喧嚣' },
          { pt: 'Para construir fábricas', cn: '为了建工厂' },
          { pt: 'Para estar perto do aeroporto', cn: '为了靠近机场' },
        ],
        ans: 0, why: 'procuraram aqui um refúgio do calor e do bulício de Lisboa.',
      },
      {
        q: 'Qual é o desafio de Sintra hoje em dia?', qCn: '辛特拉如今的挑战是什么？',
        opts: [
          { pt: 'Atrair mais turistas', cn: '吸引更多游客' },
          { pt: 'Conciliar o turismo com a vida quotidiana', cn: '协调旅游业与日常生活' },
          { pt: 'Construir palácios novos', cn: '建造新宫殿' },
        ],
        ans: 1, why: 'conciliar o turismo com a vida quotidiana de quem cá mora.',
      },
      {
        q: 'Do que é que alguns moradores se queixam?', qCn: '一些居民在抱怨什么？',
        opts: [
          { pt: 'Do nevoeiro constante', cn: '常年大雾' },
          { pt: 'Da falta de cafés', cn: '缺少咖啡馆' },
          { pt: 'Da subida dos preços das casas', cn: '房价上涨' },
        ],
        ans: 2, why: 'os preços das casas subiram demasiado.',
      },
    ],
  },
];

const LEVELS = ['全部', 'A1', 'A2', 'B1', 'B2'];

// ---------- 页面状态 ----------
let levelFilter = '全部';
let currentId = null;      // null = 列表；否则为短文 id
let showCn = true;         // 中文对照开关（默认双行显示）
let answers = {};          // { 题号: 所选下标 }
let lookupSeq = 0;         // 查词竞态保护

// ---------- 工具 ----------
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function normWord(w) {
  return w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// 把一句葡语切成可点词 + 标点/空格（保留原文排版）
function sentenceHtml(pt) {
  const parts = pt.split(/([A-Za-zÀ-ÖØ-öø-ÿ]+(?:[-'][A-Za-zÀ-ÖØ-öø-ÿ]+)*)/g);
  return parts.map((p) => {
    if (/^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(p)) {
      return `<span class="gr-word" data-word="${esc(p)}" role="button" tabindex="0" title="点词查义">${esc(p)}</span>`;
    }
    return esc(p);
  }).join('');
}

function levelBadge(level) {
  return `<span style="background:var(--pv-brand);color:#fff;padding:3px 11px;border-radius:999px;font-size:12px;font-weight:700;flex-shrink:0">${esc(level)}</span>`;
}

const ICON_BTN = 'border:1px solid var(--c-border);background:var(--c-surface);color:var(--c-ink);' +
  'border-radius:999px;min-width:38px;height:38px;padding:0 10px;font-size:16px;cursor:pointer;flex-shrink:0';

// ---------- 入口 ----------
export function render() {
  const app = document.getElementById('app');
  if (!app) return;
  if (currentId) renderDetail(app);
  else renderList(app);
}

// ---------- 列表 ----------
function renderList(app) {
  const list = TEXTS.filter((t) => levelFilter === '全部' || t.level === levelFilter);
  app.innerHTML = `
    <div class="page container pv-page" style="max-width:640px;margin:0 auto">
      <div class="pv-head">
        <button class="icon-btn" id="gr-home" aria-label="返回首页" style="${ICON_BTN}">←</button>
        <div>
          <h1>📖 分级阅读</h1>
          <p>欧葡短文 · 双行对照 · 点词查义 · 逐句朗读</p>
        </div>
      </div>

      <div class="pv-chips" role="tablist" aria-label="按等级筛选">
        ${LEVELS.map((lv) => `
          <button class="pv-chip ${levelFilter === lv ? 'is-on' : ''}" data-level="${esc(lv)}">
            ${esc(lv)}${lv === '全部' ? ` · ${TEXTS.length} 篇` : ` · ${TEXTS.filter((t) => t.level === lv).length} 篇`}
          </button>`).join('')}
      </div>

      <div style="display:flex;flex-direction:column;gap:12px">
        ${list.map((t) => `
          <div class="card pv-card" data-open="${esc(t.id)}" role="button" tabindex="0"
               style="margin-top:0;cursor:pointer;padding:16px 18px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
              <div style="min-width:0">
                <div style="font-weight:700;font-size:17px;color:var(--c-ink);line-height:1.35">${esc(t.title)}</div>
                <div style="font-size:14px;color:var(--c-ink-secondary);margin-top:2px">${esc(t.titleCn)}</div>
                <div style="font-size:12px;color:var(--c-muted);margin-top:6px">
                  ${esc(t.theme)} · ${t.sentences.length} 句 · 生词 ${t.vocab.length} 个 · 理解题 ${t.questions.length} 道
                </div>
              </div>
              ${levelBadge(t.level)}
            </div>
          </div>`).join('') || '<p class="pv-note">这个等级暂时没有短文。</p>'}
      </div>
      <p class="pv-note">建议：先只读葡语，再打开中文对照核对。</p>
    </div>`;

  app.querySelector('#gr-home').addEventListener('click', () => router.navigate('/'));
  app.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => {
    levelFilter = b.dataset.level;
    renderList(app);
  }));
  app.querySelectorAll('[data-open]').forEach((el) => {
    const open = () => {
      currentId = el.dataset.open;
      answers = {};
      showCn = true;
      render();
      window.scrollTo(0, 0);
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

// ---------- 详情 ----------
function renderDetail(app) {
  const t = TEXTS.find((x) => x.id === currentId);
  if (!t) { currentId = null; renderList(app); return; }

  const answered = Object.keys(answers).length;
  const score = t.questions.reduce((n, q, i) => n + (answers[i] === q.ans ? 1 : 0), 0);

  app.innerHTML = `
    <style>
      .gr-word{cursor:pointer;border-radius:4px;padding:0 1px}
      .gr-word:active,.gr-word:focus{background:var(--c-brand-soft);outline:none}
      .gr-word.is-hit{background:var(--c-success-soft)}
    </style>
    <div class="page container pv-page" style="max-width:640px;margin:0 auto">
      <div class="pv-head">
        <button class="icon-btn" id="gr-back" aria-label="返回列表" style="${ICON_BTN}">←</button>
        <div>
          <h1 style="font-size:21px;line-height:1.3">${esc(t.title)}</h1>
          <p>${esc(t.titleCn)} · ${esc(t.theme)}</p>
        </div>
        ${levelBadge(t.level)}
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <button class="pv-chip" id="gr-read-all">🔊 朗读全文</button>
        <button class="pv-chip ${showCn ? 'is-on' : ''}" id="gr-toggle-cn" aria-pressed="${showCn}">
          ${showCn ? '隐藏中文' : '显示中文对照'}
        </button>
        <button class="pv-chip" id="gr-home2">🏠 回首页</button>
      </div>
      <p style="font-size:12px;color:var(--c-muted);margin:0 2px 10px">点正文里的任意单词可查词库释义；点每句右侧 🔊 朗读这一句。</p>

      <div class="card pv-card" style="margin-top:0;padding:18px">
        ${t.sentences.map((s, i) => `
          <div style="display:flex;gap:8px;align-items:flex-start;${i ? 'margin-top:14px;padding-top:14px;border-top:1px solid var(--c-border)' : ''}">
            <div style="flex:1;min-width:0">
              <div style="font-size:17px;line-height:1.65;color:var(--c-ink)">${sentenceHtml(s.pt)}</div>
              ${showCn ? `<div style="font-size:14px;line-height:1.6;color:var(--c-ink-secondary);margin-top:3px">${esc(s.cn)}</div>` : ''}
            </div>
            <button data-speak="${i}" aria-label="朗读第 ${i + 1} 句" style="${ICON_BTN}">🔊</button>
          </div>`).join('')}
      </div>

      <div class="card pv-card" style="padding:18px">
        <div style="font-weight:700;font-size:16px;color:var(--c-ink)">📝 生词表 <span style="font-size:12px;color:var(--c-muted);font-weight:400">点 🔊 听发音</span></div>
        <div style="margin-top:8px">
          ${t.vocab.map((v, i) => `
            <div style="display:flex;align-items:center;gap:10px;padding:9px 0;${i ? 'border-top:1px solid var(--c-border)' : ''}">
              <div style="flex:1;min-width:0">
                <span style="font-weight:600;color:var(--c-ink)">${esc(v.pt)}</span>
                <span style="color:var(--c-ink-secondary);font-size:14px;margin-left:8px">${esc(v.cn)}</span>
              </div>
              <button data-vocab-speak="${i}" aria-label="朗读 ${esc(v.pt)}" style="${ICON_BTN}">🔊</button>
            </div>`).join('')}
        </div>
      </div>

      <div class="card pv-card" style="padding:18px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <div style="font-weight:700;font-size:16px;color:var(--c-ink)">❓ 理解题</div>
          <div style="font-size:13px;color:var(--c-muted)">已答 ${answered}/${t.questions.length} · 答对 ${score}</div>
        </div>
        ${t.questions.map((q, qi) => {
          const picked = answers[qi];
          const done = picked !== undefined;
          return `
          <div style="margin-top:18px">
            <div style="font-size:16px;line-height:1.55;color:var(--c-ink)">${qi + 1}. ${esc(q.q)}</div>
            <div style="font-size:13px;color:var(--c-muted);margin:2px 0 10px">${esc(q.qCn)}</div>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${q.opts.map((o, oi) => {
                let style = 'border:1.5px solid var(--c-border);background:var(--c-surface);color:var(--c-ink)';
                if (done && oi === q.ans) style = 'border:1.5px solid var(--c-success);background:var(--c-success-soft);color:var(--c-ink);font-weight:700';
                else if (done && oi === picked) style = 'border:1.5px solid var(--c-danger);background:var(--c-danger-soft);color:var(--c-ink)';
                return `
                <button data-answer="${qi}:${oi}" ${done ? 'disabled' : ''}
                  style="${style};border-radius:12px;padding:11px 14px;text-align:left;cursor:${done ? 'default' : 'pointer'};font-size:15px;line-height:1.45">
                  ${'ABC'[oi]}. ${esc(o.pt)} <span style="color:var(--c-muted);font-size:13px">（${esc(o.cn)}）</span>
                  ${done && oi === q.ans ? ' ✅' : done && oi === picked ? ' ❌' : ''}
                </button>`;
              }).join('')}
            </div>
            ${done ? `<div style="font-size:13px;line-height:1.6;color:var(--c-ink-secondary);margin-top:8px">${picked === q.ans ? '✅ 答对了。' : '❌ 再看看原文。'}${esc(q.why)}</div>` : ''}
          </div>`;
        }).join('')}
        ${answered === t.questions.length ? `
          <div style="text-align:center;margin-top:20px;padding:14px;border-radius:12px;background:var(--c-brand-soft);color:var(--c-ink)">
            本篇得分 <strong>${score} / ${t.questions.length}</strong>${score === t.questions.length ? '，全部答对，Muito bem! 🎉' : '，可以重读一遍再试。'}
            <div style="margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
              <button class="pv-chip" id="gr-retry">🔁 重做理解题</button>
              <button class="pv-chip" id="gr-to-list">📚 回短文列表</button>
            </div>
          </div>` : ''}
      </div>

      <div id="gr-lookup" aria-live="polite"></div>
      <div style="height:24px"></div>
    </div>`;

  const keepScroll = (fn) => { const y = window.scrollY; fn(); window.scrollTo(0, y); };

  app.querySelector('#gr-back').addEventListener('click', () => { currentId = null; render(); window.scrollTo(0, 0); });
  app.querySelector('#gr-home2').addEventListener('click', () => router.navigate('/'));
  app.querySelector('#gr-read-all').addEventListener('click', () => speak(t.sentences.map((s) => s.pt).join(' ')));
  app.querySelector('#gr-toggle-cn').addEventListener('click', () => keepScroll(() => { showCn = !showCn; renderDetail(app); }));
  app.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => speak(t.sentences[Number(b.dataset.speak)].pt)));
  app.querySelectorAll('[data-vocab-speak]').forEach((b) => b.addEventListener('click', () => speak(t.vocab[Number(b.dataset.vocabSpeak)].pt)));
  app.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', () => {
    const [qi, oi] = b.dataset.answer.split(':').map(Number);
    if (answers[qi] !== undefined) return;
    answers[qi] = oi;
    keepScroll(() => renderDetail(app));
  }));
  const retry = app.querySelector('#gr-retry');
  if (retry) retry.addEventListener('click', () => keepScroll(() => { answers = {}; renderDetail(app); }));
  const toList = app.querySelector('#gr-to-list');
  if (toList) toList.addEventListener('click', () => { currentId = null; render(); window.scrollTo(0, 0); });

  app.querySelectorAll('.gr-word').forEach((el) => {
    const go = () => {
      app.querySelectorAll('.gr-word.is-hit').forEach((x) => x.classList.remove('is-hit'));
      el.classList.add('is-hit');
      lookupWord(app, t, el.dataset.word);
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

// ---------- 点词查义（下方卡片） ----------
function lookupShell(app, word, bodyHtml) {
  const box = app.querySelector('#gr-lookup');
  if (!box) return;
  box.innerHTML = `
    <div class="card" style="position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));
         max-width:616px;margin:0 auto;z-index:60;padding:14px 16px;box-shadow:var(--shadow-lg);
         border:1px solid var(--c-border);background:var(--c-surface)">
      <div style="display:flex;align-items:center;gap:8px">
        <div style="flex:1;min-width:0;font-size:19px;font-weight:800;color:var(--c-ink);word-break:break-word">${esc(word)}</div>
        <button id="gr-lookup-speak" aria-label="朗读 ${esc(word)}" style="${ICON_BTN}">🔊</button>
        <button id="gr-lookup-close" aria-label="关闭查词卡片" style="${ICON_BTN}">✕</button>
      </div>
      <div style="margin-top:6px;font-size:14px;line-height:1.65;color:var(--c-ink-secondary)">${bodyHtml}</div>
    </div>`;
  box.querySelector('#gr-lookup-speak').addEventListener('click', () => speak(word));
  box.querySelector('#gr-lookup-close').addEventListener('click', () => { box.innerHTML = ''; });
}

async function lookupWord(app, text, rawWord) {
  const word = String(rawWord || '').trim();
  if (!word) return;
  const seq = ++lookupSeq;
  lookupShell(app, word, '查词库中…');

  // 候选形：原词、连字符前段（chamo-me → chamo）、去复数 -s、-ões → -ão
  const base = word.toLowerCase();
  const candidates = [base, base.split('-')[0]];
  if (base.endsWith('ões')) candidates.push(base.slice(0, -3) + 'ão');
  if (base.endsWith('s') && base.length > 3) candidates.push(base.slice(0, -1));

  let exact = null;
  let related = [];
  try {
    for (const c of [...new Set(candidates)]) {
      const results = await searchWords(c, 8);
      if (seq !== lookupSeq) return; // 已点了别的词
      if (!Array.isArray(results) || !results.length) continue;
      exact = results.find((r) => normWord(r.pt) === normWord(c)) || null;
      if (exact) break;
      if (!related.length) related = results.slice(0, 3);
    }
  } catch (e) {
    // 词库加载失败时走生词表兜底，不报错打扰阅读
  }
  if (seq !== lookupSeq) return;

  if (exact) {
    const meta = [exact.pos, exact.level].filter(Boolean).join(' · ');
    lookupShell(app, exact.pt, `
      ${meta ? `<span class="pv-tag">${esc(meta)}</span> ` : ''}${esc(exact.cn || '词库暂无释义')}
      ${normWord(exact.pt) !== normWord(word) ? `<div style="font-size:12px;color:var(--c-muted);margin-top:4px">原文词形：${esc(word)}</div>` : ''}`);
    return;
  }

  // 词库无精确条目：先看本篇生词表（词形或词干命中）
  const vocabHit = text.vocab.find((v) => {
    const head = normWord(v.pt.split(' ')[0]);
    const w = normWord(word.split('-')[0]);
    return head === w || (head.length >= 4 && w.startsWith(head.slice(0, -1)));
  });
  if (vocabHit) {
    lookupShell(app, word, `<span class="pv-tag">本篇生词</span> ${esc(vocabHit.pt)} — ${esc(vocabHit.cn)}`);
    return;
  }

  if (related.length) {
    lookupShell(app, word, `
      词库暂无「${esc(word)}」的精确条目（可能是变位/复数形），相关词条：
      ${related.map((r) => `<div style="margin-top:4px"><strong style="color:var(--c-ink)">${esc(r.pt)}</strong> ${esc(r.cn || '')}</div>`).join('')}`);
    return;
  }

  lookupShell(app, word, '词库暂无这个词的释义。可以结合中文对照猜一猜，或记下来之后查 Priberam。');
}
