// pages/grammar-system.js — 语法体系地图（A1→C2 六阶段）
// 每阶段 6-8 个核心语法点：名称 + 一句话说明 + 例句（葡语/中文双行），
// 标注阶段内学习顺序与前置关系，点击语法点展开详情。
// 底部入口链到现有 /grammar 语法练习与 /conj 动词变位。

import { router } from '../router.js?v=47';

// 数据字段：name 名称 / desc 一句话说明 / pt 例句葡语 / cn 例句中文
//          detail 展开详情 / pre 前置（先掌握什么）
const STAGES = [
  {
    level: 'A1', title: '入门', goal: '能自我介绍、点餐购物、问路问价',
    pre: '无前置，从这里开始',
    points: [
      { name: '名词阴阳性与复数', desc: '每个名词分阳性/阴性，形容词和冠词都要跟着变。',
        pt: 'Os livros estão na mesa.', cn: '书在桌子上。',
        detail: '-o 结尾多为阳性（o livro），-a 结尾多为阴性（a casa）；复数加 -s/-es，-ão 结尾常变 -ões（limão→limões）。先记词时连冠词一起记。',
        pre: '无' },
      { name: '定冠词与不定冠词', desc: 'o/a/os/as 是“这个/这些”，um/uma 是“一个”。',
        pt: 'Vou à praia.', cn: '我去海滩。',
        detail: '定冠词使用频率远高于英语：泛指也常用（Gosto de café 不用，但 O café está quente 要用）。注意 a + a = à（去+海滩）。',
        pre: '名词阴阳性' },
      { name: 'ser 与 estar', desc: 'ser 说本质/身份，estar 说状态/位置。',
        pt: 'Ela é médica, mas hoje está cansada.', cn: '她是医生，但今天很累。',
        detail: 'ser：职业、国籍、性格、时间；estar：情绪、身体状态、位置、进行时。欧葡口语里 estar 的变位（estou/estás/está）必须滚瓜烂熟。',
        pre: '人称代词 eu/tu/ele…' },
      { name: '现在时规则变位', desc: '-ar/-er/-ir 三类动词的现在时词尾规律。',
        pt: 'Eu falo português todos os dias.', cn: '我每天说葡语。',
        detail: '-ar：falo/falas/fala/falamos/falam；-er：como/comes/come…；-ir：parto/partes/parte…。欧葡日常以 tu 为主，você 多用于正式场合。',
        pre: 'ser 与 estar' },
      { name: '高频不规则动词', desc: 'ter/ir/vir/fazer/querer/poder 撑起日常一半句子。',
        pt: 'Tenho de ir agora.', cn: '我现在得走了。',
        detail: 'ter de + 不定式 = 必须（欧葡用 ter de，巴葡多用 ter que）。这批动词变位不规则，靠整表背 + 在变位页反复查。',
        pre: '现在时规则变位' },
      { name: '疑问句与疑问词', desc: 'onde/quando/quanto/porquê + 语调上扬即可提问。',
        pt: 'Quanto custa isto?', cn: '这个多少钱？',
        detail: '葡语疑问句语序基本不变，靠疑问词和语调。porquê（为什么，句首）与 porque（因为）别混。',
        pre: '现在时变位' },
      { name: '介词与缩合入门', desc: 'de/em/a 与冠词强制缩合：do/da/no/na/ao/à。',
        pt: 'Moro em Lisboa, perto do rio.', cn: '我住在里斯本，靠近河边。',
        detail: 'de+o=do、em+a=na、a+o=ao、por+o=pelo。缩合不是可选的，写成 de o 是错的。这是葡语最标志性的规则之一。',
        pre: '定冠词' },
    ],
  },
  {
    level: 'A2', title: '基础', goal: '能讲过去的事、做简单计划、日常办事',
    pre: 'A1 现在时与缩合熟练',
    points: [
      { name: '简单过去时 Pretérito Perfeito', desc: '过去一次性完成并结束的动作。',
        pt: 'Ontem fui ao mercado e comprei peixe.', cn: '昨天我去了市场，买了鱼。',
        detail: '规则词尾：falei/falaste/falou…；高频不规则：fui（ir/ser）、tive、fiz、disse、vi。讲故事、说经历的主力时态。',
        pre: 'A1 现在时' },
      { name: '过去未完成时 Imperfeito', desc: '过去的习惯、背景和持续状态。',
        pt: 'Quando era criança, vivia no campo.', cn: '小时候，我住在乡下。',
        detail: '词尾：falava/falavas/falava…、comia…。只有 ser/ter/vir 三个不规则（era/tinha/vinha），非常友好。',
        pre: '简单过去时' },
      { name: 'Perfeito 与 Imperfeito 对比', desc: '背景用未完成，突发事件用完成时打断它。',
        pt: 'Estava a dormir quando o telefone tocou.', cn: '电话响的时候，我正在睡觉。',
        detail: '欧葡进行时是 estar a + 不定式（estava a dormir），巴葡才是 estava dormindo——这是欧葡/巴葡最显眼的差别之一。',
        pre: '两个过去时' },
      { name: '将来表达', desc: 'ir + 不定式说近未来，简单将来时说正式/远期。',
        pt: 'Amanhã vou visitar os meus pais.', cn: '明天我要去看我的父母。',
        detail: '口语几乎全用 ir + 不定式；将来时（falarei）多见于书面、天气预报和推测（Serão três horas. 应该是三点吧）。',
        pre: 'ir 的现在时' },
      { name: '宾语代词与代词位置入门', desc: 'me/te/o/a/lhe 默认后置连字符：Vejo-te。',
        pt: 'Não o conheço.', cn: '我不认识他。',
        detail: '欧葡默认 ênclise（代词贴在动词后：Vejo-te amanhã 明天见你）；但否定词 não 等会把代词“吸”到前面（próclise）。这是欧葡语法的核心难点，B2 系统学。',
        pre: '现在时、否定句' },
      { name: '比较级与最高级', desc: 'mais…do que 比较，o mais… 最高级。',
        pt: 'Este café é melhor do que o outro.', cn: '这杯咖啡比那杯好。',
        detail: '不规则比较级：bom→melhor、mau→pior、grande→maior、pequeno→menor。最高级：o melhor café da cidade 城里最好的咖啡。',
        pre: '形容词性数一致' },
      { name: '命令式入门', desc: 'tu 的肯定命令用现在时第三人称形，代词后置。',
        pt: 'Senta-te aqui, por favor.', cn: '请坐这儿。',
        detail: 'fala! come! parte!；否定命令改用虚拟式（Não fales!），A2 先认肯定形，B1 学虚拟式后再补全。',
        pre: '现在时、宾语代词' },
    ],
  },
  {
    level: 'B1', title: '进阶', goal: '能表达愿望建议、讲经历、应付工作生活场景',
    pre: 'A2 过去时与代词位置入门',
    points: [
      { name: '虚拟式现在时 Conjuntivo Presente', desc: '希望、建议、情感之后 que 从句用虚拟式。',
        pt: 'Espero que tenhas um bom dia.', cn: '祝你有个美好的一天。',
        detail: '构成：现在时 eu 形去 -o 换词尾（falo→fale，como→coma）。触发词：espero que、quero que、é importante que、talvez。葡语虚拟式比英语发达得多，是 B1 的分水岭。',
        pre: '现在时 eu 形' },
      { name: '条件式 Condicional', desc: '“会/想要”的礼貌与假设语气。',
        pt: 'Gostaria de um café, por favor.', cn: '我想要一杯咖啡，谢谢。',
        detail: '不定式 + -ia（falaria/comeria）。gostaria de、poderia 是日常礼貌用语；口语里也常被 imperfeito 替代（Queria um café）。',
        pre: '不定式概念' },
      { name: '人称不定式 Infinitivo Pessoal', desc: '葡语独有：不定式也能带人称词尾。',
        pt: 'Saí cedo para não chegarmos atrasados.', cn: '我早早出门，免得我们迟到。',
        detail: 'para + 人称不定式（chegarmos = 我们到）明确动作主体。英语/西班牙语都没有这个形式，是欧葡书面与口语的高频标志。',
        pre: '介词 para、动词人称' },
      { name: '复合过去时 Perfeito Composto', desc: 'ter + 过去分词，表示持续到现在/反复发生。',
        pt: 'Tenho trabalhado muito ultimamente.', cn: '我最近一直在努力工作。',
        detail: '注意与英语现在完成时不同：葡语它强调“最近一直/反复”，单次已完成事件仍用简单过去时（Ontem trabalhei）。',
        pre: '过去分词、ter' },
      { name: '被动语态', desc: 'ser + 分词，或 -se 无人称被动。',
        pt: 'Fala-se português em Portugal.', cn: '葡萄牙说葡语。',
        detail: 'A carta foi escrita ontem.（信昨天写好了）分词与主语性数一致；-se 形式在告示、说明里极常见（Vende-se 出售、Aluga-se 出租）。',
        pre: '过去分词、ser' },
      { name: '关系代词', desc: 'que/quem/onde/cujo 连接定语从句。',
        pt: 'O livro que estou a ler é muito bom.', cn: '我正在读的这本书很好。',
        detail: 'que 最万能；介词后用 quem（a pessoa com quem falei）；cujo（其…的）书面语常用，口语多回避。',
        pre: '复合句意识' },
      { name: '进行时与副动词', desc: '欧葡进行时 estar a + 不定式，gerúndio 表方式。',
        pt: 'Estou a estudar português.', cn: '我正在学葡语。',
        detail: 'gerúndio（falando/comendo）在欧葡主要表方式/伴随：Saiu correndo.（他跑着出去了）。进行时别用巴葡式 estou estudando。',
        pre: 'estar、A2 进行时' },
    ],
  },
  {
    level: 'B2', title: '中高阶', goal: '能假设推理、转述他人、讨论抽象话题',
    pre: 'B1 虚拟式现在时与条件式',
    points: [
      { name: '虚拟式过去未完成时', desc: 'se + 虚拟式未完成，谈与现在相反的假设。',
        pt: 'Se eu tivesse tempo, viajava mais.', cn: '如果我有时间，我会多去旅行。',
        detail: '构成：简单过去时第三人称复数去 -ram 加 -sse（falaram→falasse，tiveram→tivesse）。结果句欧葡口语常用 imperfeito（viajava）代替条件式（viajaria）。',
        pre: '简单过去时、条件式' },
      { name: '虚拟式将来时 Conjuntivo Futuro', desc: 'quando/se 引导的将来从句专用形式。',
        pt: 'Quando chegares a casa, liga-me.', cn: '你到家时，给我打电话。',
        detail: '构成与人称不定式几乎同形（chegares），不规则动词才显形（se eu tiver、quando fores）。西班牙语已基本淘汰此形式，葡语仍是日常刚需。',
        pre: '人称不定式' },
      { name: '条件句三型总览', desc: '真实、假设、不可能——三种 se 句式对应三套时态。',
        pt: 'Se soubesse, tinha-te dito.', cn: '如果我当时知道，就会告诉你了。',
        detail: '真实：Se chover, fico em casa（虚拟将来）；假设：Se tivesse tempo, viajava；不可能：Se tivesse sabido, tinha dito（虚拟复合+条件复合）。',
        pre: '虚拟式未完成/将来' },
      { name: '代词位置系统 ênclise/próclise', desc: '默认后置；否定、疑问词、某些副词触发前置。',
        pt: 'Nunca te vi aqui.', cn: '我从没在这里见过你。',
        detail: '触发 próclise 的词：não、nunca、já、também、疑问词、que、todos 等。欧葡口语对这条规则执行得很严格，是听起来“像母语者”的关键。',
        pre: 'A2 宾语代词' },
      { name: '双宾语代词缩合', desc: '间接+直接宾语合并：me+o=mo，lhe+o=lho。',
        pt: 'Ele deu-mo ontem.', cn: '他昨天把那个给了我。',
        detail: 'mo/to/lho/no-lo 等一整套；动词以 -r/-s/-z 结尾时 o/a 变 lo/la（fazê-lo 做它）。书面与正式口语常见，日常也常拆开说。',
        pre: '宾语代词、代词位置' },
      { name: '间接引语', desc: '转述时时态后移、代词与时间词相应转换。',
        pt: 'Ele disse que estava cansado.', cn: '他说他累了。',
        detail: '现在→未完成、过去→过去完成、将来→条件式；命令转述用虚拟式（Pediu que eu saísse 他请我出去）。',
        pre: '各时态、虚拟式' },
      { name: '人称不定式进阶', desc: '主语明确或与主句不同时，介词后用带人称的不定式。',
        pt: 'É melhor sairmos agora.', cn: '我们最好现在出发。',
        detail: 'É melhor + 人称不定式、antes de saíres（在你离开之前）、sem sabermos（在我们不知道的情况下）。用得好立刻显高级。',
        pre: 'B1 人称不定式' },
      { name: '动词介词搭配 regência', desc: '动词后面跟哪个介词是固定的，要整块记。',
        pt: 'Penso muito em ti.', cn: '我经常想你。',
        detail: 'gostar de、precisar de、pensar em、sonhar com、depender de、lembrar-se de。搭配错介词是中级学习者最常见的“外国腔”来源。',
        pre: '介词缩合' },
    ],
  },
  {
    level: 'C1', title: '高级', goal: '能读懂正式文本、精确表达细微差别',
    pre: 'B2 虚拟式与代词位置系统',
    points: [
      { name: '虚拟式复合时态', desc: '谈过去的不确定/遗憾：tenha feito、tivesse feito。',
        pt: 'Duvido que ele tenha chegado.', cn: '我怀疑他已经到了。',
        detail: '虚拟现在完成（tenha + 分词）表对过去的怀疑/情感；虚拟过去完成（tivesse + 分词）用于不可能条件句：Se tivesses estudado, terias passado.（要是你当时学了，就会通过了。）',
        pre: '虚拟式、过去分词' },
      { name: '过去完成时 Mais-que-Perfeito', desc: '“过去的过去”：tinha + 分词。',
        pt: 'Quando cheguei, ele já tinha saído.', cn: '我到的时候，他已经走了。',
        detail: '复合形 tinha saído 是日常主力；简单形 saíra 只见于文学书面。间接引语和条件句里高频出现。',
        pre: '过去时系统' },
      { name: '中置代词 mesóclise', desc: '将来时/条件式中代词嵌进动词中间。',
        pt: 'Dar-te-ei a resposta amanhã.', cn: '明天我给你答复。',
        detail: 'dar + te + ei；不规则动词词干变化：fá-lo-ia（我会做它）。正式书面语标志，口语通常改说 Vou dar-te… 绕开。',
        pre: '将来时/条件式、代词位置' },
      { name: '人称不定式 vs 虚拟式选择', desc: '同主语倾向不定式，异主语用 que + 虚拟式。',
        pt: 'Pedi-lhe para sair. / Pedi que ele saísse.', cn: '我请他离开。/ 我请求他离开。（两种结构）',
        detail: 'para + 人称不定式简洁直接；que + 虚拟式更正式。能自由切换是 C1 写作流畅度的分水岭。',
        pre: '人称不定式、虚拟式' },
      { name: '分词/副动词缩减从句', desc: '用分词短语压缩句子，书面语高级感来源。',
        pt: 'Terminado o trabalho, fomos para casa.', cn: '工作结束后，我们回家了。',
        detail: '分词短语（Terminado o trabalho）、副动词短语（Chegando a casa, liguei-te）。新闻与正式写作大量使用。',
        pre: '分词、gerúndio' },
      { name: '强调结构 clivadas', desc: 'é que / ser…que 把焦点推到台前。',
        pt: 'Foi ele que me ajudou.', cn: '是他帮了我。',
        detail: 'O que eu quero é descansar.（我想要的是休息。）欧葡口语里 é que 无处不在：Onde é que moras?（你住哪儿？）',
        pre: '关系代词、ser' },
      { name: '介词搭配精细化', desc: 'apesar de、perante、em vez de 等正式介词短语。',
        pt: 'Apesar do cansaço, continuou a trabalhar.', cn: '尽管很累，他继续工作。',
        detail: 'apesar de + 名词/人称不定式（apesar de estar cansado）；continuar a + 不定式是欧葡形式。正式表达靠这类短语拉开差距。',
        pre: 'regência、缩合' },
    ],
  },
  {
    level: 'C2', title: '精通', goal: '接近母语者：语域、文体、言外之意全拿捏',
    pre: 'C1 全部时态与代词系统',
    points: [
      { name: '虚拟式语义全图', desc: '情感、评价、让步、目的——虚拟式的全部触发域。',
        pt: 'Embora esteja cansado, vou contigo.', cn: '虽然很累，我还是跟你去。',
        detail: 'embora/por mais que（让步）、para que（目的）、antes que（在…之前）、a menos que（除非）。C2 的标志是触发词一出现，虚拟式自动跟上。',
        pre: '虚拟式各时态' },
      { name: '推测将来时与新闻条件式', desc: '用将来/条件式表达“据信、想必”。',
        pt: 'O suspeito terá fugido durante a noite.', cn: '嫌疑人据信在夜间逃走了。',
        detail: 'terá fugido 不是将来而是推测；新闻里 O ministro teria dito… 表示未经证实的消息。读懂葡语新闻的必备语感。',
        pre: '将来时、条件式复合' },
      { name: '代词位置的语体变体', desc: '规范 ênclise 与口语实际用法之间的分寸。',
        pt: 'Já te tinha dito isso.', cn: '我早就跟你说过这个了。',
        detail: 'já 触发 próclise 是铁律；句首绝不放代词（Te vejo 是巴葡腔）。欧葡母语者的代词位置几乎不出错，这是口音之外最大的身份标记。',
        pre: '代词位置系统、mesóclise' },
      { name: '篇章连接词', desc: 'contudo、todavia、por conseguinte 织起正式论述。',
        pt: 'O plano era bom; contudo, faltava tempo.', cn: '计划不错；然而，时间不够。',
        detail: '转折 contudo/todavia/no entanto、递进 além disso、因果 por conseguinte/assim sendo。C2 写作与演讲的骨架。',
        pre: '复合句' },
      { name: '名词化与正式语体', desc: '把动词变名词，句子立刻变“公文体”。',
        pt: 'A implementação do projeto demorou meses.', cn: '该项目的实施花了数月。',
        detail: 'implementar→a implementação、decidir→a decisão。学术、法律、行政文本的核心手法，阅读时要能反向拆解。',
        pre: '构词法意识' },
      { name: '固定搭配与习语', desc: 'dar-se conta de、ter em conta、fazer falta 整块记。',
        pt: 'Dei-me conta do erro demasiado tarde.', cn: '我太晚才意识到这个错误。',
        detail: '搭配不可直译：fazer falta（被想念/缺少）、ter saudades de（思念）。母语者的流利感大半来自搭配储备。',
        pre: 'regência' },
      { name: '语域与称呼系统', desc: 'tu/você/o senhor 的选择，以及欧葡/巴葡变体意识。',
        pt: 'O senhor pode ajudar-me?', cn: '先生，您能帮我吗？',
        detail: '对陌生长辈用 o senhor/a senhora + 第三人称；você 在欧葡偏正式甚至疏远。能按场合切换语域，才算真正“日常流利”。',
        pre: '人称与变位全系统' },
    ],
  },
];

let openKey = null; // 当前展开的语法点 "A1-0"

export function render() {
  openKey = null;
  const total = STAGES.reduce((n, s) => n + s.points.length, 0);
  document.getElementById('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回">‹</button>
      <div><h1>语法体系</h1><p>Sistema gramatical · A1 到 C2 的完整地图</p></div>
      <button class="icon-btn" onclick="store.toggleDarkMode()" aria-label="深色模式">◐</button>
    </header>

    <div class="pv-hero">
      <div class="pv-hero__label">从初学者到母语者的路线</div>
      <div class="pv-hero__big">A1 → C2 · ${total} 个核心语法点</div>
      <p class="pv-hero__sub">按阶段顺序学，每点标注前置关系；点任意语法点展开要点。先建骨架，再去练习页刷题、变位页查表。</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        ${STAGES.map(s => `<button class="pv-chip gs-jump" data-level="${s.level}" style="border-color:transparent">${s.level} ${s.title}</button>`).join('')}
      </div>
    </div>

    ${STAGES.map(stageHtml).join('')}

    <div class="card" style="margin-top:24px;text-align:center">
      <div style="font-weight:700;font-size:17px;margin-bottom:6px">地图看完了，去练吧</div>
      <p style="color:var(--c-muted);font-size:14px;margin:0 0 16px">语法点理解之后，靠练习和变位查表变成肌肉记忆。</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <button class="btn btn--primary" id="gs-go-grammar">📝 语法练习</button>
        <button class="btn btn--ghost" id="gs-go-conj">🔤 动词变位</button>
      </div>
    </div>
  </div>`;

  // 阶段跳转
  document.querySelectorAll('.gs-jump').forEach(b => b.onclick = () => {
    document.getElementById('gs-' + b.dataset.level)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // 语法点展开/收起（同时只开一个）
  document.querySelectorAll('.gs-point').forEach(el => el.onclick = () => {
    const key = el.dataset.key;
    openKey = openKey === key ? null : key;
    document.querySelectorAll('.gs-point').forEach(x => {
      const on = x.dataset.key === openKey;
      x.querySelector('.gs-detail').style.display = on ? 'block' : 'none';
      x.querySelector('.gs-arrow').textContent = on ? '▾' : '▸';
      x.style.borderColor = on ? 'var(--pv-brand)' : 'var(--c-border)';
    });
  });
  document.getElementById('gs-go-grammar').onclick = () => router.navigate('/grammar');
  document.getElementById('gs-go-conj').onclick = () => router.navigate('/conj');
}

function stageHtml(stage) {
  return `
  <section id="gs-${stage.level}" style="scroll-margin-top:16px;margin-top:28px">
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
      <span class="pv-badge" style="background:var(--pv-brand);color:var(--c-bg);font-size:15px;padding:5px 14px">${stage.level}</span>
      <h2 style="margin:0;font-size:21px">${stage.title}</h2>
      <span style="color:var(--c-muted);font-size:13px">${stage.points.length} 个语法点 · 按编号顺序学</span>
    </div>
    <p style="margin:8px 0 2px;font-size:14px;color:var(--c-ink-secondary)">🎯 阶段目标：${stage.goal}</p>
    <p style="margin:0 0 14px;font-size:13px;color:var(--c-muted)">前置：${stage.pre}</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${stage.points.map((p, i) => pointHtml(stage.level, p, i)).join('')}
    </div>
  </section>`;
}

function pointHtml(level, p, i) {
  return `
  <article class="card gs-point" data-key="${level}-${i}"
    style="padding:16px 18px;cursor:pointer;border:1px solid var(--c-border);text-align:left">
    <div style="display:flex;align-items:flex-start;gap:10px">
      <span style="flex:0 0 auto;width:26px;height:26px;border-radius:50%;background:var(--c-brand-soft);
        color:var(--c-ink-secondary);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center">${i + 1}</span>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:16px">${p.name}</div>
        <div style="font-size:14px;color:var(--c-ink-secondary);line-height:1.55;margin-top:3px">${p.desc}</div>
        <div style="margin-top:10px;padding:10px 12px;border-radius:var(--r-md);background:var(--c-brand-soft)">
          <div style="font-size:15px;font-weight:600;line-height:1.5">${p.pt}</div>
          <div style="font-size:14px;color:var(--c-ink-secondary);line-height:1.5;margin-top:2px">${p.cn}</div>
        </div>
        <div class="gs-detail" style="display:none;margin-top:12px;padding-top:12px;border-top:1px solid var(--c-border)">
          <p style="margin:0;font-size:14px;line-height:1.7;color:var(--c-ink-secondary)">${p.detail}</p>
          <p style="margin:10px 0 0;font-size:13px;color:var(--c-muted)">⛓ 前置：${p.pre}</p>
        </div>
      </div>
      <span class="gs-arrow" style="flex:0 0 auto;color:var(--c-muted);font-size:15px;margin-top:2px">▸</span>
    </div>
  </article>`;
}
