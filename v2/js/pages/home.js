// ============================================
// pages/home.js — 首页
// ============================================

import { store } from '../store.js?v=47';
import { router } from '../router.js?v=47';
import { Icons, iconAnimations } from '../icons.js?v=47';

export function render() {
  const app = document.getElementById('app');
  const state = store.state;

  // 注入动画样式
  const styleEl = document.getElementById('icon-styles');
  if (!styleEl) {
    const style = document.createElement('style');
    style.id = 'icon-styles';
    style.textContent = iconAnimations;
    document.head.appendChild(style);
  }

  let expanded = {};
  try { expanded = JSON.parse(localStorage.getItem('pt-home-expanded') || '{}') || {}; } catch { expanded = {}; }

  app.innerHTML = `
    <div class="page container">
      <div class="home-top">
        <div>
          <h1>Olá!</h1>
          <p class="home-top__sub">欧洲葡萄牙语学习</p>
        </div>
        <div class="home-actions">
          <button id="theme-toggle" class="icon-btn" onclick="store.toggleDarkMode(); router.navigate('/')"
            title="${state.darkMode ? '切到浅色主题' : '切到深色主题'}"
            aria-label="${state.darkMode ? '切到浅色主题' : '切到深色主题'}">
            ${state.darkMode ? Icons.sun : Icons.moon}
          </button>
          <button class="icon-btn" onclick="router.navigate('/settings')" title="设置" aria-label="设置">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
        </div>
      </div>

      <div class="pv-hero">
        <div class="pv-hero__row">
          <div>
            <div class="pv-hero__label">连续打卡</div>
            <div class="pv-hero__big">${state.streak} 天</div>
          </div>
          <div style="text-align:right">
            <div class="pv-hero__label">已学单词</div>
            <div class="pv-hero__big">${store.learnedCount}</div>
          </div>
        </div>
        <div class="pv-hero__bar"><div style="width:${Math.min(100, store.learnedCount % 100)}%"></div></div>
        <div class="pv-hero__sub">再学 ${100 - (store.learnedCount % 100)} 个词，解锁下一个百词里程碑</div>
      </div>

      <div class="home-primary">
        <button class="card home-entry" onclick="router.navigate('/learn')">
          <span class="home-entry__icon" aria-hidden="true">🃏</span>
          <span><span class="home-entry__title">开始背单词</span><br><span class="home-entry__desc">闪卡 · 四选一 · 连线</span></span>
          <span class="home-entry__arrow" aria-hidden="true">›</span>
        </button>
        <button class="card home-entry" onclick="router.navigate('/practice')">
          <span class="home-entry__icon" style="background:var(--d-tint-mint)" aria-hidden="true">🎯</span>
          <span><span class="home-entry__title">题型训练</span><br><span class="home-entry__desc">听音 · 拼写 · 听写等 7 种</span></span>
          <span class="home-entry__arrow" aria-hidden="true">›</span>
        </button>
      </div>

      ${[
        ['学习', [
          ['/plan','📋','每日计划','今天学什么','var(--d-tint-sky)'],
          ['/path','🗺️','学习路径','A1 → C2 路线图','var(--d-tint-mint)'],
          ['/daily','📅','每日必背','随机 20 个日常词','var(--d-tint-yellow)'],
          ['/srs','🔁','间隔复习','到期词复习','var(--d-tint-lavender)'],
          ['/graded','📖','分级阅读','A1–C1 · 19 篇','var(--d-tint-peach)'],
          ['/dialogues','🎬','短对话','14 篇日常对话','var(--d-tint-rose)'],
          ['/import','📥','导入阅读','粘贴文章查生词','var(--d-tint-sky)'],
          ['/expressions','💬','真实表达','60+ 日常口语句','var(--d-tint-mint)'],
        ]],
        ['练习', [
          ['/listening','🎧','听力跟读','跟读 · 听写 · 小王子','var(--d-tint-lavender)'],
          ['/speaking','🗣️','口语场景','6 个日常场景','var(--d-tint-rose)'],
          ['/reflex','⚡','开口反射','提示 · 开口 · 评分','var(--d-tint-yellow)'],
          ['/grammar','✏️','语法练习','A1–C2 分级','var(--d-tint-sky)'],
          ['/conj','🔄','动词变位','9 个时态 · 5 种题型','var(--d-tint-peach)'],
          ['/cloze','🧩','句中挖空','语境记高频词','var(--d-tint-mint)'],
          ['/diary','✍️','写作日记','每日 3 句批改','var(--d-tint-lavender)'],
          ['/match','⏱️','配对竞速','60 秒配对游戏','var(--d-tint-yellow)'],
        ]],
        ['工具', [
          ['/dict','🔍','词典搜索','查词 · 发音','var(--d-tint-sky)'],
          ['/grammar-system','🧭','语法体系','A1–C2 语法地图','var(--d-tint-mint)'],
          ['/roots','🌱','词根词尾','106 个词根词缀','var(--d-tint-mint)'],
          ['/wrong','📌','错词本', store.getWrongList().length + ' 个错词','var(--d-tint-rose)'],
          ['/repair','🩹','错题修复课','按错因补弱','var(--d-tint-peach)'],
          ['/fav','⭐','收藏夹', store.getStarredList().length + ' 个收藏','var(--d-tint-yellow)'],
          ['/quests','🏆','每日任务','XP · 打卡冻结','var(--d-tint-lavender)'],
          ['/stats','📊','学习统计','进度与正确率','var(--d-tint-sky)'],
        ]],
      ].map(([group, items]) => {
        const coreRoutes = {
          '学习': ['/plan','/srs','/graded','/dialogues'],
          '练习': ['/listening','/speaking','/grammar','/conj'],
          '工具': ['/dict','/wrong','/fav','/stats'],
        }[group] || [];
        const core = coreRoutes.map(r => items.find(i => i[0] === r)).filter(Boolean);
        const extra = items.filter(i => !coreRoutes.includes(i[0]));
        const open = !!expanded[group];
        const card = ([r,icon,t,d,bg])=>`<button class="card feature-card" onclick="router.navigate('${r}')">
            <span class="home-entry__icon" style="background:${bg}" aria-hidden="true">${icon}</span>
            <span class="home-entry__title">${t}</span>
            <span class="home-entry__desc">${d}</span>
          </button>`;
        return `
        <div class="home-group-head">
          <h2 class="section-title">${group}</h2>
          <button class="home-expand" data-home-group="${group}" aria-expanded="${open}">${open ? '收起' : '展开全部'} <span aria-hidden="true">${open ? '▴' : '▾'}</span></button>
        </div>
        <div class="home-grid">${core.map(card).join('')}</div>
        <div class="home-grid home-grid--extra" ${open ? '' : 'hidden'}>${extra.map(card).join('')}</div>`;
      }).join('')}

      <!-- 底部 Tab Bar -->
      <nav class="tabbar">
        <button class="tabbar__item is-active" onclick="router.navigate('/')">
          ${Icons.home}
          首页
        </button>
        <button class="tabbar__item" onclick="router.navigate('/learn')">
          ${Icons.book}
          学习
        </button>
        <button class="tabbar__item" onclick="router.navigate('/dict')">
          ${Icons.search}
          词典
        </button>
        <button class="tabbar__item" onclick="router.navigate('/wrong')">
          ${Icons.alert}
          错词
        </button>
        <button class="tabbar__item" onclick="router.navigate('/stats')">
          ${Icons.chart}
          统计
        </button>
      </nav>
    </div>
  `;
  app.querySelectorAll('[data-home-group]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = btn.dataset.homeGroup;
      expanded[g] = !expanded[g];
      try { localStorage.setItem('pt-home-expanded', JSON.stringify(expanded)); } catch {}
      render();
    });
  });
}
