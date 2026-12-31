// ============================================
// pages/home.js — 首页
// ============================================

import { store } from '../store.js';
import { router } from '../router.js';
import { Icons, iconAnimations } from '../icons.js';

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

  app.innerHTML = `
    <div class="page container">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin: 24px 0 8px">
        <div>
          <h1 style="margin: 0 0 8px">Olá!</h1>
          <p style="color: var(--c-muted); margin: 0">欧洲葡萄牙语学习</p>
        </div>
        <div style="display: flex; align-items: center; gap: 2px">
          <button
            id="theme-toggle"
            class="icon-btn"
            onclick="store.toggleDarkMode(); router.navigate('/')"
            title="${state.darkMode ? '切到白色主题' : '切到黑色主题'}"
            aria-label="${state.darkMode ? '切到白色主题' : '切到黑色主题'}"
          >
            ${state.darkMode ? Icons.sun : Icons.moon}
          </button>
          <button
            class="icon-btn"
            onclick="router.navigate('/settings')"
            title="设置"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      </div>
      <div style="margin-bottom: 24px"></div>

      <!-- 打卡卡片 -->
      <div class="card" style="margin-bottom: 16px">
        <div style="display: flex; justify-content: space-between; align-items: center">
          <div>
            <div style="font-size: 14px; color: var(--c-muted)">连续打卡</div>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px">
              <span style="width: 28px; height: 28px; color: #ff9800">${Icons.flame}</span>
              <span style="font-size: 28px; font-weight: 700">${state.streak} 天</span>
            </div>
          </div>
          <div style="text-align: right">
            <div style="font-size: 14px; color: var(--c-muted)">已学单词</div>
            <div style="font-size: 28px; font-weight: 700; margin-top: 4px">
              ${store.learnedCount}
            </div>
          </div>
        </div>
      </div>

      <!-- 进度 Hero（改进版） -->
      <div class="pv-hero">
        <div class="pv-hero__row">
          <div>
            <div class="pv-hero__label">🔥 连续打卡</div>
            <div class="pv-hero__big">${state.streak} 天</div>
          </div>
          <div style="text-align:right">
            <div class="pv-hero__label">已学单词</div>
            <div class="pv-hero__big">${store.learnedCount}</div>
          </div>
        </div>
        <div class="pv-hero__bar"><div style="width:${Math.min(100, store.learnedCount % 100)}%"></div></div>
        <div class="pv-hero__sub">再学 ${100 - (store.learnedCount % 100)} 个词解锁下一个百词里程碑 · Força!</div>
      </div>

      <!-- 题型训练入口（新增） -->
      <div class="card" style="margin-bottom:16px;cursor:pointer;display:flex;justify-content:space-between;align-items:center" onclick="router.navigate('/practice')">
        <div>
          <div style="font-weight:600">🎯 题型训练</div>
          <div style="font-size:13px;color:var(--c-muted);margin-top:2px">听音选词 · 拼写 · 听写 · 词性 · 分类等 7 种题型</div>
        </div>
        <span style="color:var(--c-muted);font-size:20px">›</span>
      </div>


      <!-- 完整学习系统入口 -->
      <div class="card" style="margin-bottom:16px">
        <div style="font-weight:700;margin-bottom:4px">🚀 初学者 → 母语者</div>
        <div style="font-size:13px;color:var(--c-muted);margin-bottom:12px">学习路径 · 每日计划 · 间隔复习 · 听力口语 · 分级阅读 · 真实表达</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          ${[
            ['/plan','📋 每日计划','今天学什么'],
            ['/path','🗺️ 学习路径','A1 → C2 路线图'],
            ['/srs','🔁 间隔复习','到期词复习'],
            ['/listening','🎧 听力跟读','跟读 · 听写 · 小王子'],
            ['/speaking','🗣️ 口语场景','6 个日常场景'],
            ['/graded','📖 分级阅读','A1–B2 短文'],
            ['/grammar-system','🧩 语法体系','A1–C2 语法地图'],
            ['/expressions','💬 真实表达','60+ 日常口语句'],
            ['/roots','🌱 词根类别','76 个词根词缀'],
          ].map(([r,t,d])=>`<div class="card feature-card" style="text-align:center;cursor:pointer;padding:14px 6px" onclick="router.navigate('${r}')"><div style="font-weight:600">${t}</div><div style="font-size:12px;color:var(--c-muted)">${d}</div></div>`).join('')}
        </div>
      </div>

      <!-- 每日必背入口 -->
      <div class="card" style="margin-bottom: 16px; cursor: pointer; display: flex; justify-content: space-between; align-items: center" onclick="router.navigate('/daily')">
        <div>
          <div style="font-weight: 600">📅 每日必背单词</div>
          <div style="font-size: 13px; color: var(--c-muted); margin-top: 2px">随机 20 个日常词 · A1–C2</div>
        </div>
        <span style="color: var(--c-muted); font-size: 20px">›</span>
      </div>

      <!-- 开始学习按钮 -->
      <button class="btn btn--primary btn--block" style="margin-bottom: 16px" onclick="router.navigate('/learn')">
        <span style="width: 20px; height: 20px">${Icons.card}</span>
        开始背单词
      </button>

      <!-- 功能入口 -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px">
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/grammar')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: #9c27b0">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <div style="font-weight: 600">语法练习</div>
          <div style="font-size: 12px; color: var(--c-muted)">A1–C2 分级</div>
        </div>
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/conj')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: #ff9800">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          </div>
          <div style="font-weight: 600">动词变位</div>
          <div style="font-size: 12px; color: var(--c-muted)">25 个常用动词</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/dict')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: var(--c-ink)">${Icons.search}</div>
          <div style="font-weight: 600">词典搜索</div>
        </div>
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/wrong')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: #f44336">${Icons.alert}</div>
          <div style="font-weight: 600">错词本</div>
          <div style="font-size: 12px; color: var(--c-muted)">${store.getWrongList().length} 个</div>
        </div>
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/fav')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: #ffc107">${Icons.star}</div>
          <div style="font-weight: 600">收藏夹</div>
          <div style="font-size: 12px; color: var(--c-muted)">${store.getStarredList().length} 个</div>
        </div>
        <div class="card feature-card" style="text-align: center; cursor: pointer" onclick="router.navigate('/stats')">
          <div style="width: 32px; height: 32px; margin: 0 auto 8px; color: #4caf50">${Icons.chart}</div>
          <div style="font-weight: 600">学习统计</div>
        </div>
      </div>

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
}
