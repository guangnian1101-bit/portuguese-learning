// ============================================
// pages/conj.js — 动词变位练习（9 时态/式 · 5 题型 · A1–C1）
// 时态：现在时 / 过去完成时 / 未完成过去时 / 将来时 / 条件式 /
//       虚拟式现在 / 虚拟式过去 / 命令式 / 人称不定式
// 题型：选变位 / 填空变位 / 时态辨认 / 句子改时态 / 听音选变位（可混合）
// 错词本：localStorage conj_wrongbook（原有方式）；完成一轮 store.updateStreak()
// ============================================

import { router } from '../router.js?v=47';
import { store } from '../store.js?v=47';
import { speak } from '../audio.js?v=47';
import { ALL_VERBS, EXTRA_VERBS, CONJ_CORRECTIONS } from '../data/conj-data.js?v=47';
import { explainWrong } from '../explain.js?v=47';

const TENSES = [
  { id: 'presente',        label: '现在时',       cn: 'Presente do Indicativo',              desc: '现在经常性的动作或状态' },
  { id: 'perfeito',        label: '过去完成时',   cn: 'Pretérito Perfeito',                  desc: '过去已完成的一次性动作' },
  { id: 'imperfeito',      label: '未完成过去时', cn: 'Pretérito Imperfeito',                desc: '过去习惯、背景或正在进行的动作' },
  { id: 'futuro',          label: '将来时',       cn: 'Futuro do Indicativo',                desc: '将来要发生的动作' },
  { id: 'condicional',     label: '条件式',       cn: 'Condicional',                         desc: '“将会、可能会”，礼貌请求也常用' },
  { id: 'conj_presente',   label: '虚拟式现在',   cn: 'Presente do Conjuntivo',              desc: '愿望、怀疑、可能性：Espero que…' },
  { id: 'conj_imperfeito', label: '虚拟式过去',   cn: 'Pretérito Imperfeito do Conjuntivo',  desc: '过去的假设、条件：Se eu pudesse…' },
  { id: 'imperativo',      label: '命令式',       cn: 'Imperativo',                          desc: '命令、请求、建议；否定式 = não + 虚拟式现在' },
  { id: 'infinitivo_pessoal', label: '人称不定式', cn: 'Infinitivo Pessoal',                 desc: '带人称词尾的不定式：para eu falar, para nós falarmos' },
];
const TENSE_BY_ID = Object.fromEntries(TENSES.map(t => [t.id, t]));

const QUESTION_TYPES = [
  { id: 'mix',       label: '🎲 混合',       desc: '5 种题型轮换' },
  { id: 'choice',    label: '📝 选变位',     desc: '四选一' },
  { id: 'input',     label: '✏️ 填空变位',   desc: '输入形式' },
  { id: 'identify',  label: '🔎 时态辨认',   desc: '给形式选时态' },
  { id: 'transform', label: '🔁 句子改时态', desc: '原句改成目标时态' },
  { id: 'listen',    label: '🔊 听音选变位', desc: '听发音选形式' },
];
const TYPE_IDS = QUESTION_TYPES.filter(t => t.id !== 'mix').map(t => t.id);
const TYPE_LABEL = Object.fromEntries(QUESTION_TYPES.map(t => [t.id, t.label]));

// ---------- 数据装配：补缺失动词、校正、推导命令式/人称不定式/虚拟式过去 ----------
const VERBS = { ...ALL_VERBS, ...EXTRA_VERBS };
for (const [v, byTense] of Object.entries(CONJ_CORRECTIONS)) {
  if (!VERBS[v]) continue;
  for (const [tid, cells] of Object.entries(byTense)) {
    if (!VERBS[v].tenses[tid]) VERBS[v].tenses[tid] = ['', '', '', '', '', ''];
    for (const [idx, form] of Object.entries(cells)) VERBS[v].tenses[tid][Number(idx)] = form;
  }
}

// 虚拟式过去 = 过去完成时 eles 形式去 -ram + -sse/-sses/-sse/-ssemos/-sseis/-ssem
// 例：falaram→falasse/falássemos，fizeram→fizesse/fizéssemos，deram→desse/déssemos
const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
function deriveConjImperfeito(data) {
  const eles = data.tenses.perfeito[5];
  const stem = eles.endsWith('ram') ? eles.slice(0, -3) : eles;
  const accented = stem.replace(/([aeiou])([^aeiou]*)$/, (m, v, rest) => (ACCENT[v] || v) + rest);
  return [stem + 'sse', stem + 'sses', stem + 'sse', accented + 'ssemos', accented + 'sseis', stem + 'ssem'];
}

// 命令式：tu = 现在时 ele 形式；você/nós/vocês = 虚拟式现在；vós = 现在时 vós 去 -s
// 例：fala / fale / falemos / falai / falem；ser 不规则：sê / seja / sejamos / sede / sejam
function deriveImperativo(verb, data) {
  if (verb === 'ser') return ['', 'sê', 'seja', 'sejamos', 'sede', 'sejam'];
  const pres = data.tenses.presente;
  const conj = data.tenses.conj_presente;
  return ['', pres[2], conj[2], conj[3], pres[4].replace(/s$/, ''), conj[5]];
}

// 人称不定式 = 不定式 + -es/-mos/-des/-em（pôr 特殊：pores/pormos/pordes/porem）
function deriveInfinitivoPessoal(verb) {
  if (verb === 'pôr') return ['pôr', 'pores', 'pôr', 'pormos', 'pordes', 'porem'];
  return [verb, verb + 'es', verb, verb + 'mos', verb + 'des', verb + 'em'];
}

for (const [v, data] of Object.entries(VERBS)) {
  if (!data.tenses.conj_imperfeito) data.tenses.conj_imperfeito = deriveConjImperfeito(data);
  data.tenses.imperativo = deriveImperativo(v, data);
  data.tenses.infinitivo_pessoal = deriveInfinitivoPessoal(v);
}

const COMMON_VERBS = ['ser', 'estar', 'ter', 'ir', 'fazer', 'querer', 'poder', 'dizer', 'saber', 'ver', 'dar', 'vir'];

const PRONOUNS = [
  { pt: 'eu', cn: '我', idx: 0 },
  { pt: 'tu', cn: '你', idx: 1 },
  { pt: 'ele/ela', cn: '他/她', idx: 2 },
  { pt: 'nós', cn: '我们', idx: 3 },
  { pt: 'vós', cn: '你们（古/正式）', idx: 4 },
  { pt: 'eles/elas', cn: '他们', idx: 5 },
];
// 命令式的人称叫法（você/vocês 与 ele/eles 同下标）
function pronounLabel(tenseId, idx) {
  if (tenseId === 'imperativo') {
    return [
      { pt: '—', cn: '无' }, { pt: 'tu', cn: '你' }, { pt: 'você', cn: '您/你' },
      { pt: 'nós', cn: '我们' }, { pt: 'vós', cn: '你们' }, { pt: 'vocês', cn: '你们' },
    ][idx];
  }
  return PRONOUNS[idx];
}

// ---------- 分级：核心动词池（规则 -ar/-er/-ir + 高频不规则，形式已校核） ----------
const LEVELS = {
  A1: ['ser', 'estar', 'ter', 'ir', 'dar', 'ver', 'saber', 'haver',
       'falar', 'estudar', 'trabalhar', 'morar', 'gostar', 'precisar', 'comprar', 'fechar', 'pensar', 'entrar', 'voltar', 'olhar',
       'comer', 'vender', 'aprender', 'escrever', 'ler', 'viver', 'partir'],
  A2: ['fazer', 'querer', 'poder', 'dizer', 'vir', 'trazer', 'dever',
       'sair', 'chegar', 'ficar', 'passar', 'mandar', 'acabar', 'começar', 'pagar', 'ganhar', 'levar', 'jogar',
       'perder', 'responder', 'contar', 'ouvir', 'pedir', 'dormir'],
  B1: ['conhecer', 'parecer', 'oferecer', 'aparecer', 'nascer', 'crescer', 'descer',
       'acreditar', 'virar', 'subir', 'servir', 'sentir', 'seguir', 'repetir', 'preferir', 'conseguir',
       'escolher', 'resolver'],
  B2: ['proteger', 'corrigir', 'dirigir', 'exigir', 'desenvolver', 'envolver',
       'caber', 'valer', 'rir', 'cair', 'pôr'],
  C1: ['construir', 'destruir', 'concluir', 'possuir', 'diminuir', 'reunir'],
};
const CORE_VERBS = [...new Set(Object.values(LEVELS).flat())].filter(v => VERBS[v]);

// 各等级开放的时态（低等级先不碰虚拟式过去等难点）
const LEVEL_TENSES = {
  A1: ['presente', 'perfeito', 'imperfeito', 'futuro', 'imperativo'],
  A2: ['presente', 'perfeito', 'imperfeito', 'futuro', 'condicional', 'imperativo'],
  B1: ['presente', 'perfeito', 'imperfeito', 'futuro', 'condicional', 'conj_presente', 'imperativo', 'infinitivo_pessoal'],
  B2: TENSES.map(t => t.id),
  C1: TENSES.map(t => t.id),
};

let quizList = [];
let quizIdx = 0;
let score = 0;
let answered = false;
let tableVerb = null;
let tableTense = 'presente';
let searchResult = null;
let showAllVerbs = false;
let allVerbsFilter = '';
let quizLevel = 'all'; // all / A1 / A2 / B1 / B2 / C1 / wrongbook / favorites / daily
let quizType = 'mix';  // mix / choice / input / identify / transform / listen

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shortCn = cn => String(cn || '').split(/[；;。]/)[0].trim().slice(0, 24);
const norm = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// 每日打卡
function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function getDailyRecord() {
  try { return JSON.parse(localStorage.getItem('conj_daily') || '{}'); }
  catch { return {}; }
}
function getStreakDays() {
  const rec = getDailyRecord();
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (rec[key] && rec[key].done) { streak++; d.setDate(d.getDate() - 1); } else break;
  }
  return streak;
}
function isTodayDone() {
  const rec = getDailyRecord();
  return !!(rec[getTodayStr()] && rec[getTodayStr()].done);
}
function markTodayDone(s, total) {
  const rec = getDailyRecord();
  rec[getTodayStr()] = { done: true, score: s, total, time: Date.now() };
  localStorage.setItem('conj_daily', JSON.stringify(rec));
}
function seededRandom(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 错词本（conj 专属，原有 localStorage 方式；词典错词本 store.addWrong 按词条 id 存，变位题无词条 id 故不混入）
function getWrongBook() {
  try { return JSON.parse(localStorage.getItem('conj_wrongbook') || '[]'); }
  catch { return []; }
}
function addToWrongBook(item) {
  const wb = getWrongBook();
  const key = item.verb + '|' + item.tense + '|' + item.pronoun;
  const existing = wb.find(x => x.key === key);
  if (existing) {
    existing.count++;
    existing.lastWrong = Date.now();
    existing.type = item.type;
    existing.answer = item.answer;
  } else {
    wb.push({ key, verb: item.verb, tense: item.tense, pronoun: item.pronoun, answer: item.answer, type: item.type, count: 1, lastWrong: Date.now() });
  }
  localStorage.setItem('conj_wrongbook', JSON.stringify(wb));
}
function removeFromWrongBook(key) {
  localStorage.setItem('conj_wrongbook', JSON.stringify(getWrongBook().filter(x => x.key !== key)));
}

// 收藏夹
function getFavorites() {
  try { return JSON.parse(localStorage.getItem('conj_favorites') || '[]'); }
  catch { return []; }
}
function isFavorite(v) { return getFavorites().includes(v); }
function toggleFavorite(v) {
  const favs = getFavorites();
  const idx = favs.indexOf(v);
  if (idx >= 0) favs.splice(idx, 1); else favs.push(v);
  localStorage.setItem('conj_favorites', JSON.stringify(favs));
  return idx < 0;
}

// 时态正确率统计
function getTenseStats() {
  try { return JSON.parse(localStorage.getItem('conj_tense_stats') || '{}'); }
  catch { return {}; }
}
function recordTenseResult(tenseId, correct) {
  const stats = getTenseStats();
  if (!stats[tenseId]) stats[tenseId] = { total: 0, correct: 0 };
  stats[tenseId].total++;
  if (correct) stats[tenseId].correct++;
  localStorage.setItem('conj_tense_stats', JSON.stringify(stats));
}
function getWeakestTense() {
  const stats = getTenseStats();
  let weakest = null, lowestRate = 1;
  for (const [tid, s] of Object.entries(stats)) {
    if (s.total >= 5) {
      const rate = s.correct / s.total;
      if (rate < lowestRate) { lowestRate = rate; weakest = tid; }
    }
  }
  return weakest ? { id: weakest, rate: lowestRate, stats: stats[weakest] } : null;
}

// 变位反查索引（变位形式 -> 动词原形）
let formIndex = null;
function buildFormIndex() {
  if (formIndex) return formIndex;
  formIndex = {};
  for (const [verb, data] of Object.entries(VERBS)) {
    for (const tense of Object.values(data.tenses)) {
      for (const form of tense) {
        if (!form) continue;
        if (!formIndex[form]) formIndex[form] = [];
        if (!formIndex[form].includes(verb)) formIndex[form].push(verb);
      }
    }
  }
  return formIndex;
}
function searchVerb(q) {
  q = q.trim().toLowerCase();
  if (!q) return null;
  if (VERBS[q]) return { verb: q, matchedBy: 'lemma' };
  const lemmas = Object.keys(VERBS).filter(v => v.startsWith(q));
  if (lemmas.length === 1) return { verb: lemmas[0], matchedBy: 'lemma' };
  if (lemmas.length > 1) return { suggestions: lemmas.slice(0, 8) };
  buildFormIndex();
  if (formIndex[q]) {
    const verbs = formIndex[q];
    if (verbs.length === 1) return { verb: verbs[0], matchedBy: 'form', form: q };
    return { suggestions: verbs.slice(0, 8), matchedBy: 'form' };
  }
  const partial = Object.keys(formIndex).filter(f => f.includes(q));
  if (partial.length > 0) {
    return { suggestions: [...new Set(partial.flatMap(f => formIndex[f]))].slice(0, 8) };
  }
  return null;
}

// ---------- 出题 ----------
function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickPronounIdx(rng, tenseId) {
  if (tenseId === 'imperativo') return [1, 2, 3, 5][Math.floor(rng() * 4)]; // 无 eu，vós 只在表里看
  const weighted = [0, 1, 2, 2, 3, 5, 5, 4];
  return weighted[Math.floor(rng() * weighted.length)];
}
// 干扰项：同动词的其他形式，优先同人称异时态 / 同时态异人称
function formDistractors(verb, tenseId, pronounIdx, correct, rng) {
  const data = VERBS[verb];
  const preferred = [], rest = [];
  for (const t of TENSES) {
    for (let pi = 0; pi < 6; pi++) {
      const f = data.tenses[t.id][pi];
      if (!f || f === correct) continue;
      if (pi === pronounIdx || t.id === tenseId) preferred.push(f); else rest.push(f);
    }
  }
  const out = [];
  for (const f of [...shuffle(preferred, rng), ...shuffle(rest, rng)]) {
    if (!out.includes(f)) out.push(f);
    if (out.length === 3) break;
  }
  return out;
}
// 例句框架（句子改时态 / 反馈例句）
function sentenceFor(tenseId, pronounIdx, form) {
  const p = pronounLabel(tenseId, pronounIdx).pt.split('/')[0];
  switch (tenseId) {
    case 'presente': return `Hoje, ${p} ${form}.`;
    case 'perfeito': return `Ontem, ${p} ${form}.`;
    case 'imperfeito': return `Antes, ${p} ${form} todos os dias.`;
    case 'futuro': return `Amanhã, ${p} ${form}.`;
    case 'condicional': return `${cap(p)} ${form} se fosse possível.`;
    case 'conj_presente': return `É importante que ${p} ${form}.`;
    case 'conj_imperfeito': return `Se ${p} ${form}, seria ótimo.`;
    case 'imperativo': return `${cap(form)}!`;
    case 'infinitivo_pessoal': return `Para ${p} ${form}, é preciso tempo.`;
    default: return `${cap(p)} ${form}.`;
  }
}
const SENTENCE_CN = {
  presente: '今天，……（现在时）', perfeito: '昨天，……了（过去完成时）',
  imperfeito: '以前，每天都……（未完成过去时）', futuro: '明天，将……（将来时）',
  condicional: '如果可能的话，会……（条件式）', conj_presente: '重要的是……（虚拟式现在）',
  conj_imperfeito: '如果当时……就好了（虚拟式过去）', imperativo: '……！（命令式）',
  infinitivo_pessoal: '为了……，需要时间（人称不定式）',
};

function makeQuestion({ pool, tenseIds, type, rng, fixed = null }) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const verb = fixed?.verb || pool[Math.floor(rng() * pool.length)];
    const tenseId = fixed?.tense || tenseIds[Math.floor(rng() * tenseIds.length)];
    const pronounIdx = fixed?.pronoun ?? pickPronounIdx(rng, tenseId);
    if (tenseId === 'imperativo' && pronounIdx === 0) continue;
    const correct = VERBS[verb].tenses[tenseId][pronounIdx];
    if (!correct) continue;
    const base = {
      type, verb, verbCn: shortCn(VERBS[verb].cn), tense: TENSE_BY_ID[tenseId],
      pronoun: pronounLabel(tenseId, pronounIdx), pronounIdx, correct,
      wrongKey: fixed?.wrongKey || null,
    };
    if (type === 'input') return { ...base, opts: [correct], ans: 0 };
    if (type === 'identify') {
      // 形式必须在本动词同人称下唯一对应一个时态，避免 comemos 这类歧义
      const sameFormTenses = TENSES.filter(t => VERBS[verb].tenses[t.id][pronounIdx] === correct);
      if (sameFormTenses.length > 1 && !fixed) continue;
      const others = shuffle(TENSES.filter(t => t.id !== tenseId), rng).slice(0, 3);
      const optTenses = shuffle([TENSE_BY_ID[tenseId], ...others], rng);
      return { ...base, opts: optTenses.map(t => `${t.label} · ${t.cn}`), ans: optTenses.findIndex(t => t.id === tenseId) };
    }
    if (type === 'transform') {
      const sources = tenseIds.filter(id => id !== tenseId && !(id === 'imperativo' && pronounIdx === 0));
      if (!sources.length) continue;
      const sourceId = sources[Math.floor(rng() * sources.length)];
      const sourceForm = VERBS[verb].tenses[sourceId][pronounIdx];
      if (!sourceForm || sourceForm === correct) continue;
      const distractors = formDistractors(verb, tenseId, pronounIdx, correct, rng);
      if (distractors.length < 3) continue;
      const opts = shuffle([correct, ...distractors], rng);
      return {
        ...base, opts, ans: opts.indexOf(correct),
        sourceTense: TENSE_BY_ID[sourceId], sourceForm,
        sourceSentence: sentenceFor(sourceId, pronounIdx, sourceForm),
        targetSentence: sentenceFor(tenseId, pronounIdx, '______'),
      };
    }
    // choice / listen
    const distractors = formDistractors(verb, tenseId, pronounIdx, correct, rng);
    if (distractors.length < 3) continue;
    const opts = shuffle([correct, ...distractors], rng);
    return { ...base, opts, ans: opts.indexOf(correct) };
  }
  return null;
}

function buildQuiz() {
  quizList = [];
  let rng = Math.random;
  let pool, tenseIds = TENSES.map(t => t.id);

  if (quizLevel === 'wrongbook') {
    const wb = getWrongBook().filter(w => VERBS[w.verb] && TENSE_BY_ID[w.tense]);
    if (wb.length === 0) { alert('错词本是空的！先去练习吧。'); quizLevel = 'all'; return; }
    const picked = shuffle(wb, rng).slice(0, 10);
    quizList = picked.map(w => makeQuestion({
      pool: [w.verb], tenseIds, rng,
      type: TYPE_IDS.includes(w.type) ? w.type : 'choice',
      fixed: { verb: w.verb, tense: w.tense, pronoun: w.pronoun, wrongKey: w.key },
    })).filter(Boolean);
  } else {
    if (LEVELS[quizLevel]) { pool = LEVELS[quizLevel].filter(v => VERBS[v]); tenseIds = LEVEL_TENSES[quizLevel]; }
    else if (quizLevel === 'favorites') {
      pool = getFavorites().filter(v => VERBS[v]);
      if (pool.length === 0) { alert('收藏夹是空的！搜索动词后点⭐收藏吧。'); quizLevel = 'all'; return; }
    } else if (quizLevel === 'daily') {
      pool = CORE_VERBS;
      rng = seededRandom(getTodayStr());
    } else pool = CORE_VERBS;

    // 混合模式：5 种题型各 2 题，顺序打乱
    const types = quizType === 'mix'
      ? shuffle([...TYPE_IDS, ...TYPE_IDS], rng)
      : Array(10).fill(quizType);
    quizList = types.map(type => makeQuestion({ pool, tenseIds, type, rng })).filter(Boolean);
  }
  quizIdx = 0;
  score = 0;
  answered = false;
}

export function render() {
  const app = document.getElementById('app');
  if (searchResult) renderSearchResult(app);
  else if (showAllVerbs) renderAllVerbs(app);
  else if (tableVerb) renderTable(app);
  else if (quizList.length === 0) renderHome(app);
  else renderQuiz(app);
}

const TABBAR = `
  <nav class="tabbar">
    <button class="tabbar__item" onclick="router.navigate('/')">首页</button>
    <button class="tabbar__item" onclick="router.navigate('/learn')">学习</button>
    <button class="tabbar__item" onclick="router.navigate('/grammar')">语法</button>
    <button class="tabbar__item is-active" onclick="router.navigate('/conj')">变位</button>
    <button class="tabbar__item" onclick="router.navigate('/stats')">统计</button>
  </nav>`;

function renderHome(app) {
  const levelBtn = (id, label, extra = '') =>
    `<button class="btn ${quizLevel === id ? 'btn--primary' : 'btn--ghost'}" style="padding:6px 12px; font-size:12px; ${extra}" onclick="window.__setLevel('${id}')">${label}</button>`;
  app.innerHTML = `
    <div class="page container">
      <div style="display:flex; align-items:center; gap:12px; margin:24px 0 16px">
        <button class="btn btn--ghost" onclick="router.navigate('/')" style="padding:8px 12px">← 返回</button>
        <h1 style="margin:0">🔄 动词变位</h1>
      </div>
      <p style="color:var(--c-muted); margin:0 0 16px">${Object.keys(VERBS).length} 个动词可查变位表 · ${CORE_VERBS.length} 个核心动词出题 · 9 个时态/式 · 5 种题型 · 每轮 10 题。</p>

      <div class="card" style="padding:16px; margin-bottom:16px; background:linear-gradient(135deg, #667eea 0%, #764ba2 100%); color:#fff; cursor:pointer" onclick="window.__startDaily()">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <div>
            <div style="font-weight:700; font-size:16px">📅 每日变位打卡</div>
            <div style="font-size:13px; opacity:0.9; margin-top:4px">连续打卡 ${getStreakDays()} 天 · 每天10题混合题型</div>
          </div>
          <div style="font-size:24px">${isTodayDone() ? '✅' : '🔥'}</div>
        </div>
      </div>

      ${(() => {
        const weak = getWeakestTense();
        if (!weak || !TENSE_BY_ID[weak.id]) return '';
        const t = TENSE_BY_ID[weak.id];
        const pct = Math.round(weak.rate * 100);
        return `<div class="card" style="padding:14px 16px; margin-bottom:16px; background:#fff3e0; border-left:4px solid #ff9800">
          <div style="font-size:13px; color:#ff9800; font-weight:600; margin-bottom:4px">💪 薄弱环节提醒</div>
          <div style="font-size:14px">「${t.label}」正确率只有 ${pct}%（${weak.stats.correct}/${weak.stats.total}题），多练练这个时态吧！</div>
        </div>`;
      })()}

      <div style="font-weight:600; font-size:13px; margin-bottom:8px">等级（时态随等级开放）</div>
      <div style="display:flex; gap:6px; margin-bottom:12px; flex-wrap:wrap">
        ${levelBtn('all', '全部')}
        ${levelBtn('A1', 'A1 入门')}
        ${levelBtn('A2', 'A2 基础')}
        ${levelBtn('B1', 'B1 中级')}
        ${levelBtn('B2', 'B2 中高级')}
        ${levelBtn('C1', 'C1 高级')}
        ${levelBtn('wrongbook', `📕 错词本 (${getWrongBook().length})`, 'background:#f44336; color:#fff')}
        ${levelBtn('favorites', `⭐ 收藏夹 (${getFavorites().length})`, 'background:#ff9800; color:#fff')}
      </div>

      <div style="font-weight:600; font-size:13px; margin-bottom:8px">题型</div>
      <div style="display:flex; gap:6px; margin-bottom:16px; flex-wrap:wrap">
        ${QUESTION_TYPES.map(t => `
          <button class="btn ${quizType === t.id ? 'btn--primary' : 'btn--ghost'}" style="padding:6px 12px; font-size:12px" title="${t.desc}" onclick="window.__setType('${t.id}')">${t.label}</button>
        `).join('')}
      </div>

      <button class="btn btn--primary btn--block" style="margin-bottom:12px" onclick="window.__startConjQuiz()">🚀 开始变位练习（10 题）</button>
      <button class="btn btn--ghost btn--block" style="margin-bottom:16px" onclick="window.__showAllVerbs()">📚 浏览全部动词</button>

      <div style="position:relative; margin-bottom:24px">
        <input id="conj-search" type="text" placeholder="搜索动词或变位形式，如 falar / falei"
          style="width:100%; padding:14px 16px; border-radius:12px; border:1px solid var(--c-border); background:var(--c-card); font-size:15px; box-sizing:border-box"
          onkeydown="if(event.key==='Enter') window.__doConjSearch()" />
        <button onclick="window.__doConjSearch()"
          style="position:absolute; right:6px; top:50%; transform:translateY(-50%); padding:8px 14px; border:none; border-radius:8px; background:var(--c-brand); color:#fff; cursor:pointer; font-size:13px">
          搜索
        </button>
      </div>

      <div style="font-weight:600; margin-bottom:12px">🕐 9 个时态/式</div>
      <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:24px">
        ${TENSES.map(t => `
          <div class="card" style="padding:10px 14px">
            <span style="font-weight:600">${t.label}</span>
            <span style="color:var(--c-muted); font-size:12px"> ${t.cn}</span>
            <div style="font-size:12px; color:var(--c-muted); margin-top:2px">${t.desc}</div>
          </div>`).join('')}
      </div>

      <div style="font-weight:600; margin-bottom:12px">📋 常用动词变位表</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px">
        ${COMMON_VERBS.filter(v => VERBS[v]).map(v => `
          <div class="card" style="padding:12px; cursor:pointer; text-align:center" onclick="window.__showTable('${v}')">
            <div style="font-weight:600">${v}</div>
            <div style="font-size:12px; color:var(--c-muted)">${esc(shortCn(VERBS[v].cn))}</div>
          </div>
        `).join('')}
      </div>
      ${TABBAR}
    </div>
  `;
  window.__startConjQuiz = () => { buildQuiz(); render(); };
  window.__startDaily = () => { quizLevel = 'daily'; quizType = 'mix'; buildQuiz(); render(); };
  window.__setLevel = (lvl) => { quizLevel = lvl; render(); };
  window.__setType = (t) => { quizType = t; render(); };
  window.__showTable = (v) => { tableVerb = v; tableTense = 'presente'; render(); };
  window.__showAllVerbs = () => { showAllVerbs = true; allVerbsFilter = ''; render(); };
  window.__doConjSearch = () => {
    const q = document.getElementById('conj-search').value;
    const result = searchVerb(q);
    if (result && result.verb) { searchResult = { verb: result.verb, tense: 'presente' }; render(); }
    else if (result && result.suggestions) alert('你是不是要找：\n' + result.suggestions.join('\n'));
    else alert('未找到该动词');
  };
}

function renderAllVerbs(app) {
  const allVerbs = Object.keys(VERBS).sort();
  const filtered = allVerbs.filter(v => v.toLowerCase().includes(allVerbsFilter.toLowerCase()));
  const groups = {};
  for (const v of filtered) {
    const letter = v[0].toUpperCase();
    if (!groups[letter]) groups[letter] = [];
    groups[letter].push(v);
  }
  app.innerHTML = `
    <div class="page container">
      <div style="display:flex; align-items:center; gap:12px; margin:24px 0 16px">
        <button class="btn btn--ghost" onclick="window.__backConjHome()" style="padding:8px 12px">← 返回</button>
        <h1 style="margin:0; font-size:20px">📚 全部动词 (${filtered.length})</h1>
      </div>
      <input id="all-verbs-filter" type="text" placeholder="筛选动词..." value="${esc(allVerbsFilter)}"
        style="width:100%; padding:12px 16px; border-radius:12px; border:1px solid var(--c-border); background:var(--c-card); font-size:15px; box-sizing:border-box; margin-bottom:20px"
        oninput="window.__filterAllVerbs(this.value)" />
      <div style="display:flex; flex-direction:column; gap:16px">
        ${Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0])).map(([letter, verbs]) => `
          <div>
            <div style="font-weight:700; font-size:18px; color:var(--c-brand); margin-bottom:8px">${letter}</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px">
              ${verbs.map(v => `
                <div class="card" style="padding:10px 12px; cursor:pointer" onclick="window.__showFromAll('${v}')">
                  <div style="font-weight:600; font-size:14px">${v}</div>
                  <div style="font-size:12px; color:var(--c-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${esc(shortCn(VERBS[v].cn))}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      ${TABBAR}
    </div>
  `;
  window.__backConjHome = () => { showAllVerbs = false; searchResult = null; tableVerb = null; render(); };
  window.__filterAllVerbs = (q) => { allVerbsFilter = q; render(); const el = document.getElementById('all-verbs-filter'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); };
  window.__showFromAll = (v) => { showAllVerbs = false; searchResult = { verb: v, tense: 'presente' }; render(); };
}

function tenseTableHtml(verb, tenseId) {
  const data = VERBS[verb];
  return `
    <div class="card" style="padding:0; overflow:hidden">
      <table style="width:100%; border-collapse:collapse; font-size:15px">
        <thead><tr style="background:var(--c-brand-soft)">
          <th style="padding:12px; text-align:left">人称</th>
          <th style="padding:12px; text-align:left">变位</th>
          <th style="padding:12px; text-align:left">例句</th>
        </tr></thead>
        <tbody>
          ${PRONOUNS.map((p, i) => {
            const form = data.tenses[tenseId][i];
            const label = pronounLabel(tenseId, i);
            return `
            <tr style="border-top:1px solid var(--c-border)">
              <td style="padding:12px; color:var(--c-muted); white-space:nowrap">${label.pt} <small>(${label.cn})</small></td>
              <td style="padding:12px; font-weight:600; white-space:nowrap">${form || '—'}
                ${form ? `<button onclick="window.__speak('${form}')" style="margin-left:6px; border:none; background:none; cursor:pointer; font-size:14px; padding:2px 4px">🔊</button>` : ''}
              </td>
              <td style="padding:12px; color:var(--c-muted); font-size:13px">${form ? esc(sentenceFor(tenseId, i, form)) : ''}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top:12px; font-size:13px; color:var(--c-muted)">${TENSE_BY_ID[tenseId].cn} · ${TENSE_BY_ID[tenseId].desc}</div>
    ${tenseId === 'imperativo' ? `
    <div class="card" style="padding:16px; margin-top:16px; background:#fff3e0; border-left:4px solid #ff9800">
      <div style="font-weight:600; margin-bottom:12px; color:#ff9800">💡 否定命令式（não + 虚拟式现在时）</div>
      <table style="width:100%; border-collapse:collapse; font-size:14px"><tbody>
        ${PRONOUNS.map((p, i) => i === 0 ? '' : `
          <tr style="border-top:1px solid #ffe0b2">
            <td style="padding:8px; color:var(--c-muted)">${pronounLabel('imperativo', i).pt} <small>(${pronounLabel('imperativo', i).cn})</small></td>
            <td style="padding:8px; font-weight:600">não ${data.tenses.conj_presente[i]}!</td>
          </tr>`).join('')}
      </tbody></table>
    </div>` : ''}`;
}

function practiceVerb(verb) {
  quizLevel = 'all';
  quizType = 'mix';
  const types = shuffle([...TYPE_IDS, ...TYPE_IDS], Math.random);
  quizList = types.map(type => makeQuestion({
    pool: [verb], tenseIds: TENSES.map(t => t.id), type, rng: Math.random,
  })).filter(Boolean);
  searchResult = null;
  tableVerb = null;
  quizIdx = 0;
  score = 0;
  answered = false;
  render();
}

function renderSearchResult(app) {
  const v = searchResult.verb;
  const data = VERBS[v];
  const tense = searchResult.tense;
  app.innerHTML = `
    <div class="page container">
      <div style="display:flex; align-items:center; gap:12px; margin:24px 0 16px">
        <button class="btn btn--ghost" onclick="window.__backConjHome()" style="padding:8px 12px">← 返回</button>
      </div>
      <div style="text-align:center; margin-bottom:24px">
        <div style="font-size:14px; color:var(--c-muted); margin-bottom:8px">动词变位</div>
        <div style="font-size:32px; font-weight:700; margin-bottom:8px; display:flex; align-items:center; justify-content:center; gap:12px">
          ${v}
          <button onclick="window.__toggleFav('${v}')" style="border:none; background:none; cursor:pointer; font-size:28px; padding:4px">${isFavorite(v) ? '⭐' : '☆'}</button>
        </div>
        <div style="font-size:14px; color:var(--c-muted)">${esc(shortCn(data.cn))}</div>
      </div>
      <div style="display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap; justify-content:center">
        ${TENSES.map(t => `
          <button class="btn ${t.id === tense ? 'btn--primary' : 'btn--ghost'}" style="padding:8px 14px; font-size:13px"
            onclick="window.__setSearchTense('${t.id}')">${t.label}</button>
        `).join('')}
      </div>
      <button class="btn btn--primary btn--block" style="margin-bottom:20px" onclick="window.__practiceThisVerb('${v}')">✏️ 练这个动词（10题混合题型）</button>
      ${tenseTableHtml(v, tense)}
      ${TABBAR}
    </div>
  `;
  window.__backConjHome = () => { searchResult = null; tableVerb = null; render(); };
  window.__setSearchTense = (tid) => { searchResult.tense = tid; render(); };
  window.__toggleFav = (verb) => { toggleFavorite(verb); render(); };
  window.__practiceThisVerb = practiceVerb;
  window.__speak = (text) => speak(text);
}

function renderTable(app) {
  const v = tableVerb;
  const data = VERBS[v];
  app.innerHTML = `
    <div class="page container">
      <div style="display:flex; align-items:center; gap:12px; margin:24px 0 16px">
        <button class="btn btn--ghost" onclick="window.__backConjHome()" style="padding:8px 12px">← 返回</button>
        <h1 style="margin:0; font-size:20px">${v} <span style="color:var(--c-muted); font-size:14px; font-weight:400">${esc(shortCn(data.cn))}</span></h1>
        <button onclick="window.__toggleFav('${v}')" style="background:none; border:none; font-size:24px; cursor:pointer; margin-left:auto">${isFavorite(v) ? '⭐' : '☆'}</button>
      </div>
      <div style="display:flex; gap:8px; margin-bottom:16px; flex-wrap:wrap">
        ${TENSES.map(t => `
          <button class="btn ${t.id === tableTense ? 'btn--primary' : 'btn--ghost'}" style="padding:8px 14px; font-size:13px" onclick="window.__setTense('${t.id}')">${t.label}</button>
        `).join('')}
      </div>
      ${tenseTableHtml(v, tableTense)}
      <button class="btn btn--primary btn--block" style="margin-top:16px" onclick="window.__practiceThisVerb('${v}')">✏️ 练这个动词（10题混合题型）</button>
      ${TABBAR}
    </div>
  `;
  window.__backConjHome = () => { tableVerb = null; render(); };
  window.__setTense = (tid) => { tableTense = tid; render(); };
  window.__toggleFav = (verb) => { toggleFavorite(verb); render(); };
  window.__practiceThisVerb = practiceVerb;
  window.__speak = (text) => speak(text);
}

function renderQuiz(app) {
  const q = quizList[quizIdx];
  answered = false;
  const tenseHead = `<div style="font-size:13px; color:var(--c-brand); margin-bottom:4px; font-weight:600">${q.tense.label} · ${q.tense.cn}</div>
                     <div style="font-size:12px; color:var(--c-muted); margin-bottom:12px">${q.tense.desc}</div>`;
  const verbLine = `<div style="font-size:20px">${q.verb} <small style="color:var(--c-muted)">（${esc(q.verbCn)}）</small></div>`;
  let prompt = '';
  if (q.type === 'choice' || q.type === 'input') {
    prompt = `${tenseHead}
      <div style="font-size:28px; font-weight:700; margin-bottom:8px">${q.pronoun.pt} <span style="color:var(--c-muted); font-size:18px">(${q.pronoun.cn})</span></div>
      ${verbLine}
      <div style="font-size:13px; color:var(--c-muted); margin-top:8px">${q.type === 'choice' ? 'Escolhe a forma certa. · 选出正确的变位' : 'Escreve a forma certa. · 输入正确的变位'}</div>`;
  } else if (q.type === 'identify') {
    prompt = `<div style="font-size:13px; color:var(--c-brand); margin-bottom:12px; font-weight:600">🔎 时态辨认</div>
      <div style="font-size:32px; font-weight:700; margin-bottom:8px">${q.correct}
        <button onclick="window.__playAnswer()" style="background:none; border:none; font-size:22px; cursor:pointer; padding:4px" title="听发音">🔊</button></div>
      <div style="font-size:15px; color:var(--c-muted)">${q.pronoun.pt} (${q.pronoun.cn}) · ${q.verb}（${esc(q.verbCn)}）</div>
      <div style="font-size:13px; color:var(--c-muted); margin-top:8px">Em que tempo está esta forma? · 这个形式是什么时态？</div>`;
  } else if (q.type === 'transform') {
    prompt = `<div style="font-size:13px; color:var(--c-brand); margin-bottom:12px; font-weight:600">🔁 句子改时态：${q.sourceTense.label} → ${q.tense.label}</div>
      <div style="font-size:19px; margin-bottom:6px">${esc(q.sourceSentence)}</div>
      <div style="font-size:13px; color:var(--c-muted); margin-bottom:14px">${SENTENCE_CN[q.sourceTense.id]}</div>
      <div style="font-size:19px; font-weight:600">${esc(q.targetSentence)}</div>
      <div style="font-size:13px; color:var(--c-muted); margin-top:8px">${q.pronoun.pt} (${q.pronoun.cn}) · ${q.verb}（${esc(q.verbCn)}）→ ${q.tense.cn}</div>`;
  } else if (q.type === 'listen') {
    prompt = `<div style="font-size:13px; color:var(--c-brand); margin-bottom:12px; font-weight:600">🔊 听音选变位</div>
      <button class="btn btn--primary" style="padding:16px 28px; font-size:18px; border-radius:14px" onclick="window.__playAnswer()">🔊 Ouvir · 播放发音</button>
      <div style="font-size:15px; color:var(--c-muted); margin-top:12px">动词：${q.verb}（${esc(q.verbCn)}）</div>
      <div style="font-size:13px; color:var(--c-muted); margin-top:6px">O que ouviste? · 你听到的形式是哪一个？</div>`;
  }

  const optionsHtml = q.type === 'input' ? `
    <input id="conj-input" type="text" placeholder="输入变位形式..." autocomplete="off" autocapitalize="none"
      style="width:100%; padding:16px; border-radius:12px; border:2px solid var(--c-border); background:var(--c-card); font-size:18px; text-align:center; box-sizing:border-box"
      onkeydown="if(event.key==='Enter') window.__answerInput()" />
    <button class="btn btn--primary btn--block" style="margin-top:12px" onclick="window.__answerInput()">确认答案</button>
  ` : `
    <div style="display:flex; flex-direction:column; gap:10px" id="conj-options">
      ${q.opts.map((o, i) => `
        <button class="btn btn--ghost conj-opt" data-i="${i}" style="padding:16px; font-size:16px" onclick="window.__answerConj(${i})">${esc(o)}</button>
      `).join('')}
    </div>
  `;

  app.innerHTML = `
    <div class="page container">
      <div style="display:flex; align-items:center; gap:12px; margin:24px 0 16px">
        <button class="btn btn--ghost" onclick="window.__backConjHome()" style="padding:8px 12px">← 退出</button>
        <h1 style="margin:0; font-size:18px">变位练习 ${quizIdx + 1}/${quizList.length}</h1>
        <span style="margin-left:auto; font-size:12px; color:var(--c-muted)">${TYPE_LABEL[q.type]}${LEVELS[quizLevel] ? ' · ' + quizLevel : ''}</span>
      </div>
      <div class="card" style="padding:24px; text-align:center; margin-bottom:16px">${prompt}</div>
      ${optionsHtml}
      <div id="conj-feedback" style="display:none; margin-top:16px; padding:16px; border-radius:12px; text-align:center"></div>
      ${TABBAR}
    </div>
  `;

  window.__backConjHome = () => { quizList = []; tableVerb = null; render(); };
  window.__playAnswer = () => speak(q.correct);
  if (q.type === 'listen') speak(q.correct);
  if (q.type === 'input') document.getElementById('conj-input')?.focus();

  function showResult(correct, note = '', userAnswer = '') {
    if (answered) return;
    answered = true;
    if (correct) score++;
    recordTenseResult(q.tense.id, correct);
    if (!correct) {
      addToWrongBook({ verb: q.verb, tense: q.tense.id, pronoun: q.pronounIdx, answer: q.correct, type: q.type });
    } else if (q.wrongKey) {
      removeFromWrongBook(q.wrongKey);
    }
    document.querySelectorAll('.conj-opt').forEach(b => {
      b.disabled = true;
      if (Number(b.dataset.i) === q.ans) b.style.cssText += ';border-color:#4caf50;color:#4caf50;font-weight:700';
    });
    const isLast = quizIdx + 1 >= quizList.length;
    let dailyMsg = '';
    if (isLast) {
      store.updateStreak();
      if (quizLevel === 'daily' && !isTodayDone()) {
        markTodayDone(score, quizList.length);
        dailyMsg = `<div style="margin-top:8px; font-size:14px; color:#ff9800">🔥 打卡成功！连续 ${getStreakDays()} 天</div>`;
      }
    }
    const sentence = sentenceFor(q.tense.id, q.pronounIdx, q.correct);
    const fb = document.getElementById('conj-feedback');
    fb.style.display = 'block';
    fb.style.background = correct ? 'rgba(76,175,80,0.1)' : 'rgba(244,67,54,0.1)';
    fb.innerHTML = `
      <div style="font-size:16px; font-weight:600; color:${correct ? '#4caf50' : '#f44336'}">
        ${correct ? '✅ Muito bem!' : '❌ Não foi desta vez.'} A resposta certa é «${q.correct}» — ${q.pronoun.pt}, ${q.tense.cn} de ${q.verb}.
        <button onclick="window.__playAnswer()" style="background:none; border:none; font-size:16px; cursor:pointer">🔊</button>
      </div>
      <div style="font-size:14px; margin-top:4px; color:${correct ? '#4caf50' : '#f44336'}">
        ${correct ? '答对了！' : '答错了，已加入错词本。'}正确答案是 ${q.correct}（${q.verb}「${esc(q.verbCn)}」的${q.tense.label}，${q.pronoun.cn}）${note}
      </div>
      <div style="font-size:14px; margin-top:10px">${esc(sentence)}</div>
      <div style="font-size:12px; color:var(--c-muted); margin-top:2px">${SENTENCE_CN[q.tense.id]}</div>
      ${correct ? '' : explainWrong({ type: 'conj-' + q.type, verb: q.verb, verbCn: q.verbCn, tense: q.tense, pronoun: q.pronoun, pronounIdx: q.pronounIdx, form: q.correct, correct: q.type === 'identify' ? q.opts[q.ans] : q.correct, user: userAnswer, sourceTense: q.sourceTense })}
      ${isLast ? `
        <div style="margin-top:14px; font-size:18px; font-weight:700">完成！得分 ${score}/${quizList.length}</div>
        ${dailyMsg}
        <div style="margin-top:12px; display:flex; gap:10px; justify-content:center">
          <button class="btn btn--primary" onclick="window.__againConj()">再来一轮</button>
          <button class="btn btn--ghost" onclick="window.__backConjHome()">返回</button>
        </div>`
      : `<div style="margin-top:12px"><button class="btn btn--primary" onclick="window.__nextConj()">下一题 →</button></div>`}
    `;
  }

  window.__answerConj = (i) => {
    const btn = document.querySelector(`.conj-opt[data-i="${i}"]`);
    if (btn && i !== q.ans) btn.style.cssText += ';border-color:#f44336;color:#f44336';
    showResult(i === q.ans, '', q.opts[i]);
  };
  window.__answerInput = () => {
    const val = document.getElementById('conj-input').value.trim().toLowerCase();
    const exact = val === q.correct.toLowerCase();
    const accentOnly = !exact && norm(val) === norm(q.correct);
    showResult(exact || accentOnly, accentOnly ? '（注意重音符号）' : '', val);
  };
  window.__nextConj = () => { quizIdx++; render(); };
  window.__againConj = () => { buildQuiz(); render(); };
}
