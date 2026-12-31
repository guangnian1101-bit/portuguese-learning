// ============================================
// explain.js — 答错规则讲解（纯模板，无外部依赖）
// explainWrong(ctx) -> HTML 字符串，可直接插入反馈区。
// ctx 可选字段：
//   type        题型：practice 的 listen/cn2pt/pt2cn/spell/pos/cat/dictate，
//               conj 的 conj-choice/conj-input/conj-identify/conj-transform/conj-listen
//               （也接受 choice/input/identify/transform + verb/tense 时按变位题处理），
//               repair 的 repair-choice/repair-spell/repair-listen
//   correct     正确答案（别名 answer / correctAnswer）
//   user        用户答案（别名 userAnswer / chosen）
//   word        词条 { pt, cn, pos, cat, level }（别名 entry；也可直接传 pt/cn/pos/cat）
//   verb/verbCn 变位题动词原形与中文义
//   tense       时态 id 字符串或 { id, label, cn, desc }（别名 tenseId）
//   pronoun     人称 { pt, cn } 或字符串；pronounIdx 0–5
//   form        变位形式（时态辨认题里 correct 是时态名，形式放这里）
//   sourceTense 句子改时态的原时态
//   reason      错因：拼写/词义/变位/听力（repair 传入时优先按错因讲）
// 另导出 reasonForType(type) 与 explainReason(reason, words) 供错题修复课复用。
// ============================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').trim().toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const hasAccent = s => /[áéíóúàâêôãõç]/i.test(String(s ?? ''));

// ---------- 题型 → 错因 ----------
export function reasonForType(type) {
  switch (type) {
    case 'spell': case 'repair-spell': return '拼写';
    case 'cn2pt': case 'pt2cn': case 'repair-choice': return '词义';
    case 'listen': case 'dictate': case 'repair-listen': case 'conj-listen': return '听力';
    case 'conj': case 'choice': case 'input': case 'identify': case 'transform':
    case 'conj-choice': case 'conj-input': case 'conj-identify': case 'conj-transform':
      return '变位';
    default: return undefined; // pos/cat 等不硬标错因，进修复课归「未分类」
  }
}

// ---------- 词根词尾 / 前缀规律 ----------
const SUFFIX_RULES = [
  [/ç(ão|ões)$/, '-ção/-ções', '动词名词化词尾（阴性名词）：多表示动作、过程或结果，如 informação（信息）、educação（教育）；复数把 -ão 换成 -ões。看到 -ção 先按「名词」处理。'],
  [/s(ão|ões)$/, '-são/-sões', '名词化词尾（阴性），与 -ção 同类，如 decisão（决定）、televisão（电视）；复数 -sões。'],
  [/mente$/, '-mente', '副词词尾：形容词阴性形 + -mente，如 rapidamente（快速地）、normalmente（通常）。看到 -mente 基本就是副词，修饰动词或形容词。'],
  [/(i)dade$/, '-dade/-idade', '抽象名词词尾（阴性）：多由形容词派生，如 verdade（真相）、cidade（城市）、qualidade（质量）。'],
  [/mento$/, '-mento', '名词词尾（阳性）：多表示动作的结果或手段，如 momento（时刻）、conhecimento（知识）。'],
  [/agem$/, '-agem', '名词词尾（阴性）：如 viagem（旅行）、mensagem（消息）、garagem（车库）。'],
  [/eza$/, '-eza', '抽象名词词尾（阴性）：如 certeza（确定）、beleza（美）、natureza（自然）。'],
  [/ismo$/, '-ismo', '名词词尾（阳性）：主义、学说或现象，如 turismo（旅游业）、realismo（现实主义）。'],
  [/ista$/, '-ista', '名词/形容词词尾：从事某职业或持某观点的人，如 jornalista（记者）、artista（艺术家）；阴阳同形。'],
  [/(ável|ível)$/, '-ável/-ível', '形容词词尾：「能够被…的」，如 agradável（令人愉快的）、possível（可能的）。'],
  [/(oso|osa)$/, '-oso/-osa', '形容词词尾：「充满…的」，如 famoso（有名的）、perigoso（危险的）；随名词变阴阳性。'],
  [/(ivo|iva)$/, '-ivo/-iva', '形容词词尾：如 ativo（积极的）、criativo（有创造力的）；也有同形名词。'],
  [/(ando|endo|indo)$/, '-ando/-endo/-indo', '动名词（gerúndio）：表示正在进行，如 falando（正在说）、comendo（正在吃）；欧葡口语更常用 a + 不定式（estou a falar）。'],
  [/(ado|ada|ido|ida)$/, '-ado/-ido', '过去分词：如 falado（说过的）、comido（吃过的）；作形容词时随名词变阴阳数。'],
  [/(inho|inha)$/, '-inho/-inha', '指小词尾：表示小、亲昵或缓和语气，如 cafezinho（一小杯咖啡）、casinha（小房子）。'],
  [/(ar|er|ir)$/, '-ar/-er/-ir', '动词不定式词尾：-ar 第一变位、-er 第二变位、-ir 第三变位。记住词尾类别，变位时词尾规律就定了一大半。'],
  [/al$/, '-al', '常见形容词词尾：如 normal（正常的）、final（最后的）、natural（自然的）；也有名词（如 jornal 报纸），结合语境判断。'],
];
const PREFIX_RULES = [
  [/^des/, 'des-', '前缀 des- 多表否定/反向：如 desfazer（拆开、撤销）、desconhecido（未知的）。'],
  [/^re/, 're-', '前缀 re- 多表「再、重新」：如 refazer（重做）、reler（重读）。'],
  [/^(in|im)/, 'in-/im-', '前缀 in-/im- 多表否定（b/p 前用 im-）：如 impossível（不可能的）、injusto（不公正的）。'],
  [/^pre/, 'pre-', '前缀 pre- 多表「预先」：如 prever（预见）、preparar（准备）。'],
  [/^sobre/, 'sobre-', '前缀 sobre- 表「在…之上/过度」：如 sobreviver（幸存）、sobretudo（大衣；尤其）。'],
  [/^sub/, 'sub-', '前缀 sub- 表「在…之下」：如 substituir（代替）、subterrâneo（地下的）。'],
];

function affixHints(pt) {
  const w = String(pt || '').trim().toLowerCase();
  if (!w || /\s/.test(w)) return [];
  const out = [];
  for (const [re, tag, text] of SUFFIX_RULES) {
    if (re.test(w)) { out.push(`词尾 <b>${esc(tag)}</b>：${esc(text)}`); break; }
  }
  for (const [re, tag, text] of PREFIX_RULES) {
    if (re.test(w) && w.length > tag.length + 2) { out.push(esc(text)); break; }
  }
  return out;
}

// ---------- 易混 / 形近提示 ----------
function confusableHint(correct, user) {
  const c = String(correct || '').trim(), u = String(user || '').trim();
  if (!c || !u || norm(c) === norm(u)) return null;
  if (/[\u4e00-\u9fff]/.test(c) || /[\u4e00-\u9fff]/.test(u)) {
    return '你选的中文义和正确义不是一回事：记词时把葡语词和它的核心义绑成一对，选项里出现「看着眼熟」的中文时先回想词根词尾再选。';
  }
  let prefix = 0;
  while (prefix < Math.min(c.length, u.length) && norm(c[prefix]) === norm(u[prefix])) prefix++;
  if (prefix >= 3) {
    return `易混提醒：<b>${esc(u)}</b> 和 <b>${esc(c)}</b> 开头 ${prefix} 个字母相同（${esc(c.slice(0, prefix))}-），区别在后半截——读选项时把词尾读完再选，别只看开头。`;
  }
  if (c.slice(-2) === u.slice(-2) && c.length > 3) {
    return `易混提醒：<b>${esc(u)}</b> 与 <b>${esc(c)}</b> 词尾相同（-${esc(c.slice(-2))}），区别在词根部分，下次先认词根再看词尾。`;
  }
  return `你选的是 <b>${esc(u)}</b>，正确的是 <b>${esc(c)}</b>：把两个词并排读一遍，记住它们发音和拼写的差别，下次靠差别排除。`;
}

// ---------- 拼写：重音与易错字母 ----------
function spellingHints(correct, user) {
  const c = String(correct || '').trim(), u = String(user || '').trim();
  const out = [];
  if (u && norm(u) === norm(c) && u.toLowerCase() !== c.toLowerCase()) {
    out.push(`字母都对，只差<b>重音/特殊符号</b>：正确写法是 <b>${esc(c)}</b>。符号不是装饰——á/é/í/ó/ú 标重读且读开口，â/ê/ô 读闭口，ã/õ 是鼻化音，ç 读 [s]。`);
  } else if (u) {
    // 找第一处不同，点名易错字母
    const a = norm(c), b = norm(u);
    let i = 0;
    while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
    if (i < a.length && i < b.length) {
      out.push(`从第 ${i + 1} 个字母开始对不上：正确是「…<b>${esc(c.slice(Math.max(0, i - 1), i + 2))}…</b>」，你写的是「…${esc(u.slice(Math.max(0, i - 1), i + 2))}…」。把正确拼写拆开慢读一遍再默写。`);
    } else if (b.length < a.length) {
      out.push(`你少写了结尾：正确拼写 <b>${esc(c)}</b> 比你的多「${esc(c.slice(b.length))}」。葡语词尾字母常读得很弱（尤其 -e、-s、-m），听的时候容易漏，写的时候要补全。`);
    } else if (b.length > a.length) {
      out.push(`你多写了字母：正确拼写是 <b>${esc(c)}</b>。葡语没有双写辅音（除 rr/ss），多半是把弱读元音重复写了。`);
    }
  }
  // 针对正确词本身的易错点
  const w = c.toLowerCase();
  if (/ç/.test(w)) out.push('含 <b>ç</b>：只出现在 a/o/u 前，读 [s]；e/i 前直接写 c 就读 [s]，不用 ç。');
  if (/ss/.test(w)) out.push('含 <b>ss</b>：元音之间读清 [s]；单个 s 在元音之间读 [z]，拼写别混。');
  if (/rr/.test(w)) out.push('含 <b>rr</b>：读大舌/小舌颤音，和单个 r（闪音）是两个音，拼写也不同。');
  if (/(lh|nh|ch)/.test(w)) out.push('含二合字母 <b>lh/nh/ch</b>：lh≈[ʎ]、nh≈[ɲ]、ch≈[ʃ]，是一个音一个整体，别拆开记。');
  if (/ão/.test(w)) out.push('含 <b>ão</b>：鼻化双元音，复数多变 -ões；写的时候 ã 上面的波浪号别漏。');
  if (/^h/.test(w)) out.push('词首 <b>h 不发音</b>，但拼写必须写，如 hoje、homem——听写时最容易漏。');
  if (/(qu|gu)[ei]/.test(w)) out.push('含 <b>qu/gu + e/i</b>：u 多半不发音（que 读 [kɨ]、guerra 读 [ˈɡɛʁɐ]），拼写时 u 不能省。');
  if (/x/.test(w)) out.push('含 <b>x</b>：读法多变（[ʃ]/[ks]/[z]/[s]），这个字母只能靠单词整体记忆。');
  if (hasAccent(w) && !(u && norm(u) === norm(c))) {
    const acc = [...w].filter(ch => /[áéíóúàâêôãõ]/.test(ch)).join(' ');
    out.push(`注意符号 <b>${esc(acc)}</b>：它标出重读音节或鼻化，默写时先想「重音落在哪」再落笔。`);
  } else if (!hasAccent(w) && w.length >= 4 && !/\s/.test(w)) {
    out.push('这个词没有重音符号：重音按默认规则落（多在倒数第二音节），所以不用加符号，别凭感觉加。');
  }
  return out.slice(0, 4);
}

// ---------- 听力：连读弱读 ----------
function listeningHints(pt) {
  const w = String(pt || '').trim().toLowerCase();
  const out = ['欧葡口语元音弱化很厉害：非重读的 <b>e</b> 常读成很轻的 [ɨ] 甚至近乎消失，<b>o</b> 读 [u]，<b>a</b> 读 [ɐ]——听不清的音节多半是这三个弱读元音，先抓重读音节再补全。'];
  if (/e$/.test(w)) out.push('词尾 <b>-e</b> 读得极弱，几乎听不见，但拼写和选词时它都在。');
  if (/s$/.test(w)) out.push('词尾 <b>-s</b> 在欧葡读 [ʃ]（像英语 sh），句中连读到浊音前会变 [ʒ]、到元音前变 [z]。');
  if (/ão|ã|õ/.test(w)) out.push('含<b>鼻化音 ã/õ/ão</b>：声音从鼻腔出，听起来像元音后带个弱鼻音，别误听成 -am/-an 的完整音节。');
  if (/(lh|nh|ch)/.test(w)) out.push('含 <b>lh/nh/ch</b>：分别约 [ʎ]/[ɲ]/[ʃ]，是一个音，听到别拆成两个字母。');
  if (/rr|^r/.test(w)) out.push('含 <b>rr/词首 r</b>：读小舌擦音 [ʁ]，和词中单个 r 的闪音 [ɾ] 完全不同。');
  if (/[aeiou][aeiou]/.test(w)) out.push('含相邻元音：欧葡常连读成一个音节或弱化前一个，听写时按拼写规则补回两个元音字母。');
  out.push('复听一遍时跟着默念：先听重读音节定位，再逐个核对弱读部分。');
  return out.slice(0, 4);
}

// ---------- 词性 / 分类判断依据 ----------
const POS_BASIS = {
  '名词': '判断依据：能加冠词 o/a/um/uma，能变单复数，指人、事、物或抽象概念。',
  '动词': '判断依据：能随时态和人称变位（eu/tu/ele…形式不同），表示动作或状态；不定式多以 -ar/-er/-ir 结尾。',
  '形容词': '判断依据：修饰名词，随名词变阴阳性/单复数（-o/-a/-os/-as），能放在名词后或系动词 ser/estar 后。',
  '副词': '判断依据：修饰动词、形容词或其他副词，本身不变形；-mente 结尾是典型标志。',
  '代词': '判断依据：代替名词出现（eu/tu/ele/este/aquele…），不带具体词义、靠语境指代。',
  '介词': '判断依据：连接名词短语表关系（de/em/para/com/sem…），本身不变形，后面必跟名词性成分。',
  '连词': '判断依据：连接词、短语或句子（e/mas/ou/porque/que…），起衔接作用。',
  '感叹词': '判断依据：独立表达情绪或呼唤（oh!/ai!/olá!），不参与句子结构。',
  '数词': '判断依据：表示数量或顺序（um/dois/primeiro…），回答「多少/第几」。',
  '短语': '判断依据：固定搭配、整体记义，拆开逐词翻译往往不对，按一整块背。',
};
function posHints(word, correctPos) {
  const out = [];
  if (POS_BASIS[correctPos]) out.push(`<b>${esc(word?.pt || '')}</b> 是<b>${esc(correctPos)}</b>。${esc(POS_BASIS[correctPos])}`);
  out.push(...affixHints(word?.pt));
  if (word?.cn) out.push(`结合释义记：「${esc(String(word.cn).split(/[；;。]/)[0])}」——词义指向什么，词性通常就跟着走。`);
  return out;
}
function catHints(word, correctCat) {
  const out = [`<b>${esc(word?.pt || '')}</b>（${esc(String(word?.cn || '').split(/[；;。]/)[0])}）归「<b>${esc(correctCat || word?.cat || '')}</b>」类。`];
  out.push('分类题先想使用场景：这个词最常在什么场合出现（吃饭、出行、工作…），场景对了类别基本就对了。');
  out.push(...affixHints(word?.pt));
  out.push(`记忆钩子：把 ${esc(word?.pt || '这个词')} 放进「${esc(correctCat || word?.cat || '该类别')}」的画面里想一遍，下次先想画面再选类别。`);
  return out;
}

// ---------- 变位：时态规则表 ----------
const PERSONS = ['eu（我）', 'tu（你）', 'ele/ela（他/她）', 'nós（我们）', 'vós（你们·古）', 'eles/elas（他们）'];
const TENSE_INFO = {
  presente: { label: '现在时', use: '现在经常性的动作或状态', rule: '词干 + 人称词尾：-ar → -o/-as/-a/-amos/-ais/-am；-er → -o/-es/-e/-emos/-eis/-em；-ir → -o/-es/-e/-imos/-is/-em。eu 形多以 -o 结尾是标志。' },
  perfeito: { label: '过去完成时', use: '过去已完成的一次性动作', rule: '-ar → -ei/-aste/-ou/-amos/-astes/-aram；-er → -i/-este/-eu/-emos/-estes/-eram；-ir → -i/-iste/-iu/-imos/-istes/-iram。tu 形 -ste、eles 形 -ram 是标志。' },
  imperfeito: { label: '未完成过去时', use: '过去习惯、背景或正在进行的动作', rule: '-ar → -ava/-avas/-ava/-ávamos/-áveis/-avam；-er/-ir → -ia/-ias/-ia/-íamos/-íeis/-iam。eu 与 ele 形式相同，靠主语区分。' },
  futuro: { label: '将来时', use: '将来要发生的动作', rule: '不定式整体 + -ei/-ás/-á/-emos/-eis/-ão（dizer/fazer/trazer 例外：dir-/far-/trar-）。词尾带重音符号是标志。' },
  condicional: { label: '条件式', use: '「将会、可能会」，礼貌请求也常用', rule: '不定式整体 + -ia/-ias/-ia/-íamos/-íeis/-iam。注意和未完成过去时 -er/-ir 的 -ia 形区分：条件式前面是不定式全形。' },
  conj_presente: { label: '虚拟式现在', use: '愿望、怀疑、可能性：Espero que…', rule: '取现在时 eu 形词干，换「对立元音」：-ar 动词用 e 系词尾（-e/-es/-e/-emos/-eis/-em），-er/-ir 动词用 a 系词尾（-a/-as/-a/-amos/-ais/-am）。' },
  conj_imperfeito: { label: '虚拟式过去', use: '过去的假设、条件：Se eu pudesse…', rule: '过去完成时 eles 形去 -ram，加 -sse/-sses/-sse/-ssemos/-sseis/-ssem（nós/vós 形带重音）。看到 -sse 基本就是它。' },
  imperativo: { label: '命令式', use: '命令、请求、建议；否定式 = não + 虚拟式现在', rule: 'tu 形 = 现在时 ele 形；você/nós/vocês 形 = 虚拟式现在对应人称；vós 形 = 现在时 vós 去 -s。没有 eu 形。' },
  infinitivo_pessoal: { label: '人称不定式', use: '带人称词尾的不定式：para eu falar, para nós falarmos', rule: '不定式 + 人称词尾：eu/ele 不变、tu +-es、nós +-mos、vós +-des、eles +-em。' },
};
const IRREGULAR = new Set(['ser', 'estar', 'ter', 'ir', 'fazer', 'querer', 'poder', 'dizer', 'saber',
  'ver', 'dar', 'vir', 'trazer', 'haver', 'pôr', 'sair', 'ler', 'ouvir', 'pedir', 'dormir', 'caber', 'valer', 'rir', 'cair']);

function conjHints(ctx) {
  const verb = ctx.verb || ctx.word?.pt || '';
  const form = ctx.form || ctx.correct || '';
  const tenseId = typeof ctx.tense === 'string' ? ctx.tense : (ctx.tense?.id || ctx.tenseId || '');
  const info = TENSE_INFO[tenseId];
  const pronoun = typeof ctx.pronoun === 'string' ? ctx.pronoun
    : (ctx.pronoun ? `${ctx.pronoun.pt}（${ctx.pronoun.cn}）` : (ctx.pronounIdx != null ? PERSONS[ctx.pronounIdx] : ''));
  const out = [];
  if (info) {
    out.push(`先锁定时态：<b>${esc(info.label)}</b>——${esc(info.use)}。${pronoun ? `人称是 <b>${esc(pronoun)}</b>。` : ''}`);
    out.push(`词尾规律：${esc(info.rule)}`);
  }
  // 词干 vs 词尾拆分提示
  const stem = verb.replace(/(ar|er|ir)$/, '');
  if (verb && form) {
    if (stem && form.toLowerCase().startsWith(norm(stem).slice(0, Math.max(2, stem.length - 1)))) {
      out.push(`拆开看：<b>${esc(verb)}</b> 去掉不定式词尾得词干「${esc(stem)}-」，加上该时态人称词尾就是 <b>${esc(form)}</b>。下次先定时态、再定人称、最后拼词尾。`);
    } else if (IRREGULAR.has(verb.toLowerCase())) {
      out.push(`<b>${esc(verb)}</b> 是高频不规则动词，<b>${esc(form)}</b> 不能按规则词尾硬推，要整形记忆；这类动词在日常对话里出现率最高，值得单独背变位表。`);
    } else {
      out.push(`<b>${esc(form)}</b> 的词干有变化（拼写/元音调整以保持发音），记的时候把「${esc(verb)} → ${esc(form)}」当一对记。`);
    }
  }
  if (ctx.type === 'conj-identify' || ctx.type === 'identify') {
    out.push('时态辨认抓标志词尾：-sse→虚拟式过去；-va→未完成过去（-ar）；-rei/-rás/-rá→将来时；-ei/-ou/-eu/-iu（eu/ele）→过去完成；-mos→nós 人称；不定式全形 + -ia→条件式。');
  }
  if ((ctx.type === 'conj-transform' || ctx.type === 'transform') && ctx.sourceTense) {
    const src = typeof ctx.sourceTense === 'string' ? ctx.sourceTense : (ctx.sourceTense.label || ctx.sourceTense.cn);
    out.push(`改时态只换动词形式，人称不变：从「${esc(src)}」换到「${esc(info?.label || '')}」，主语和其余句子成分都不动。`);
  }
  if (ctx.type === 'conj-listen') {
    out.push('听变位抓词尾音：-am/-em 是鼻化尾音、-mos 有清晰的 [muʃ]、tu 形词尾 -s 读 [ʃ]；弱读的词尾元音别漏听。');
  }
  const user = ctx.user || '';
  if (user && form && norm(user) !== norm(form) && !/[\u4e00-\u9fff]/.test(user)) {
    out.push(`你选/写的 <b>${esc(user)}</b> 多半是同动词的另一时态或另一人称形式——排除法：先确认时态对不对，再确认人称词尾对不对，两步都对才是答案。`);
  }
  return out.slice(0, 4);
}

// ---------- 主入口 ----------
export function explainWrong(ctx = {}) {
  const word = ctx.word || ctx.entry || (ctx.pt ? { pt: ctx.pt, cn: ctx.cn, pos: ctx.pos, cat: ctx.cat, level: ctx.level } : null);
  const correct = ctx.correct ?? ctx.answer ?? ctx.correctAnswer ?? '';
  const user = ctx.user ?? ctx.userAnswer ?? ctx.chosen ?? '';
  const type = ctx.type || '';
  const isConj = type.startsWith('conj') || ['choice', 'input', 'identify', 'transform'].includes(type)
    || !!(ctx.verb || ctx.tense || ctx.tenseId);
  const c = { ...ctx, word, correct, user, type };

  let title = '💡 讲解';
  let lines = [];
  if (isConj) {
    title = '💡 变位讲解 · 先定时态，再定人称';
    lines = conjHints(c);
  } else if (type === 'spell' || type === 'repair-spell' || ctx.reason === '拼写') {
    title = '💡 拼写讲解 · 重音与易错字母';
    lines = [...spellingHints(correct || word?.pt, user), ...affixHints(word?.pt || correct)];
  } else if (type === 'listen' || type === 'dictate' || type === 'repair-listen' || ctx.reason === '听力') {
    title = '💡 听力讲解 · 连读与弱读';
    lines = listeningHints(word?.pt || correct);
    if (type === 'dictate') lines.push(...spellingHints(word?.pt || correct, user).slice(0, 2));
    const ch = confusableHint(correct, user);
    if (ch && type === 'listen') lines.push(ch);
  } else if (type === 'pos') {
    title = '💡 词性讲解 · 判断依据';
    lines = posHints(word, correct || word?.pos);
  } else if (type === 'cat') {
    title = '💡 分类讲解 · 场景联想';
    lines = catHints(word, correct || word?.cat);
  } else { // cn2pt / pt2cn / repair-choice / 词义 / 兜底
    title = '💡 词义讲解 · 词根词尾与易混词';
    if (word?.pt) {
      lines.push(`<b>${esc(word.pt)}</b>${word.pos ? `（${esc(word.pos)}）` : ''} = ${esc(String(word.cn || '').split(/[；;。]/)[0])}。把葡语形和核心义绑成一对记，别只记中文。`);
    }
    lines.push(...affixHints(word?.pt || correct));
    const ch = confusableHint(correct, user);
    if (ch) lines.push(ch);
    if (!lines.length) lines.push('回看正确答案，把它和题干绑在一起默念一遍，再继续下一题。');
  }

  lines = [...new Set(lines.filter(Boolean))].slice(0, 5);
  return `<div class="explain-wrong" style="text-align:left;margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--c-brand-soft,rgba(0,0,0,.04));border:1px solid var(--c-border,rgba(0,0,0,.08))">
    <div style="font-weight:700;font-size:14px;margin-bottom:6px">${esc(title)}</div>
    <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.65;color:var(--c-ink-secondary,inherit)">
      ${lines.map(l => `<li>${l}</li>`).join('')}
    </ul>
  </div>`;
}

// ---------- 修复课：按错因的规则讲解卡内容 ----------
const REASON_LESSONS = {
  '拼写': {
    title: '✏️ 拼写错因 · 先攻重音与易错字母',
    points: [
      '符号定重音：á/é/í/ó/ú 标重读（开口），â/ê/ô 闭口，ã/õ 鼻化，ç=[s]。默写前先想「重音落在哪一音节」。',
      '高频易错：ç 只在 a/o/u 前；ss=[s]、单 s 元音间=[z]；lh/nh/ch 是单个音的二合字母；词首 h 不发音但要写；qu/gu+e/i 里 u 多不发音但不能省。',
      '词尾弱读字母最易漏：-e、-s、-m 听着轻，写时必须补全。',
      '练法：看一遍 → 遮住默写 → 对照找第一处不同 → 只重写错的那一段。',
    ],
  },
  '词义': {
    title: '📖 词义错因 · 用词根词尾拆词',
    points: [
      '词尾先行：-ção/-dade/-mento 多是名词，-mente 是副词，-ável/-ível/-oso 多是形容词，-ar/-er/-ir 是动词。先判词性再猜词义，选项立刻少一半。',
      '前缀定向：des-/in-/im- 多否定，re- 是「再」，pre- 是「预先」，sobre-/sub- 是上下关系。',
      '易混词多是同开头或同词尾：读选项把整个词读完，区别往往在后半截。',
      '记词绑核心义：一个葡语词只绑一个最常用中文义，次要义以后靠语境补。',
    ],
  },
  '变位': {
    title: '🔄 变位错因 · 时态 × 人称两步定位',
    points: [
      '两步法：先由句意定时态（现在/已完成/习惯背景/将来/假设），再由主语定人称词尾；两步有一歩错，形式就错。',
      '标志词尾：现在时 eu 多 -o；过去完成 tu -ste、eles -ram；未完成 -ava/-ia；将来是不定式 + -ei/-ás/-á；虚拟式过去 -sse。',
      '虚拟式现在换「对立元音」：-ar 动词用 e 系词尾，-er/-ir 动词用 a 系词尾，词干取现在时 eu 形。',
      '高频不规则（ser/estar/ter/ir/fazer…）整形背表，别用规则硬推。',
    ],
  },
  '听力': {
    title: '🎧 听力错因 · 抓重音、补弱读',
    points: [
      '欧葡弱读：非重读 e≈[ɨ] 近乎消失、o=[u]、a=[ɐ]。先抓住重读音节定位单词，再补弱读部分。',
      '词尾 -e 极弱、-s 读 [ʃ]；连读时 s 到元音前变 [z]、到浊音前变 [ʒ]，词界会被抹平。',
      '鼻化音 ã/õ/ão 和二合字母 lh/nh/ch 是单个音，听到别拆。',
      '练法：听一遍选词 → 看文本跟读一遍 → 再盲听一遍确认。',
    ],
  },
  '未分类': {
    title: '🗂️ 未分类错因 · 先给错词归类',
    points: [
      '这类错词还没标错因：先在错词本里给它们标上拼写/词义/变位/听力，下次修复课就能对症下药。',
      '通用判读：词尾判词性（-ção 名词、-mente 副词、-ar/-er/-ir 动词），场景判类别。',
      '本轮用混合题型重练，答错时留意自己到底卡在拼写、词义还是听力。',
    ],
  },
};

export function explainReason(reason, words = []) {
  const lesson = REASON_LESSONS[reason] || REASON_LESSONS['未分类'];
  const examples = (words || []).slice(0, 3)
    .map(w => `<b>${esc(w.pt)}</b>${w.cn ? `（${esc(String(w.cn).split(/[；;。]/)[0].slice(0, 14))}）` : ''}`)
    .join('、');
  const affix = (words || []).flatMap(w => affixHints(w.pt)).slice(0, 2);
  return `<div class="explain-reason" style="text-align:left">
    <div style="font-weight:700;font-size:15px;margin-bottom:6px">${esc(lesson.title)}</div>
    <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.65;color:var(--c-ink-secondary,inherit)">
      ${lesson.points.map(p => `<li>${esc(p)}</li>`).join('')}
      ${affix.map(a => `<li>本组例子：${a}</li>`).join('')}
    </ul>
    ${examples ? `<div style="margin-top:8px;font-size:13px;color:var(--c-muted)">本组错词示例：${examples}</div>` : ''}
  </div>`;
}
