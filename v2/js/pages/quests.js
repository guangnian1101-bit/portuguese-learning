// pages/quests.js — 每日任务 + XP 等级 + 打卡冻结卡 + Anki 导出（路由 /quests）
// 逻辑在 js/gamify.js（任务/XP/冻结/日历）与 js/srs.js（exportAnkiCSV）；
// 本页只做展示与手动标记完成。路由注册由 app.js 负责（不在本文件内）。

import { router } from '../router.js?v=46';
import { store } from '../store.js?v=46';
import {
  ensureGamify, todayQuests, completeQuest, checkStreakFreeze,
  levelInfo, freezeInfo, calendarDays,
} from '../gamify.js?v=46';
import { exportAnkiCSV, srsStats } from '../srs.js?v=46';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 跨重渲染保留的一次性提示（冻结卡刚被消耗 / 刚领到 XP）
let notice = '';

const CAL_STYLE = {
  active:      { bg: 'var(--pv-brand)', color: '#fff', mark: '✓' },
  'today-done':{ bg: 'var(--pv-brand)', color: '#fff', mark: '✓' },
  freeze:      { bg: '#bfe3f2', color: '#14506e', mark: '🧊' },
  today:       { bg: 'var(--c-surface)', color: 'var(--c-text)', mark: '·' },
  missed:      { bg: 'var(--c-surface)', color: 'var(--c-muted)', mark: '·' },
};

export function render() {
  ensureGamify();
  const frozen = checkStreakFreeze(); // 断签 1 天时自动消耗冻结卡（幂等）
  if (frozen.used) {
    notice = `🧊 已自动使用 1 张冻结卡保住 ${frozen.date} 的打卡，连续 ${frozen.streak} 天不断！本月还剩 ${frozen.left} 张。`;
  }

  const lv = levelInfo();
  const quests = todayQuests();
  const doneCount = quests.filter(q => q.done).length;
  const freeze = freezeInfo();
  const cal = calendarDays(14);
  const stats = srsStats();
  const counts = {
    fav: Object.keys(store.state.starred || {}).length,
    wrong: Object.keys(store.state.wrong || {}).length,
    srs: stats.total,
  };
  const xpRecent = (store.state.xpLog || []).slice(-3).reverse();

  const questRows = quests.map(q => `
    <div class="card pv-card" style="margin-bottom:12px;display:flex;align-items:center;gap:12px;padding:16px">
      <div style="flex:0 0 auto;font-size:26px;width:40px;text-align:center">${q.icon}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;${q.done ? 'text-decoration:line-through;color:var(--c-muted)' : ''}">
          ${esc(q.title)} <span style="color:var(--pv-brand);font-size:13px">+${q.xp} XP</span>
        </div>
        <div style="font-size:13px;color:var(--c-muted);line-height:1.5;margin-top:2px">${esc(q.desc)}</div>
      </div>
      ${q.done
        ? '<span style="flex:0 0 auto;font-weight:700;color:var(--pv-brand)">已完成 ✓</span>'
        : `<div style="flex:0 0 auto;display:flex;flex-direction:column;gap:6px">
             <button class="btn btn--ghost" style="min-height:38px;padding:0 14px;font-size:14px"
               data-go="${q.route}">${esc(q.routeLabel)} →</button>
             <button class="btn btn--primary" style="min-height:38px;padding:0 14px;font-size:14px"
               data-complete="${q.key}">标记完成</button>
           </div>`}
    </div>`).join('');

  const calCells = cal.map(d => {
    const st = CAL_STYLE[d.status] || CAL_STYLE.missed;
    const isToday = d.status === 'today' || d.status === 'today-done';
    return `
      <div title="${d.date}" style="text-align:center;padding:8px 0;border-radius:10px;
        background:${st.bg};color:${st.color};
        border:${isToday ? '2px solid var(--pv-brand)' : '1px solid var(--c-border)'}">
        <div style="font-size:11px;opacity:.75">周${d.weekday}</div>
        <div style="font-weight:700;font-size:15px;line-height:1.3">${d.day}</div>
        <div style="font-size:11px;line-height:1.2">${st.mark}</div>
      </div>`;
  }).join('');

  document.getElementById('app').innerHTML = `
  <div class="page container pv-page">
    <header class="pv-head">
      <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">‹</button>
      <div>
        <h1>每日任务</h1>
        <p>Missões diárias · 连续打卡 ${store.state.streak || 0} 天 🔥</p>
      </div>
      <button class="icon-btn" onclick="store.toggleDarkMode()" aria-label="深色模式">◐</button>
    </header>

    ${notice ? `<div class="card" style="margin-bottom:16px;padding:14px 16px;line-height:1.6">${esc(notice)}</div>` : ''}

    <div class="pv-hero">
      <div class="pv-hero__label">Lv.${lv.level} · ${esc(lv.title)}</div>
      <div class="pv-hero__big">${lv.xp} XP</div>
      <div class="pv-progress" style="margin:12px 0 8px"><div style="width:${lv.pct}%"></div></div>
      <p class="pv-hero__sub">本级 ${lv.intoLevel}/100 XP · 再攒 ${lv.toNext} XP 升到 Lv.${lv.level + 1}</p>
      ${xpRecent.length ? `<p class="pv-hero__sub" style="margin-top:6px">最近：${
        xpRecent.map(x => `+${x.n} ${esc(x.reason)}`).join(' · ')}</p>` : ''}
    </div>

    <h2 style="margin:22px 0 12px;font-size:17px">今日任务（${doneCount}/${quests.length}）</h2>
    ${questRows}
    ${doneCount === quests.length
      ? '<p style="text-align:center;color:var(--c-muted);margin:4px 0 0">🎉 今天的任务全部完成，明天见！</p>' : ''}

    <h2 style="margin:26px 0 12px;font-size:17px">打卡冻结卡 🧊</h2>
    <div class="card" style="padding:16px;line-height:1.65">
      <div style="font-size:22px;letter-spacing:4px">${'🧊'.repeat(freeze.left)}${'▫️'.repeat(Math.max(0, freeze.perMonth - freeze.left))}</div>
      <p style="margin:8px 0 0">本月还剩 <strong>${freeze.left}/${freeze.perMonth}</strong> 张。
        断签 1 天时会自动消耗 1 张保住连续打卡（冻结日也计入天数），每月 1 号补满、不累积。</p>
      ${freeze.usedDates.length
        ? `<p style="margin:6px 0 0;color:var(--c-muted);font-size:13px">已用在：${
            freeze.usedDates.slice(-5).join('、')}</p>` : ''}
    </div>

    <h2 style="margin:26px 0 12px;font-size:17px">打卡日历（近 14 天）</h2>
    <div class="card" style="padding:14px">
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${calCells}</div>
      <p style="margin:10px 0 0;color:var(--c-muted);font-size:12px">
        ✓ 已打卡 · 🧊 冻结卡保住 · 边框为今天</p>
    </div>

    <h2 style="margin:26px 0 12px;font-size:17px">导出到 Anki</h2>
    <div class="card" style="padding:16px;line-height:1.65">
      <p style="margin:0 0 6px;color:var(--c-muted);font-size:14px">
        生成 Anki 可导入的 CSV（pt, cn, level, pos, tags）。
        复习队列共 ${stats.total} 个词，当前平均保持率 ${Math.round(stats.avgRetrievability * 100)}%。</p>
      <div style="display:grid;gap:10px;margin-top:12px">
        <button class="btn btn--ghost btn--block" data-export="fav">⭐ 导出收藏词（${counts.fav}）</button>
        <button class="btn btn--ghost btn--block" data-export="wrong">📕 导出错词（${counts.wrong}）</button>
        <button class="btn btn--ghost btn--block" data-export="srs">🃏 导出全部 SRS 词（${counts.srs}）</button>
      </div>
      <p id="quests-export-status" style="margin:10px 0 0;font-size:13px;color:var(--c-muted)"></p>
    </div>
    <div style="height:24px"></div>
  </div>`;

  notice = ''; // 提示只显示一次

  document.querySelectorAll('[data-go]').forEach(b =>
    b.onclick = () => router.navigate(b.dataset.go));
  document.querySelectorAll('[data-complete]').forEach(b =>
    b.onclick = () => {
      const r = completeQuest(b.dataset.complete);
      if (r.ok) {
        notice = `✅ 完成「${r.quest.title}」，+${r.xpGained} XP`
          + (r.leveledUp ? `，升级到 Lv.${r.level}「${r.title}」🎉` : '')
          + (r.allDone ? '。今日任务全部完成！' : '。');
      } else if (r.already) {
        notice = '这个任务今天已经领过 XP 了，不能重复领取。';
      }
      render();
    });
  document.querySelectorAll('[data-export]').forEach(b =>
    b.onclick = async () => {
      const status = document.getElementById('quests-export-status');
      b.disabled = true;
      if (status) status.textContent = '正在生成 CSV…';
      try {
        const r = await exportAnkiCSV(b.dataset.export);
        if (status) {
          status.textContent = r.count === 0
            ? '没有可导出的词，先去收藏/练习/复习积累一些吧。'
            : `已下载 ${r.filename}（${r.count} 个词${r.skipped ? `，${r.skipped} 个查不到词条已跳过` : ''}），在 Anki 里选「导入文件」即可。`;
        }
      } catch (e) {
        if (status) status.textContent = `导出失败：${e.message || e}`;
      } finally {
        b.disabled = false;
      }
    });
}
