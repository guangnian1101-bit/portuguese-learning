// ============================================
// srs.js — 简易 SM-2 间隔复习引擎
// 数据：store.state.srs = { [wordId]: { ef, interval, reps, due: 'YYYY-MM-DD' } }
//   ef       难度因子（Easiness Factor），初始 2.5，下限 1.3
//   interval 当前复习间隔（天）
//   reps     连续答对次数
//   due      下次到期日期
// ============================================

import { store } from './store.js';

const MIN_EF = 1.3;
const DEFAULT_EF = 2.5;

// 本地日期 'YYYY-MM-DD'（按用户所在时区，避免 UTC 跨日偏差）
function dateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return dateStr(d);
}

// 确保 store.state.srs 存在并返回它（不 emit，避免订阅者重渲染循环）
export function ensureSrs() {
  if (!store.state.srs || typeof store.state.srs !== 'object') {
    store.state.srs = {};
  }
  return store.state.srs;
}

/**
 * 给一个单词打分（SM-2）。
 * @param {string} wordId 单词 id
 * @param {number} quality 0–5：0 完全忘记 … 3 勉强想起 … 5 轻松答对
 * @returns {{ef:number, interval:number, reps:number, due:string}} 更新后的条目（副本）
 */
export function gradeWord(wordId, quality) {
  const srs = ensureSrs();
  const q = Math.max(0, Math.min(5, Math.round(Number(quality) || 0)));

  const prev = srs[wordId] || { ef: DEFAULT_EF, interval: 0, reps: 0, due: dateStr() };

  // 更新难度因子：答得越差 ef 降得越多，下限 1.3
  let ef = prev.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  ef = Math.max(MIN_EF, Math.round(ef * 100) / 100);

  let reps;
  let interval;
  if (q >= 3) {
    // 答对：间隔 1 天 → 6 天 → 上次间隔 × ef
    reps = prev.reps + 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.max(1, Math.round(prev.interval * ef));
  } else {
    // 答错：重置，明天再复习
    reps = 0;
    interval = 1;
  }

  const entry = { ef, interval, reps, due: addDays(interval) };
  srs[wordId] = entry;
  store.emit();
  return { ...entry };
}

// 到期（due <= 今天）的单词 id 数组，按到期日从早到晚排序
export function dueWords() {
  const srs = ensureSrs();
  const today = dateStr();
  return Object.keys(srs)
    .filter((id) => srs[id] && srs[id].due <= today)
    .sort((a, b) => (srs[a].due < srs[b].due ? -1 : srs[a].due > srs[b].due ? 1 : 0));
}

// 复习统计：总数 / 今日到期 / 学习中（间隔 < 21 天）/ 已掌握（间隔 >= 21 天）
export function srsStats() {
  const srs = ensureSrs();
  const entries = Object.values(srs).filter(Boolean);
  const due = dueWords().length;
  const mastered = entries.filter((e) => e.interval >= 21).length;
  return {
    total: entries.length,
    due,
    learning: entries.length - mastered,
    mastered,
  };
}
