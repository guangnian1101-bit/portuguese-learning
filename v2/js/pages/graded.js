// ============================================
// pages/graded.js — 分级阅读（双行对照：葡语 / 中文）
// 19 篇原创欧葡短文：A1×4、A2×4、B1×4、B2×4、C1×3
// 逐句 🔊 TTS · 点词查词库 · 生词表 · 理解题
// ============================================

import { router } from '../router.js?v=46';
import { searchWords } from '../data.js?v=46';
import { speak } from '../audio.js?v=46';

// ---------- 内容（原创，欧洲葡萄牙语） ----------
// sentences: { pt, cn, para } 双行对照（para=段落号）；vocab: { pt, cn, pos }；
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
      { pt: 'morar', cn: '住，居住', pos: '动词' },
      { pt: 'perto de', cn: '在……附近', pos: '介词短语' },
      { pt: 'simpático', cn: '亲切的，讨人喜欢的', pos: '形容词' },
      { pt: 'pedir', cn: '点（餐）；请求', pos: '动词' },
      { pt: 'empregada', cn: '女服务员', pos: '名词（阴性）' },
      { pt: 'custar', cn: '花费，价格是', pos: '动词' },
      { pt: 'junto a', cn: '靠近，紧挨着', pos: '介词短语' },
      { pt: 'serra', cn: '山脉，山峦', pos: '名词（阴性）' },
    ],
    questions: [
      {
        q: 'Onde é que o Li Wei mora?', qCn: '李伟住在哪里？',
        opts: [
          { pt: 'Em Lisboa', cn: '在里斯本' },
          { pt: 'Em Sintra', cn: '在辛特拉' },
          { pt: 'No Porto', cn: '在波尔图' },
          { pt: 'No Algarve', cn: '在阿尔加维' },
        ],
        ans: 1, why: '第一句：moro em Sintra（我住在辛特拉）。',
      },
      {
        q: 'O que é que ele pede no café?', qCn: '他在咖啡馆点了什么？',
        opts: [
          { pt: 'Um chá e um bolo', cn: '一杯茶和一块蛋糕' },
          { pt: 'Um café e um pastel de nata', cn: '一杯咖啡和一个葡式蛋挞' },
          { pt: 'Um sumo e uma sandes', cn: '一杯果汁和一个三明治' },
          { pt: 'Um chá e uma torrada', cn: '一杯茶和一片烤面包' },
        ],
        ans: 1, why: 'Peço um café e um pastel de nata.',
      },
      {
        q: 'Quanto custa o café?', qCn: '咖啡多少钱？',
        opts: [
          { pt: 'Cinquenta cêntimos', cn: '五十欧分' },
          { pt: 'Dois euros', cn: '两欧元' },
          { pt: 'Um euro e vinte', cn: '一欧元二十欧分' },
          { pt: 'Três euros', cn: '三欧元' },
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
      { pt: 'precisar de', cn: '需要', pos: '动词短语' },
      { pt: 'cesto', cn: '篮子（购物篮）', pos: '名词（阳性）' },
      { pt: 'ao fundo', cn: '在里面靠后处', pos: '短语' },
      { pt: 'pequeno-almoço', cn: '早餐（欧葡说法）', pos: '名词（阳性）' },
      { pt: 'caixa', cn: '收银台', pos: '名词（阴性）' },
      { pt: 'fila', cn: '队伍', pos: '名词（阴性）' },
      { pt: 'saco', cn: '袋子', pos: '名词（阳性）' },
      { pt: 'mochila', cn: '背包', pos: '名词（阴性）' },
    ],
    questions: [
      {
        q: 'Que dia é hoje?', qCn: '今天是星期几？',
        opts: [
          { pt: 'Sexta-feira', cn: '星期五' },
          { pt: 'Sábado', cn: '星期六' },
          { pt: 'Domingo', cn: '星期日' },
          { pt: 'Segunda-feira', cn: '星期一' },
        ],
        ans: 1, why: 'Hoje é sábado（今天是星期六）。',
      },
      {
        q: 'Que fruta é que ele compra?', qCn: '他买了什么水果？',
        opts: [
          { pt: 'Maçãs, bananas e laranjas', cn: '苹果、香蕉和橙子' },
          { pt: 'Peras e uvas', cn: '梨和葡萄' },
          { pt: 'Morangos e limões', cn: '草莓和柠檬' },
          { pt: 'Pêssegos e melão', cn: '桃子和甜瓜' },
        ],
        ans: 0, why: 'Compro maçãs, bananas e laranjas.',
      },
      {
        q: 'Porque é que ele não quer um saco?', qCn: '他为什么不要袋子？',
        opts: [
          { pt: 'Porque o saco é caro', cn: '因为袋子很贵' },
          { pt: 'Porque traz a mochila', cn: '因为他带了背包' },
          { pt: 'Porque comprou poucas coisas', cn: '因为他买的东西很少' },
          { pt: 'Porque se esqueceu do dinheiro', cn: '因为他忘了带钱' },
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
      { pt: 'dor de garganta', cn: '喉咙痛', pos: '名词短语' },
      { pt: 'febre', cn: '发烧，热度', pos: '名词（阴性）' },
      { pt: 'centro de saúde', cn: '社区卫生中心', pos: '名词短语' },
      { pt: 'marcar uma consulta', cn: '预约门诊', pos: '动词短语' },
      { pt: 'sala de espera', cn: '候诊室', pos: '名词短语' },
      { pt: 'receitar', cn: '开处方，开药', pos: '动词' },
      { pt: 'xarope', cn: '糖浆（止咳药水）', pos: '名词（阳性）' },
      { pt: 'comprimido', cn: '药片', pos: '名词（阳性）' },
    ],
    questions: [
      {
        q: 'Porque é que ele foi ao médico?', qCn: '他为什么去看医生？',
        opts: [
          { pt: 'Tinha dor de cabeça', cn: '他头痛' },
          { pt: 'Tinha dor de garganta e febre', cn: '他喉咙痛还发烧' },
          { pt: 'Tinha partido uma perna', cn: '他摔断了腿' },
          { pt: 'Tinha dor de dentes', cn: '他牙痛' },
        ],
        ans: 1, why: 'acordei com dor de garganta e febre.',
      },
      {
        q: 'O que é que a médica lhe receitou?', qCn: '医生给他开了什么药？',
        opts: [
          { pt: 'Um xarope e uns comprimidos', cn: '糖浆和药片' },
          { pt: 'Só vitaminas', cn: '只有维生素' },
          { pt: 'Um antibiótico forte', cn: '一种强效抗生素' },
          { pt: 'Um creme para a pele', cn: '一种护肤霜' },
        ],
        ans: 0, why: 'receitou-me um xarope e uns comprimidos.',
      },
      {
        q: 'Quando é que ele se sentiu melhor?', qCn: '他什么时候感觉好多了？',
        opts: [
          { pt: 'No dia seguinte', cn: '第二天' },
          { pt: 'Uma semana depois', cn: '一周后' },
          { pt: 'Três dias depois', cn: '三天后' },
          { pt: 'Um mês depois', cn: '一个月后' },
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
      { pt: 'elétrico', cn: '电车（欧葡说法）', pos: '名词（阳性）' },
      { pt: 'símbolo', cn: '象征，符号', pos: '名词（阳性）' },
      { pt: 'curva', cn: '弯道，转弯', pos: '名词（阴性）' },
      { pt: 'apanhar', cn: '搭乘（车）；抓住', pos: '动词' },
      { pt: 'condutor', cn: '司机', pos: '名词（阳性）' },
      { pt: 'estreito', cn: '狭窄的', pos: '形容词' },
      { pt: 'miradouro', cn: '观景台', pos: '名词（阳性）' },
      { pt: 'azulejo', cn: '葡式彩绘瓷砖', pos: '名词（阳性）' },
    ],
    questions: [
      {
        q: 'De que cor é o elétrico 28?', qCn: '28 路电车是什么颜色？',
        opts: [
          { pt: 'Vermelho', cn: '红色' },
          { pt: 'Amarelo', cn: '黄色' },
          { pt: 'Verde', cn: '绿色' },
          { pt: 'Azul', cn: '蓝色' },
        ],
        ans: 1, why: 'É amarelo, antigo…（它是黄色的、很旧……）',
      },
      {
        q: 'Onde é que ele apanhou o elétrico?', qCn: '他在哪里坐上电车的？',
        opts: [
          { pt: 'Na Praça Martim Moniz', cn: '在马丁·莫尼斯广场' },
          { pt: 'Em Belém', cn: '在贝伦区' },
          { pt: 'Na estação de Santa Apolónia', cn: '在圣阿波洛尼亚车站' },
          { pt: 'Em Sintra', cn: '在辛特拉' },
        ],
        ans: 0, why: 'apanhei-o na Praça Martim Moniz.',
      },
      {
        q: 'Porque é que o elétrico parou perto da Sé?', qCn: '电车为什么在主教座堂附近停下？',
        opts: [
          { pt: 'Porque havia um acidente', cn: '因为发生了事故' },
          { pt: 'Porque um carro estava mal estacionado', cn: '因为一辆车停得不好挡了路' },
          { pt: 'Porque o condutor estava cansado', cn: '因为司机累了' },
          { pt: 'Porque acabou a eletricidade', cn: '因为停电了' },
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
      { pt: 'arrendar', cn: '租（房），出租', pos: '动词' },
      { pt: 'anúncio', cn: '广告，启事', pos: '名词（阳性）' },
      { pt: 'renda', cn: '租金', pos: '名词（阴性）' },
      { pt: 'senhoria', cn: '女房东', pos: '名词（阴性）' },
      { pt: 'cláusula', cn: '（合同）条款', pos: '名词（阴性）' },
      { pt: 'caução', cn: '押金，保证金', pos: '名词（阴性）' },
      { pt: 'fiador', cn: '担保人', pos: '名词（阳性）' },
      { pt: 'mudança', cn: '搬家；变化', pos: '名词（阴性）' },
    ],
    questions: [
      {
        q: 'Porque é que ele decidiu procurar casa em Sintra?', qCn: '他为什么决定在辛特拉找房？',
        opts: [
          { pt: 'Porque trabalha em Sintra', cn: '因为他在辛特拉工作' },
          { pt: 'Porque as rendas são mais baixas', cn: '因为那里的租金更低' },
          { pt: 'Porque não gosta de Lisboa', cn: '因为他不喜欢里斯本' },
          { pt: 'Porque a família mora em Sintra', cn: '因为家人住在辛特拉' },
        ],
        ans: 1, why: 'em Sintra, onde as rendas são um pouco mais baixas.',
      },
      {
        q: 'O que é que a renda incluía?', qCn: '租金包含什么？',
        opts: [
          { pt: 'A água, mas não a eletricidade', cn: '水费，但不含电费' },
          { pt: 'A água e a eletricidade', cn: '水费和电费' },
          { pt: 'Nada', cn: '什么都不含' },
          { pt: 'Só a eletricidade', cn: '只含电费' },
        ],
        ans: 0, why: 'a renda incluía a água, mas não a eletricidade.',
      },
      {
        q: 'Quanto foi a caução?', qCn: '押金是多少？',
        opts: [
          { pt: 'Um mês de renda', cn: '一个月租金' },
          { pt: 'Dois meses de renda', cn: '两个月租金' },
          { pt: 'Três meses de renda', cn: '三个月租金' },
          { pt: 'Seis meses de renda', cn: '六个月租金' },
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
      { pt: 'nevoeiro', cn: '雾', pos: '名词（阳性）' },
      { pt: 'Património Mundial', cn: '世界遗产', pos: '名词短语' },
      { pt: 'refúgio', cn: '避难所，避风港', pos: '名词（阳性）' },
      { pt: 'bulício', cn: '喧嚣，忙乱', pos: '名词（阳性）' },
      { pt: 'conciliar', cn: '协调，兼顾', pos: '动词' },
      { pt: 'quotidiano', cn: '日常的', pos: '形容词' },
      { pt: 'queixar-se', cn: '抱怨', pos: '动词' },
      { pt: 'frágil', cn: '脆弱的', pos: '形容词' },
    ],
    questions: [
      {
        q: 'Porque é que reis e artistas procuravam Sintra?', qCn: '国王和艺术家为什么来辛特拉？',
        opts: [
          { pt: 'Para fugir ao calor e ao bulício de Lisboa', cn: '为躲避里斯本的炎热与喧嚣' },
          { pt: 'Para construir fábricas', cn: '为了建工厂' },
          { pt: 'Para estar perto do aeroporto', cn: '为了靠近机场' },
          { pt: 'Para ver o mar de perto', cn: '为了近距离看海' },
        ],
        ans: 0, why: 'procuraram aqui um refúgio do calor e do bulício de Lisboa.',
      },
      {
        q: 'Qual é o desafio de Sintra hoje em dia?', qCn: '辛特拉如今的挑战是什么？',
        opts: [
          { pt: 'Atrair mais turistas', cn: '吸引更多游客' },
          { pt: 'Conciliar o turismo com a vida quotidiana', cn: '协调旅游业与日常生活' },
          { pt: 'Construir palácios novos', cn: '建造新宫殿' },
          { pt: 'Atrair artistas famosos', cn: '吸引著名艺术家' },
        ],
        ans: 1, why: 'conciliar o turismo com a vida quotidiana de quem cá mora.',
      },
      {
        q: 'Do que é que alguns moradores se queixam?', qCn: '一些居民在抱怨什么？',
        opts: [
          { pt: 'Do nevoeiro constante', cn: '常年大雾' },
          { pt: 'Da falta de cafés', cn: '缺少咖啡馆' },
          { pt: 'Da subida dos preços das casas', cn: '房价上涨' },
          { pt: 'Do frio do inverno', cn: '冬天的寒冷' },
        ],
        ans: 2, why: 'os preços das casas subiram demasiado.',
      },
    ],
  },
  {
    "id": "dia-de-chuva",
    "level": "A1",
    "title": "Um dia de chuva",
    "titleCn": "下雨的一天",
    "theme": "🌧️ 日常生活",
    "sentences": [
      {
        "pt": "Hoje está a chover muito em Sintra.",
        "cn": "今天辛特拉雨下得很大。",
        "para": 0
      },
      {
        "pt": "Não vou sair de casa de manhã.",
        "cn": "我上午不打算出门。",
        "para": 0
      },
      {
        "pt": "Faço um chá quente e como torradas com manteiga.",
        "cn": "我泡一杯热茶，吃涂黄油的烤面包片。",
        "para": 0
      },
      {
        "pt": "Depois, sento-me no sofá e leio um livro.",
        "cn": "然后我坐在沙发上看书。",
        "para": 0
      },
      {
        "pt": "O meu gato dorme ao meu lado, muito descansado.",
        "cn": "我的猫在我旁边睡得很安稳。",
        "para": 1
      },
      {
        "pt": "À tarde, o sol aparece entre as nuvens.",
        "cn": "下午，太阳从云层间露出来。",
        "para": 1
      },
      {
        "pt": "Então, calço os sapatos e vou dar um passeio.",
        "cn": "于是我穿上鞋，出去散步。",
        "para": 1
      },
      {
        "pt": "As ruas estão molhadas, mas o ar está limpo e fresco.",
        "cn": "街道是湿的，但空气干净清新。",
        "para": 1
      },
      {
        "pt": "Compro pão fresco na padaria da esquina.",
        "cn": "我在街角的面包店买新鲜面包。",
        "para": 2
      },
      {
        "pt": "À noite, cozinho sopa de legumes para o jantar.",
        "cn": "晚上，我煮蔬菜汤当晚餐。",
        "para": 2
      },
      {
        "pt": "Gosto de dias calmos assim, sem pressa nenhuma.",
        "cn": "我喜欢这样平静、一点也不匆忙的日子。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "chover",
        "cn": "下雨",
        "pos": "动词"
      },
      {
        "pt": "torrada",
        "cn": "烤面包片",
        "pos": "名词（阴性）"
      },
      {
        "pt": "manteiga",
        "cn": "黄油",
        "pos": "名词（阴性）"
      },
      {
        "pt": "sofá",
        "cn": "沙发",
        "pos": "名词（阳性）"
      },
      {
        "pt": "descansado",
        "cn": "休息好的，安稳的",
        "pos": "形容词"
      },
      {
        "pt": "nuvem",
        "cn": "云",
        "pos": "名词（阴性）"
      },
      {
        "pt": "calçar",
        "cn": "穿（鞋）",
        "pos": "动词"
      },
      {
        "pt": "molhado",
        "cn": "湿的",
        "pos": "形容词"
      },
      {
        "pt": "padaria",
        "cn": "面包店",
        "pos": "名词（阴性）"
      },
      {
        "pt": "pressa",
        "cn": "匆忙",
        "pos": "名词（阴性）"
      }
    ],
    "questions": [
      {
        "q": "Como está o tempo de manhã?",
        "qCn": "上午天气怎么样？",
        "opts": [
          {
            "pt": "Está a chover muito",
            "cn": "雨下得很大"
          },
          {
            "pt": "Está muito calor",
            "cn": "天气很热"
          },
          {
            "pt": "Está a nevar",
            "cn": "在下雪"
          },
          {
            "pt": "Está muito vento",
            "cn": "风很大"
          }
        ],
        "ans": 0,
        "why": "第一句：Hoje está a chover muito em Sintra（今天辛特拉雨下得很大）。"
      },
      {
        "q": "O que é que ele faz no sofá?",
        "qCn": "他在沙发上做什么？",
        "opts": [
          {
            "pt": "Vê televisão",
            "cn": "看电视"
          },
          {
            "pt": "Lê um livro",
            "cn": "看书"
          },
          {
            "pt": "Dorme com o gato",
            "cn": "和猫一起睡觉"
          },
          {
            "pt": "Bebe café",
            "cn": "喝咖啡"
          }
        ],
        "ans": 1,
        "why": "sento-me no sofá e leio um livro（我坐在沙发上看书）。"
      },
      {
        "q": "O que é que ele cozinha para o jantar?",
        "qCn": "他晚餐煮什么？",
        "opts": [
          {
            "pt": "Arroz com frango",
            "cn": "鸡肉饭"
          },
          {
            "pt": "Peixe grelhado",
            "cn": "烤鱼"
          },
          {
            "pt": "Sopa de legumes",
            "cn": "蔬菜汤"
          },
          {
            "pt": "Massa com tomate",
            "cn": "番茄意面"
          }
        ],
        "ans": 2,
        "why": "cozinho sopa de legumes para o jantar（我煮蔬菜汤当晚餐）。"
      }
    ]
  },
  {
    "id": "passeio-praia",
    "level": "A1",
    "title": "Um passeio à praia",
    "titleCn": "去海滩游玩",
    "theme": "🏖️ 旅行自然",
    "sentences": [
      {
        "pt": "No domingo, vou com amigos à praia da Adraga.",
        "cn": "周日，我和朋友去阿德拉加海滩。",
        "para": 0
      },
      {
        "pt": "Levamos toalhas, água, fruta e sandes de queijo.",
        "cn": "我们带了毛巾、水、水果和奶酪三明治。",
        "para": 0
      },
      {
        "pt": "O autocarro demora vinte minutos até ao mar.",
        "cn": "坐公共汽车到海边要二十分钟。",
        "para": 0
      },
      {
        "pt": "A areia está quente e a água está fria.",
        "cn": "沙子是热的，海水是凉的。",
        "para": 0
      },
      {
        "pt": "Nado um pouco, mas as ondas são grandes hoje.",
        "cn": "我游了一会儿，但今天浪很大。",
        "para": 1
      },
      {
        "pt": "Depois, jogo à bola na areia com os meus amigos.",
        "cn": "然后，我和朋友在沙滩上玩球。",
        "para": 1
      },
      {
        "pt": "Almoçamos à sombra de um guarda-sol azul.",
        "cn": "我们在蓝色遮阳伞的阴影下吃午饭。",
        "para": 1
      },
      {
        "pt": "À tarde, tiramos fotografias do pôr do sol.",
        "cn": "下午，我们拍日落的照片。",
        "para": 1
      },
      {
        "pt": "Voltamos para casa cansados, mas muito felizes.",
        "cn": "我们回到家时很累，但非常开心。",
        "para": 2
      },
      {
        "pt": "Quero voltar à praia no próximo fim de semana.",
        "cn": "我想下个周末再去海滩。",
        "para": 2
      },
      {
        "pt": "O mar de Sintra é bonito em qualquer estação.",
        "cn": "辛特拉的海在任何季节都很美。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "praia",
        "cn": "海滩",
        "pos": "名词（阴性）"
      },
      {
        "pt": "toalha",
        "cn": "毛巾",
        "pos": "名词（阴性）"
      },
      {
        "pt": "sandes",
        "cn": "三明治（欧葡说法）",
        "pos": "名词（阴性）"
      },
      {
        "pt": "autocarro",
        "cn": "公共汽车（欧葡说法）",
        "pos": "名词（阳性）"
      },
      {
        "pt": "demorar",
        "cn": "花费（时间）",
        "pos": "动词"
      },
      {
        "pt": "areia",
        "cn": "沙子",
        "pos": "名词（阴性）"
      },
      {
        "pt": "onda",
        "cn": "海浪",
        "pos": "名词（阴性）"
      },
      {
        "pt": "sombra",
        "cn": "阴影，阴凉处",
        "pos": "名词（阴性）"
      },
      {
        "pt": "guarda-sol",
        "cn": "遮阳伞",
        "pos": "名词（阳性）"
      },
      {
        "pt": "pôr do sol",
        "cn": "日落",
        "pos": "名词短语"
      }
    ],
    "questions": [
      {
        "q": "Como é que eles vão para a praia?",
        "qCn": "他们怎么去海滩？",
        "opts": [
          {
            "pt": "De comboio",
            "cn": "坐火车"
          },
          {
            "pt": "De autocarro",
            "cn": "坐公共汽车"
          },
          {
            "pt": "A pé",
            "cn": "步行"
          },
          {
            "pt": "De bicicleta",
            "cn": "骑自行车"
          }
        ],
        "ans": 1,
        "why": "O autocarro demora vinte minutos até ao mar（坐公共汽车到海边要二十分钟）。"
      },
      {
        "q": "Porque é que ele nada só um pouco?",
        "qCn": "他为什么只游一会儿？",
        "opts": [
          {
            "pt": "Porque a água está quente",
            "cn": "因为水很热"
          },
          {
            "pt": "Porque não sabe nadar",
            "cn": "因为他不会游泳"
          },
          {
            "pt": "Porque as ondas são grandes",
            "cn": "因为浪很大"
          },
          {
            "pt": "Porque está a chover",
            "cn": "因为在下雨"
          }
        ],
        "ans": 2,
        "why": "Nado um pouco, mas as ondas são grandes hoje（我游了一会儿，但今天浪很大）。"
      },
      {
        "q": "O que é que eles fotografam à tarde?",
        "qCn": "他们下午拍什么？",
        "opts": [
          {
            "pt": "O pôr do sol",
            "cn": "日落"
          },
          {
            "pt": "Os barcos",
            "cn": "船只"
          },
          {
            "pt": "As gaivotas",
            "cn": "海鸥"
          },
          {
            "pt": "O farol",
            "cn": "灯塔"
          }
        ],
        "ans": 0,
        "why": "tiramos fotografias do pôr do sol（我们拍日落的照片）。"
      }
    ]
  },
  {
    "id": "comboio-porto",
    "level": "A2",
    "title": "De comboio para o Porto",
    "titleCn": "坐火车去波尔图",
    "theme": "🚆 旅行",
    "sentences": [
      {
        "pt": "No mês passado, fiz uma viagem de comboio de Lisboa ao Porto com a minha irmã.",
        "cn": "上个月，我和姐姐坐火车从里斯本去波尔图旅行。",
        "para": 0
      },
      {
        "pt": "Comprámos os bilhetes na aplicação do telemóvel, dois dias antes da partida.",
        "cn": "我们提前两天在手机应用上买了票。",
        "para": 0
      },
      {
        "pt": "O comboio partiu da estação do Oriente às nove horas da manhã.",
        "cn": "火车上午九点从东方车站出发。",
        "para": 0
      },
      {
        "pt": "Durante a viagem, vimos campos verdes, rios e pequenas aldeias pela janela.",
        "cn": "旅途中，我们透过车窗看到绿色的田野、河流和小村庄。",
        "para": 0
      },
      {
        "pt": "A minha irmã leu um romance, enquanto eu ouvi música e tirei fotografias.",
        "cn": "姐姐看小说，我则听音乐、拍照。",
        "para": 1
      },
      {
        "pt": "Chegámos ao Porto ao meio-dia e fomos logo almoçar perto do rio Douro.",
        "cn": "我们中午到达波尔图，马上到杜罗河边吃午饭。",
        "para": 1
      },
      {
        "pt": "À tarde, atravessámos a ponte D. Luís I a pé e visitámos uma cave de vinho do Porto.",
        "cn": "下午，我们步行走过路易一世大桥，参观了一座波特酒酒窖。",
        "para": 1
      },
      {
        "pt": "No dia seguinte, subimos à Torre dos Clérigos e vimos a cidade inteira lá de cima.",
        "cn": "第二天，我们登上教士塔，在上面俯瞰整座城市。",
        "para": 1
      },
      {
        "pt": "Também provámos a famosa francesinha, mas era demasiado grande para mim.",
        "cn": "我们还尝了有名的“小法国女郎”三明治，但对我来说太大了。",
        "para": 2
      },
      {
        "pt": "No domingo à noite, voltámos a Lisboa, cansados mas com muitas histórias para contar.",
        "cn": "周日晚我们回到里斯本，很累，但有许多故事可讲。",
        "para": 2
      },
      {
        "pt": "Viajar de comboio é confortável, barato e muito melhor para o ambiente do que ir de carro.",
        "cn": "坐火车旅行舒适、便宜，而且比开车对环境好得多。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "comboio",
        "cn": "火车（欧葡说法）",
        "pos": "名词（阳性）"
      },
      {
        "pt": "aplicação",
        "cn": "手机应用",
        "pos": "名词（阴性）"
      },
      {
        "pt": "telemóvel",
        "cn": "手机（欧葡说法）",
        "pos": "名词（阳性）"
      },
      {
        "pt": "partida",
        "cn": "出发",
        "pos": "名词（阴性）"
      },
      {
        "pt": "aldeia",
        "cn": "村庄",
        "pos": "名词（阴性）"
      },
      {
        "pt": "romance",
        "cn": "长篇小说",
        "pos": "名词（阳性）"
      },
      {
        "pt": "atravessar",
        "cn": "穿过，横跨",
        "pos": "动词"
      },
      {
        "pt": "cave",
        "cn": "酒窖",
        "pos": "名词（阴性）"
      },
      {
        "pt": "provar",
        "cn": "品尝",
        "pos": "动词"
      },
      {
        "pt": "ambiente",
        "cn": "环境",
        "pos": "名词（阳性）"
      }
    ],
    "questions": [
      {
        "q": "Com quem é que ele viajou para o Porto?",
        "qCn": "他和谁一起去波尔图？",
        "opts": [
          {
            "pt": "Com um amigo",
            "cn": "和一个朋友"
          },
          {
            "pt": "Com a irmã",
            "cn": "和姐姐"
          },
          {
            "pt": "Sozinho",
            "cn": "独自一人"
          },
          {
            "pt": "Com os pais",
            "cn": "和父母"
          }
        ],
        "ans": 1,
        "why": "fiz uma viagem de comboio de Lisboa ao Porto com a minha irmã（我和姐姐坐火车去波尔图）。"
      },
      {
        "q": "O que é que eles fizeram na tarde da chegada?",
        "qCn": "到达那天下午他们做了什么？",
        "opts": [
          {
            "pt": "Foram à praia",
            "cn": "去了海滩"
          },
          {
            "pt": "Dormiram no hotel",
            "cn": "在酒店睡觉"
          },
          {
            "pt": "Atravessaram a ponte e visitaram uma cave",
            "cn": "走过大桥并参观酒窖"
          },
          {
            "pt": "Foram ao museu",
            "cn": "去了博物馆"
          }
        ],
        "ans": 2,
        "why": "atravessámos a ponte D. Luís I a pé e visitámos uma cave de vinho do Porto。"
      },
      {
        "q": "Porque é que ele prefere viajar de comboio?",
        "qCn": "他为什么更喜欢坐火车旅行？",
        "opts": [
          {
            "pt": "Porque é mais rápido do que o avião",
            "cn": "因为比飞机快"
          },
          {
            "pt": "Porque é confortável, barato e melhor para o ambiente",
            "cn": "因为舒适、便宜且更环保"
          },
          {
            "pt": "Porque não há carros em Portugal",
            "cn": "因为葡萄牙没有汽车"
          },
          {
            "pt": "Porque o bilhete é gratuito",
            "cn": "因为车票免费"
          }
        ],
        "ans": 1,
        "why": "Viajar de comboio é confortável, barato e muito melhor para o ambiente…"
      }
    ]
  },
  {
    "id": "santo-antonio",
    "level": "A2",
    "title": "A festa de Santo António",
    "titleCn": "圣安东尼节",
    "theme": "🎉 文化节日",
    "sentences": [
      {
        "pt": "Todos os anos, na noite de doze para treze de junho, Lisboa celebra as festas de Santo António.",
        "cn": "每年6月12日夜里到13日，里斯本都会庆祝圣安东尼节。",
        "para": 0
      },
      {
        "pt": "As ruas dos bairros antigos enchem-se de música, luzes coloridas e cheiro a sardinha assada.",
        "cn": "老城区的街道充满音乐、彩灯和烤沙丁鱼的香味。",
        "para": 0
      },
      {
        "pt": "As pessoas comem sardinhas com pão, bebem vinho e dançam até tarde.",
        "cn": "人们吃配面包的沙丁鱼，喝葡萄酒，跳舞到很晚。",
        "para": 0
      },
      {
        "pt": "Em Alfama e na Mouraria, cada rua tem a sua pequena festa e os vizinhos conhecem-se todos.",
        "cn": "在阿尔法马和穆拉里亚，每条街都有自己的小庆典，邻居们彼此都认识。",
        "para": 0
      },
      {
        "pt": "Também há marchas populares, com grupos vestidos com roupas típicas de cada bairro.",
        "cn": "还有民间游行，各团体穿着本街区的传统服装。",
        "para": 1
      },
      {
        "pt": "No ano passado, fui à festa com amigos portugueses e aprendi algumas canções tradicionais.",
        "cn": "去年，我和葡萄牙朋友一起去参加庆典，学会了几首传统歌曲。",
        "para": 1
      },
      {
        "pt": "Um senhor mais velho ofereceu-me um manjerico com uma quadra engraçada escrita num papel.",
        "cn": "一位年长的先生送我一盆罗勒，上面附着一张写有有趣四行诗的纸。",
        "para": 1
      },
      {
        "pt": "Diz a tradição que o manjerico traz sorte a quem o recebe com um sorriso.",
        "cn": "传统说，微笑着收下罗勒的人会得到好运。",
        "para": 1
      },
      {
        "pt": "Nessa noite, ninguém tem pressa de voltar para casa, porque a cidade inteira está na rua.",
        "cn": "那一夜，没人急着回家，因为整座城市的人都在街上。",
        "para": 2
      },
      {
        "pt": "Para mim, a festa mostra bem o lado alegre e acolhedor dos lisboetas.",
        "cn": "对我来说，这个节日很好地展现了里斯本人欢乐好客的一面。",
        "para": 2
      },
      {
        "pt": "Voltei a casa de madrugada, com os pés cansados e o coração cheio.",
        "cn": "我凌晨回到家，双脚疲惫，心里却满满的。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "celebrar",
        "cn": "庆祝",
        "pos": "动词"
      },
      {
        "pt": "bairro",
        "cn": "街区",
        "pos": "名词（阳性）"
      },
      {
        "pt": "cheiro",
        "cn": "气味，香味",
        "pos": "名词（阳性）"
      },
      {
        "pt": "sardinha assada",
        "cn": "烤沙丁鱼",
        "pos": "名词短语"
      },
      {
        "pt": "marcha popular",
        "cn": "民间游行队伍",
        "pos": "名词短语"
      },
      {
        "pt": "canção",
        "cn": "歌曲",
        "pos": "名词（阴性）"
      },
      {
        "pt": "manjerico",
        "cn": "（节日用）小盆罗勒",
        "pos": "名词（阳性）"
      },
      {
        "pt": "quadra",
        "cn": "四行诗",
        "pos": "名词（阴性）"
      },
      {
        "pt": "sorte",
        "cn": "好运",
        "pos": "名词（阴性）"
      },
      {
        "pt": "acolhedor",
        "cn": "好客的，温馨的",
        "pos": "形容词"
      }
    ],
    "questions": [
      {
        "q": "Quando é que Lisboa celebra o Santo António?",
        "qCn": "里斯本什么时候庆祝圣安东尼节？",
        "opts": [
          {
            "pt": "Na noite de 12 para 13 de junho",
            "cn": "6月12日夜里到13日"
          },
          {
            "pt": "No dia de Natal",
            "cn": "圣诞节"
          },
          {
            "pt": "Na passagem de ano",
            "cn": "跨年夜"
          },
          {
            "pt": "Em agosto",
            "cn": "在八月"
          }
        ],
        "ans": 0,
        "why": "na noite de doze para treze de junho, Lisboa celebra as festas de Santo António。"
      },
      {
        "q": "O que é que as pessoas comem na festa?",
        "qCn": "人们在节日里吃什么？",
        "opts": [
          {
            "pt": "Bacalhau com natas",
            "cn": "奶油鳕鱼"
          },
          {
            "pt": "Sardinhas com pão",
            "cn": "配面包的沙丁鱼"
          },
          {
            "pt": "Pastéis de nata",
            "cn": "葡式蛋挞"
          },
          {
            "pt": "Frango assado",
            "cn": "烤鸡"
          }
        ],
        "ans": 1,
        "why": "As pessoas comem sardinhas com pão, bebem vinho e dançam até tarde。"
      },
      {
        "q": "O que é que diz a tradição do manjerico?",
        "qCn": "关于罗勒的传统怎么说？",
        "opts": [
          {
            "pt": "Traz dinheiro a quem o compra",
            "cn": "给买它的人带来钱"
          },
          {
            "pt": "Deve ser comido à meia-noite",
            "cn": "必须在午夜吃掉"
          },
          {
            "pt": "Traz sorte a quem o recebe com um sorriso",
            "cn": "给微笑收下它的人带来好运"
          },
          {
            "pt": "Protege a casa da chuva",
            "cn": "保护房子不受雨淋"
          }
        ],
        "ans": 2,
        "why": "o manjerico traz sorte a quem o recebe com um sorriso。"
      }
    ]
  },
  {
    "id": "azulejos",
    "level": "B1",
    "title": "Os azulejos: história e arte",
    "titleCn": "瓷砖：历史与艺术",
    "theme": "🎨 文化历史",
    "sentences": [
      {
        "pt": "Quem passeia por Lisboa repara depressa nas paredes cobertas de azulejos azuis e brancos.",
        "cn": "在里斯本散步的人很快就会注意到覆盖着蓝白瓷砖的墙壁。",
        "para": 0
      },
      {
        "pt": "Estes azulejos não são apenas decoração: contam histórias e protegem os edifícios da humidade.",
        "cn": "这些瓷砖不只是装饰：它们讲述故事，还保护建筑免受潮气侵蚀。",
        "para": 0
      },
      {
        "pt": "A palavra «azulejo» vem do árabe e chegou a Portugal há muitos séculos.",
        "cn": "“azulejo”一词源于阿拉伯语，几个世纪前来到葡萄牙。",
        "para": 0
      },
      {
        "pt": "No século dezasseis, os artesãos portugueses começaram a produzir azulejos com desenhos próprios.",
        "cn": "16世纪，葡萄牙工匠开始生产带有自己图案的瓷砖。",
        "para": 0
      },
      {
        "pt": "Mais tarde, as igrejas e os palácios passaram a usar grandes painéis com cenas religiosas e do quotidiano.",
        "cn": "后来，教堂和宫殿开始使用描绘宗教与日常生活场景的大型瓷砖壁画。",
        "para": 1
      },
      {
        "pt": "Depois do terramoto de 1755, os azulejos tornaram-se ainda mais populares nas casas reconstruídas da capital.",
        "cn": "1755年大地震之后，瓷砖在首都重建的房屋中变得更加流行。",
        "para": 1
      },
      {
        "pt": "Eram baratos, fáceis de limpar e ajudavam a manter as paredes frescas no verão.",
        "cn": "它们便宜、易清洁，还能帮助墙壁在夏天保持凉爽。",
        "para": 1
      },
      {
        "pt": "Hoje, muitos azulejos antigos desaparecem porque são roubados ou porque os prédios ficam abandonados.",
        "cn": "如今，许多古瓷砖因被盗或建筑被废弃而消失。",
        "para": 1
      },
      {
        "pt": "Por isso, várias associações trabalham para fotografar, recuperar e proteger este património tão português.",
        "cn": "因此，多个协会致力于拍摄、修复和保护这份极具葡萄牙特色的遗产。",
        "para": 1
      },
      {
        "pt": "No Museu Nacional do Azulejo, podemos ver painéis enormes e perceber como a arte mudou ao longo dos séculos.",
        "cn": "在国家瓷砖博物馆，我们能看到巨大的壁画，并了解这门艺术几个世纪以来的变化。",
        "para": 2
      },
      {
        "pt": "Também há artistas contemporâneos que usam o azulejo de formas novas, em estações de metro e em edifícios modernos.",
        "cn": "也有当代艺术家以新方式运用瓷砖，把它们用在地铁站和现代建筑中。",
        "para": 2
      },
      {
        "pt": "Assim, uma tradição antiga continua viva e ajuda a dar identidade às cidades portuguesas.",
        "cn": "就这样，一个古老的传统依然活着，并赋予葡萄牙城市独特的身份。",
        "para": 2
      },
      {
        "pt": "Da próxima vez que vires uma parede de azulejos, faz uma pausa e tenta ler a história que ela conta.",
        "cn": "下次你看到一面瓷砖墙时，不妨停一停，试着读一读它讲述的故事。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "reparar em",
        "cn": "注意到",
        "pos": "动词短语"
      },
      {
        "pt": "humidade",
        "cn": "潮气，湿度",
        "pos": "名词（阴性）"
      },
      {
        "pt": "artesão",
        "cn": "工匠",
        "pos": "名词（阳性）"
      },
      {
        "pt": "painel",
        "cn": "壁画，嵌板",
        "pos": "名词（阳性）"
      },
      {
        "pt": "terramoto",
        "cn": "地震",
        "pos": "名词（阳性）"
      },
      {
        "pt": "abandonado",
        "cn": "被废弃的",
        "pos": "形容词"
      },
      {
        "pt": "associação",
        "cn": "协会",
        "pos": "名词（阴性）"
      },
      {
        "pt": "património",
        "cn": "遗产",
        "pos": "名词（阳性）"
      },
      {
        "pt": "contemporâneo",
        "cn": "当代的",
        "pos": "形容词"
      },
      {
        "pt": "identidade",
        "cn": "身份认同，特色",
        "pos": "名词（阴性）"
      }
    ],
    "questions": [
      {
        "q": "Para além de decorar, para que servem os azulejos?",
        "qCn": "除了装饰，瓷砖还有什么作用？",
        "opts": [
          {
            "pt": "Para aquecer as casas no inverno",
            "cn": "冬天给房子供暖"
          },
          {
            "pt": "Para contar histórias e proteger da humidade",
            "cn": "讲述故事并防潮"
          },
          {
            "pt": "Para esconder as janelas",
            "cn": "遮挡窗户"
          },
          {
            "pt": "Para fazer publicidade",
            "cn": "做广告"
          }
        ],
        "ans": 1,
        "why": "contam histórias e protegem os edifícios da humidade（讲述故事，保护建筑防潮）。"
      },
      {
        "q": "Porque é que os azulejos se tornaram populares depois de 1755?",
        "qCn": "为什么1755年后瓷砖变得流行？",
        "opts": [
          {
            "pt": "Porque eram baratos, fáceis de limpar e frescos",
            "cn": "因为便宜、易清洁又凉爽"
          },
          {
            "pt": "Porque o rei os proibiu",
            "cn": "因为国王禁止了它们"
          },
          {
            "pt": "Porque vieram de Inglaterra",
            "cn": "因为它们来自英格兰"
          },
          {
            "pt": "Porque só havia tinta azul",
            "cn": "因为只有蓝色颜料"
          }
        ],
        "ans": 0,
        "why": "Eram baratos, fáceis de limpar e ajudavam a manter as paredes frescas no verão。"
      },
      {
        "q": "Qual é o problema dos azulejos antigos hoje em dia?",
        "qCn": "如今古瓷砖面临什么问题？",
        "opts": [
          {
            "pt": "São demasiado coloridos",
            "cn": "颜色太鲜艳"
          },
          {
            "pt": "Ninguém gosta deles",
            "cn": "没人喜欢它们"
          },
          {
            "pt": "Desaparecem por roubo e abandono dos prédios",
            "cn": "因被盗和建筑废弃而消失"
          },
          {
            "pt": "São proibidos nas igrejas",
            "cn": "教堂里禁止使用"
          }
        ],
        "ans": 2,
        "why": "muitos azulejos antigos desaparecem porque são roubados ou porque os prédios ficam abandonados。"
      }
    ]
  },
  {
    "id": "trabalhar-casa",
    "level": "B1",
    "title": "Trabalhar a partir de casa",
    "titleCn": "在家工作",
    "theme": "💻 科技日常",
    "sentences": [
      {
        "pt": "Nos últimos anos, muitas pessoas em Portugal começaram a trabalhar a partir de casa alguns dias por semana.",
        "cn": "近几年，葡萄牙许多人开始每周有几天在家工作。",
        "para": 0
      },
      {
        "pt": "A pandemia acelerou esta mudança, mas ela continuou mesmo depois do regresso aos escritórios.",
        "cn": "疫情加速了这一变化，但即使人们回到办公室后，它也延续了下来。",
        "para": 0
      },
      {
        "pt": "Para quem vive longe do trabalho, evitar o trânsito de Lisboa ou do Porto é uma grande vantagem.",
        "cn": "对住得离工作地点远的人来说，避开里斯本或波尔图的交通是一大优势。",
        "para": 0
      },
      {
        "pt": "Além disso, é possível organizar melhor o dia e passar mais tempo com a família.",
        "cn": "此外，还能更好地安排一天，多陪伴家人。",
        "para": 0
      },
      {
        "pt": "No entanto, trabalhar em casa também traz problemas que nem sempre são fáceis de resolver.",
        "cn": "然而，在家工作也带来一些并不总是容易解决的问题。",
        "para": 1
      },
      {
        "pt": "Há quem se sinta sozinho, sem as conversas informais com os colegas durante a pausa para café.",
        "cn": "有人会感到孤单，因为没有了咖啡休息时与同事的闲聊。",
        "para": 1
      },
      {
        "pt": "Outros têm dificuldade em separar a vida profissional da vida pessoal, porque o computador está sempre ali.",
        "cn": "另一些人难以分开职业生活与个人生活，因为电脑总在那里。",
        "para": 1
      },
      {
        "pt": "Por isso, os especialistas aconselham criar um espaço próprio para trabalhar e definir horários claros.",
        "cn": "因此，专家建议辟出专门的工作空间，并定下清晰的时间表。",
        "para": 1
      },
      {
        "pt": "Também é importante fazer pausas, sair de casa e mexer o corpo todos os dias.",
        "cn": "每天休息、走出家门、活动身体也很重要。",
        "para": 1
      },
      {
        "pt": "Muitas empresas portuguesas adotaram agora um modelo híbrido, com dois ou três dias no escritório.",
        "cn": "许多葡萄牙企业现在采用混合模式，每周两三天去办公室。",
        "para": 2
      },
      {
        "pt": "Este equilíbrio parece agradar tanto aos trabalhadores como aos empregadores, embora exija mais confiança e organização.",
        "cn": "这种平衡似乎既让员工满意，也让雇主满意，尽管它要求更多信任与组织。",
        "para": 2
      },
      {
        "pt": "No futuro, a questão já não será onde trabalhamos, mas como trabalhamos e com que qualidade de vida.",
        "cn": "未来，问题将不再是我们在哪里工作，而是我们如何工作、生活质量如何。",
        "para": 2
      },
      {
        "pt": "A tecnologia, afinal, só faz sentido se melhorar a vida das pessoas.",
        "cn": "毕竟，技术只有改善人们的生活才有意义。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "a partir de casa",
        "cn": "在家（工作）",
        "pos": "短语"
      },
      {
        "pt": "pandemia",
        "cn": "大流行病，疫情",
        "pos": "名词（阴性）"
      },
      {
        "pt": "acelerar",
        "cn": "加速",
        "pos": "动词"
      },
      {
        "pt": "vantagem",
        "cn": "优势，好处",
        "pos": "名词（阴性）"
      },
      {
        "pt": "sozinho",
        "cn": "孤单的，独自的",
        "pos": "形容词"
      },
      {
        "pt": "informal",
        "cn": "非正式的，随意的",
        "pos": "形容词"
      },
      {
        "pt": "especialista",
        "cn": "专家",
        "pos": "名词（阳/阴性）"
      },
      {
        "pt": "horário",
        "cn": "时间表，作息",
        "pos": "名词（阳性）"
      },
      {
        "pt": "modelo híbrido",
        "cn": "混合模式",
        "pos": "名词短语"
      },
      {
        "pt": "empregador",
        "cn": "雇主",
        "pos": "名词（阳性）"
      }
    ],
    "questions": [
      {
        "q": "O que é que acelerou o trabalho a partir de casa?",
        "qCn": "什么加速了在家工作的普及？",
        "opts": [
          {
            "pt": "A pandemia",
            "cn": "疫情"
          },
          {
            "pt": "O aumento dos salários",
            "cn": "工资上涨"
          },
          {
            "pt": "A falta de escritórios",
            "cn": "缺少办公室"
          },
          {
            "pt": "O bom tempo",
            "cn": "好天气"
          }
        ],
        "ans": 0,
        "why": "A pandemia acelerou esta mudança（疫情加速了这一变化）。"
      },
      {
        "q": "Qual é um dos problemas de trabalhar em casa?",
        "qCn": "在家工作的一个问题是什么？",
        "opts": [
          {
            "pt": "O café é mais caro",
            "cn": "咖啡更贵"
          },
          {
            "pt": "Sentir-se sozinho sem os colegas",
            "cn": "没有同事而感到孤单"
          },
          {
            "pt": "Há demasiado silêncio na rua",
            "cn": "街上太安静"
          },
          {
            "pt": "O computador é proibido",
            "cn": "禁止用电脑"
          }
        ],
        "ans": 1,
        "why": "Há quem se sinta sozinho, sem as conversas informais com os colegas…"
      },
      {
        "q": "Que modelo adotaram muitas empresas portuguesas?",
        "qCn": "许多葡萄牙企业采用了什么模式？",
        "opts": [
          {
            "pt": "Trabalho só à noite",
            "cn": "只在夜间工作"
          },
          {
            "pt": "Semana de quatro dias",
            "cn": "每周工作四天"
          },
          {
            "pt": "Modelo híbrido, com dias no escritório",
            "cn": "混合模式，部分天数去办公室"
          },
          {
            "pt": "Trabalho apenas no estrangeiro",
            "cn": "只在国外工作"
          }
        ],
        "ans": 2,
        "why": "adotaram agora um modelo híbrido, com dois ou três dias no escritório。"
      }
    ]
  },
  {
    "id": "parque-sintra-cascais",
    "level": "B1",
    "title": "A serra e o mar: o Parque Natural",
    "titleCn": "山与海：自然公园",
    "theme": "🌲 自然",
    "sentences": [
      {
        "pt": "Entre Sintra e Cascais existe uma área protegida onde a serra encontra o oceano Atlântico.",
        "cn": "在辛特拉与卡斯凯什之间，有一片保护区，山峦在此与大西洋相遇。",
        "para": 0
      },
      {
        "pt": "O Parque Natural de Sintra-Cascais foi criado para proteger paisagens, animais e plantas muito especiais.",
        "cn": "辛特拉-卡斯凯什自然公园的设立是为了保护非常特殊的风景、动物和植物。",
        "para": 0
      },
      {
        "pt": "Na serra, o clima é mais fresco e húmido do que na costa, por causa da altitude e do nevoeiro.",
        "cn": "山上气候比海岸更凉爽潮湿，这是因为海拔和雾气。",
        "para": 0
      },
      {
        "pt": "Por isso, ali crescem árvores e flores que não se encontram em mais nenhum lugar do país.",
        "cn": "因此，那里生长着全国其他地方找不到的树木和花卉。",
        "para": 0
      },
      {
        "pt": "Nos trilhos do parque, é possível ver águias, raposas e, com sorte, até veados ao fim da tarde.",
        "cn": "在公园的小径上，可以看到鹰、狐狸，运气好的话傍晚还能看到鹿。",
        "para": 1
      },
      {
        "pt": "Perto do mar, as falésias e as praias selvagens atraem surfistas e amantes da natureza durante todo o ano.",
        "cn": "海边，悬崖和野性海滩全年吸引着冲浪者和自然爱好者。",
        "para": 1
      },
      {
        "pt": "O Cabo da Roca, o ponto mais ocidental da Europa continental, fica dentro desta área protegida.",
        "cn": "罗卡角——欧洲大陆最西端——就位于这片保护区内。",
        "para": 1
      },
      {
        "pt": "Camões escreveu que ali a terra se acaba e o mar começa, numa frase que ainda hoje é famosa.",
        "cn": "卡蒙斯写道，那里“陆地在此结束，海洋由此开始”，这句话至今仍很有名。",
        "para": 1
      },
      {
        "pt": "Contudo, o aumento do turismo traz lixo, ruído e pressão sobre os caminhos mais frágeis.",
        "cn": "然而，旅游业的增长带来了垃圾、噪音，并给脆弱的小径造成压力。",
        "para": 2
      },
      {
        "pt": "Os guardas do parque pedem aos visitantes que não deixem lixo e que respeitem os sinais.",
        "cn": "公园管理员请游客不要留下垃圾，并遵守标识。",
        "para": 2
      },
      {
        "pt": "Também há projetos para plantar árvores autóctones e recuperar zonas destruídas por incêndios.",
        "cn": "还有种植本地树种、修复火灾损毁区域的项目。",
        "para": 2
      },
      {
        "pt": "Proteger este parque é proteger uma parte essencial da identidade e da beleza de Portugal.",
        "cn": "保护这座公园，就是保护葡萄牙身份与美的一个重要组成部分。",
        "para": 2
      },
      {
        "pt": "Quem o visita com calma percebe depressa por que razão ele merece tanto cuidado.",
        "cn": "从容游览它的人很快就会明白它为何值得如此呵护。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "área protegida",
        "cn": "保护区",
        "pos": "名词短语"
      },
      {
        "pt": "paisagem",
        "cn": "风景",
        "pos": "名词（阴性）"
      },
      {
        "pt": "húmido",
        "cn": "潮湿的",
        "pos": "形容词"
      },
      {
        "pt": "altitude",
        "cn": "海拔，高度",
        "pos": "名词（阴性）"
      },
      {
        "pt": "trilho",
        "cn": "小径，步道",
        "pos": "名词（阳性）"
      },
      {
        "pt": "águia",
        "cn": "鹰",
        "pos": "名词（阴性）"
      },
      {
        "pt": "falésia",
        "cn": "悬崖",
        "pos": "名词（阴性）"
      },
      {
        "pt": "ocidental",
        "cn": "西部的",
        "pos": "形容词"
      },
      {
        "pt": "lixo",
        "cn": "垃圾",
        "pos": "名词（阳性）"
      },
      {
        "pt": "autóctone",
        "cn": "本地原生的",
        "pos": "形容词"
      }
    ],
    "questions": [
      {
        "q": "Porque é que o clima da serra é fresco e húmido?",
        "qCn": "山上气候为什么凉爽潮湿？",
        "opts": [
          {
            "pt": "Por causa da altitude e do nevoeiro",
            "cn": "因为海拔和雾气"
          },
          {
            "pt": "Por causa das fábricas",
            "cn": "因为工厂"
          },
          {
            "pt": "Porque chove todos os dias",
            "cn": "因为天天下雨"
          },
          {
            "pt": "Porque não há árvores",
            "cn": "因为没有树"
          }
        ],
        "ans": 0,
        "why": "por causa da altitude e do nevoeiro（因为海拔和雾气）。"
      },
      {
        "q": "O que é o Cabo da Roca?",
        "qCn": "罗卡角是什么地方？",
        "opts": [
          {
            "pt": "Uma praia para surfistas",
            "cn": "一处冲浪海滩"
          },
          {
            "pt": "O ponto mais ocidental da Europa continental",
            "cn": "欧洲大陆最西端"
          },
          {
            "pt": "Um palácio antigo",
            "cn": "一座古老宫殿"
          },
          {
            "pt": "A montanha mais alta de Portugal",
            "cn": "葡萄牙最高的山"
          }
        ],
        "ans": 1,
        "why": "o ponto mais ocidental da Europa continental（欧洲大陆最西端）。"
      },
      {
        "q": "Que problema traz o aumento do turismo ao parque?",
        "qCn": "旅游业增长给公园带来什么问题？",
        "opts": [
          {
            "pt": "Demasiados animais",
            "cn": "动物太多"
          },
          {
            "pt": "Falta de praias",
            "cn": "缺少海滩"
          },
          {
            "pt": "Lixo, ruído e pressão sobre os caminhos",
            "cn": "垃圾、噪音和小径压力"
          },
          {
            "pt": "Nevoeiro constante",
            "cn": "常年大雾"
          }
        ],
        "ans": 2,
        "why": "o aumento do turismo traz lixo, ruído e pressão sobre os caminhos mais frágeis。"
      }
    ]
  },
  {
    "id": "descobrimentos",
    "level": "B2",
    "title": "O mar e os Descobrimentos",
    "titleCn": "海洋与大航海",
    "theme": "⛵ 历史",
    "sentences": [
      {
        "pt": "Durante os séculos quinze e dezasseis, os navegadores portugueses partiram em pequenas caravelas para explorar costas desconhecidas da África, da Ásia e da América.",
        "cn": "15和16世纪，葡萄牙航海家乘着小小的卡拉维尔帆船出发，探索非洲、亚洲和美洲未知的海岸。",
        "para": 0
      },
      {
        "pt": "Estas viagens, conhecidas como os Descobrimentos, mudaram para sempre a história de Portugal e também a do mundo inteiro.",
        "cn": "这些被称为“大航海”（地理大发现）的航行，永远改变了葡萄牙乃至全世界的历史。",
        "para": 0
      },
      {
        "pt": "Com mapas imperfeitos e instrumentos simples, os marinheiros enfrentavam tempestades, doenças e meses sem ver terra.",
        "cn": "凭借不完善的地图和简单的仪器，水手们面对风暴、疾病和数月不见陆地的日子。",
        "para": 0
      },
      {
        "pt": "A chegada de Vasco da Gama à Índia, em 1498, abriu uma rota marítima direta para as especiarias orientais.",
        "cn": "1498年瓦斯科·达·伽马抵达印度，开辟了直达东方香料的海上航线。",
        "para": 0
      },
      {
        "pt": "Lisboa tornou-se então uma das cidades mais ricas da Europa, cheia de mercadores, línguas e produtos vindos de longe.",
        "cn": "里斯本随之成为欧洲最富裕的城市之一，满是商人、各种语言和远方来的货物。",
        "para": 0
      },
      {
        "pt": "As especiarias, o ouro e o açúcar transformaram a alimentação, a economia e até a arquitetura das cidades portuguesas.",
        "cn": "香料、黄金和糖改变了葡萄牙城市的饮食、经济乃至建筑。",
        "para": 1
      },
      {
        "pt": "E palavras portuguesas como «chá», «sabonete» ou «cadeira» espalharam-se por línguas de vários continentes, onde ainda hoje são usadas.",
        "cn": "而“茶”“肥皂”“椅子”等葡萄牙语词汇传播到多个大陆的语言中，至今仍在使用。",
        "para": 1
      },
      {
        "pt": "Contudo, esta história tem também um lado sombrio, que durante muito tempo foi pouco contado nas escolas portuguesas.",
        "cn": "然而，这段历史也有阴暗的一面，长期以来在葡萄牙学校里很少被讲述。",
        "para": 1
      },
      {
        "pt": "A expansão marítima esteve ligada à escravatura, à violência e à exploração de povos que já viviam nessas terras.",
        "cn": "海上扩张与奴隶制、暴力和对原住民族的剥削紧密相连。",
        "para": 1
      },
      {
        "pt": "Hoje, os historiadores procuram contar esta época de forma mais completa, ouvindo também as vozes de quem foi colonizado.",
        "cn": "如今，历史学家试图更完整地讲述那个时代，也倾听被殖民者的声音。",
        "para": 1
      },
      {
        "pt": "Em Lisboa, o Padrão dos Descobrimentos e a Torre de Belém continuam a atrair milhares de visitantes todos os anos.",
        "cn": "在里斯本，发现者纪念碑和贝伦塔每年仍吸引成千上万的游客。",
        "para": 2
      },
      {
        "pt": "Para alguns, estes monumentos celebram a coragem e a curiosidade de um povo pequeno virado para o mar.",
        "cn": "对一些人来说，这些纪念碑颂扬了一个面向海洋的小民族的勇气与好奇心。",
        "para": 2
      },
      {
        "pt": "Para outros, são um convite a refletir sobre o preço humano que aquela aventura teve para milhões de pessoas.",
        "cn": "对另一些人来说，它们邀请人们反思那场冒险让数百万人付出的代价。",
        "para": 2
      },
      {
        "pt": "Talvez as duas leituras possam coexistir, se soubermos olhar para o passado sem medo nem nostalgia exagerada.",
        "cn": "也许这两种解读可以共存，只要我们能不带恐惧、也不过度怀旧地看待过去。",
        "para": 2
      },
      {
        "pt": "Conhecer a história com honestidade é, afinal, uma forma de preparar melhor o futuro de um país.",
        "cn": "毕竟，诚实地认识历史，是更好地准备一个国家未来的一种方式。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "navegador",
        "cn": "航海家",
        "pos": "名词（阳性）"
      },
      {
        "pt": "caravela",
        "cn": "卡拉维尔帆船",
        "pos": "名词（阴性）"
      },
      {
        "pt": "especiaria",
        "cn": "香料",
        "pos": "名词（阴性）"
      },
      {
        "pt": "mercador",
        "cn": "商人",
        "pos": "名词（阳性）"
      },
      {
        "pt": "sombrio",
        "cn": "阴暗的",
        "pos": "形容词"
      },
      {
        "pt": "escravatura",
        "cn": "奴隶制",
        "pos": "名词（阴性）"
      },
      {
        "pt": "exploração",
        "cn": "剥削；探索",
        "pos": "名词（阴性）"
      },
      {
        "pt": "colonizado",
        "cn": "被殖民的",
        "pos": "形容词"
      },
      {
        "pt": "monumento",
        "cn": "纪念碑",
        "pos": "名词（阳性）"
      },
      {
        "pt": "nostalgia",
        "cn": "怀旧",
        "pos": "名词（阴性）"
      }
    ],
    "questions": [
      {
        "q": "O que é que a viagem de Vasco da Gama abriu em 1498?",
        "qCn": "1498年达·伽马的航行开辟了什么？",
        "opts": [
          {
            "pt": "Uma rota marítima direta para as especiarias",
            "cn": "直达香料的海上航线"
          },
          {
            "pt": "Uma estrada para Espanha",
            "cn": "通往西班牙的公路"
          },
          {
            "pt": "Um canal entre dois rios",
            "cn": "连接两条河的运河"
          },
          {
            "pt": "Uma rota aérea para a Índia",
            "cn": "通往印度的航线"
          }
        ],
        "ans": 0,
        "why": "abriu uma rota marítima direta para as especiarias orientais。"
      },
      {
        "q": "Qual é o lado sombrio dos Descobrimentos, segundo o texto?",
        "qCn": "据本文，大航海的阴暗面是什么？",
        "opts": [
          {
            "pt": "As tempestades no mar",
            "cn": "海上的风暴"
          },
          {
            "pt": "A escravatura, a violência e a exploração",
            "cn": "奴隶制、暴力和剥削"
          },
          {
            "pt": "A falta de mapas",
            "cn": "缺少地图"
          },
          {
            "pt": "O preço das especiarias",
            "cn": "香料的价格"
          }
        ],
        "ans": 1,
        "why": "esteve ligada à escravatura, à violência e à exploração de povos…"
      },
      {
        "q": "Como é que os historiadores contam hoje esta época?",
        "qCn": "如今历史学家如何讲述那个时代？",
        "opts": [
          {
            "pt": "Apenas com datas e nomes de reis",
            "cn": "只讲日期和国王名字"
          },
          {
            "pt": "Sem mencionar os monumentos",
            "cn": "不提纪念碑"
          },
          {
            "pt": "De forma mais completa, ouvindo os colonizados",
            "cn": "更完整地讲述，并倾听被殖民者的声音"
          },
          {
            "pt": "Como uma história de ficção",
            "cn": "当作虚构故事"
          }
        ],
        "ans": 2,
        "why": "contar esta época de forma mais completa, ouvindo também as vozes de quem foi colonizado。"
      }
    ]
  },
  {
    "id": "inteligencia-artificial",
    "level": "B2",
    "title": "A inteligência artificial no dia a dia",
    "titleCn": "日常生活中的人工智能",
    "theme": "🤖 科技",
    "sentences": [
      {
        "pt": "A inteligência artificial entrou no nosso quotidiano quase sem darmos por isso, através do telemóvel, do correio eletrónico e das redes sociais.",
        "cn": "人工智能几乎在我们不知不觉中进入了日常生活，通过手机、电子邮件和社交网络。",
        "para": 0
      },
      {
        "pt": "Hoje, programas capazes de escrever textos, traduzir línguas e criar imagens estão ao alcance de qualquer pessoa com ligação à internet.",
        "cn": "如今，能写文章、翻译语言、生成图像的程序，任何能上网的人都能使用。",
        "para": 0
      },
      {
        "pt": "Para quem aprende línguas, estas ferramentas oferecem uma ajuda preciosa: corrigem frases, explicam erros e permitem praticar conversação a qualquer hora.",
        "cn": "对语言学习者来说，这些工具提供了宝贵的帮助：纠正句子、解释错误、随时练习会话。",
        "para": 0
      },
      {
        "pt": "Nas empresas portuguesas, a automatização promete aumentar a produtividade e libertar os trabalhadores das tarefas mais repetitivas e aborrecidas.",
        "cn": "在葡萄牙企业中，自动化有望提高生产力，把员工从最重复乏味的任务中解放出来。",
        "para": 0
      },
      {
        "pt": "Nos hospitais, algoritmos ajudam já a detetar doenças em exames médicos com uma rapidez impossível para o olho humano.",
        "cn": "在医院里，算法已经能以人眼不可能达到的速度在医学检查中发现疾病。",
        "para": 0
      },
      {
        "pt": "No entanto, cada avanço traz também perguntas difíceis sobre emprego, privacidade e responsabilidade pelas decisões tomadas por máquinas.",
        "cn": "然而，每一次进步也带来关于就业、隐私以及机器决策责任的难题。",
        "para": 1
      },
      {
        "pt": "Se um programa comete um erro grave, quem deve responder por ele: quem o criou, quem o vendeu ou quem o usou?",
        "cn": "如果一个程序犯了严重错误，谁该负责：创造它的人、出售它的人，还是使用它的人？",
        "para": 1
      },
      {
        "pt": "Há ainda o risco de os sistemas aprenderem preconceitos a partir dos dados com que foram treinados.",
        "cn": "还有一种风险：系统从训练数据中学会偏见。",
        "para": 1
      },
      {
        "pt": "Por isso, a União Europeia aprovou regras para obrigar as empresas a explicar como os seus sistemas funcionam.",
        "cn": "因此，欧盟通过了规则，要求企业解释其系统如何运作。",
        "para": 1
      },
      {
        "pt": "Portugal, com universidades fortes na área da tecnologia, quer atrair investimento sem perder de vista os direitos dos cidadãos.",
        "cn": "葡萄牙拥有科技实力强的大学，希望在不忽视公民权利的前提下吸引投资。",
        "para": 1
      },
      {
        "pt": "Os especialistas insistem que a questão central não é a máquina em si, mas as escolhas humanas sobre o seu uso.",
        "cn": "专家坚持认为，核心问题不是机器本身，而是人类关于如何使用它的选择。",
        "para": 2
      },
      {
        "pt": "Tal como aconteceu com a eletricidade ou com a internet, teremos de aprender a conviver com esta nova ferramenta.",
        "cn": "就像电力或互联网出现时一样，我们将不得不学会与这一新工具共处。",
        "para": 2
      },
      {
        "pt": "O desafio é garantir que ela serve para alargar as capacidades das pessoas, e não para as substituir ou vigiar.",
        "cn": "挑战在于确保它用来拓展人的能力，而不是取代或监视人。",
        "para": 2
      },
      {
        "pt": "Quem aprender a usá-la com espírito crítico terá, provavelmente, uma vantagem clara no mundo do trabalho das próximas décadas.",
        "cn": "学会以批判精神使用它的人，很可能在未来几十年的职场中拥有明显优势。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "quotidiano",
        "cn": "日常生活；日常的",
        "pos": "名词/形容词"
      },
      {
        "pt": "ao alcance de",
        "cn": "在……可及范围内",
        "pos": "短语"
      },
      {
        "pt": "ferramenta",
        "cn": "工具",
        "pos": "名词（阴性）"
      },
      {
        "pt": "automatização",
        "cn": "自动化",
        "pos": "名词（阴性）"
      },
      {
        "pt": "produtividade",
        "cn": "生产力",
        "pos": "名词（阴性）"
      },
      {
        "pt": "algoritmo",
        "cn": "算法",
        "pos": "名词（阳性）"
      },
      {
        "pt": "detetar",
        "cn": "检测，发现",
        "pos": "动词"
      },
      {
        "pt": "privacidade",
        "cn": "隐私",
        "pos": "名词（阴性）"
      },
      {
        "pt": "preconceito",
        "cn": "偏见",
        "pos": "名词（阳性）"
      },
      {
        "pt": "espírito crítico",
        "cn": "批判精神",
        "pos": "名词短语"
      }
    ],
    "questions": [
      {
        "q": "Como é que a inteligência artificial ajuda quem aprende línguas?",
        "qCn": "人工智能如何帮助语言学习者？",
        "opts": [
          {
            "pt": "Faz os exames pelos alunos",
            "cn": "替学生考试"
          },
          {
            "pt": "Corrige frases, explica erros e permite praticar",
            "cn": "纠正句子、解释错误并可练习会话"
          },
          {
            "pt": "Traduz apenas livros antigos",
            "cn": "只翻译古书"
          },
          {
            "pt": "Substitui todos os professores",
            "cn": "取代所有老师"
          }
        ],
        "ans": 1,
        "why": "corrigem frases, explicam erros e permitem praticar conversação a qualquer hora。"
      },
      {
        "q": "Que risco é mencionado sobre os dados de treino?",
        "qCn": "文中提到训练数据有什么风险？",
        "opts": [
          {
            "pt": "Os sistemas aprendem preconceitos",
            "cn": "系统学会偏见"
          },
          {
            "pt": "Os dados desaparecem",
            "cn": "数据会消失"
          },
          {
            "pt": "Os programas ficam mais lentos",
            "cn": "程序变慢"
          },
          {
            "pt": "As empresas perdem dinheiro",
            "cn": "企业亏钱"
          }
        ],
        "ans": 0,
        "why": "o risco de os sistemas aprenderem preconceitos a partir dos dados com que foram treinados。"
      },
      {
        "q": "Segundo os especialistas, qual é a questão central?",
        "qCn": "据专家说，核心问题是什么？",
        "opts": [
          {
            "pt": "A velocidade das máquinas",
            "cn": "机器的速度"
          },
          {
            "pt": "O preço dos computadores",
            "cn": "电脑的价格"
          },
          {
            "pt": "As escolhas humanas sobre o uso da tecnologia",
            "cn": "人类关于如何使用技术的选择"
          },
          {
            "pt": "A falta de universidades",
            "cn": "缺少大学"
          }
        ],
        "ans": 2,
        "why": "a questão central não é a máquina em si, mas as escolhas humanas sobre o seu uso。"
      }
    ]
  },
  {
    "id": "fado",
    "level": "B2",
    "title": "O fado: a alma de Lisboa",
    "titleCn": "法朵：里斯本的灵魂",
    "theme": "🎤 文化音乐",
    "sentences": [
      {
        "pt": "Nas noites de Alfama, quando as luzes baixam e uma guitarra portuguesa começa a tocar, nasce o fado.",
        "cn": "在阿尔法马的夜晚，当灯光暗下来、葡萄牙吉他开始弹奏时，法朵便诞生了。",
        "para": 0
      },
      {
        "pt": "Esta música, reconhecida pela UNESCO como Património Cultural Imaterial, é talvez a expressão mais conhecida da alma lisboeta.",
        "cn": "这种被联合国教科文组织认定为非物质文化遗产的音乐，或许是里斯本灵魂最知名的表达。",
        "para": 0
      },
      {
        "pt": "A palavra «fado» vem do latim fatum, que significa destino, e esse destino costuma ser triste nas canções.",
        "cn": "“fado”一词源于拉丁语 fatum，意为命运，而歌曲中的命运往往是悲伤的。",
        "para": 0
      },
      {
        "pt": "Os fadistas cantam o amor perdido, a saudade de quem partiu e a vida dura dos bairros populares.",
        "cn": "法朵歌手唱失去的爱情、对离去之人的思念，以及平民街区的艰辛生活。",
        "para": 0
      },
      {
        "pt": "A saudade, aliás, é uma palavra difícil de traduzir, porque mistura falta, memória e um certo prazer na tristeza.",
        "cn": "顺便说，saudade 是一个难以翻译的词，因为它混合了缺失、记忆和某种悲伤中的慰藉。",
        "para": 0
      },
      {
        "pt": "Amália Rodrigues, a maior voz do fado no século vinte, levou esta música aos palcos de todo o mundo.",
        "cn": "阿玛利亚·罗德里格斯是20世纪法朵最伟大的声音，她把这种音乐带到了世界各地的舞台。",
        "para": 1
      },
      {
        "pt": "Com o seu xaile negro e a sua voz inconfundível, tornou-se um símbolo de Portugal dentro e fora do país.",
        "cn": "凭借黑色披肩和无可混淆的嗓音，她成为葡萄牙在国内外的一个象征。",
        "para": 1
      },
      {
        "pt": "Durante a ditadura, o fado foi por vezes usado pelo regime, mas também serviu para dizer, entre linhas, o que não podia ser dito.",
        "cn": "在独裁时期，法朵有时被政权利用，但它也用来在字里行间说出不能明说的话。",
        "para": 1
      },
      {
        "pt": "Hoje, uma nova geração de cantores mistura o fado com jazz, música eletrónica e outras influências contemporâneas.",
        "cn": "如今，新一代歌手把法朵与爵士、电子音乐和其他当代影响融合在一起。",
        "para": 1
      },
      {
        "pt": "Nas casas de fado, o público ouve em silêncio absoluto, porque o respeito pela voz faz parte da tradição.",
        "cn": "在法朵餐厅里，观众在绝对安静中聆听，因为尊重歌声是传统的一部分。",
        "para": 1
      },
      {
        "pt": "Quem assiste pela primeira vez estranha esse silêncio, mas depressa percebe que ele torna a emoção ainda mais intensa.",
        "cn": "第一次观看的人会对这种安静感到奇怪，但很快就会明白，它让情感更加强烈。",
        "para": 2
      },
      {
        "pt": "O fado não é apenas música para turistas: continua a ser uma forma de os portugueses falarem de si próprios.",
        "cn": "法朵不只是给游客听的音乐：它依然是葡萄牙人讲述自己的方式。",
        "para": 2
      },
      {
        "pt": "Talvez por isso, mesmo quem não entende todas as palavras sente que alguma coisa verdadeira está a ser cantada.",
        "cn": "也许正因如此，即使听不懂全部歌词的人，也能感到某种真实的东西正在被唱出来。",
        "para": 2
      },
      {
        "pt": "E é nessa verdade simples, sem artifícios, que reside a força que atravessa gerações e fronteiras.",
        "cn": "正是这种简单、不加修饰的真实，蕴含着跨越世代与国界的力量。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "guitarra portuguesa",
        "cn": "葡萄牙吉他",
        "pos": "名词短语"
      },
      {
        "pt": "imaterial",
        "cn": "非物质的",
        "pos": "形容词"
      },
      {
        "pt": "destino",
        "cn": "命运",
        "pos": "名词（阳性）"
      },
      {
        "pt": "fadista",
        "cn": "法朵歌手",
        "pos": "名词（阳/阴性）"
      },
      {
        "pt": "saudade",
        "cn": "思念，怀念（难以直译）",
        "pos": "名词（阴性）"
      },
      {
        "pt": "palco",
        "cn": "舞台",
        "pos": "名词（阳性）"
      },
      {
        "pt": "xaile",
        "cn": "披肩",
        "pos": "名词（阳性）"
      },
      {
        "pt": "ditadura",
        "cn": "独裁",
        "pos": "名词（阴性）"
      },
      {
        "pt": "regime",
        "cn": "政权，体制",
        "pos": "名词（阳性）"
      },
      {
        "pt": "artifício",
        "cn": "修饰，造作",
        "pos": "名词（阳性）"
      }
    ],
    "questions": [
      {
        "q": "O que significa a palavra latina fatum?",
        "qCn": "拉丁语 fatum 是什么意思？",
        "opts": [
          {
            "pt": "Amor",
            "cn": "爱情"
          },
          {
            "pt": "Destino",
            "cn": "命运"
          },
          {
            "pt": "Mar",
            "cn": "海洋"
          },
          {
            "pt": "Noite",
            "cn": "夜晚"
          }
        ],
        "ans": 1,
        "why": "vem do latim fatum, que significa destino（源于拉丁语 fatum，意为命运）。"
      },
      {
        "q": "Quem foi Amália Rodrigues?",
        "qCn": "阿玛利亚·罗德里格斯是谁？",
        "opts": [
          {
            "pt": "Uma pintora famosa",
            "cn": "一位著名画家"
          },
          {
            "pt": "A maior voz do fado no século vinte",
            "cn": "20世纪法朵最伟大的声音"
          },
          {
            "pt": "Uma rainha de Portugal",
            "cn": "葡萄牙的一位王后"
          },
          {
            "pt": "Uma escritora de romances",
            "cn": "一位小说作家"
          }
        ],
        "ans": 1,
        "why": "Amália Rodrigues, a maior voz do fado no século vinte…"
      },
      {
        "q": "Como é que o público ouve fado nas casas de fado?",
        "qCn": "在法朵餐厅里观众如何聆听？",
        "opts": [
          {
            "pt": "A conversar alto",
            "cn": "大声聊天"
          },
          {
            "pt": "A dançar entre as mesas",
            "cn": "在桌间跳舞"
          },
          {
            "pt": "Em silêncio absoluto",
            "cn": "在绝对安静中"
          },
          {
            "pt": "A cantar sempre junto",
            "cn": "总是跟着唱"
          }
        ],
        "ans": 2,
        "why": "o público ouve em silêncio absoluto, porque o respeito pela voz faz parte da tradição。"
      }
    ]
  },
  {
    "id": "lingua-portuguesa-mundo",
    "level": "C1",
    "title": "A língua portuguesa no mundo",
    "titleCn": "世界上的葡萄牙语",
    "theme": "🌍 文化语言",
    "sentences": [
      {
        "pt": "Com mais de duzentos e sessenta milhões de falantes, o português é hoje uma das línguas mais faladas do planeta, presente em quatro continentes.",
        "cn": "葡萄牙语拥有超过2.6亿使用者，是当今世界使用人数最多的语言之一，分布在四个大洲。",
        "para": 0
      },
      {
        "pt": "Esta dispersão resulta da expansão marítima dos séculos quinze e dezasseis, mas também das migrações e das histórias coloniais que lhe sucederam.",
        "cn": "这种分布源于15、16世纪的海上扩张，也源于其后的移民与殖民历史。",
        "para": 0
      },
      {
        "pt": "Atualmente, a esmagadora maioria dos falantes vive no Brasil, cuja variante difere da europeia na pronúncia, no vocabulário e em certas construções gramaticais.",
        "cn": "目前，绝大多数使用者生活在巴西，其变体在发音、词汇和某些语法结构上与欧洲变体不同。",
        "para": 0
      },
      {
        "pt": "Em Portugal, diz-se «comboio», «telemóvel» e «casa de banho»; no Brasil, prefere-se «trem», «celular» e «banheiro», embora a compreensão mútua se mantenha elevada.",
        "cn": "在葡萄牙人们说“火车”“手机”“卫生间”的欧葡说法；在巴西则偏好巴葡说法，尽管彼此理解度依然很高。",
        "para": 0
      },
      {
        "pt": "Nos países africanos de língua oficial portuguesa, como Angola, Moçambique e Cabo Verde, a língua convive diariamente com dezenas de línguas locais.",
        "cn": "在安哥拉、莫桑比克、佛得角等葡语官方语言的非洲国家，葡萄牙语每天与数十种本地语言共存。",
        "para": 0
      },
      {
        "pt": "Dessa convivência nascem variedades próprias, com ritmos, expressões e até estruturas que enriquecem o património comum da língua.",
        "cn": "这种共存催生了各具特色的变体，其节奏、表达乃至结构丰富了这门语言的共同遗产。",
        "para": 1
      },
      {
        "pt": "O Acordo Ortográfico de 1990 tentou aproximar as grafias dos vários países, mas continua a gerar debate aceso entre escritores e professores.",
        "cn": "1990年《正字法协议》试图拉近各国拼写，但至今仍在作家和教师之间引发激烈争论。",
        "para": 1
      },
      {
        "pt": "Os defensores argumentam que uma ortografia mais unificada facilita o ensino, a edição e a circulação internacional de livros e documentos.",
        "cn": "支持者认为，更统一的拼写有助于教学、出版以及书籍和文件的国际流通。",
        "para": 1
      },
      {
        "pt": "Os críticos, pelo contrário, receiam que se apaguem marcas identitárias e que a norma europeia fique subordinada ao peso demográfico brasileiro.",
        "cn": "相反，批评者担心身份标记被抹去，欧洲规范会屈从于巴西的人口分量。",
        "para": 1
      },
      {
        "pt": "Para além da ortografia, coloca-se a questão do prestígio: em muitos contextos internacionais, o português continua sub-representado na ciência e na tecnologia.",
        "cn": "除拼写之外，还有威望问题：在许多国际场合，葡萄牙语在科学和技术领域的代表性仍然不足。",
        "para": 1
      },
      {
        "pt": "Ainda assim, a música, a literatura e o cinema em português têm conquistado públicos novos, da Ásia à América do Norte.",
        "cn": "即便如此，葡语音乐、文学和电影已赢得从亚洲到北美的新观众。",
        "para": 1
      },
      {
        "pt": "Escritores como José Saramago, Mia Couto ou Conceição Evaristo mostram que a mesma língua pode acolher mundos muito diferentes.",
        "cn": "若泽·萨拉马戈、米亚·科托、康塞桑·埃瓦里斯托等作家表明，同一门语言可以容纳非常不同的世界。",
        "para": 2
      },
      {
        "pt": "Aprender português europeu, nesse contexto, é também aprender uma maneira particular de olhar para o Atlântico e para a história partilhada.",
        "cn": "在这一背景下，学习欧洲葡萄牙语，也是学习一种看待大西洋与共同历史的独特方式。",
        "para": 2
      },
      {
        "pt": "Quem domina as diferenças entre variantes não perde a sua identidade; ganha, antes, uma capacidade rara de circular entre culturas.",
        "cn": "掌握各变体差异的人不会失去自己的身份；相反，他获得了一种在文化间穿行的稀有能力。",
        "para": 2
      },
      {
        "pt": "Nas comunidades emigrantes espalhadas pela Europa e pela América, a língua é frequentemente o fio que mantém os filhos ligados à terra dos pais.",
        "cn": "在散布于欧洲和美洲的移民社区中，语言常常是维系子女与父母故土联系的那根线。",
        "para": 2
      },
      {
        "pt": "As escolas de português no estrangeiro, muitas delas mantidas por associações locais, desempenham por isso um papel que vai muito além da gramática.",
        "cn": "因此，海外的葡语学校——许多由当地协会维持——发挥着远超语法教学的作用。",
        "para": 2
      },
      {
        "pt": "No fundo, uma língua vive enquanto houver quem a fale, a escreva e a reinvente todos os dias, em qualquer lugar do mundo.",
        "cn": "归根结底，只要世界上任何地方还有人每天说它、写它、重新创造它，一门语言就活着。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "falante",
        "cn": "使用者，说话人",
        "pos": "名词（阳/阴性）"
      },
      {
        "pt": "dispersão",
        "cn": "分布，扩散",
        "pos": "名词（阴性）"
      },
      {
        "pt": "esmagadora maioria",
        "cn": "绝大多数",
        "pos": "名词短语"
      },
      {
        "pt": "variante",
        "cn": "变体",
        "pos": "名词（阴性）"
      },
      {
        "pt": "conviver",
        "cn": "共存",
        "pos": "动词"
      },
      {
        "pt": "grafia",
        "cn": "拼写，书写形式",
        "pos": "名词（阴性）"
      },
      {
        "pt": "ortografia",
        "cn": "正字法，拼写规范",
        "pos": "名词（阴性）"
      },
      {
        "pt": "subordinado",
        "cn": "从属的，屈从的",
        "pos": "形容词"
      },
      {
        "pt": "prestígio",
        "cn": "威望，声望",
        "pos": "名词（阳性）"
      },
      {
        "pt": "sub-representado",
        "cn": "代表性不足的",
        "pos": "形容词"
      },
      {
        "pt": "acolher",
        "cn": "容纳，接纳",
        "pos": "动词"
      },
      {
        "pt": "reinventar",
        "cn": "重新创造",
        "pos": "动词"
      }
    ],
    "questions": [
      {
        "q": "Onde vive a esmagadora maioria dos falantes de português?",
        "qCn": "绝大多数葡语使用者生活在哪里？",
        "opts": [
          {
            "pt": "Em Portugal",
            "cn": "在葡萄牙"
          },
          {
            "pt": "No Brasil",
            "cn": "在巴西"
          },
          {
            "pt": "Em Angola",
            "cn": "在安哥拉"
          },
          {
            "pt": "Em Cabo Verde",
            "cn": "在佛得角"
          }
        ],
        "ans": 1,
        "why": "a esmagadora maioria dos falantes vive no Brasil（绝大多数使用者生活在巴西）。"
      },
      {
        "q": "Qual é um argumento dos defensores do Acordo Ortográfico?",
        "qCn": "《正字法协议》支持者的一个论据是什么？",
        "opts": [
          {
            "pt": "Apaga as diferenças culturais",
            "cn": "抹去文化差异"
          },
          {
            "pt": "Facilita o ensino e a circulação de livros",
            "cn": "有助于教学和书籍流通"
          },
          {
            "pt": "Torna o português igual ao espanhol",
            "cn": "使葡语与西班牙语相同"
          },
          {
            "pt": "Proíbe as variantes africanas",
            "cn": "禁止非洲变体"
          }
        ],
        "ans": 1,
        "why": "uma ortografia mais unificada facilita o ensino, a edição e a circulação internacional de livros…"
      },
      {
        "q": "Segundo o texto, o que ganha quem domina as diferenças entre variantes?",
        "qCn": "据本文，掌握变体差异的人获得了什么？",
        "opts": [
          {
            "pt": "Um emprego garantido",
            "cn": "一份有保障的工作"
          },
          {
            "pt": "A capacidade de circular entre culturas",
            "cn": "在文化间穿行的能力"
          },
          {
            "pt": "O direito de mudar a ortografia",
            "cn": "改变拼写的权利"
          },
          {
            "pt": "Uma identidade nova",
            "cn": "一个新身份"
          }
        ],
        "ans": 1,
        "why": "ganha, antes, uma capacidade rara de circular entre culturas。"
      }
    ]
  },
  {
    "id": "clima-litoral",
    "level": "C1",
    "title": "Alterações climáticas e o litoral português",
    "titleCn": "气候变化与葡萄牙海岸",
    "theme": "🌡️ 自然环境",
    "sentences": [
      {
        "pt": "Portugal é um dos países europeus mais expostos aos efeitos das alterações climáticas, sobretudo devido à sua longa costa atlântica e ao clima mediterrânico.",
        "cn": "葡萄牙是受气候变化影响最严重的欧洲国家之一，主要是因为它漫长的大西洋海岸和地中海气候。",
        "para": 0
      },
      {
        "pt": "Nas últimas décadas, as ondas de calor tornaram-se mais frequentes e intensas, enquanto a precipitação se concentra em períodos curtos e violentos.",
        "cn": "近几十年，热浪变得更频繁、更强烈，而降水则集中在短暂而猛烈的时段。",
        "para": 0
      },
      {
        "pt": "No interior alentejano e transmontano, a seca prolongada ameaça a agricultura, esvazia barragens e acelera o abandono das aldeias mais isoladas.",
        "cn": "在阿连特茹和特拉斯-蒙特斯内陆，长期干旱威胁农业、使水库干涸，并加速最偏远村庄的废弃。",
        "para": 0
      },
      {
        "pt": "No litoral, pelo contrário, o problema é o avanço do mar, que corrói praias e põe em risco casas construídas demasiado perto da água.",
        "cn": "相反，在海岸，问题是海水进逼，它侵蚀海滩，并危及建得离水太近的房屋。",
        "para": 0
      },
      {
        "pt": "Localidades como a Costa da Caparica ou a Fuzeta vivem há anos entre a proteção das dunas e a pressão do turismo de verão.",
        "cn": "卡帕里卡海岸、富泽塔等地多年来在保护沙丘与夏季旅游压力之间艰难平衡。",
        "para": 0
      },
      {
        "pt": "Os cientistas alertam que, sem reduções rápidas das emissões, o nível médio do mar continuará a subir durante séculos.",
        "cn": "科学家警告说，如果不迅速减少排放，平均海平面将在几个世纪内持续上升。",
        "para": 0
      },
      {
        "pt": "Perante este cenário, as autarquias debatem soluções que vão da reposição de areia nas praias à retirada planeada de construções vulneráveis.",
        "cn": "面对这一局面，地方政府讨论的方案从海滩补沙到有计划地撤除脆弱建筑，不一而足。",
        "para": 1
      },
      {
        "pt": "Nenhuma destas opções é barata nem consensual, porque envolve interesses económicos, direitos de propriedade e memórias afetivas de gerações inteiras.",
        "cn": "这些选项没有一个便宜或能达成共识，因为它们涉及经济利益、产权和整代人的情感记忆。",
        "para": 1
      },
      {
        "pt": "Ao mesmo tempo, os incêndios florestais de grande dimensão, como os de 2017, revelaram fragilidades graves no ordenamento do território.",
        "cn": "与此同时，2017年那样的大规模森林火灾暴露了国土规划中的严重脆弱性。",
        "para": 1
      },
      {
        "pt": "A plantação extensiva de eucalipto, espécie de crescimento rápido mas muito inflamável, é apontada por muitos especialistas como parte do problema.",
        "cn": "大面积种植桉树——一种生长快但极易燃的树种——被许多专家指出是问题的一部分。",
        "para": 1
      },
      {
        "pt": "Em resposta, têm surgido projetos de reflorestação com espécies autóctones, mais resistentes ao fogo e melhores para a biodiversidade.",
        "cn": "作为回应，出现了用本地树种重新造林的项目，它们更耐火，也更有利于生物多样性。",
        "para": 1
      },
      {
        "pt": "Portugal comprometeu-se a atingir a neutralidade carbónica até 2050, apostando fortemente na energia solar, eólica e no hidrogénio verde.",
        "cn": "葡萄牙承诺到2050年实现碳中和，大力押注太阳能、风能和绿氢。",
        "para": 1
      },
      {
        "pt": "O país produz já, em muitos meses do ano, mais eletricidade renovável do que aquela que consome internamente.",
        "cn": "该国在一年中的许多月份，生产的可再生电力已经超过国内消费量。",
        "para": 2
      },
      {
        "pt": "Contudo, a transição energética exige redes mais inteligentes, armazenamento eficiente e uma participação ativa dos cidadãos nas decisões locais.",
        "cn": "然而，能源转型需要更智能的电网、高效的储能，以及公民积极参与地方决策。",
        "para": 2
      },
      {
        "pt": "A questão de fundo não é apenas técnica: é saber que paisagem, que economia e que modo de vida queremos legar a quem vier depois.",
        "cn": "根本问题不只是技术性的：而是我们想给后人留下什么样的风景、经济和生活方式。",
        "para": 2
      },
      {
        "pt": "As gerações mais jovens, que herdaram este problema sem o terem criado, são também as que mais exigem respostas rápidas e coerentes.",
        "cn": "年轻一代继承了这个问题却并非其制造者，他们也是最要求快速、连贯回应的人。",
        "para": 2
      },
      {
        "pt": "Escutá-las, sem demagogia nem pessimismo paralisante, talvez seja o primeiro passo para transformar a urgência climática numa oportunidade coletiva.",
        "cn": "倾听他们，不搞煽动、也不陷入令人瘫痪的悲观，或许是把气候紧迫性转化为集体机遇的第一步。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "exposto a",
        "cn": "暴露于，受……影响",
        "pos": "形容词短语"
      },
      {
        "pt": "onda de calor",
        "cn": "热浪",
        "pos": "名词短语"
      },
      {
        "pt": "precipitação",
        "cn": "降水",
        "pos": "名词（阴性）"
      },
      {
        "pt": "seca",
        "cn": "干旱",
        "pos": "名词（阴性）"
      },
      {
        "pt": "barragem",
        "cn": "水坝，水库",
        "pos": "名词（阴性）"
      },
      {
        "pt": "corroer",
        "cn": "侵蚀",
        "pos": "动词"
      },
      {
        "pt": "duna",
        "cn": "沙丘",
        "pos": "名词（阴性）"
      },
      {
        "pt": "emissão",
        "cn": "排放",
        "pos": "名词（阴性）"
      },
      {
        "pt": "autarquia",
        "cn": "地方政府，市政当局",
        "pos": "名词（阴性）"
      },
      {
        "pt": "consensual",
        "cn": "达成共识的",
        "pos": "形容词"
      },
      {
        "pt": "inflamável",
        "cn": "易燃的",
        "pos": "形容词"
      },
      {
        "pt": "neutralidade carbónica",
        "cn": "碳中和",
        "pos": "名词短语"
      }
    ],
    "questions": [
      {
        "q": "Porque é que Portugal está tão exposto às alterações climáticas?",
        "qCn": "葡萄牙为什么如此易受气候变化影响？",
        "opts": [
          {
            "pt": "Por causa da longa costa atlântica e do clima mediterrânico",
            "cn": "因为漫长的大西洋海岸和地中海气候"
          },
          {
            "pt": "Porque não tem rios",
            "cn": "因为它没有河流"
          },
          {
            "pt": "Porque fica no norte da Europa",
            "cn": "因为它位于北欧"
          },
          {
            "pt": "Porque não produz energia renovável",
            "cn": "因为它不生产可再生能源"
          }
        ],
        "ans": 0,
        "why": "devido à sua longa costa atlântica e ao clima mediterrânico。"
      },
      {
        "q": "Qual é o problema principal no litoral, segundo o texto?",
        "qCn": "据本文，海岸的主要问题是什么？",
        "opts": [
          {
            "pt": "A falta de turistas",
            "cn": "缺少游客"
          },
          {
            "pt": "O avanço do mar que corrói as praias",
            "cn": "海水进逼侵蚀海滩"
          },
          {
            "pt": "O excesso de dunas",
            "cn": "沙丘过多"
          },
          {
            "pt": "A água demasiado fria",
            "cn": "海水太冷"
          }
        ],
        "ans": 1,
        "why": "o problema é o avanço do mar, que corrói praias…"
      },
      {
        "q": "Que compromisso assumiu Portugal para 2050?",
        "qCn": "葡萄牙为2050年作出了什么承诺？",
        "opts": [
          {
            "pt": "Fechar todas as praias",
            "cn": "关闭所有海滩"
          },
          {
            "pt": "Plantar apenas eucaliptos",
            "cn": "只种桉树"
          },
          {
            "pt": "Atingir a neutralidade carbónica",
            "cn": "实现碳中和"
          },
          {
            "pt": "Proibir o turismo de verão",
            "cn": "禁止夏季旅游"
          }
        ],
        "ans": 2,
        "why": "comprometeu-se a atingir a neutralidade carbónica até 2050。"
      }
    ]
  },
  {
    "id": "democracia-25-abril",
    "level": "C1",
    "title": "A democracia depois do 25 de Abril",
    "titleCn": "“四·二五”之后的民主",
    "theme": "🕊️ 历史社会",
    "sentences": [
      {
        "pt": "Na madrugada de 25 de abril de 1974, um grupo de jovens oficiais pôs fim a quase meio século de ditadura em Portugal.",
        "cn": "1974年4月25日凌晨，一群年轻军官结束了葡萄牙近半个世纪的独裁统治。",
        "para": 0
      },
      {
        "pt": "A operação militar, conhecida como Revolução dos Cravos, decorreu quase sem derramamento de sangue, algo raro na história das revoluções.",
        "cn": "这次被称为“康乃馨革命”的军事行动几乎没有流血，这在革命史上十分罕见。",
        "para": 0
      },
      {
        "pt": "Os cravos vermelhos colocados nos canos das espingardas tornaram-se o símbolo de uma mudança que o país desejava há muito tempo.",
        "cn": "插在枪管上的红康乃馨，成为这个国家渴望已久的变革的象征。",
        "para": 0
      },
      {
        "pt": "Durante o regime anterior, a censura controlava jornais, livros e canções, e a polícia política perseguia quem ousava discordar.",
        "cn": "在先前的政权下，审查控制着报纸、书籍和歌曲，政治警察迫害敢于表达异议的人。",
        "para": 0
      },
      {
        "pt": "Milhares de portugueses tinham emigrado para fugir à pobreza ou às guerras coloniais em África, que consumiam vidas e recursos.",
        "cn": "成千上万的葡萄牙人曾移民，以逃离贫困或非洲的殖民战争，那些战争消耗着生命和资源。",
        "para": 0
      },
      {
        "pt": "Com a liberdade, regressaram os exilados, formaram-se partidos e realizaram-se as primeiras eleições livres, com uma participação popular extraordinária.",
        "cn": "随着自由到来，流亡者归来，政党成立，首次自由选举举行，民众参与度非同寻常。",
        "para": 0
      },
      {
        "pt": "O período que se seguiu, porém, foi tudo menos tranquilo: nacionalizações, ocupações de terras e tensões políticas marcaram os anos de 1975 e 1976.",
        "cn": "然而，随后的时期绝不平静：国有化、占领土地和政治紧张标志着1975和1976年。",
        "para": 1
      },
      {
        "pt": "A descolonização, feita à pressa, trouxe de volta centenas de milhares de retornados, que tiveram de reconstruir a vida do zero.",
        "cn": "仓促进行的非殖民化带回了数十万“归国者”，他们不得不从零重建生活。",
        "para": 1
      },
      {
        "pt": "Apesar das dificuldades, a Constituição de 1976 consagrou direitos fundamentais, o serviço nacional de saúde e a educação pública universal.",
        "cn": "尽管困难重重，1976年宪法确立了基本权利、国家医疗服务和全民公共教育。",
        "para": 1
      },
      {
        "pt": "A liberdade de imprensa, conquistada nesses dias, permitiu que temas antes proibidos passassem a ser debatidos abertamente na praça pública.",
        "cn": "在那些日子里赢得的新闻自由，使先前被禁的话题得以在公共广场上公开讨论。",
        "para": 1
      },
      {
        "pt": "Nas décadas seguintes, a adesão à Comunidade Europeia, em 1986, modernizou infraestruturas, estradas, universidades e hábitos de consumo.",
        "cn": "在随后的几十年里，1986年加入欧洲共同体使基础设施、道路、大学和消费习惯现代化。",
        "para": 1
      },
      {
        "pt": "Nem tudo, contudo, correu bem: a corrupção, a desigualdade e a emigração dos jovens continuam a alimentar o desencanto com a política.",
        "cn": "然而，并非一切顺利：腐败、不平等和年轻人移民仍在滋长对政治的失望。",
        "para": 1
      },
      {
        "pt": "Ainda assim, os portugueses celebram o 25 de Abril todos os anos, com desfiles, concertos e cravos nas ruas de Lisboa.",
        "cn": "即便如此，葡萄牙人每年都庆祝“四·二五”，在里斯本街头游行、举办音乐会、献上康乃馨。",
        "para": 2
      },
      {
        "pt": "Para as gerações que nasceram já em democracia, a liberdade pode parecer um dado adquirido, quase natural e irreversível.",
        "cn": "对生于民主时代的世代来说，自由可能显得理所当然，几乎自然而不可逆转。",
        "para": 2
      },
      {
        "pt": "A história europeia recente mostra, no entanto, que os direitos conquistados precisam de ser defendidos e renovados por cada geração.",
        "cn": "然而，欧洲近年的历史表明，已赢得的权利需要每一代人去捍卫和更新。",
        "para": 2
      },
      {
        "pt": "E nas escolas, gerações de alunos aprendem hoje a história do regime e da revolução, para que a memória não se perca.",
        "cn": "在学校里，一代代学生如今学习那个政权与革命的历史，以免记忆消逝。",
        "para": 2
      },
      {
        "pt": "Lembrar o passado não é um exercício de nostalgia: é uma forma de compreender o presente e de escolher, conscientemente, o futuro.",
        "cn": "铭记过去不是怀旧练习：它是一种理解现在、并自觉选择未来的方式。",
        "para": 2
      }
    ],
    "vocab": [
      {
        "pt": "madrugada",
        "cn": "凌晨",
        "pos": "名词（阴性）"
      },
      {
        "pt": "oficial",
        "cn": "军官",
        "pos": "名词（阳/阴性）"
      },
      {
        "pt": "cravo",
        "cn": "康乃馨",
        "pos": "名词（阳性）"
      },
      {
        "pt": "derramamento de sangue",
        "cn": "流血",
        "pos": "名词短语"
      },
      {
        "pt": "censura",
        "cn": "审查制度",
        "pos": "名词（阴性）"
      },
      {
        "pt": "exilado",
        "cn": "流亡者",
        "pos": "名词（阳性）"
      },
      {
        "pt": "nacionalização",
        "cn": "国有化",
        "pos": "名词（阴性）"
      },
      {
        "pt": "descolonização",
        "cn": "非殖民化",
        "pos": "名词（阴性）"
      },
      {
        "pt": "retornado",
        "cn": "（殖民地）归国者",
        "pos": "名词（阳性）"
      },
      {
        "pt": "consagrar",
        "cn": "确立，载入",
        "pos": "动词"
      },
      {
        "pt": "adesão",
        "cn": "加入",
        "pos": "名词（阴性）"
      },
      {
        "pt": "desencanto",
        "cn": "失望，幻灭",
        "pos": "名词（阳性）"
      }
    ],
    "questions": [
      {
        "q": "Porque é que a Revolução dos Cravos é considerada rara?",
        "qCn": "为什么“康乃馨革命”被认为罕见？",
        "opts": [
          {
            "pt": "Durou muitos anos",
            "cn": "持续了很多年"
          },
          {
            "pt": "Decorrer quase sem derramamento de sangue",
            "cn": "几乎没有流血"
          },
          {
            "pt": "Foi liderada por reis",
            "cn": "由国王领导"
          },
          {
            "pt": "Aconteceu no inverno",
            "cn": "发生在冬天"
          }
        ],
        "ans": 1,
        "why": "decorreu quase sem derramamento de sangue, algo raro na história das revoluções。"
      },
      {
        "q": "O que é que a Constituição de 1976 consagrou?",
        "qCn": "1976年宪法确立了什么？",
        "opts": [
          {
            "pt": "A censura aos jornais",
            "cn": "对报纸的审查"
          },
          {
            "pt": "O serviço militar obrigatório para todos",
            "cn": "全民义务兵役"
          },
          {
            "pt": "Direitos fundamentais, saúde e educação pública",
            "cn": "基本权利、医疗和公共教育"
          },
          {
            "pt": "A proibição de partidos",
            "cn": "禁止政党"
          }
        ],
        "ans": 2,
        "why": "consagrou direitos fundamentais, o serviço nacional de saúde e a educação pública universal。"
      },
      {
        "q": "Segundo o texto, para que serve lembrar o passado?",
        "qCn": "据本文，铭记过去有什么用？",
        "opts": [
          {
            "pt": "Para sentir nostalgia",
            "cn": "为了怀旧"
          },
          {
            "pt": "Para compreender o presente e escolher o futuro",
            "cn": "为了理解现在并选择未来"
          },
          {
            "pt": "Para esquecer os erros",
            "cn": "为了忘记错误"
          },
          {
            "pt": "Para celebrar festas maiores",
            "cn": "为了举办更大的庆典"
          }
        ],
        "ans": 1,
        "why": "é uma forma de compreender o presente e de escolher, conscientemente, o futuro。"
      }
    ]
  }
];

const LEVELS = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1'];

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
  const order = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
  const list = TEXTS.filter((t) => levelFilter === '全部' || t.level === levelFilter)
    .slice().sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9));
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
                  ${esc(t.theme)} · 约 ${t.sentences.reduce((n, s) => n + s.pt.split(/\s+/).length, 0)} 词 · ${t.sentences.length} 句 · 生词 ${t.vocab.length} 个 · 理解题 ${t.questions.length} 道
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
          <div style="display:flex;gap:8px;align-items:flex-start;${i ? (((s.para ?? Math.floor(i / 4)) !== (t.sentences[i - 1].para ?? Math.floor((i - 1) / 4))) ? 'margin-top:22px;padding-top:18px;border-top:2px solid var(--c-border)' : 'margin-top:14px;padding-top:14px;border-top:1px solid var(--c-border)') : ''}">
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
                ${v.pos ? `<span class="pv-tag" style="margin-left:8px">${esc(v.pos)}</span>` : ''}<span style="color:var(--c-ink-secondary);font-size:14px;margin-left:8px">${esc(v.cn)}</span>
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
                  ${'ABCD'[oi]}. ${esc(o.pt)} <span style="color:var(--c-muted);font-size:13px">（${esc(o.cn)}）</span>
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
