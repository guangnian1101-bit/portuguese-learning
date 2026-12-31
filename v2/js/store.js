// ============================================
// store.js — 全局状态管理
// ============================================

import { loadState, saveState } from './storage.js?v=47';

// 本地日期 'YYYY-MM-DD'（按用户时区，避免 UTC 跨日偏差；旧数据 lastActive 为 UTC 日期，
// 仅在午夜前后可能差一天，updateStreak 的冻结/连续判定对此容错）
export function localDateStr(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

// 日期字符串加减天数，返回 'YYYY-MM-DD'
export function shiftDateStr(dateStr, days) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return localDateStr(new Date(y, m - 1, d + days));
}

class Store {
  constructor() {
    this.state = loadState();
    this.listeners = [];
  }

  // 订阅状态变化
  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  // 通知所有订阅者
  emit() {
    saveState(this.state);
    this.listeners.forEach(fn => fn(this.state));
  }

  // 标记已学
  markLearned(wordId, date = new Date().toISOString().slice(0, 10)) {
    this.state.learned[wordId] = date;
    this.emit();
  }

  // 切换收藏
  toggleStar(wordId) {
    if (this.state.starred[wordId]) {
      delete this.state.starred[wordId];
    } else {
      this.state.starred[wordId] = true;
    }
    this.emit();
  }

  // 添加错词（reason: 拼写/词义/变位/听力，可选）
  addWrong(wordId, reason) {
    const today = new Date().toISOString().slice(0, 10);
    if (!this.state.wrong[wordId]) {
      this.state.wrong[wordId] = { count: 0, last: null };
    }
    this.state.wrong[wordId].count += 1;
    this.state.wrong[wordId].last = today;
    this.state.wrong[wordId].mastered = 0;
    if (reason) this.state.wrong[wordId].reason = reason;
    this.emit();
  }

  // 设置错因标签
  setWrongReason(wordId, reason) {
    if (this.state.wrong[wordId]) { this.state.wrong[wordId].reason = reason; this.emit(); }
  }

  // 专项重练答对：连续掌握 2 次自动移出错词本，返回是否已移出
  markWrongMastered(wordId) {
    const w = this.state.wrong[wordId];
    if (!w) return true;
    w.mastered = (w.mastered || 0) + 1;
    if (w.mastered >= 2) { delete this.state.wrong[wordId]; this.emit(); return true; }
    this.emit(); return false;
  }

  // 移出错词
  removeWrong(wordId) {
    delete this.state.wrong[wordId];
    this.emit();
  }

  // 确保冻结卡结构存在并按月重置（每月 2 张，不累积）；静默规范化，不 emit。
  // 返回 { freeze, changed }，changed 表示本次调用改了状态、需要持久化时由调用方 emit。
  ensureFreeze() {
    const month = localDateStr().slice(0, 7);
    const f = this.state.freeze;
    if (!f || typeof f !== 'object' || f.month !== month) {
      // 跨月：补满 2 张；usedDates 保留历史（打卡日历要显示），只做去重/截断防膨胀
      const used = Array.isArray(f && f.usedDates) ? [...new Set(f.usedDates)] : [];
      this.state.freeze = { month, left: 2, usedDates: used.slice(-60) };
      return { freeze: this.state.freeze, changed: true };
    }
    let changed = false;
    if (!Array.isArray(f.usedDates)) { f.usedDates = []; changed = true; }
    const left = Math.max(0, Math.min(2, Math.round(Number(f.left) || 0)));
    if (left !== f.left) { f.left = left; changed = true; }
    return { freeze: f, changed };
  }

  // 确保打卡日历结构存在（静默，不 emit）
  ensureActiveDays() {
    if (!this.state.activeDays || typeof this.state.activeDays !== 'object') {
      this.state.activeDays = {};
    }
    return this.state.activeDays;
  }

  // 增加 XP（n 可为负，但总数不低于 0）；记录最近 30 条流水。返回累计 XP。
  addXP(n, reason = '') {
    const gain = Math.round(Number(n) || 0);
    const cur = Math.max(0, Math.round(Number(this.state.xp) || 0));
    this.state.xp = Math.max(0, cur + gain);
    if (gain !== 0) {
      if (!Array.isArray(this.state.xpLog)) this.state.xpLog = [];
      this.state.xpLog.push({ date: localDateStr(), n: gain, reason: String(reason || '') });
      this.state.xpLog = this.state.xpLog.slice(-30);
    }
    this.emit();
    return this.state.xp;
  }

  // 检查是否需要用冻结卡保住昨天（断签 1 天：上次活跃是前天、昨天没打卡）。
  // 满足条件且有卡时自动消耗 1 张：昨天记为冻结日，streak +1，lastActive 推到昨天，
  // 之后今天 updateStreak() 会正常 +1。无 streak 可保 / 断签超过 1 天 / 没卡时不动。
  // 返回 { used, date?, left, streak }
  checkStreakFreeze() {
    const { freeze, changed } = this.ensureFreeze();
    const today = localDateStr();
    const yesterday = shiftDateStr(today, -1);
    const dayBefore = shiftDateStr(today, -2);
    const canFreeze = this.state.lastActive === dayBefore
      && (this.state.streak || 0) > 0
      && freeze.left > 0
      && !freeze.usedDates.includes(yesterday);
    if (!canFreeze) {
      if (changed) this.emit();
      return { used: false, left: freeze.left, streak: this.state.streak || 0 };
    }
    freeze.left -= 1;
    freeze.usedDates.push(yesterday);
    this.ensureActiveDays()[yesterday] = 'freeze';
    this.state.streak += 1; // 冻结日计入连续天数
    this.state.lastActive = yesterday;
    this.emit();
    return { used: true, date: yesterday, left: freeze.left, streak: this.state.streak };
  }

  // 更新打卡（兼容旧数据：无 freeze/activeDays 字段时自动补齐）
  // - 昨天打过卡 → streak +1
  // - 断签 1 天（上次活跃是前天）且有冻结卡 → 自动消耗 1 张保住昨天，streak +2（冻结日+今天）
  // - 断签超过 1 天或没卡 → streak 重置为 1
  // 返回 { streak, froze: 'YYYY-MM-DD' | null }
  updateStreak() {
    const today = localDateStr();
    const yesterday = shiftDateStr(today, -1);
    const dayBefore = shiftDateStr(today, -2);
    const activeDays = this.ensureActiveDays();
    const { freeze, changed: freezeChanged } = this.ensureFreeze();
    let froze = null;
    let changed = freezeChanged;

    if (this.state.lastActive !== today) {
      if (this.state.lastActive === yesterday) {
        this.state.streak = (this.state.streak || 0) + 1;
      } else if (this.state.lastActive === dayBefore
        && (this.state.streak || 0) > 0
        && freeze.left > 0
        && !freeze.usedDates.includes(yesterday)) {
        freeze.left -= 1;
        freeze.usedDates.push(yesterday);
        activeDays[yesterday] = 'freeze';
        froze = yesterday;
        this.state.streak += 2;
      } else {
        this.state.streak = 1;
      }
      this.state.lastActive = today;
      changed = true;
    }
    if (activeDays[today] !== true) { activeDays[today] = true; changed = true; }
    if (changed) this.emit();
    return { streak: this.state.streak, froze };
  }

  // 获取收藏列表
  getStarredList() {
    return Object.keys(this.state.starred);
  }

  // 获取错词列表
  getWrongList() {
    return Object.entries(this.state.wrong).map(([id, info]) => ({
      id,
      ...info
    }));
  }

  // 已学单词数
  get learnedCount() {
    return Object.keys(this.state.learned).length;
  }

  // 同步浏览器顶部/状态栏颜色
  syncThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', this.state.darkMode ? '#121212' : '#fafafa');
    }
  }

  // 把当前主题应用到 DOM
  applyTheme() {
    document.documentElement.classList.toggle('dark', !!this.state.darkMode);
    this.syncThemeColor();
  }

  // 设置主题：true = 黑（深色），false = 白（浅色）
  setDarkMode(on) {
    this.state.darkMode = !!on;
    this.applyTheme();
    this.emit();
  }

  // 切换黑白主题
  toggleDarkMode() {
    this.setDarkMode(!this.state.darkMode);
  }

  // 设置每天学习数量
  setDailyCount(count) {
    this.state.dailyCount = count;
    this.emit();
  }
}

export const store = new Store();
