// ============================================
// pages/roots.js — 词根类别
// 词根词缀库 · 词尾速查（按词性变化分组）· 分类筛选 · 按词根查词 · 构词练习
// 例词均选自本站词库真实词条；答错进错词本（store.addWrong）
// ============================================

import { router } from '../router.js?v=46';
import { store } from '../store.js?v=46';
import { speak, playAudio } from '../audio.js?v=46';
import { loadWordsByLetter } from '../data.js?v=46';

// ---------- 分类 ----------
const ORIGINS = [
  { key: 'all', label: '全部来源' },
  { key: 'latim', label: '🏛️ 拉丁源' },
  { key: 'grego', label: '🏺 希腊源' },
];
const TYPES = [
  { key: 'all', label: '全部类型' },
  { key: 'prefixo', label: '前缀' },
  { key: 'raiz', label: '词根' },
  { key: 'sufixo', label: '后缀' },
];
const CATS = [
  { key: 'all', label: '全部语义' },
  { key: 'acao', label: '动作' },
  { key: 'estado', label: '状态性质' },
  { key: 'negacao', label: '否定相反' },
  { key: 'tempo', label: '时间' },
  { key: 'espaco', label: '空间方向' },
  { key: 'numero', label: '数量' },
  { key: 'corpo', label: '人体健康' },
  { key: 'natureza', label: '自然' },
  { key: 'saber', label: '学科知识' },
  { key: 'sociedade', label: '社会生活' },
];
const SUFFIX_GROUPS = [
  { key: 'all', label: '全部词尾' },
  { key: 'nome', label: '名词化' },
  { key: 'adj', label: '形容词化' },
  { key: 'adv', label: '副词化' },
  { key: 'dim', label: '指小指大' },
  { key: 'verbo', label: '动词形' },
];
const GROUP_LABEL = Object.fromEntries(SUFFIX_GROUPS.map((g) => [g.key, g.label]));
// 旧后缀的词尾分组（新条目自带 g 字段）
const OLD_SUFFIX_GROUP = {
  '-ção': 'nome', '-mente': 'adv', '-dade': 'nome', '-ismo': 'nome', '-ista': 'nome',
  '-eiro / -eira': 'nome', '-oso / -osa': 'adj', '-vel': 'adj', '-inho / -inha': 'dim',
  '-ão': 'dim', '-logia': 'nome', '-fobia': 'nome', '-fone': 'nome', '-scópio': 'nome',
  '-metro': 'nome', '-cracia': 'nome',
};
const suffixGroup = (x) => x.g || OLD_SUFFIX_GROUP[x.r] || 'nome';
const ORIGIN_LABEL = { latim: '拉丁源', grego: '希腊源' };
const TYPE_LABEL = { prefixo: '前缀', raiz: '词根', sufixo: '后缀' };
const CAT_LABEL = Object.fromEntries(CATS.map((c) => [c.key, c.label.replace('全部语义', '')]));

// ---------- 词根词缀库 ----------
// { r:词根, o:来源, t:类型, c:语义类别, m:中文含义, note:构词说明,
//   frag:查词片段, ex:[[葡语,中文]...] }
const ROOTS = [
  // ===== 后缀 =====
  { r: '-ção', o: 'latim', t: 'sufixo', c: 'acao', m: '动作、过程、结果（构成名词）', frag: 'ção',
    note: '动词变名词最常见的后缀：informar → informação。看到 -ção 先想“做这件事/结果”。',
    ex: [['informação', '信息'], ['educação', '教育'], ['situação', '情况'], ['organização', '组织']] },
  { r: '-mente', o: 'latim', t: 'sufixo', c: 'estado', m: '…地（构成副词）', frag: 'mente',
    note: '形容词阴性形 + -mente = 副词，相当于英语 -ly：lenta + mente。',
    ex: [['lentamente', '缓慢地'], ['rapidamente', '迅速地'], ['normalmente', '通常'], ['felizmente', '幸运地']] },
  { r: '-dade', o: 'latim', t: 'sufixo', c: 'estado', m: '性质、状态（构成抽象名词）', frag: 'dade',
    note: '形容词变抽象名词：feliz → felicidade，cidade 也是同源。',
    ex: [['felicidade', '幸福'], ['liberdade', '自由'], ['cidade', '城市'], ['verdade', '真相']] },
  { r: '-ismo', o: 'grego', t: 'sufixo', c: 'sociedade', m: '主义、体系、行为', frag: 'ismo',
    note: '思想体系或行为方式：turismo、jornalismo，常与 -ista（人）成对。',
    ex: [['turismo', '旅游业'], ['jornalismo', '新闻业'], ['realismo', '现实主义'], ['egoísmo', '自私']] },
  { r: '-ista', o: 'grego', t: 'sufixo', c: 'sociedade', m: '从事…的人、…主义者', frag: 'ista',
    note: '职业或立场的人：jornalista、dentista，男女同形。',
    ex: [['jornalista', '记者'], ['dentista', '牙医'], ['artista', '艺术家'], ['turista', '游客']] },
  { r: '-eiro / -eira', o: 'latim', t: 'sufixo', c: 'sociedade', m: '做…的人、装…的东西、…树', frag: 'eiro',
    note: 'pão → padeiro（面包师）；laranja → laranjeira（橙子树）。',
    ex: [['padeiro', '面包师'], ['carteira', '钱包'], ['bananeira', '香蕉树'], ['estrangeiro', '外国人']] },
  { r: '-oso / -osa', o: 'latim', t: 'sufixo', c: 'estado', m: '充满…的、多…的', frag: 'oso',
    note: '名词变形容词：perigo → perigoso，fama → famoso。',
    ex: [['perigoso', '危险的'], ['famoso', '有名的'], ['delicioso', '美味的'], ['cuidadoso', '小心的']] },
  { r: '-vel', o: 'latim', t: 'sufixo', c: 'estado', m: '可以…的、能…的', frag: 'vel',
    note: '动词变形容词，相当于英语 -able：possível、visível。',
    ex: [['possível', '可能的'], ['visível', '可见的'], ['agradável', '宜人的'], ['responsável', '负责的']] },
  { r: '-inho / -inha', o: 'latim', t: 'sufixo', c: 'estado', m: '小…、亲切的指小', frag: 'inho',
    note: '葡语灵魂后缀：不只表小，还表亲切，如 cafezinho（一小杯咖啡）。',
    ex: [['cafezinho', '一小杯咖啡'], ['casinha', '小房子'], ['pouquinho', '一点点'], ['menininho', '小男孩']] },
  { r: '-ão', o: 'latim', t: 'sufixo', c: 'estado', m: '大…（指大）', frag: 'ão',
    note: '与 -inho 相反表大：casa → casarão，porta → portão。',
    ex: [['portão', '大门'], ['casarão', '大宅子'], ['cãozão', '大狗']] },
  { r: '-logia', o: 'grego', t: 'sufixo', c: 'saber', m: '…学、…学科', frag: 'logia',
    note: '希腊语 logos（学问）：bio+logia 生物学，psico+logia 心理学。',
    ex: [['biologia', '生物学'], ['psicologia', '心理学'], ['geologia', '地质学'], ['teologia', '神学']] },
  { r: '-fobia', o: 'grego', t: 'sufixo', c: 'corpo', m: '恐惧…症', frag: 'fobia',
    note: '希腊语 phobos（恐惧）：claustro+fobia 幽闭恐惧症。',
    ex: [['claustrofobia', '幽闭恐惧症'], ['hidrofobia', '恐水症'], ['xenofobia', '排外'], ['fobia', '恐惧症']] },
  { r: '-fone', o: 'grego', t: 'sufixo', c: 'saber', m: '声音、发声器', frag: 'fone',
    note: '希腊语 phone（声音）：tele+fone 远距离传声。',
    ex: [['telefone', '电话'], ['microfone', '麦克风'], ['megafone', '扩音器'], ['telemóvel', '手机（欧葡）']] },
  { r: '-scópio', o: 'grego', t: 'sufixo', c: 'saber', m: '观察仪器', frag: 'scópio',
    note: '希腊语 skopein（看）：micro+scópio 看微小之物。',
    ex: [['microscópio', '显微镜'], ['telescópio', '望远镜'], ['horoscópio', '星座图']] },
  { r: '-metro', o: 'grego', t: 'sufixo', c: 'numero', m: '测量、米', frag: 'metro',
    note: '希腊语 metron（度量）：termó+metro 测温度，quiló+metro 千米。',
    ex: [['quilómetro', '公里'], ['termómetro', '温度计'], ['cronómetro', '秒表'], ['diâmetro', '直径']] },

  { r: '-são', o: 'latim', t: 'sufixo', c: 'acao', g: 'nome', m: '动作、结果（构成名词）', frag: 'são',
    note: '动词变名词，-ção 的变体：decidir → decisão，rever → revisão。注意与指大 -ão 区分，-são 前面是动词词干。',
    ex: [['decisão', '决定'], ['revisão', '复习、修订'], ['tensão', '紧张、电压'], ['impressão', '印象']] },
  { r: '-mento', o: 'latim', t: 'sufixo', c: 'acao', g: 'nome', m: '动作、过程、结果（构成名词）', frag: 'mento',
    note: '动词变名词：conhecer → conhecimento，mover → movimento。',
    ex: [['conhecimento', '知识'], ['movimento', '运动'], ['pensamento', '想法'], ['crescimento', '增长']] },
  { r: '-agem', o: 'latim', t: 'sufixo', c: 'acao', g: 'nome', m: '动作、状态、集合（构成名词）', frag: 'agem',
    note: '动词/名词变名词：viajar → viagem，aprender → aprendizagem。',
    ex: [['viagem', '旅行'], ['aprendizagem', '学习'], ['coragem', '勇气'], ['paisagem', '风景']] },
  { r: '-eza', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '性质、状态（构成抽象名词）', frag: 'eza',
    note: '形容词变抽象名词：belo → beleza，certo → certeza，pobre → pobreza。',
    ex: [['beleza', '美'], ['certeza', '确定'], ['natureza', '自然'], ['pobreza', '贫穷']] },
  { r: '-ura', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '动作结果、性质（构成名词）', frag: 'ura',
    note: '动词/形容词变名词：ler → leitura，alto → altura，pintar → pintura。',
    ex: [['cultura', '文化'], ['leitura', '阅读'], ['pintura', '绘画'], ['altura', '高度']] },
  { r: '-aria', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'nome', m: '店铺、场所（构成名词）', frag: 'aria',
    note: '卖什么/做什么的地方：pão → padaria，livro → livraria。欧葡日常高频。',
    ex: [['padaria', '面包店'], ['livraria', '书店'], ['papelaria', '文具店'], ['pizzaria', '披萨店']] },
  { r: '-ável', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '可以…的（-ar 动词构成形容词）', frag: 'ável',
    note: '-ar 动词去 -r 加 -ável：amar → amável，confortar → confortável。相当于英语 -able。',
    ex: [['amável', '亲切的'], ['agradável', '宜人的'], ['confortável', '舒服的'], ['provável', '可能的']] },
  { r: '-ível', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '可以…的（-er/-ir 动词构成形容词）', frag: 'ível',
    note: '-er/-ir 动词变形容词：ver → visível，crer → incrível（难以置信）。与 -ável 按动词变位组区分。',
    ex: [['possível', '可能的'], ['visível', '可见的'], ['sensível', '敏感的'], ['incrível', '难以置信的']] },
  { r: '-ivo / -iva', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '有…性质的、倾向于…的', frag: 'ivo',
    note: '动词/名词变形容词：criar → criativo，agir → ativo。',
    ex: [['ativo', '活跃的'], ['criativo', '有创造力的'], ['positivo', '积极的'], ['objetivo', '客观的、目标']] },
  { r: '-ante / -ente', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '正在…的、…的人（形容词/名词）', frag: 'ante',
    note: '动词现在分词变形容词或名词：estudar → estudante，importar → importante，seguir → seguinte。',
    ex: [['importante', '重要的'], ['estudante', '学生'], ['seguinte', '下一个'], ['interessante', '有趣的']] },
  { r: '-dor / -dora', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'nome', m: '做…的人/机器（构成名词）', frag: 'dor',
    note: '动词变施事名词：trabalhar → trabalhador，computar → computador（机器也用）。',
    ex: [['trabalhador', '工人'], ['computador', '电脑'], ['morador', '居民'], ['vendedora', '女售货员']] },
  { r: '-or / -ora', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'nome', m: '做…的人（构成名词）', frag: 'or',
    note: '职业/身份名词，阴性 -ora：cantar → cantor，senhor → senhora。',
    ex: [['professor', '老师'], ['doutor', '医生、博士'], ['cantor', '歌手'], ['senhora', '女士']] },
  { r: '-ado / -ada', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '已…的（-ar 动词过去分词）', frag: 'ado',
    note: '-ar 动词过去分词，作形容词或名词：cansar → cansado，entrar → entrada（入口）。',
    ex: [['cansado', '累的'], ['casado', '已婚的'], ['obrigado', '谢谢'], ['entrada', '入口']] },
  { r: '-ido / -ida', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '已…的（-er/-ir 动词过去分词）', frag: 'ido',
    note: '-er/-ir 动词过去分词：conhecer → conhecido，sair → saída（出口），comer → comida（食物）。',
    ex: [['conhecido', '有名的'], ['perdido', '迷失的'], ['saída', '出口'], ['comida', '食物']] },
  { r: '-ando / -endo / -indo', o: 'latim', t: 'sufixo', c: 'acao', g: 'verbo', m: '正在…（副动词/进行时）', frag: 'ando',
    note: '动词进行式：-ar→-ando，-er→-endo，-ir→-indo。estar a + 不定式是欧葡更口语的进行时，如 estou a falar。',
    ex: [['falando', '正在说'], ['fazendo', '正在做'], ['abrindo', '正在打开'], ['indo', '正在去']] },
  { r: '-ete', o: 'latim', t: 'sufixo', c: 'estado', g: 'dim', m: '小…（指小，多已词汇化）', frag: 'ete',
    note: '指小后缀，很多词已固定成普通名词：fogo → foguete（火箭），cabeça → capacete（头盔）。',
    ex: [['bilhete', '票'], ['cavalete', '画架'], ['foguete', '火箭'], ['capacete', '头盔']] },
  { r: '-al', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '与…有关的（构成形容词）', frag: 'al',
    note: '名词变形容词：nação → nacional，cultura → cultural，natureza → natural。',
    ex: [['natural', '自然的'], ['nacional', '国家的'], ['final', '最后的'], ['cultural', '文化的']] },
  { r: '-ez', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '性质（构成抽象名词）', frag: 'ez',
    note: '形容词变抽象名词：rápido → rapidez，tímido → timidez。也见于姓氏 Fernandes 等。',
    ex: [['rapidez', '速度'], ['timidez', '害羞'], ['acidez', '酸度'], ['validez', '有效性']] },
  { r: '-ice', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '性质、状态（常带贬义）', frag: 'ice',
    note: '形容词变抽象名词，常带负面色彩：tolo → tolice，velho → velhice，chato → chatice。',
    ex: [['tolice', '愚蠢'], ['velhice', '老年'], ['chatice', '烦人'], ['mesmice', '千篇一律']] },
  { r: '-ês / -esa', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'adj', m: '…国人/…国的（国籍形容词）', frag: 'ês',
    note: '国籍与语言：Portugal → português，China → chinês，França → francesa。',
    ex: [['português', '葡萄牙人/语'], ['chinês', '中国人/中文'], ['francesa', '法国女人'], ['inglesa', '英国女人']] },
  { r: '-ano / -ana', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'adj', m: '来自…的、与…有关的', frag: 'ano',
    note: '地名/名词变形容词：América → americano，cidade → urbano（城市的），África → africano。',
    ex: [['americano', '美洲的/美国的'], ['humano', '人类的'], ['urbano', '城市的'], ['africano', '非洲的']] },
  { r: '-ário', o: 'latim', t: 'sufixo', c: 'sociedade', g: 'nome', m: '集合、场所、相关者', frag: 'ário',
    note: '名词/形容词：dicionário 词典，aniversário 生日，voluntário 志愿者。',
    ex: [['dicionário', '词典'], ['aniversário', '生日'], ['necessário', '必要的'], ['voluntário', '志愿者']] },
  { r: '-ório', o: 'latim', t: 'sufixo', c: 'espaco', g: 'nome', m: '场所、与…有关的', frag: 'ório',
    note: '做事的场所：escrever → escritório（办公室），dormir → dormitório（卧室）。',
    ex: [['escritório', '办公室'], ['dormitório', '卧室'], ['obrigatório', '强制的'], ['laboratório', '实验室']] },
  { r: '-ento / -enta', o: 'latim', t: 'sufixo', c: 'estado', g: 'adj', m: '充满…的、多…的', frag: 'ento',
    note: '名词变形容词：ciúme → ciumento（爱吃醋的），barulho → barulhento（吵闹的）。',
    ex: [['violento', '暴力的'], ['atento', '专注的'], ['ciumento', '爱吃醋的'], ['barulhento', '吵闹的']] },
  { r: '-udo / -uda', o: 'latim', t: 'sufixo', c: 'corpo', g: 'adj', m: '…大的、长满…的（口语）', frag: 'udo',
    note: '身体特征形容词，口语色彩：barba → barbudo，cabelo → cabeludo，sorte → sortudo（走运的）。',
    ex: [['barbudo', '大胡子的'], ['cabeludo', '长头发的'], ['sortudo', '走运的'], ['barrigudo', '大肚子的']] },
  { r: '-ência / -ância', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '性质、状态（构成抽象名词）', frag: 'ência',
    note: '形容词/动词变抽象名词：importante → importância，paciente → paciência，distante → distância。',
    ex: [['importância', '重要性'], ['experiência', '经验'], ['paciência', '耐心'], ['distância', '距离']] },
  { r: '-ude', o: 'latim', t: 'sufixo', c: 'estado', g: 'nome', m: '性质、时期（构成抽象名词）', frag: 'ude',
    note: '形容词变抽象名词：jovem → juventude（青年时期），saúde 健康。',
    ex: [['juventude', '青年、青春'], ['atitude', '态度'], ['virtude', '美德'], ['saúde', '健康']] },
  { r: '-ico / -ica', o: 'grego', t: 'sufixo', c: 'saber', g: 'adj', m: '与…学科/领域有关的', frag: 'ico',
    note: '希腊源形容词，重音在倒数第三音节：história → histórico，economia → económico。',
    ex: [['médico', '医生'], ['económico', '经济的'], ['histórico', '历史的'], ['música', '音乐']] },
  { r: '-atura', o: 'latim', t: 'sufixo', c: 'acao', g: 'nome', m: '动作、结果、职位', frag: 'atura',
    note: '动词变名词：assinar → assinatura（签名），candidato → candidatura（申请）。',
    ex: [['assinatura', '签名'], ['temperatura', '温度'], ['formatura', '毕业'], ['candidatura', '申请、候选资格']] },
  { r: '-zinho / -zinha', o: 'latim', t: 'sufixo', c: 'estado', g: 'dim', m: '小…、亲切（-inho 的变体）', frag: 'zinho',
    note: '词尾元音/鼻音后用 -zinho：café → cafezinho，cão → cãozinho，flor → florzinha。',
    ex: [['cafezinho', '一小杯咖啡'], ['cãozinho', '小狗'], ['florzinha', '小花'], ['mãozinha', '小手、帮个忙']] },

  // ===== 前缀 =====
  { r: 'des-', o: 'latim', t: 'prefixo', c: 'negacao', m: '否定、相反、去除', frag: 'des',
    note: '把动作反过来：fazer → desfazer，cobrir → descobrir（揭开）。',
    ex: [['desfazer', '拆开、撤销'], ['descobrir', '发现'], ['desligar', '关掉'], ['desempregado', '失业的']] },
  { r: 're-', o: 'latim', t: 'prefixo', c: 'acao', m: '再、重新、回', frag: 're',
    note: 'começar → recomeçar（重新开始），ver → rever（再看）。',
    ex: [['recomeçar', '重新开始'], ['repetir', '重复'], ['rever', '再看一遍'], ['recordar', '回忆']] },
  { r: 'in- / im-', o: 'latim', t: 'prefixo', c: 'negacao', m: '不、非（否定）', frag: 'in',
    note: 'possível → impossível，feliz → infeliz；p/b/m 前变 im-。',
    ex: [['impossível', '不可能的'], ['infeliz', '不幸福的'], ['ilegal', '非法的'], ['incapaz', '无能的']] },
  { r: 'pré-', o: 'latim', t: 'prefixo', c: 'tempo', m: '在…之前、预先', frag: 'pré',
    note: 'ver → prever（预见），visão → previsão（预告）。',
    ex: [['prever', '预见'], ['prévia', '预演、预览'], ['preparar', '准备'], ['presidente', '总统']] },
  { r: 'ante-', o: 'latim', t: 'prefixo', c: 'tempo', m: '在…之前', frag: 'ante',
    note: 'ontem → anteontem（前天），cipar 提前拿。',
    ex: [['anteontem', '前天'], ['antecipar', '提前'], ['antepassado', '祖先'], ['anterior', '之前的']] },
  { r: 'sobre-', o: 'latim', t: 'prefixo', c: 'espaco', m: '在…之上、超过', frag: 'sobre',
    note: 'viver → sobreviver（活下来），nome → sobrenome（姓氏）。',
    ex: [['sobreviver', '幸存'], ['sobrenome', '姓氏'], ['sobremesa', '甜点'], ['sobrepor', '叠加']] },
  { r: 'sub-', o: 'latim', t: 'prefixo', c: 'espaco', m: '在…之下、次一等', frag: 'sub',
    note: 'terra → subterrâneo（地下的），marino → submarino（潜水艇）。',
    ex: [['subterrâneo', '地下的'], ['submarino', '潜水艇'], ['substituto', '替补'], ['subir', '上去']] },
  { r: 'inter-', o: 'latim', t: 'prefixo', c: 'espaco', m: '在…之间、相互', frag: 'inter',
    note: 'nacional → internacional，calar → intercalar（插入）。',
    ex: [['internacional', '国际的'], ['intercalar', '插入'], ['interromper', '打断'], ['intervalo', '间隔']] },
  { r: 'contra-', o: 'latim', t: 'prefixo', c: 'negacao', m: '反对、对抗', frag: 'contra',
    note: 'dizer → contradizer（反驳），mão → contramão（逆向）。',
    ex: [['contradizer', '反驳'], ['contrário', '相反的'], ['contramão', '逆行方向'], ['contrabando', '走私']] },
  { r: 'auto-', o: 'grego', t: 'prefixo', c: 'acao', m: '自己、自动', frag: 'auto',
    note: '希腊语 autos（自己）：auto+móvel 自己动的，auto+biografia 自传。',
    ex: [['automóvel', '汽车'], ['autocarro', '公交车（欧葡）'], ['autobiográfico', '自传的'], ['automático', '自动的']] },
  { r: 'tele-', o: 'grego', t: 'prefixo', c: 'espaco', m: '远距离', frag: 'tele',
    note: '希腊语 tele（远）：tele+visão 远距离看，tele+fone 远距离听。',
    ex: [['televisão', '电视'], ['telefone', '电话'], ['telescópio', '望远镜'], ['telecomando', '遥控器']] },
  { r: 'micro-', o: 'grego', t: 'prefixo', c: 'numero', m: '微小', frag: 'micro',
    note: '希腊语 mikros（小）：micro+fone 小声音放大器。',
    ex: [['microfone', '麦克风'], ['microscópio', '显微镜'], ['micro-ondas', '微波炉'], ['micróbio', '微生物']] },
  { r: 'hiper-', o: 'grego', t: 'prefixo', c: 'numero', m: '过度、超', frag: 'hiper',
    note: '希腊语 hyper（超过）：hiper+tensão 高血压，hiper+sensível 过敏。',
    ex: [['hipersensível', '过敏的'], ['hipertensão', '高血压'], ['hipérbole', '夸张']] },
  { r: 'super-', o: 'latim', t: 'prefixo', c: 'numero', m: '超、在上、极', frag: 'super',
    note: 'mercado → supermercado，homem → super-homem。',
    ex: [['supermercado', '超市'], ['superior', '上级的'], ['superfície', '表面'], ['supervisionar', '监督']] },
  { r: 'multi-', o: 'latim', t: 'prefixo', c: 'numero', m: '多', frag: 'multi',
    note: 'cor → multicolor（多彩的），plicar → multiplicar（乘、增多）。',
    ex: [['multicolorido', '多彩的'], ['multiplicar', '乘'], ['multidão', '人群'], ['multimídia', '多媒体']] },
  { r: 'bi-', o: 'latim', t: 'prefixo', c: 'numero', m: '二、双', frag: 'bi',
    note: 'ciclo（轮子）→ bicicleta 两个轮子；língue → bilingue 双语。',
    ex: [['bicicleta', '自行车'], ['bilingue', '双语的'], ['binóculo', '望远镜'], ['bimestral', '双月的']] },
  { r: 'tri-', o: 'grego', t: 'prefixo', c: 'numero', m: '三', frag: 'tri',
    note: 'ciclo → triciclo 三轮车；ângulo → triângulo 三角形。',
    ex: [['triciclo', '三轮车'], ['triângulo', '三角形'], ['trimestre', '季度'], ['trindade', '三位一体']] },
  { r: 'uni-', o: 'latim', t: 'prefixo', c: 'numero', m: '一、单一', frag: 'uni',
    note: 'verso → universo（宇宙，合而为一）；forme → uniforme 制服。',
    ex: [['universo', '宇宙'], ['uniforme', '制服'], ['único', '唯一的'], ['unidade', '单位、统一']] },

  // ===== 拉丁词根 =====
  { r: 'port-', o: 'latim', t: 'raiz', c: 'acao', m: '携带、运送', frag: 'port',
    note: '拉丁语 portare：im+portar 运进来，ex+portar 运出去，trans+porte 运输。',
    ex: [['transporte', '运输'], ['importar', '进口'], ['exportar', '出口'], ['porta', '门'], ['porto', '港口']] },
  { r: 'dict- / diz-', o: 'latim', t: 'raiz', c: 'acao', m: '说', frag: 'diz',
    note: '拉丁语 dicere：dizer 说，dicionário 词典，contradizer 反驳。',
    ex: [['dizer', '说'], ['dicionário', '词典'], ['contradizer', '反驳'], ['ditado', '谚语']] },
  { r: 'scrib- / escrev-', o: 'latim', t: 'raiz', c: 'acao', m: '写', frag: 'escrev',
    note: '拉丁语 scribere：escrever 写，descrever 描写，inscrever 报名。',
    ex: [['escrever', '写'], ['descrever', '描写'], ['inscrever', '报名'], ['escritor', '作家']] },
  { r: 'vid- / vis-', o: 'latim', t: 'raiz', c: 'corpo', m: '看', frag: 'vis',
    note: '拉丁语 videre：ver 看，visível 可见的，televisão 电视。',
    ex: [['ver', '看见'], ['visível', '可见的'], ['visita', '拜访'], ['prever', '预见']] },
  { r: 'aud-', o: 'latim', t: 'raiz', c: 'corpo', m: '听', frag: 'aud',
    note: '拉丁语 audire：ouvir 听，audiência 听证会，auditório 礼堂。',
    ex: [['ouvir', '听'], ['audiência', '听众、听证'], ['auditório', '礼堂'], ['áudio', '音频']] },
  { r: 'man- / mão', o: 'latim', t: 'raiz', c: 'corpo', m: '手', frag: 'man',
    note: '拉丁语 manus：mão 手，manual 手册/手工的，manter 握住。',
    ex: [['mão', '手'], ['manual', '手册'], ['manter', '保持'], ['manufatura', '制造']] },
  { r: 'ped- / pé', o: 'latim', t: 'raiz', c: 'corpo', m: '脚', frag: 'ped',
    note: '拉丁语 pes/pedis：pé 脚，pedestre 行人，pedal 踏板。',
    ex: [['pé', '脚'], ['pedestre', '行人'], ['pedal', '踏板'], ['expedição', '远征']] },
  { r: 'cord- / coração', o: 'latim', t: 'raiz', c: 'corpo', m: '心', frag: 'cord',
    note: '拉丁语 cor/cordis：coração 心脏，recordar 记在心里，acordo 一致。',
    ex: [['coração', '心脏'], ['recordar', '回忆'], ['acordo', '协议'], ['cordial', '亲切的']] },
  { r: 'dent-', o: 'latim', t: 'raiz', c: 'corpo', m: '牙', frag: 'dent',
    note: '拉丁语 dens/dentis：dente 牙，dentista 牙医。',
    ex: [['dente', '牙'], ['dentista', '牙医'], ['dental', '牙科的']] },
  { r: 'mort-', o: 'latim', t: 'raiz', c: 'corpo', m: '死', frag: 'mort',
    note: '拉丁语 mors/mortis：morte 死亡，mortal 致命的，imortal 不朽的。',
    ex: [['morte', '死亡'], ['mortal', '致命的'], ['imortal', '不朽的'], ['mortífero', '致死的']] },
  { r: 'vit- / viv-', o: 'latim', t: 'raiz', c: 'corpo', m: '生命、活', frag: 'viv',
    note: '拉丁语 vita：vida 生命，viver 活，vital 至关重要的。',
    ex: [['vida', '生命'], ['viver', '活'], ['vital', '至关重要的'], ['sobreviver', '幸存']] },
  { r: 'aqu- / águ-', o: 'latim', t: 'raiz', c: 'natureza', m: '水', frag: 'aqu',
    note: '拉丁语 aqua：água 水，aquário 水族馆，aquático 水生的。',
    ex: [['água', '水'], ['aquário', '水族馆'], ['aquático', '水生的'], ['aguardente', '烈酒']] },
  { r: 'terr-', o: 'latim', t: 'raiz', c: 'natureza', m: '土地、地球', frag: 'terr',
    note: '拉丁语 terra：terra 土地，território 领土，terremoto 地震。',
    ex: [['terra', '土地'], ['território', '领土'], ['terremoto', '地震'], ['subterrâneo', '地下的']] },
  { r: 'mar-', o: 'latim', t: 'raiz', c: 'natureza', m: '海', frag: 'mar',
    note: '拉丁语 mare：mar 海，marinheiro 水手，maré 潮汐。',
    ex: [['mar', '海'], ['marinheiro', '水手'], ['maré', '潮汐'], ['submarino', '潜水艇']] },
  { r: 'sol-', o: 'latim', t: 'raiz', c: 'natureza', m: '太阳', frag: 'sol',
    note: '拉丁语 sol：sol 太阳，solar 太阳的，ensolarado 晴朗的。',
    ex: [['sol', '太阳'], ['solar', '太阳的'], ['ensolarado', '晴朗的'], ['girassol', '向日葵']] },
  { r: 'lun-', o: 'latim', t: 'raiz', c: 'natureza', m: '月亮', frag: 'lun',
    note: '拉丁语 luna：lua 月亮，lunar 月球的，segunda-feira 源于月亮日。',
    ex: [['lua', '月亮'], ['lunar', '月球的'], ['lunático', '疯疯癫癫的']] },
  { r: 'temp- / tempor-', o: 'latim', t: 'raiz', c: 'tempo', m: '时间、天气', frag: 'temp',
    note: '拉丁语 tempus：tempo 时间/天气，temporada 季节，tempestade 暴风雨。',
    ex: [['tempo', '时间、天气'], ['temporada', '季节'], ['tempestade', '暴风雨'], ['contemporâneo', '当代的']] },
  { r: 'ann- / an-', o: 'latim', t: 'raiz', c: 'tempo', m: '年', frag: 'aniv',
    note: '拉丁语 annus：ano 年，aniversário 生日，anual 年度的。',
    ex: [['ano', '年'], ['aniversário', '生日'], ['anual', '年度的'], ['anuidade', '年费']] },
  { r: 'di- / dia-', o: 'latim', t: 'raiz', c: 'tempo', m: '日、白天', frag: 'diár',
    note: '拉丁语 dies：dia 天，diário 日记/每日的，cotidiano 日常的。',
    ex: [['dia', '天'], ['diário', '日记'], ['cotidiano', '日常的'], ['diurno', '白天的']] },
  { r: 'noct- / noit-', o: 'latim', t: 'raiz', c: 'tempo', m: '夜', frag: 'noit',
    note: '拉丁语 nox/noctis：noite 夜晚，noturno 夜间的，anoitecer 天黑。',
    ex: [['noite', '夜晚'], ['noturno', '夜间的'], ['anoitecer', '天黑'], ['boa-noite', '晚安']] },
  { r: 'prim-', o: 'latim', t: 'raiz', c: 'numero', m: '第一、首要', frag: 'prim',
    note: '拉丁语 primus：primeiro 第一，primário 初级的，primavera 春天。',
    ex: [['primeiro', '第一'], ['primário', '初级的'], ['primavera', '春天'], ['primitivo', '原始的']] },
  { r: 'cent-', o: 'latim', t: 'raiz', c: 'numero', m: '百', frag: 'cent',
    note: '拉丁语 centum：cem 一百，centro 中心，por cento 百分之。',
    ex: [['cem', '一百'], ['centro', '中心'], ['centena', '百位'], ['século', '世纪']] },
  { r: 'duc- / duz-', o: 'latim', t: 'raiz', c: 'acao', m: '引导、带领', frag: 'duz',
    note: '拉丁语 ducere：produzir 生产，reduzir 减少，traduzir 翻译（引过去）。',
    ex: [['produzir', '生产'], ['reduzir', '减少'], ['traduzir', '翻译'], ['introduzir', '介绍、引入']] },
  { r: 'fac- / faz-', o: 'latim', t: 'raiz', c: 'acao', m: '做、制造', frag: 'faz',
    note: '拉丁语 facere：fazer 做，fácil 容易的（好做的），fábrica 工厂。',
    ex: [['fazer', '做'], ['fácil', '容易的'], ['fábrica', '工厂'], ['difícil', '困难的']] },
  { r: 'ven- / vinh-', o: 'latim', t: 'raiz', c: 'acao', m: '来', frag: 'ven',
    note: '拉丁语 venire：vir 来，bem-vindo 欢迎，avenida 大道。',
    ex: [['vir', '来'], ['bem-vindo', '欢迎'], ['avenida', '大道'], ['futuro', '未来']] },
  { r: 'mov-', o: 'latim', t: 'raiz', c: 'acao', m: '移动', frag: 'mov',
    note: '拉丁语 movere：mover 移动，movimento 运动，automóvel 汽车。',
    ex: [['mover', '移动'], ['movimento', '运动'], ['automóvel', '汽车'], ['remover', '移除']] },
  { r: 'struct- / stru-', o: 'latim', t: 'raiz', c: 'acao', m: '建造', frag: 'stru',
    note: '拉丁语 struere：construir 建造，estrutura 结构，destruir 摧毁。',
    ex: [['construir', '建造'], ['estrutura', '结构'], ['destruir', '摧毁'], ['instruir', '指导']] },
  { r: 'cred-', o: 'latim', t: 'raiz', c: 'sociedade', m: '相信、信任', frag: 'cred',
    note: '拉丁语 credere：crer 相信，crédito 信用，incrível 难以置信的。',
    ex: [['crer', '相信'], ['crédito', '信用、贷款'], ['incrível', '难以置信的'], ['credível', '可信的']] },
  { r: 'popul- / pov-', o: 'latim', t: 'raiz', c: 'sociedade', m: '人民', frag: 'popul',
    note: '拉丁语 populus：povo 人民，população 人口，popular 受欢迎的。',
    ex: [['povo', '人民'], ['população', '人口'], ['popular', '受欢迎的'], ['público', '公众的']] },
  { r: 'civ- / cidad-', o: 'latim', t: 'raiz', c: 'sociedade', m: '公民、城市', frag: 'cidad',
    note: '拉丁语 civis：cidade 城市，cidadão 公民，civil 民事的。',
    ex: [['cidade', '城市'], ['cidadão', '公民'], ['civil', '民事的'], ['civilização', '文明']] },

  // ===== 希腊词根 =====
  { r: 'bio-', o: 'grego', t: 'raiz', c: 'corpo', m: '生命', frag: 'bio',
    note: '希腊语 bios：bio+logia 生物学，auto+bio+grafia 自传。',
    ex: [['biologia', '生物学'], ['biografia', '传记'], ['biológico', '生物的'], ['antibiótico', '抗生素']] },
  { r: 'geo-', o: 'grego', t: 'raiz', c: 'natureza', m: '地球、土地', frag: 'geo',
    note: '希腊语 ge：geo+grafia 地理，geo+logia 地质学。',
    ex: [['geografia', '地理'], ['geologia', '地质学'], ['geometria', '几何'], ['geopolítica', '地缘政治']] },
  { r: 'hidro-', o: 'grego', t: 'raiz', c: 'natureza', m: '水', frag: 'hidro',
    note: '希腊语 hydor：hidro+fobia 恐水，hidro+elétrica 水电。',
    ex: [['hidrofobia', '恐水症'], ['hidroelétrica', '水电的'], ['hidrogénio', '氢'], ['hidratar', '补水']] },
  { r: 'cron-', o: 'grego', t: 'raiz', c: 'tempo', m: '时间', frag: 'cron',
    note: '希腊语 chronos：cronó+metro 计时器，cronista 专栏作家。',
    ex: [['cronómetro', '秒表'], ['cronista', '专栏作家'], ['cronológico', '按时间顺序的'], ['anacronismo', '时代错位']] },
  { r: 'term-', o: 'grego', t: 'raiz', c: 'natureza', m: '热、温度', frag: 'term',
    note: '希腊语 therme：termó+metro 温度计，termal 温泉的。',
    ex: [['termómetro', '温度计'], ['termal', '温泉的'], ['termoelétrico', '热电的']] },
  { r: 'fot- / foto-', o: 'grego', t: 'raiz', c: 'natureza', m: '光', frag: 'foto',
    note: '希腊语 phos：foto+grafia 用光画画，foto+síntese 光合作用。',
    ex: [['fotografia', '摄影'], ['fotógrafo', '摄影师'], ['fotossíntese', '光合作用'], ['fotocopiadora', '复印机']] },
  { r: 'graf- / -grafia', o: 'grego', t: 'raiz', c: 'saber', m: '写、记录、图', frag: 'graf',
    note: '希腊语 graphein：geo+grafia 地理，bio+grafia 传记，gráfico 图表。',
    ex: [['geografia', '地理'], ['biografia', '传记'], ['gráfico', '图表'], ['autógrafo', '签名']] },
  { r: 'psic- / psico-', o: 'grego', t: 'raiz', c: 'corpo', m: '心灵、心理', frag: 'psic',
    note: '希腊语 psyche：psico+logia 心理学，psicólogo 心理学家。',
    ex: [['psicologia', '心理学'], ['psicólogo', '心理学家'], ['psíquico', '心理的']] },
  { r: 'fil- / filo-', o: 'grego', t: 'raiz', c: 'saber', m: '爱、喜爱', frag: 'filo',
    note: '希腊语 philos：filo+sofia 爱智慧（哲学），filo+logia 语文学。',
    ex: [['filosofia', '哲学'], ['filósofo', '哲学家'], ['filologia', '语文学']] },
  { r: 'dem- / demo-', o: 'grego', t: 'raiz', c: 'sociedade', m: '人民', frag: 'demo',
    note: '希腊语 demos：demo+cracia 人民统治（民主）。',
    ex: [['democracia', '民主'], ['demográfico', '人口的'], ['epidemia', '流行病']] },
  { r: '-cracia', o: 'grego', t: 'sufixo', c: 'sociedade', m: '统治、政体', frag: 'cracia',
    note: '希腊语 kratos（权力）：demo+cracia 民主，buro+cracia 官僚。',
    ex: [['democracia', '民主'], ['burocracia', '官僚主义'], ['aristocracia', '贵族']] },
  { r: 'econ- / eco-', o: 'grego', t: 'raiz', c: 'sociedade', m: '家、家政', frag: 'eco',
    note: '希腊语 oikos（家）：eco+nomia 治家之道（经济），eco+logia 生态学。',
    ex: [['economia', '经济'], ['económico', '经济的'], ['ecologia', '生态学'], ['ecológico', '生态的']] },
  { r: 'pat- / -patia', o: 'grego', t: 'raiz', c: 'corpo', m: '感受、疾病', frag: 'patia',
    note: '希腊语 pathos：sim+patia 共感（同情/好感），anti+patia 反感。',
    ex: [['simpatia', '好感'], ['antipatia', '反感'], ['empatia', '共情'], ['apatia', '冷漠']] },
];


// ---------- 名词化对齐数据 ----------
// 词尾速查「名词化」分组（suffixGroup === 'nome'，共 26 个）统一字段：
//   from: 由什么词性变名词；pairs: [原词, 原词中文, 名词, 名词中文] 对照
// 含义复用条目的 m 字段（渲染时去掉「（构成…）」冗余尾巴），避免两处文案漂移。
// 例词均为真实欧葡词（AO90）；希腊源词尾的原词是词根，故标「名词词根」。
const NOME_META = {
  '-ção': { from: '动词 → 名词', pairs: [['informar', '告知', 'informação', '信息'], ['educar', '教育', 'educação', '教育'], ['organizar', '组织', 'organização', '组织']] },
  '-são': { from: '动词 → 名词', pairs: [['decidir', '决定', 'decisão', '决定'], ['rever', '复习、复查', 'revisão', '复习、修订'], ['imprimir', '印刷、留下印象', 'impressão', '印象、印刷']] },
  '-mento': { from: '动词 → 名词', pairs: [['conhecer', '认识、知道', 'conhecimento', '知识'], ['mover', '移动', 'movimento', '运动、移动'], ['pensar', '想', 'pensamento', '想法']] },
  '-dade': { from: '形容词 → 名词', pairs: [['feliz', '幸福的', 'felicidade', '幸福'], ['livre', '自由的', 'liberdade', '自由'], ['igual', '相等的', 'igualdade', '平等']] },
  '-agem': { from: '动词 → 名词', pairs: [['viajar', '旅行', 'viagem', '旅行'], ['aprender', '学习', 'aprendizagem', '学习'], ['abordar', '处理、探讨', 'abordagem', '方法、探讨']] },
  '-eza': { from: '形容词 → 名词', pairs: [['belo', '美的', 'beleza', '美'], ['certo', '确定的', 'certeza', '确定（性）'], ['pobre', '贫穷的', 'pobreza', '贫穷']] },
  '-ura': { from: '动词 / 形容词 → 名词', pairs: [['ler', '阅读', 'leitura', '阅读'], ['pintar', '画', 'pintura', '绘画'], ['alto', '高的', 'altura', '高度']] },
  '-ismo': { from: '名词 / 形容词 → 名词', pairs: [['jornal', '报纸', 'jornalismo', '新闻业'], ['turista', '游客', 'turismo', '旅游业'], ['real', '真实的', 'realismo', '现实主义']] },
  '-ista': { from: '名词 → 名词', pairs: [['jornal', '报纸', 'jornalista', '记者'], ['dente', '牙', 'dentista', '牙医'], ['arte', '艺术', 'artista', '艺术家']] },
  '-aria': { from: '名词 → 名词', pairs: [['pão', '面包', 'padaria', '面包店'], ['livro', '书', 'livraria', '书店'], ['papel', '纸', 'papelaria', '文具店']] },
  '-ência / -ância': { from: '形容词 → 名词', pairs: [['importante', '重要的', 'importância', '重要性'], ['paciente', '有耐心的', 'paciência', '耐心'], ['distante', '遥远的', 'distância', '距离']] },
  '-ude': { from: '形容词 / 名词 → 名词', pairs: [['jovem', '年轻的', 'juventude', '青年、青春'], ['são', '健康的', 'saúde', '健康'], ['ato', '行为', 'atitude', '态度']] },
  '-ice': { from: '形容词 → 名词', pairs: [['tolo', '愚蠢的', 'tolice', '愚蠢（行为）'], ['velho', '年老的', 'velhice', '老年'], ['chato', '烦人的', 'chatice', '烦人事、厌烦']] },
  '-ez': { from: '形容词 → 名词', pairs: [['rápido', '快的', 'rapidez', '速度、快速'], ['tímido', '害羞的', 'timidez', '害羞'], ['válido', '有效的', 'validez', '有效性']] },
  '-eiro / -eira': { from: '名词 → 名词', pairs: [['pão', '面包', 'padeiro', '面包师'], ['laranja', '橙子', 'laranjeira', '橙子树'], ['jardim', '花园', 'jardineiro', '园丁']] },
  '-dor / -dora': { from: '动词 → 名词', pairs: [['trabalhar', '工作', 'trabalhador', '工人、劳动者'], ['morar', '居住', 'morador', '居民'], ['vender', '卖', 'vendedora', '女售货员']] },
  '-or / -ora': { from: '动词 / 名词 → 名词', pairs: [['cantar', '唱歌', 'cantor', '歌手'], ['pintar', '画', 'pintor', '画家'], ['senhor', '先生', 'senhora', '女士']] },
  '-ário': { from: '名词 → 名词', pairs: [['ano', '年', 'aniversário', '生日、周年'], ['vontade', '意愿', 'voluntário', '志愿者'], ['água', '水', 'aquário', '水族馆、鱼缸']] },
  '-ório': { from: '动词 → 名词', pairs: [['escrever', '写', 'escritório', '办公室'], ['dormir', '睡', 'dormitório', '卧室'], ['consultar', '就诊、咨询', 'consultório', '诊所、诊室']] },
  '-atura': { from: '动词 → 名词', pairs: [['assinar', '签名', 'assinatura', '签名'], ['candidatar-se', '申请、参选', 'candidatura', '申请、候选资格'], ['formar', '培养、毕业', 'formatura', '毕业']] },
  '-logia': { from: '名词词根 → 名词', pairs: [['bio-', '生命', 'biologia', '生物学'], ['psico-', '心理', 'psicologia', '心理学'], ['geo-', '地球', 'geologia', '地质学']] },
  '-fobia': { from: '名词词根 → 名词', pairs: [['claustro-', '封闭空间', 'claustrofobia', '幽闭恐惧症'], ['hidro-', '水', 'hidrofobia', '恐水症'], ['xeno-', '外来者', 'xenofobia', '排外、仇外']] },
  '-fone': { from: '名词词根 → 名词', pairs: [['tele-', '远', 'telefone', '电话'], ['micro-', '微小', 'microfone', '麦克风'], ['mega-', '大', 'megafone', '扩音器']] },
  '-scópio': { from: '名词词根 → 名词', pairs: [['micro-', '微小', 'microscópio', '显微镜'], ['tele-', '远', 'telescópio', '望远镜'], ['horo-', '时辰', 'horoscópio', '星座图']] },
  '-metro': { from: '名词词根 → 名词', pairs: [['quilo-', '千', 'quilómetro', '公里'], ['termo-', '热', 'termómetro', '温度计'], ['crono-', '时间', 'cronómetro', '秒表']] },
  '-cracia': { from: '名词词根 → 名词', pairs: [['demo-', '人民', 'democracia', '民主'], ['buro-', '办公室', 'burocracia', '官僚主义'], ['aristo-', '贵族、精英', 'aristocracia', '贵族（阶层）']] },
};

// 例词对照网格：原词（葡+中）→ 名词（葡+中，点按朗读），箭头列固定宽，三行对齐
function nomePairsHtml(x) {
  const meta = NOME_META[x.r];
  if (!meta) return '';
  return `<div style="display:flex;flex-direction:column;gap:8px;width:100%;box-sizing:border-box">
    ${meta.pairs.map(([base, baseCn, noun, nounCn]) => `
    <div style="display:grid;grid-template-columns:minmax(0,.9fr) 16px minmax(0,1.3fr);gap:5px;align-items:start;width:100%;box-sizing:border-box">
      <div style="min-width:0">
        <div style="color:var(--c-ink);overflow-wrap:anywhere;word-break:break-word">${esc(base)}</div>
        <div style="font-size:12px;color:var(--c-muted);line-height:1.45">${esc(baseCn)}</div>
      </div>
      <div aria-hidden="true" style="color:var(--c-muted);text-align:center;padding-top:1px">→</div>
      <button data-speak="${esc(noun)}" aria-label="朗读 ${esc(noun)}" title="点按朗读"
        style="min-width:0;text-align:left;background:none;border:none;padding:0;margin:0;font:inherit;cursor:pointer;color:var(--c-ink)">
        <span style="font-weight:700;overflow-wrap:anywhere;word-break:break-word">${esc(noun)}</span>
        <span aria-hidden="true" style="font-size:12px"> 🔊</span>
        <span style="display:block;font-size:12px;color:var(--c-muted);line-height:1.45">${esc(nounCn)}</span>
      </button>
    </div>`).join('')}
  </div>`;
}

// ---------- 状态 ----------
let tab = 'lib'; // lib | sufixos | search | quiz
let fGroup = 'all';
let fOrigin = 'all';
let fType = 'all';
let fCat = 'all';
let libQuery = '';
let openRoot = null; // 展开的词根 r
let searchFrag = '';
let searchToken = 0;
let quiz = null; // { qs:[], i, score, answered }

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const shortCn = (cn) => String(cn || '').split(/[；;（(]/)[0].trim().slice(0, 24);

function filtered() {
  const q = norm(libQuery.trim());
  return ROOTS.filter((x) => {
    if (fOrigin !== 'all' && x.o !== fOrigin) return false;
    if (fType !== 'all' && x.t !== fType) return false;
    if (fCat !== 'all' && x.c !== fCat) return false;
    if (q && !(norm(x.r).includes(q) || x.m.includes(libQuery.trim()) || x.ex.some(([pt, cn]) => norm(pt).includes(q) || cn.includes(libQuery.trim())))) return false;
    return true;
  });
}

// ---------- 入口 ----------
export function render() {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = `
    <div class="page container pv-page" style="max-width:640px;margin:0 auto;width:100%;box-sizing:border-box">
      <div class="pv-head">
        <button class="icon-btn" id="rt-home" aria-label="返回首页"
          style="border:1px solid var(--c-border);background:var(--c-surface);color:var(--c-ink);border-radius:999px;min-width:40px;height:40px;font-size:17px;cursor:pointer">←</button>
        <div>
          <h1>🌱 词根类别</h1>
          <p>Raízes e afixos · ${ROOTS.length} 个词根词缀 · 认一个记一串</p>
        </div>
      </div>
      <div class="pv-chips" role="tablist" aria-label="功能切换">
        <button class="pv-chip ${tab === 'lib' ? 'is-on' : ''}" data-tab="lib">📚 词根库</button>
        <button class="pv-chip ${tab === 'sufixos' ? 'is-on' : ''}" data-tab="sufixos">🧩 词尾速查</button>
        <button class="pv-chip ${tab === 'search' ? 'is-on' : ''}" data-tab="search">🔎 按词根查词</button>
        <button class="pv-chip ${tab === 'quiz' ? 'is-on' : ''}" data-tab="quiz">✏️ 构词练习</button>
      </div>
      <div id="rt-body" style="width:100%;box-sizing:border-box"></div>
    </div>`;
  app.querySelector('#rt-home').addEventListener('click', () => router.navigate('/'));
  app.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    searchToken += 1; // 离开查词页取消进行中的扫描
    render();
  }));
  if (tab === 'lib') renderLib(app);
  else if (tab === 'sufixos') renderSuffixes(app);
  else if (tab === 'search') renderSearch(app);
  else renderQuiz(app);
}

// ---------- 词根库 ----------
function chipRow(app, items, cur, attr) {
  return `<div class="pv-chips" style="margin-bottom:8px">${items.map((i) =>
    `<button class="pv-chip ${cur === i.key ? 'is-on' : ''}" data-${attr}="${esc(i.key)}">${esc(i.label)}</button>`).join('')}</div>`;
}

function renderLib(app) {
  const body = app.querySelector('#rt-body');
  body.innerHTML = `
    <div style="margin-bottom:10px">
      <input id="rt-q" class="pv-input" type="search" value="${esc(libQuery)}"
        placeholder="搜词根 / 含义 / 例词，如 port、携带、telefone" aria-label="搜索词根"
        style="width:100%;box-sizing:border-box">
    </div>
    ${chipRow(app, ORIGINS, fOrigin, 'origin')}
    ${chipRow(app, TYPES, fType, 'type')}
    ${chipRow(app, CATS, fCat, 'cat')}
    <p class="pv-note" id="rt-count" style="margin:4px 0 10px"></p>
    <div id="rt-list" style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;width:100%;box-sizing:border-box"></div>
    <p class="pv-note">点卡片展开例词，点 🔊 跟读；点「查含此词根的词」去词库里捞一串同根词。</p>`;

  const q = body.querySelector('#rt-q');
  q.addEventListener('input', () => { libQuery = q.value; renderLibList(app); });
  const bind = (attr, set) => body.querySelectorAll(`[data-${attr}]`).forEach((b) =>
    b.addEventListener('click', () => { set(b.dataset[attr]); render(); }));
  bind('origin', (v) => { fOrigin = v; });
  bind('type', (v) => { fType = v; });
  bind('cat', (v) => { fCat = v; });
  renderLibList(app);
}

function renderLibList(app) {
  const box = app.querySelector('#rt-list');
  const count = app.querySelector('#rt-count');
  if (!box) return;
  const list = filtered();
  if (count) count.textContent = `共 ${list.length} 个`;
  if (!list.length) {
    box.innerHTML = `<div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;text-align:center;color:var(--c-muted);padding:28px 18px">
      没有符合的词根，换个筛选试试。</div>`;
    return;
  }
  box.innerHTML = list.map((x) => {
    const open = openRoot === x.r;
    return `
    <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:15px 16px">
      <div data-root="${esc(x.r)}" style="cursor:pointer" role="button" aria-expanded="${open}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
          <div style="min-width:0">
            <span style="font-size:21px;font-weight:800;color:var(--c-ink)">${esc(x.r)}</span>
            <span style="font-size:15px;color:var(--c-ink-secondary);margin-left:8px">${esc(x.m)}</span>
          </div>
          <span style="color:var(--c-muted);font-size:18px;flex-shrink:0">${open ? '▾' : '›'}</span>
        </div>
        <div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap">
          <span class="pv-tag">${esc(ORIGIN_LABEL[x.o])}</span>
          <span class="pv-tag">${esc(TYPE_LABEL[x.t])}</span>
          <span class="pv-tag">${esc(CAT_LABEL[x.c])}</span>
        </div>
      </div>
      ${open ? `
      <div style="margin-top:12px;border-top:1px solid var(--c-border);padding-top:12px">
        <p style="font-size:14px;line-height:1.65;color:var(--c-ink-secondary);margin:0 0 12px">${esc(x.note)}</p>
        ${x.t === 'sufixo' && suffixGroup(x) === 'nome' && NOME_META[x.r] ? `
        <div style="font-size:13px;color:var(--c-muted);margin:0 0 8px">${esc(NOME_META[x.r].from)} · 例词对照（点名词朗读）</div>
        ${nomePairsHtml(x)}` : `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${x.ex.map(([pt, cn]) => `
          <div style="display:flex;align-items:center;gap:10px">
            <button data-speak="${esc(pt)}" aria-label="朗读 ${esc(pt)}"
              style="border:1px solid var(--c-border);background:var(--c-surface);border-radius:999px;min-width:38px;height:38px;font-size:16px;cursor:pointer;flex-shrink:0">🔊</button>
            <div style="min-width:0">
              <div style="font-weight:700;color:var(--c-ink);word-break:break-word">${esc(pt)}</div>
              <div style="font-size:13px;color:var(--c-muted)">${esc(cn)}</div>
            </div>
          </div>`).join('')}
        </div>`}
        <button class="btn" data-find="${esc(x.frag)}" style="margin-top:14px;width:100%;box-sizing:border-box">
          🔎 查含「${esc(x.frag)}」的词
        </button>
      </div>` : ''}
    </div>`;
  }).join('');

  box.querySelectorAll('[data-root]').forEach((el) => el.addEventListener('click', () => {
    openRoot = openRoot === el.dataset.root ? null : el.dataset.root;
    renderLibList(app);
  }));
  box.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    speak(b.dataset.speak);
  }));
  box.querySelectorAll('[data-find]').forEach((b) => b.addEventListener('click', () => {
    searchFrag = b.dataset.find;
    tab = 'search';
    render();
    runSearch(app);
  }));
}


// ---------- 词尾速查 ----------
// 名词化分组用对齐表（词尾 / 变化 / 含义 / 例词对照四列固定对齐，移动端横滑）；
// 其他分组保持卡片。所有卡片与容器 width:100%+box-sizing:border-box+margin:0，
// 覆盖桌面 .pv-card{max-width:760px;margin:auto} 在列容器中逐张缩宽向右错位的问题。
function nomeTableHtml(items) {
  const th = 'padding:10px 12px;text-align:left;font-size:13px;color:var(--c-muted);'
    + 'border-bottom:1px solid var(--c-border);white-space:nowrap;box-sizing:border-box';
  const td = 'padding:12px;vertical-align:top;border-bottom:1px solid var(--c-border);box-sizing:border-box';
  return `
  <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:0;overflow:hidden">
    <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;width:100%;box-sizing:border-box">
      <table style="width:100%;min-width:520px;border-collapse:collapse;table-layout:fixed;box-sizing:border-box">
        <colgroup><col style="width:17%"><col style="width:17%"><col style="width:22%"><col style="width:44%"></colgroup>
        <thead><tr>
          <th style="${th}">词尾</th><th style="${th}">变化</th>
          <th style="${th}">含义</th><th style="${th}">例词对照（原词 → 名词，点名词朗读）</th>
        </tr></thead>
        <tbody>
        ${items.map((x) => {
          const meta = NOME_META[x.r] || { from: '名词 → 名词', pairs: [] };
          const meaning = x.m.replace(/（构成[^）]*）/g, '');
          return `<tr>
            <td style="${td}">
              <div style="font-size:18px;font-weight:800;color:var(--c-ink);overflow-wrap:anywhere;word-break:break-word">${esc(x.r)}</div>
              <div style="margin-top:5px"><span class="pv-tag">${esc(ORIGIN_LABEL[x.o])}</span></div>
              <button data-find="${esc(x.frag)}"
                style="background:none;border:none;padding:6px 0 0;margin:0;font:inherit;font-size:13px;cursor:pointer;color:var(--pv-brand,#5645d4);text-align:left">
                🔎 查含「${esc(x.frag)}」的词</button>
            </td>
            <td style="${td}"><span style="font-size:14px;color:var(--c-ink);overflow-wrap:anywhere;word-break:break-word">${esc(meta.from)}</span></td>
            <td style="${td}">
              <div style="font-size:14px;line-height:1.6;color:var(--c-ink-secondary)">${esc(meaning)}</div>
              <details style="margin-top:6px">
                <summary style="font-size:13px;color:var(--c-muted);cursor:pointer">构词说明</summary>
                <p style="font-size:13px;line-height:1.65;color:var(--c-ink-secondary);margin:6px 0 0">${esc(x.note)}</p>
              </details>
            </td>
            <td style="${td}">${nomePairsHtml(x)}</td>
          </tr>`;
        }).join('')}
        </tbody>
      </table>
    </div>
  </div>
  <p class="pv-note" style="margin:8px 0 0">手机上表格可左右滑动；每行三组对照，箭头左边是原词、右边是变出的名词。</p>`;
}

function suffixCardHtml(x) {
  const open = openRoot === x.r;
  return `
  <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:15px 16px">
    <div data-root="${esc(x.r)}" style="cursor:pointer" role="button" aria-expanded="${open}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
        <div style="min-width:0">
          <span style="font-size:21px;font-weight:800;color:var(--c-ink)">${esc(x.r)}</span>
          <span style="font-size:15px;color:var(--c-ink-secondary);margin-left:8px">${esc(x.m)}</span>
        </div>
        <span style="color:var(--c-muted);font-size:18px;flex-shrink:0">${open ? '▾' : '›'}</span>
      </div>
      <div style="margin-top:7px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="pv-tag">${esc(GROUP_LABEL[suffixGroup(x)])}</span>
        <span class="pv-tag">${esc(ORIGIN_LABEL[x.o])}</span>
      </div>
    </div>
    ${open ? `
    <div style="margin-top:12px;border-top:1px solid var(--c-border);padding-top:12px">
      <p style="font-size:14px;line-height:1.65;color:var(--c-ink-secondary);margin:0 0 12px">${esc(x.note)}</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${x.ex.map(([pt, cn]) => `
        <div style="display:flex;align-items:center;gap:10px">
          <button data-speak="${esc(pt)}" aria-label="朗读 ${esc(pt)}"
            style="border:1px solid var(--c-border);background:var(--c-surface);border-radius:999px;min-width:38px;height:38px;font-size:16px;cursor:pointer;flex-shrink:0">🔊</button>
          <div style="min-width:0">
            <div style="font-weight:700;color:var(--c-ink);word-break:break-word">${esc(pt)}</div>
            <div style="font-size:13px;color:var(--c-muted)">${esc(cn)}</div>
          </div>
        </div>`).join('')}
      </div>
      <button class="btn" data-find="${esc(x.frag)}" style="margin-top:14px;width:100%;box-sizing:border-box">
        🔎 查含「${esc(x.frag)}」的词
      </button>
    </div>` : ''}
  </div>`;
}

function renderSuffixes(app) {
  const body = app.querySelector('#rt-body');
  const suffixes = ROOTS.filter((x) => x.t === 'sufixo');
  const shown = fGroup === 'all' ? suffixes : suffixes.filter((x) => suffixGroup(x) === fGroup);
  const groups = SUFFIX_GROUPS.slice(1).filter((g) => shown.some((x) => suffixGroup(x) === g.key));
  body.innerHTML = `
    <p class="pv-note" style="margin:0 0 10px">共 ${suffixes.length} 个词尾（后缀），按词性变化分组。看到生词先认词尾，就知道它大概是名词、形容词还是副词。名词化用对齐表看原词怎么变名词，其他分组点卡片展开例词。</p>
    ${chipRow(app, SUFFIX_GROUPS, fGroup, 'group')}
    ${groups.map((g) => {
      const items = shown.filter((x) => suffixGroup(x) === g.key);
      return `
      <section style="width:100%;box-sizing:border-box">
        <h2 style="font-size:16px;color:var(--c-ink);margin:16px 0 10px">${esc(g.label)}
          <span style="font-size:13px;color:var(--c-muted);font-weight:400">· ${items.length} 个</span></h2>
        ${g.key === 'nome' ? nomeTableHtml(items) : `
        <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px;width:100%;box-sizing:border-box">
          ${items.map(suffixCardHtml).join('')}
        </div>`}
      </section>`;
    }).join('')}`;

  body.querySelectorAll('[data-group]').forEach((b) => b.addEventListener('click', () => {
    fGroup = b.dataset.group;
    render();
  }));
  body.querySelectorAll('[data-root]').forEach((el) => el.addEventListener('click', () => {
    openRoot = openRoot === el.dataset.root ? null : el.dataset.root;
    renderSuffixes(app);
  }));
  body.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    speak(b.dataset.speak);
  }));
  body.querySelectorAll('[data-find]').forEach((b) => b.addEventListener('click', () => {
    searchFrag = b.dataset.find;
    tab = 'search';
    render();
    runSearch(app);
  }));
}

// ---------- 按词根查词 ----------
function renderSearch(app) {
  const body = app.querySelector('#rt-body');
  body.innerHTML = `
    <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:15px 16px">
      <div style="font-weight:700;color:var(--c-ink)">输入词根片段，在词库里捞同根词</div>
      <p style="font-size:13px;color:var(--c-muted);line-height:1.6;margin:6px 0 12px">
        如 port（携带）、graf（写）、ção（名词后缀）。逐个分片扫描，边扫边出结果，最多显示 60 个，优先常用等级。</p>
      <div style="display:flex;gap:8px">
        <input id="rt-frag" class="pv-input" type="search" value="${esc(searchFrag)}"
          placeholder="词根片段，如 port" aria-label="词根片段" style="flex:1;min-width:0;box-sizing:border-box">
        <button class="btn btn--primary" id="rt-go" style="flex-shrink:0">查词</button>
      </div>
      <div class="pv-chips" style="margin-top:12px;margin-bottom:0">
        ${['port', 'graf', 'ção', 'mente', 'des', 'tele', 'bio', 'cron'].map((f) =>
          `<button class="pv-chip" data-frag="${esc(f)}">${esc(f)}</button>`).join('')}
      </div>
    </div>
    <p class="pv-note" id="rt-status" style="margin:10px 0"></p>
    <div id="rt-results" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;width:100%;box-sizing:border-box"></div>`;

  const input = body.querySelector('#rt-frag');
  const go = () => { searchFrag = input.value.trim(); runSearch(app); };
  body.querySelector('#rt-go').addEventListener('click', go);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  body.querySelectorAll('[data-frag]').forEach((b) => b.addEventListener('click', () => {
    searchFrag = b.dataset.frag;
    input.value = searchFrag;
    runSearch(app);
  }));
  if (searchFrag) runSearch(app);
}

async function runSearch(app) {
  const frag = searchFrag.trim();
  const status = app.querySelector('#rt-status');
  const box = app.querySelector('#rt-results');
  if (!status || !box) return;
  if (frag.length < 2) {
    status.textContent = '片段至少 2 个字母，太短会捞出一大堆无关词。';
    box.innerHTML = '';
    return;
  }
  const token = ++searchToken;
  const q = norm(frag);
  const found = [];
  const seen = new Set();
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  status.textContent = '正在逐片扫描词库…';
  box.innerHTML = '';

  const paint = (done) => {
    const rank = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
    const sorted = [...found].sort((a, b) =>
      (rank[a.level] ?? 6) - (rank[b.level] ?? 6) || a.pt.length - b.pt.length).slice(0, 60);
    status.textContent = done
      ? `扫描完成：含「${frag}」的词共找到 ${found.length} 个${found.length > 60 ? '，显示最常用的 60 个' : ''}。`
      : `扫描中…已找到 ${found.length} 个`;
    box.innerHTML = sorted.map((w) => `
      <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:13px 15px">
        <div style="display:flex;align-items:center;gap:10px">
          <button data-audio="${esc(w.id)}" data-pt="${esc(w.pt)}" aria-label="朗读 ${esc(w.pt)}"
            style="border:1px solid var(--c-border);background:var(--c-surface);border-radius:999px;min-width:38px;height:38px;font-size:16px;cursor:pointer;flex-shrink:0">🔊</button>
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;color:var(--c-ink);word-break:break-word">${highlight(w.pt, frag)}</div>
            <div style="font-size:13px;color:var(--c-muted);line-height:1.55">${esc(shortCn(w.cn))}</div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            ${w.level ? `<span class="pv-tag">${esc(w.level)}</span>` : ''}
            ${w.pos ? `<span class="pv-tag">${esc(w.pos)}</span>` : ''}
          </div>
        </div>
      </div>`).join('') || (done
        ? `<div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;text-align:center;color:var(--c-muted);padding:24px">词库里没有含「${esc(frag)}」的词，换个片段试试。</div>`
        : '');
    box.querySelectorAll('[data-audio]').forEach((b) => b.addEventListener('click', () =>
      playAudio({ id: Number(b.dataset.audio), pt: b.dataset.pt })));
  };

  // 分批扫描：每批 3 个分片并行，避免一次全量加载卡死
  for (let i = 0; i < letters.length; i += 3) {
    if (token !== searchToken) return; // 已切换/重查，放弃旧扫描
    const batch = letters.slice(i, i + 3);
    const shards = await Promise.all(batch.map((l) => loadWordsByLetter(l).catch(() => [])));
    if (token !== searchToken) return;
    for (const words of shards) {
      for (const w of words || []) {
        if (w && w.pt && !seen.has(w.id) && norm(w.pt).includes(q)) {
          seen.add(w.id);
          found.push(w);
        }
      }
    }
    paint(false);
    if (found.length >= 400) break; // 太多就停，已足够挑常用词
  }
  if (token === searchToken) paint(true);
}

function highlight(pt, frag) {
  const i = norm(pt).indexOf(norm(frag));
  if (i < 0) return esc(pt);
  return `${esc(pt.slice(0, i))}<mark style="background:var(--pv-accent,#5645d4);color:#fff;border-radius:4px;padding:0 2px">${esc(pt.slice(i, i + frag.length))}</mark>${esc(pt.slice(i + frag.length))}`;
}

// ---------- 构词练习 ----------
function makeQuiz() {
  const pool = shuffle([...ROOTS]);
  const qs = [];
  for (const x of pool) {
    if (qs.length >= 10) break;
    const kind = qs.length % 2 === 0 ? 'meaning' : 'rootOf';
    if (kind === 'meaning') {
      const wrong = shuffle(ROOTS.filter((y) => y !== x && y.m !== x.m)).slice(0, 3);
      qs.push({
        kind, root: x,
        promptPt: x.r,
        promptCn: `${ORIGIN_LABEL[x.o]} · ${TYPE_LABEL[x.t]}，是什么意思？`,
        options: shuffle([x.m, ...wrong.map((y) => y.m)]),
        answer: x.m,
        word: x.ex[0][0],
      });
    } else {
      const [pt, cn] = x.ex[Math.floor(Math.random() * x.ex.length)];
      const wrong = shuffle(ROOTS.filter((y) => y !== x)).slice(0, 3);
      qs.push({
        kind, root: x,
        promptPt: pt,
        promptCn: `${cn} · 这个词含哪个词根/词缀？`,
        options: shuffle([x.r, ...wrong.map((y) => y.r)]),
        answer: x.r,
        word: pt,
      });
    }
  }
  return { qs, i: 0, score: 0, answered: false, wrongWords: [] };
}

async function markWrongWord(pt) {
  // 在对应首字母分片里找到词条 id，答错进错词本
  try {
    const letter = norm(pt)[0];
    const words = await loadWordsByLetter(letter);
    const hit = (words || []).find((w) => norm(w.pt) === norm(pt));
    if (hit) store.addWrong(hit.id);
  } catch (e) { /* 找不到就不记，不阻断练习 */ }
}

function renderQuiz(app) {
  const body = app.querySelector('#rt-body');
  if (!quiz) {
    body.innerHTML = `
      <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:22px 18px;text-align:center">
        <div style="font-size:34px">✏️</div>
        <div style="font-weight:800;font-size:18px;color:var(--c-ink);margin:8px 0 6px">构词练习</div>
        <p style="font-size:14px;color:var(--c-muted);line-height:1.65;margin:0 0 16px">
          10 题：看词根选含义、看单词选词根。<br>答错的词自动进错词本。</p>
        <button class="btn btn--primary" id="rt-start" style="width:100%">开始练习</button>
      </div>`;
    body.querySelector('#rt-start').addEventListener('click', () => { quiz = makeQuiz(); renderQuiz(app); });
    return;
  }

  if (quiz.i >= quiz.qs.length) {
    const pct = Math.round((quiz.score / quiz.qs.length) * 100);
    body.innerHTML = `
      <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:22px 18px;text-align:center">
        <div class="pv-result__score">${quiz.score} / ${quiz.qs.length}</div>
        <p style="font-size:15px;color:var(--c-ink-secondary);margin:8px 0 4px">
          ${pct >= 80 ? 'Muito bem! 词根感很强 🌱' : pct >= 50 ? 'Bom trabalho! 再练一轮更稳。' : 'Não desistas! 回词根库看看再来。'}</p>
        ${quiz.wrongWords.length ? `<p style="font-size:13px;color:var(--c-muted)">答错已进错词本：${quiz.wrongWords.map(esc).join('、')}</p>` : ''}
        <button class="btn btn--primary" id="rt-again" style="width:100%;margin-top:14px">再来一轮</button>
        <button class="btn" id="rt-tolib" style="width:100%;margin-top:10px">回词根库复习</button>
      </div>`;
    if (pct >= 80 && window.celebrate) window.celebrate(70);
    body.querySelector('#rt-again').addEventListener('click', () => { quiz = makeQuiz(); renderQuiz(app); });
    body.querySelector('#rt-tolib').addEventListener('click', () => { quiz = null; tab = 'lib'; render(); });
    return;
  }

  const q = quiz.qs[quiz.i];
  body.innerHTML = `
    <div class="pv-progress" style="margin-bottom:12px"><div style="width:${(quiz.i / quiz.qs.length) * 100}%"></div></div>
    <div class="card pv-card" style="width:100%;max-width:none;box-sizing:border-box;margin:0;align-self:stretch;flex:0 0 auto;padding:20px 18px">
      <div style="font-size:13px;color:var(--c-muted)">第 ${quiz.i + 1} / ${quiz.qs.length} 题 · 已对 ${quiz.score}</div>
      <div style="font-size:30px;font-weight:800;color:var(--c-ink);margin:12px 0 4px;word-break:break-word">${esc(q.promptPt)}</div>
      <div style="font-size:14px;color:var(--c-muted);margin-bottom:16px">${esc(q.promptCn)}</div>
      <div class="pv-options" id="rt-opts">
        ${q.options.map((o) => `<button class="pv-option" data-v="${esc(o)}">${esc(o)}</button>`).join('')}
      </div>
      <div id="rt-feed"></div>
    </div>`;

  body.querySelectorAll('#rt-opts .pv-option').forEach((b) => b.addEventListener('click', () => {
    if (quiz.answered) return;
    quiz.answered = true;
    const ok = b.dataset.v === q.answer;
    if (ok) quiz.score += 1;
    else { quiz.wrongWords.push(q.word); markWrongWord(q.word); }
    body.querySelectorAll('#rt-opts .pv-option').forEach((x) => {
      x.disabled = true;
      if (x.dataset.v === q.answer) x.classList.add('is-right');
      else if (x === b) x.classList.add('is-wrong');
    });
    const feed = body.querySelector('#rt-feed');
    feed.innerHTML = `
      <div class="pv-feedback" style="margin-top:16px">
        <div class="pv-feedback__title">${ok ? '✅ Certo! 答对了' : '❌ Quase! 差一点'}</div>
        <div class="pv-feedback__word">${esc(q.root.r)} = ${esc(q.root.m)}</div>
        <div class="pv-feedback__cn">${esc(q.root.note)}</div>
        <div style="font-size:14px;color:var(--c-ink-secondary);margin-top:8px">
          ${q.root.ex.map(([pt, cn]) => `${esc(pt)}（${esc(cn)}）`).join(' · ')}</div>
      </div>
      <button class="btn btn--primary" id="rt-next" style="width:100%;margin-top:14px">
        ${quiz.i + 1 >= quiz.qs.length ? '看成绩' : '下一题'}</button>`;
    feed.querySelector('#rt-next').addEventListener('click', () => {
      quiz.i += 1;
      quiz.answered = false;
      renderQuiz(app);
    });
  }));
}
