// ============================================
// gamify.js — 每日任务 + XP/等级 + 打卡冻结卡
// 状态（store.state）：
//   xp: number                     累计经验，每 100 XP 升一级
//   xpLog: [{date, n, reason}]     最近 30 条 XP 流水（store.addXP 维护）
//   quests: { date, done: {key: true} }  今日任务完成状态，跨日自动重置
//   freeze: { month, left, usedDates[] } 冻结卡，每月 2 张（store.ensureFreeze 维护）
//   activeDays: { 'YYYY-MM-DD': true | 'freeze' } 打卡日历
// 冻结卡的消耗逻辑在 store.js（updateStreak / checkStreakFreeze），避免循环 import；
// 本模块做任务定义、等级称号与对外接口汇总。
// ============================================

import { store, localDateStr, shiftDateStr } from './store.js?v=47';
import { dueWords } from './srs.js?v=47';

export const XP_PER_LEVEL = 100;
export const FREEZE_PER_MONTH = 2;

// 等级称号（按等级下限匹配，取不大于当前等级的最高档）
const TITLES = [
  [1, '初学者'],
  [2, '入门者'],
  [3, '探索者'],
  [5, '进阶者'],
  [8, '葡语达人'],
  [12, '葡语大师'],
  [16, '近母语者'],
  [20, '母语级'],
];

export function titleForLevel(level) {
  let title = TITLES[0][1];
  for (const [min, name] of TITLES) if (level >= min) title = name;
  return title;
}

// XP → 等级信息：{ xp, level, title, intoLevel, toNext, pct }
// intoLevel = 本级已攒 XP（0–99），toNext = 距下一级还差多少，pct = 本级进度 0–100
export function levelInfo(xp = store.state.xp) {
  const total = Math.max(0, Math.round(Number(xp) || 0));
  const level = Math.floor(total / XP_PER_LEVEL) + 1;
  const intoLevel = total % XP_PER_LEVEL;
  return {
    xp: total,
    level,
    title: titleForLevel(level),
    intoLevel,
    toNext: XP_PER_LEVEL - intoLevel,
    pct: intoLevel, // 每级正好 100 XP，intoLevel 即百分比
  };
}

// 确保 gamify 相关字段存在且为今日/当月版本；只在真正改动时 emit（防订阅者重渲染循环）。
// 返回 { xp, quests, freeze, activeDays }
export function ensureGamify() {
  let changed = false;
  const s = store.state;

  if (typeof s.xp !== 'number' || !Number.isFinite(s.xp) || s.xp < 0) {
    s.xp = Math.max(0, Math.round(Number(s.xp) || 0));
    changed = true;
  }
  if (!Array.isArray(s.xpLog)) { s.xpLog = []; changed = true; }

  const today = localDateStr();
  if (!s.quests || typeof s.quests !== 'object' || s.quests.date !== today) {
    s.quests = { date: today, done: {} };
    changed = true;
  } else if (!s.quests.done || typeof s.quests.done !== 'object') {
    s.quests.done = {};
    changed = true;
  }

  const f = store.ensureFreeze();
  if (f.changed) changed = true;
  store.ensureActiveDays();

  if (changed) store.emit();
  return { xp: s.xp, quests: s.quests, freeze: s.freeze, activeDays: s.activeDays };
}

// 增加 XP，返回 { xp, gained, level, title, leveledUp }
export function addXP(n, reason = '') {
  ensureGamify();
  const before = levelInfo();
  const xp = store.addXP(n, reason);
  const after = levelInfo(xp);
  return {
    xp,
    gained: Math.round(Number(n) || 0),
    level: after.level,
    title: after.title,
    leveledUp: after.level > before.level,
  };
}

// 按日期生成今日 3 个任务（确定性：同一天每次调用结果一致）。
// 第 3 个任务在「读 1 篇分级阅读 / 跟读 1 句每日一句」之间按日期交替。
function questDefs(dateStr) {
  // 简单字符串 hash，保证同一日期稳定、相邻日期大概率交替
  let h = 0;
  for (const ch of dateStr) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const due = (() => { try { return dueWords().length; } catch { return 0; } })();

  const third = h % 2 === 0
    ? {
        key: 'read', icon: '📰', title: '读 1 篇分级阅读',
        desc: '读完一篇分级读物，生词顺手收藏',
        xp: 15, route: '/graded', routeLabel: '去阅读',
      }
    : {
        key: 'shadow', icon: '🎙️', title: '跟读 1 句每日一句',
        desc: '打开每日一句，听一遍再跟读评分',
        xp: 15, route: '/daily', routeLabel: '去跟读',
      };

  return [
    {
      key: 'review', icon: '🃏', title: '复习 10 个词',
      desc: due > 0 ? `间隔复习队列今天到期 ${due} 个词，先清掉它们` : '间隔复习队列今天没有到期词，去练一组也算',
      xp: 20, route: '/srs', routeLabel: '去复习',
    },
    {
      key: 'practice', icon: '🎯', title: '做 1 组题型练习',
      desc: '完成一组题型训练，答错的词会自动进错词本',
      xp: 20, route: '/practice', routeLabel: '去练习',
    },
    third,
  ];
}

// 今日任务列表（含完成状态）：[{key, icon, title, desc, xp, route, routeLabel, done}]
export function todayQuests() {
  const { quests } = ensureGamify();
  return questDefs(quests.date).map(q => ({ ...q, done: !!quests.done[q.key] }));
}

// 手动标记任务完成并发放 XP。防重复领取：已完成再调直接返回 already。
// 返回 { ok, already?, quest?, xpGained, xp, level, title, leveledUp, allDone }
export function completeQuest(key) {
  const { quests } = ensureGamify();
  const quest = questDefs(quests.date).find(q => q.key === key);
  if (!quest) return { ok: false, reason: 'unknown-quest', xpGained: 0, ...levelInfo() };
  if (quests.done[key]) {
    return { ok: false, already: true, quest, xpGained: 0, ...levelInfo() };
  }
  quests.done[key] = true;
  const r = addXP(quest.xp, `每日任务：${quest.title}`);
  store.updateStreak(); // 完成任务算今日活跃（可能顺带触发冻结卡保昨天）
  const allDone = questDefs(quests.date).every(q => quests.done[q.key]);
  return { ok: true, quest, xpGained: quest.xp, allDone, ...r };
}

// 检查并（在断签 1 天时）自动消耗冻结卡保 streak。逻辑在 store，见 store.checkStreakFreeze。
// 返回 { used, date?, left, streak }
export function checkStreakFreeze() {
  ensureGamify();
  return store.checkStreakFreeze();
}

// 冻结卡状态：{ month, left, perMonth, usedDates }
export function freezeInfo() {
  const { freeze } = ensureGamify();
  return {
    month: freeze.month,
    left: freeze.left,
    perMonth: FREEZE_PER_MONTH,
    usedDates: [...freeze.usedDates],
  };
}

// 近 N 天打卡日历（从旧到新）：[{ date, weekday: '日'..'六', day: 日号,
//   status: 'active' | 'freeze' | 'missed' | 'today' | 'today-done' }]
// 活跃证据合并：activeDays、freeze.usedDates、lastActive，以及旧数据里
// learned 的日期 / wrong.last / shadowLog 的日期（activeDays 上线前的历史靠这些还原）。
export function calendarDays(n = 14) {
  ensureGamify();
  const s = store.state;
  const active = new Set();
  for (const [d, v] of Object.entries(s.activeDays || {})) if (v === true) active.add(d);
  for (const d of Object.values(s.learned || {})) if (typeof d === 'string') active.add(d);
  for (const w of Object.values(s.wrong || {})) if (w && typeof w.last === 'string') active.add(w.last);
  for (const log of s.shadowLog || []) if (log && typeof log.date === 'string') active.add(log.date);
  if (s.lastActive) active.add(s.lastActive);
  const frozen = new Set((s.freeze && s.freeze.usedDates) || []);
  for (const [d, v] of Object.entries(s.activeDays || {})) if (v === 'freeze') frozen.add(d);

  const today = localDateStr();
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = shiftDateStr(today, -i);
    const [y, m, d] = date.split('-').map(Number);
    let status;
    if (date === today) status = active.has(date) ? 'today-done' : 'today';
    else if (frozen.has(date) && !active.has(date)) status = 'freeze';
    else if (active.has(date)) status = 'active';
    else status = 'missed';
    days.push({ date, weekday: WEEK[new Date(y, m - 1, d).getDay()], day: d, status });
  }
  return days;
}
