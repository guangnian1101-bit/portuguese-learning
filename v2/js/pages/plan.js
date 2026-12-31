// ============================================
// pages/plan.js — 每日计划
// 等级存 store.state.userLevel（默认 A1）
// 完成状态存 store.state.plan = { date: 'YYYY-MM-DD', done: { [key]: true } }
// 日期变化自动重置；全部完成调 store.updateStreak() 打卡
// ============================================

import { router } from '../router.js?v=47';
import { store } from '../store.js?v=47';
import { dueWords } from '../srs.js?v=47';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// 本地日期 'YYYY-MM-DD'
function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

// 确保今日计划存在；日期变了就重置
function ensurePlan() {
  const today = todayStr();
  if (!store.state.plan || store.state.plan.date !== today) {
    store.state.plan = { date: today, done: {} };
    store.emit();
  }
  if (!store.state.plan.done) store.state.plan.done = {};
  return store.state.plan;
}

function currentLevel() {
  return LEVELS.includes(store.state.userLevel) ? store.state.userLevel : 'A1';
}

// 按等级生成今日任务（量固定，难度描述随等级变化）
function buildTasks(level) {
  const due = dueWords().length;
  return [
    {
      key: 'new',
      icon: '📖',
      title: '新词 20 个',
      desc: `${level} 词库里学 20 个新词，读出声、看例句`,
      route: '/daily',
      routeLabel: '去学新词',
    },
    {
      key: 'srs',
      icon: '🔁',
      title: `SRS 复习（到期 ${due} 个）`,
      desc: due > 0 ? `把今天到期的 ${due} 个词复习完，别让它们过期` : '今天没有到期词，勾掉即可',
      route: '/srs',
      routeLabel: '去复习',
    },
    {
      key: 'listening',
      icon: '🎧',
      title: '听力 10 分钟',
      desc: `听 ${level} 难度的欧葡材料，先盲听再看文本`,
      route: '/listening',
      routeLabel: '去听',
    },
    {
      key: 'speaking',
      icon: '🗣️',
      title: '口语 1 个场景',
      desc: `完成一个 ${level} 日常场景对话，开口说满全程`,
      route: '/speaking',
      routeLabel: '去说',
    },
    {
      key: 'reading',
      icon: '📰',
      title: '阅读 1 篇',
      desc: `读一篇 ${level} 分级读物，生词顺手收藏`,
      route: '/graded',
      routeLabel: '去读',
    },
    {
      key: 'expressions',
      icon: '💬',
      title: '真实表达 5 句',
      desc: '学 5 句母语者日常真会说的表达，并造句用一遍',
      route: '/expressions',
      routeLabel: '去学',
    },
  ];
}

function setLevel(level) {
  if (!LEVELS.includes(level)) return;
  store.state.userLevel = level;
  store.emit();
  render();
}

function toggleTask(key) {
  const plan = ensurePlan();
  if (plan.done[key]) {
    delete plan.done[key];
  } else {
    plan.done[key] = true;
  }
  store.emit();

  // 全部完成 → 打卡
  const tasks = buildTasks(currentLevel());
  if (tasks.every((t) => plan.done[t.key])) {
    store.updateStreak();
  }
  render();
}

export function render() {
  const app = document.getElementById('app');
  const level = currentLevel();
  const plan = ensurePlan();
  const tasks = buildTasks(level);
  const doneCount = tasks.filter((t) => plan.done[t.key]).length;
  const allDone = doneCount === tasks.length;
  const pct = Math.round((doneCount / tasks.length) * 100);

  // onclick 需要全局入口（与 app.js 暴露 window.router / window.store 同一模式）
  window.planPage = { setLevel, toggleTask };

  const taskRows = tasks.map((t) => {
    const done = !!plan.done[t.key];
    return `
      <div class="card pv-card" style="margin-bottom:12px;display:flex;align-items:center;gap:12px;padding:16px">
        <button
          onclick="planPage.toggleTask('${t.key}')"
          aria-label="${done ? '取消完成' : '标记完成'}：${t.title}"
          style="flex:0 0 auto;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:18px;
            border:2px solid ${done ? 'var(--pv-brand)' : 'var(--c-border)'};
            background:${done ? 'var(--pv-brand)' : 'var(--c-surface)'};
            color:${done ? '#fff' : 'transparent'}"
        >✓</button>
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;${done ? 'text-decoration:line-through;color:var(--c-muted)' : ''}">
            ${t.icon} ${t.title}
          </div>
          <div style="font-size:13px;color:var(--c-muted);line-height:1.5;margin-top:2px">${t.desc}</div>
        </div>
        <button class="btn btn--ghost" style="flex:0 0 auto;min-height:40px;padding:0 14px;font-size:14px"
          onclick="router.navigate('${t.route}')">${t.routeLabel} →</button>
      </div>`;
  }).join('');

  app.innerHTML = `
    <div class="page container pv-page">
      <div class="pv-head">
        <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">←</button>
        <div>
          <h1>每日计划</h1>
          <p>${plan.date} · ${level} 等级 · 连续打卡 ${store.state.streak || 0} 天</p>
        </div>
      </div>

      <div class="pv-chips" aria-label="选择等级">
        ${LEVELS.map((l) => `
          <button class="pv-chip ${l === level ? 'is-on' : ''}"
            onclick="planPage.setLevel('${l}')">${l}</button>
        `).join('')}
      </div>

      <div class="pv-hero">
        <div class="pv-hero__row">
          <div>
            <div class="pv-hero__label">今日进度</div>
            <div class="pv-hero__big">${doneCount} / ${tasks.length}</div>
            <div class="pv-hero__sub">${allDone ? '全部完成，今天辛苦了！' : `还差 ${tasks.length - doneCount} 项，加油`}</div>
          </div>
          <div style="text-align:right">
            <div class="pv-hero__label">完成率</div>
            <div class="pv-hero__big">${pct}%</div>
          </div>
        </div>
        <div class="pv-hero__bar"><div style="width:${pct}%"></div></div>
      </div>

      ${allDone ? `
        <div class="card pv-card" style="margin-bottom:14px;text-align:center;background:var(--c-success-soft)">
          <div style="font-size:40px">🎉</div>
          <div style="font-weight:800;font-size:18px;margin:6px 0">今日计划全部完成！</div>
          <p style="margin:0;color:var(--c-ink-secondary);line-height:1.6">
            已为你打卡，连续学习 ${store.state.streak || 0} 天。明天见，continua assim!
          </p>
        </div>` : ''}

      ${taskRows}

      <p class="pv-note">做完一项点左侧圆圈勾掉；计划每天自动重置，全部完成自动打卡。</p>
    </div>
  `;
}
