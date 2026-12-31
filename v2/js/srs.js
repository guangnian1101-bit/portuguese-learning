// ============================================
// srs.js — FSRS 简化版间隔复习引擎 + Anki 导出
// 数据：store.state.srs = { [wordId]: entry }
//   entry = {
//     stability:  记忆稳定性 S（天）：保持率降到 90% 所需天数，越大记得越牢
//     difficulty: 难度 D，1（最易）–10（最难）
//     interval:   当前复习间隔（天），由 stability 按目标保持率推导
//     reps:       连续答对次数（兼容旧字段）
//     lapses:     遗忘次数
//     due:        下次到期日期 'YYYY-MM-DD'
//     lastReview: 上次复习日期 'YYYY-MM-DD'
//     ef:         旧 SM-2 难度因子，由 difficulty 折算保留（兼容旧代码读取）
//   }
// 旧 SM-2 条目 {ef, interval, reps, due} 在 ensureSrs() 时就地迁移（保留 due），
// 之后 gradeWord 一律按 FSRS 更新。dueWords()/srsStats() 接口不变，
// srsStats 额外返回 avgRetrievability（平均当前保持率 0–1）与 avgStability。
//
// 算法（FSRS 简化版，目标保持率 0.9）：
//   保持率 R(t,S) = (1 + FACTOR·t/S)^DECAY，FACTOR=19/81，DECAY=-0.5
//     → t = S 时 R 恰为 0.9；间隔 I = S/FACTOR·(r^(1/DECAY) − 1)，r=0.9 时 I=S。
//   评分映射：quality 0–2 → Again(1)，3 → Hard(2)，4 → Good(3)，5 → Easy(4)
//     （与 pages/srs.js 四档 1/3/4/5、pages/practice.js 的 1/4 兼容）
//   新词初始稳定性 S0 按评分取 [0.5, 1.2, 3.0, 6.0] 天，初始难度 D0 = 8.7 − 1.2·评分。
//   答对（Hard/Good/Easy）：S' = S·(1 + e^1.55·(11−D)·S^−0.12·(e^(1.02·(1−R)) − 1)·k)
//     k 为 Hard 惩罚 0.23 / Good 1 / Easy 奖励 2.99（FSRS 默认权重量级）；
//     同日重复答对（R=1）只给 5%/10%/20% 的小幅下限增长，防间隔被吹大。
//   答错（Again）：S' = min(S, max(0.3, 1.94·D^−0.11·((S+1)^0.296 − 1)·e^(2.27·(1−R))))
//   难度更新：D 先按评分线性调整（Again +1.4 … Easy −0.7，步长随距边界衰减），
//     再 10% 向 Good 的初始难度 5.1 均值回归，钳制在 1–10。
//   间隔钳制 1–365 天。
// ============================================

import { store, localDateStr, shiftDateStr } from './store.js?v=47';
import { getWordById, loadWordsByLetter } from './data.js?v=47';

export const TARGET_RETENTION = 0.9;
const FACTOR = 19 / 81;
const DECAY = -0.5;
const MAX_INTERVAL = 365;
const MIN_STABILITY = 0.3;
// 新词初始稳定性（天）：Again / Hard / Good / Easy
const INIT_STABILITY = [0.5, 1.2, 3.0, 6.0];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const round2 = v => Math.round(v * 100) / 100;

// 两个 'YYYY-MM-DD' 相差天数（b − a）
function diffDays(a, b) {
  const [ay, am, ad] = String(a).split('-').map(Number);
  const [by, bm, bd] = String(b).split('-').map(Number);
  return Math.round((new Date(by, bm - 1, bd) - new Date(ay, am - 1, ad)) / 86400000);
}

// 保持率：距上次复习 t 天、稳定性 S 时还记得的概率
export function retrievability(elapsedDays, stability) {
  const S = Math.max(MIN_STABILITY, Number(stability) || MIN_STABILITY);
  const t = Math.max(0, Number(elapsedDays) || 0);
  return Math.pow(1 + FACTOR * t / S, DECAY);
}

// 条目当前保持率（按今天距 lastReview 的天数；无 lastReview 时按 due 反推）
export function entryRetrievability(entry, today = localDateStr()) {
  if (!entry) return 0;
  const last = entry.lastReview
    || (entry.due ? shiftDateStr(entry.due, -(entry.interval || 0)) : today);
  return retrievability(diffDays(last, today), entry.stability);
}

// 由稳定性推导间隔（天）：保持率降到 target 时复习
export function intervalForStability(stability, target = TARGET_RETENTION) {
  const S = Math.max(MIN_STABILITY, Number(stability) || MIN_STABILITY);
  const days = S / FACTOR * (Math.pow(target, 1 / DECAY) - 1);
  return clamp(Math.round(days), 1, MAX_INTERVAL);
}

// difficulty → 旧 ef（兼容读取）：D=4.5 → 2.5，D=9 → 1.3
function efFromDifficulty(D) {
  return clamp(round2(2.5 - (D - 4.5) / 3.75), 1.3, 2.8);
}

// 旧 SM-2 条目 → FSRS 字段（就地补齐，保留 due/interval/reps 不变）
//   stability ≈ interval（SM-2 间隔本就是「快忘时复习」，与 S 定义接近），下限 0.5
//   difficulty 由 ef 线性映射：ef 2.5 → D 4.5，ef 1.3 → D 9
//   lastReview ≈ due − interval
function migrateEntry(e) {
  if (!e || typeof e !== 'object') return e;
  if (typeof e.stability === 'number' && typeof e.difficulty === 'number') return e;
  const interval = Math.max(0, Math.round(Number(e.interval) || 0));
  const ef = clamp(Number(e.ef) || 2.5, 1.3, 2.8);
  e.stability = round2(Math.max(0.5, interval || 0.5));
  e.difficulty = round2(clamp(4.5 + (2.5 - ef) * 3.75, 1, 10));
  e.reps = Math.max(0, Math.round(Number(e.reps) || 0));
  e.lapses = Math.max(0, Math.round(Number(e.lapses) || 0));
  if (!e.due) e.due = localDateStr();
  if (!e.lastReview) e.lastReview = shiftDateStr(e.due, -interval);
  if (typeof e.ef !== 'number') e.ef = ef;
  return e;
}

// 确保 store.state.srs 存在并迁移旧条目（不 emit，避免订阅者重渲染循环；
// 迁移结果会在下一次 emit 时落盘）
export function ensureSrs() {
  if (!store.state.srs || typeof store.state.srs !== 'object') {
    store.state.srs = {};
  }
  for (const id of Object.keys(store.state.srs)) migrateEntry(store.state.srs[id]);
  return store.state.srs;
}

// quality 0–5 → FSRS 评分 1–4
function ratingOf(quality) {
  const q = clamp(Math.round(Number(quality) || 0), 0, 5);
  if (q <= 2) return 1; // Again
  if (q === 3) return 2; // Hard
  if (q === 4) return 3; // Good
  return 4; // Easy
}

function initDifficulty(rating) {
  return clamp(round2(8.7 - 1.2 * rating), 1, 10);
}

function nextDifficulty(D, rating) {
  // Again +1.4 / Hard +0.7 / Good 0 / Easy −0.7，越靠近边界步长越小
  const step = -0.7 * (rating - 3);
  let d = step > 0 ? D + step * (10 - D) / 9 : D + step * D / 9;
  d = 0.9 * d + 0.1 * initDifficulty(3); // 向 Good 初始难度均值回归
  return clamp(round2(d), 1, 10);
}

/**
 * 给一个单词打分（FSRS 简化版）。
 * @param {string|number} wordId 单词 id
 * @param {number} quality 0–5：0–2 忘了 … 3 模糊 … 4 记得 … 5 熟练
 * @returns {object} 更新后的条目（副本，含 stability/difficulty/interval/reps/lapses/due/lastReview/ef）
 */
export function gradeWord(wordId, quality) {
  const srs = ensureSrs();
  const rating = ratingOf(quality);
  const today = localDateStr();
  const prev = srs[wordId] ? migrateEntry({ ...srs[wordId] }) : null;

  let stability;
  let difficulty;
  let reps;
  let lapses;

  if (!prev) {
    // 新词：初始稳定性/难度只看第一次评分
    stability = INIT_STABILITY[rating - 1];
    difficulty = initDifficulty(rating);
    reps = rating >= 2 ? 1 : 0;
    lapses = rating === 1 ? 1 : 0;
  } else {
    const elapsed = Math.max(0, diffDays(prev.lastReview || today, today));
    const R = retrievability(elapsed, prev.stability);
    difficulty = nextDifficulty(prev.difficulty, rating);
    if (rating === 1) {
      // 遗忘：稳定性大幅回落但不归零（FSRS lapse 公式），明天左右再见
      const sLapse = 1.94 * Math.pow(prev.difficulty, -0.11)
        * (Math.pow(prev.stability + 1, 0.296) - 1)
        * Math.exp(2.27 * (1 - R));
      stability = clamp(Math.min(prev.stability, sLapse), MIN_STABILITY, MAX_INTERVAL);
      reps = 0;
      lapses = (prev.lapses || 0) + 1;
    } else {
      // 答对：越易（D 低）/越临近遗忘（R 低）时想起，稳定性增长越多
      const k = rating === 2 ? 0.23 : rating === 4 ? 2.99 : 1;
      let growth = Math.exp(1.55) * (11 - prev.difficulty)
        * Math.pow(prev.stability, -0.12)
        * (Math.exp(1.02 * (1 - R)) - 1) * k;
      // 同日重复答对（R=1）公式增长为 0，只给小幅下限，避免练习里同词多次答对吹大间隔
      if (elapsed === 0) growth = Math.max(growth, [0, 0.05, 0.1, 0.2][rating - 1]);
      stability = clamp(prev.stability * (1 + growth), MIN_STABILITY, MAX_INTERVAL);
      reps = (prev.reps || 0) + 1;
      lapses = prev.lapses || 0;
    }
  }

  stability = round2(stability);
  const interval = intervalForStability(stability);
  const entry = {
    stability,
    difficulty,
    interval,
    reps,
    lapses,
    due: shiftDateStr(today, interval),
    lastReview: today,
    ef: efFromDifficulty(difficulty),
  };
  srs[wordId] = entry;
  store.emit();
  return { ...entry };
}

// 到期（due <= 今天）的单词 id 数组，按到期日从早到晚排序
export function dueWords() {
  const srs = ensureSrs();
  const today = localDateStr();
  return Object.keys(srs)
    .filter((id) => srs[id] && srs[id].due <= today)
    .sort((a, b) => (srs[a].due < srs[b].due ? -1 : srs[a].due > srs[b].due ? 1 : 0));
}

// 复习统计：总数 / 今日到期 / 学习中（间隔 < 21 天）/ 已掌握（间隔 >= 21 天）
// + avgRetrievability 平均当前保持率（0–1）/ avgStability 平均稳定性（天）
export function srsStats() {
  const srs = ensureSrs();
  const entries = Object.values(srs).filter(Boolean);
  const due = dueWords().length;
  const mastered = entries.filter((e) => e.interval >= 21).length;
  const today = localDateStr();
  const avgRetrievability = entries.length
    ? Math.round(entries.reduce((sum, e) => sum + entryRetrievability(e, today), 0)
        / entries.length * 1000) / 1000
    : 0;
  const avgStability = entries.length
    ? round2(entries.reduce((sum, e) => sum + (e.stability || 0), 0) / entries.length)
    : 0;
  return {
    total: entries.length,
    due,
    learning: entries.length - mastered,
    mastered,
    avgRetrievability,
    avgStability,
  };
}

// ============================================
// Anki 导出
// kind: 'fav'（收藏）| 'wrong'（错词）| 'srs'（全部 SRS 词）；别名 starred/all 亦可。
// CSV 列：pt,cn,level,pos,tags。level/pos 用 data.js 的
// getWordById（id-index）→ letter → loadWordsByLetter 补全；
// 分片里查不到时退回 id-index 的 pt/cn（level/pos 留空）；
// id-index 里也没有的 id 跳过并计入 skipped。
// 文件头带 Anki 导入指令（#separator/#html/#columns），UTF-8 BOM 防 Excel/Anki 乱码。
// ============================================

const ANKI_KINDS = {
  fav: { tag: 'fav', ids: () => Object.keys(store.state.starred || {}) },
  starred: { tag: 'fav', ids: () => Object.keys(store.state.starred || {}) },
  wrong: { tag: 'wrong', ids: () => Object.keys(store.state.wrong || {}) },
  srs: { tag: 'srs', ids: () => Object.keys(ensureSrs()) },
  all: { tag: 'srs', ids: () => Object.keys(ensureSrs()) },
};

function csvCell(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim();
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// 生成 CSV 文本（不触发下载，便于测试/复用）
// 返回 { kind, csv, count, skipped }
export async function buildAnkiCSV(kind) {
  const spec = ANKI_KINDS[kind];
  if (!spec) throw new Error(`未知导出类型: ${kind}（应为 fav / wrong / srs）`);
  const ids = spec.ids();

  // 按 letter 分组批量加载分片，避免逐词重复 fetch（data.js 内部也有缓存）
  const infos = await Promise.all(ids.map(async id => ({ id, info: await getWordById(id) })));
  const letters = [...new Set(infos.map(x => x.info && x.info.letter).filter(Boolean))];
  const shardByLetter = new Map();
  await Promise.all(letters.map(async letter => {
    const words = await loadWordsByLetter(letter);
    shardByLetter.set(letter, new Map(words.map(w => [String(w.id), w])));
  }));

  const rows = [];
  let skipped = 0;
  for (const { id, info } of infos) {
    if (!info || !info.pt) { skipped += 1; continue; }
    const full = info.letter ? shardByLetter.get(info.letter)?.get(String(id)) : null;
    const pt = (full && full.pt) || info.pt;
    const cn = (full && full.cn) || info.cn || '';
    const level = (full && full.level) || '';
    const pos = (full && full.pos) || '';
    const tags = ['pt-learn', spec.tag, level].filter(Boolean).join(' ');
    rows.push([pt, cn, level, pos, tags].map(csvCell).join(','));
  }

  const csv = '\uFEFF'
    + '#separator:comma\n#html:false\n#columns:pt,cn,level,pos,tags\n'
    + rows.join('\n') + (rows.length ? '\n' : '');
  return { kind: spec.tag, csv, count: rows.length, skipped };
}

// 生成并在浏览器下载 Anki CSV。无可导出词时不下载。
// 返回 { kind, count, skipped, filename|null }
export async function exportAnkiCSV(kind) {
  const { csv, count, skipped, kind: tag } = await buildAnkiCSV(kind);
  if (count === 0 || typeof document === 'undefined') {
    return { kind: tag, count, skipped, filename: null };
  }
  const filename = `anki-${tag}-${localDateStr()}.csv`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { kind: tag, count, skipped, filename };
}
