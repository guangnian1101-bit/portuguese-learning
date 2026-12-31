// ============================================
// storage.js — localStorage 封装 + 数据迁移
// ============================================

const STORAGE_KEY = 'pt-learn-v2';
const LEGACY_KEY = 'pt-learn-state';

// 默认状态
const defaultState = {
  version: 2,
  learned: {},      // { wordId: 'YYYY-MM-DD' }
  starred: {},      // { wordId: true }
  wrong: {},        // { wordId: { count: n, last: 'YYYY-MM-DD' } }
  streak: 0,        // 连续打卡天数
  lastActive: null, // 上次活跃日期
  tests: [],        // 测试记录
  darkMode: false,  // 暗色模式
  dailyCount: 20,   // 每天学习数量
  settings: {
    dailyGoal: 20,
    autoPlayAudio: true,
  },
  srs: {},          // 间隔复习 { wordId: {stability, difficulty, interval, reps, lapses, due, lastReview} }（旧 SM-2 条目自动迁移）
  plan: null,       // 每日计划 { date, done: {key: true} }
  xp: 0,            // 累计经验值（每 100 XP 一级，见 js/gamify.js）
  xpLog: [],        // 最近 XP 记录 [{date, n, reason}]，最多保留 30 条
  quests: null,     // 每日任务 { date: 'YYYY-MM-DD', done: {key: true} }，跨日自动重置
  freeze: null,     // 打卡冻结卡 { month: 'YYYY-MM', left: 0–2, usedDates: ['YYYY-MM-DD'] }，每月 2 张
  activeDays: {},   // 打卡日历 { 'YYYY-MM-DD': true | 'freeze' }（freeze = 冻结卡保住的那天）
  userLevel: 'A1',  // 用户当前等级
  favExpr: [],      // 收藏的真实表达
  favSentences: [], // 收藏的每日一句 id
  shadowLog: [],    // 跟读评分记录 {date, score}
  knownWords: {},   // 导入阅读已知词 {归一化词形: true}
  importedTexts: [],// 最近导入文本 [{text, at}]
  clozeStats: { done: 0, right: 0 },
  clozeWrong: [],   // 挖空错词（映射不到词库 id）
  favDialogues: [], // 收藏的短对话句子
  reflexLog: [],    // 开口反射记录
  diary: {},        // 写作日记 {date: {sentences, issues, xpAwarded}}
  matchBest: null,  // 配对竞速最佳成绩
};

// 从旧版本迁移数据
function migrateFromLegacy() {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (!legacy) return null;
    
    const old = JSON.parse(legacy);
    console.log('发现旧版本数据，开始迁移...', old);
    
    // 映射旧字段到新结构
    const migrated = {
      ...defaultState,
      learned: old.learned || {},
      starred: old.starred || {},
      wrong: old.wrong || {},
      streak: old.streak || 0,
      lastActive: old.lastActive || null,
      tests: old.tests || [],
    };
    
    console.log('迁移完成:', migrated);
    return migrated;
  } catch (e) {
    console.error('迁移失败:', e);
    return null;
  }
}

// 加载状态
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...defaultState, ...JSON.parse(raw) };
    }
    
    // 尝试从旧版本迁移
    const migrated = migrateFromLegacy();
    if (migrated) {
      saveState(migrated);
      return migrated;
    }
    
    return { ...defaultState };
  } catch (e) {
    console.error('加载状态失败:', e);
    return { ...defaultState };
  }
}

// 保存状态
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('保存状态失败:', e);
  }
}

// 导出数据（备份用）
export function exportData() {
  const state = loadState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pt-learn-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
