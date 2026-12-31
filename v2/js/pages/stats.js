// ============================================
// pages/stats.js — 学习统计页
// ============================================

import { store } from '../store.js?v=47';
import { router } from '../router.js?v=47';
import { Icons } from '../icons.js?v=47';
import { loadWordsByLetter, getWordById } from '../data.js?v=47';

export function render() {
  const app = document.getElementById('app');
  const state = store.state;
  
  const learnedCount = Object.keys(state.learned).length;
  const wrongCount = Object.keys(state.wrong).length;
  const favCount = Object.keys(state.starred).length;
  
  // 变位模块统计
  const conjDaily = JSON.parse(localStorage.getItem('conj_daily') || '{}');
  const conjStreak = getConjStreak(conjDaily);
  const conjFavs = JSON.parse(localStorage.getItem('conj_favorites') || '[]');
  const tenseStats = JSON.parse(localStorage.getItem('conj_tense_stats') || '{}');
  
  // 语法模块统计
  const grammarStats = JSON.parse(localStorage.getItem('grammar_stats') || '{}');
  let grammarTotal = 0, grammarCorrect = 0, grammarWrongTopics = 0;
  for (const s of Object.values(grammarStats)) {
    grammarTotal += s.total;
    grammarCorrect += s.correct;
    if (s.wrongQuestions && s.wrongQuestions.length > 0) grammarWrongTopics++;
  }
  const grammarRate = grammarTotal > 0 ? Math.round(grammarCorrect / grammarTotal * 100) : null;
  
  // 统计最近 12 周的学习数据
  const heatmapData = generateHeatmapData(state.learned);
  
  app.innerHTML = `
    <div class="page container" style="max-width: 600px; margin: 0 auto">
      <h1 style="margin: 24px 0 8px">学习统计</h1>
      <p style="color: var(--c-muted); margin-bottom: 24px">你的学习进度</p>
      
      <!-- 核心数据卡片 -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px">
        <div class="card" style="text-align: center">
          <div style="font-size: 28px; font-weight: 700; color: var(--c-success)">${learnedCount}</div>
          <div style="font-size: 13px; color: var(--c-muted); margin-top: 4px">已学单词</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 28px; font-weight: 700; color: #ff9800">${state.streak}</div>
          <div style="font-size: 13px; color: var(--c-muted); margin-top: 4px">连续打卡（天）</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 28px; font-weight: 700; color: var(--c-danger)">${wrongCount}</div>
          <div style="font-size: 13px; color: var(--c-muted); margin-top: 4px">错词本</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 28px; font-weight: 700; color: #ffc107">${favCount}</div>
          <div style="font-size: 13px; color: var(--c-muted); margin-top: 4px">收藏单词</div>
        </div>
      </div>
      

      <!-- 学习量/正确率/等级分布图表 -->
      <div class="section-title">📊 近 7 / 30 天学习量</div>
      <div class="card" style="margin-bottom:16px;padding:16px">
        <div class="pv-chips" id="fx-range" style="margin-bottom:8px">
          <button class="pv-chip is-on" data-days="7">近7天</button>
          <button class="pv-chip" data-days="30">近30天</button>
        </div>
        <div id="fx-volume"></div>
        <div class="fx-muted" id="fx-volume-sum"></div>
      </div>
      <div class="section-title">🎯 正确率</div>
      <div class="card" style="margin-bottom:16px;padding:16px" id="fx-accuracy"></div>
      <div class="section-title">🏷️ 已学词等级分布</div>
      <div class="card" style="margin-bottom:24px;padding:16px" id="fx-levels"><span class="fx-muted">统计中…</span></div>

      <!-- 活动热力图 -->
      <div class="section-title">学习热力图（最近 12 周）</div>
      <div class="card" style="margin-bottom: 24px; padding: 16px; overflow-x: auto">
        ${renderHeatmap(heatmapData)}
      </div>
      
      <!-- 最近学习记录 -->
      <div class="section-title">最近学习</div>
      <div class="card" style="margin-bottom: 24px">
        <div style="color: var(--c-muted); font-size: 14px">
          上次学习：${state.lastActive || '还没开始学习'}
        </div>
      </div>

      <!-- 变位模块统计 -->
      <div class="section-title">🔤 变位练习</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px">
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #667eea">${conjStreak}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">连续打卡</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #ffc107">${conjFavs.length}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">收藏动词</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #f44336">${Object.keys(tenseStats).length}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">已练时态</div>
        </div>
      </div>

      <!-- 各时态正确率 -->
      ${Object.keys(tenseStats).length > 0 ? `
        <div class="card" style="margin-bottom: 24px; padding: 16px">
          <div style="font-weight: 600; margin-bottom: 12px">各时态正确率</div>
          ${Object.entries(tenseStats).map(([tid, s]) => {
            const rate = Math.round(s.correct / s.total * 100);
            const color = rate >= 80 ? '#4caf50' : rate >= 60 ? '#ff9800' : '#f44336';
            return `
              <div style="margin-bottom: 10px">
                <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px">
                  <span>${tid}</span>
                  <span style="color: ${color}; font-weight: 600">${rate}% (${s.correct}/${s.total})</span>
                </div>
                <div style="height: 6px; background: #f0f0f0; border-radius: 3px">
                  <div style="height: 100%; width: ${rate}%; background: ${color}; border-radius: 3px"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <!-- 语法模块统计 -->
      <div class="section-title">📖 语法练习</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 24px">
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #9c27b0">${grammarRate !== null ? grammarRate + '%' : '-'}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">总正确率</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #2196f3">${grammarTotal}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">已答题数</div>
        </div>
        <div class="card" style="text-align: center">
          <div style="font-size: 24px; font-weight: 700; color: #ff9800">${grammarWrongTopics}</div>
          <div style="font-size: 12px; color: var(--c-muted); margin-top: 4px">待复习点</div>
        </div>
      </div>
      
      <!-- 底部 Tab Bar -->
      <nav class="tabbar">
        <button class="tabbar__item" onclick="router.navigate('/')">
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
        <button class="tabbar__item is-active" onclick="router.navigate('/stats')">
          ${Icons.chart}
          统计
        </button>
      </nav>
    </div>
  `;
  initCharts(state);
}


// ---- 图表：学习量柱状 / 正确率条 / 等级分布 ----
function dailySeries(learned, days) {
  const counts = {};
  Object.values(learned).forEach(d => counts[d] = (counts[d] || 0) + 1);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    out.push({ key, label: days <= 7 ? '日一二三四五六'[d.getDay()] : String(d.getDate()), count: counts[key] || 0 });
  }
  return out;
}
function drawVolume(state, days) {
  const data = dailySeries(state.learned, days);
  const max = Math.max(...data.map(d => d.count), 1);
  document.getElementById('fx-volume').innerHTML =
    '<div class="fx-bars">' + data.map(d =>
      `<div class="fx-bar" title="${d.key}：${d.count} 词">${days <= 7 ? `<b>${d.count || ''}</b>` : ''}
       <i style="height:${Math.max(3, d.count / max * 92)}px"></i><span>${d.label}</span></div>`).join('') + '</div>';
  const sum = data.reduce((a, d) => a + d.count, 0);
  document.getElementById('fx-volume-sum').textContent =
    `近 ${days} 天共学 ${sum} 词 · 日均 ${(sum / days).toFixed(1)} 词`;
}
function hbar(label, pct, note) {
  const color = pct >= 80 ? '#1a9e4b' : pct >= 60 ? '#e8890c' : '#e03131';
  return `<div class="fx-hbar"><span>${label}</span>
    <div class="fx-hbar__track"><div class="fx-hbar__fill" style="width:${pct}%;background:${color}"></div></div>
    <span>${pct}% ${note || ''}</span></div>`;
}
function drawAccuracy(state) {
  const rows = [];
  const g = JSON.parse(localStorage.getItem('grammar_stats') || '{}');
  let gt = 0, gc = 0;
  Object.values(g).forEach(x => { gt += x.total || 0; gc += x.correct || 0; });
  if (gt) rows.push(hbar('语法', Math.round(gc / gt * 100), `(${gc}/${gt})`));
  const t = JSON.parse(localStorage.getItem('conj_tense_stats') || '{}');
  let ct = 0, cc = 0;
  Object.values(t).forEach(x => { ct += x.total || 0; cc += x.correct || 0; });
  if (ct) rows.push(hbar('变位', Math.round(cc / ct * 100), `(${cc}/${ct})`));
  const shadow = state.shadowLog || [];
  if (shadow.length) rows.push(hbar('跟读', Math.round(shadow.reduce((a, x) => a + x.score, 0) / shadow.length), `(${shadow.length}次)`));
  const learned = Object.keys(state.learned).length, wrong = Object.keys(state.wrong).length;
  if (learned + wrong) rows.push(hbar('词汇', Math.round(learned / (learned + wrong) * 100), `(${learned}已学/${wrong}错词)`));
  document.getElementById('fx-accuracy').innerHTML = rows.join('') ||
    '<span class="fx-muted">还没有答题记录，做几道题后这里会显示各模块正确率。</span>';
}
async function drawLevels(state) {
  const box = document.getElementById('fx-levels');
  const ids = Object.keys(state.learned);
  if (!ids.length) { box.innerHTML = '<span class="fx-muted">还没有已学单词，学起来后这里按 A1–C2 分布。</span>'; return; }
  const letters = new Set();
  for (const id of ids.slice(0, 400)) { const w = await getWordById(id); if (w?.letter) letters.add(w.letter); }
  const levelOf = {};
  await Promise.all([...letters].map(async l => {
    (await loadWordsByLetter(l)).forEach(w => { if (w.level) levelOf[w.id] = w.level; });
  }));
  const dist = { A1:0, A2:0, B1:0, B2:0, C1:0, C2:0, 未分级:0 };
  ids.forEach(id => { const lv = levelOf[id]; dist[lv in dist ? lv : '未分级']++; });
  const max = Math.max(...Object.values(dist), 1);
  box.innerHTML = Object.entries(dist).filter(([, n]) => n > 0).map(([lv, n]) =>
    `<div class="fx-hbar"><span>${lv}</span><div class="fx-hbar__track">
     <div class="fx-hbar__fill" style="width:${Math.round(n / max * 100)}%"></div></div>
     <span>${n} 词</span></div>`).join('');
}
function initCharts(state) {
  drawVolume(state, 7); drawAccuracy(state); drawLevels(state);
  document.querySelectorAll('#fx-range .pv-chip').forEach(b => b.onclick = () => {
    document.querySelectorAll('#fx-range .pv-chip').forEach(x => x.classList.toggle('is-on', x === b));
    drawVolume(state, Number(b.dataset.days));
  });
}

// 计算变位打卡连续天数
function getConjStreak(daily) {
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (daily[key] && daily[key].done) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// 生成热力图数据（最近 12 周）
function generateHeatmapData(learned) {
  const weeks = 12;
  const days = weeks * 7;
  
  // 每天学了多少单词
  const dailyCounts = {};
  
  // 从 learned 里统计
  Object.values(learned).forEach(date => {
    if (!dailyCounts[date]) {
      dailyCounts[date] = 0;
    }
    dailyCounts[date] += 1;
  });
  
  // 生成最近 N 天的日期
  const result = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10);
    
    result.push({
      date: dateStr,
      count: dailyCounts[dateStr] || 0,
      dayOfWeek: date.getDay()
    });
  }
  
  return result;
}

// 渲染热力图
function renderHeatmap(data) {
  // 找最大值，用来计算颜色深浅
  const maxCount = Math.max(...data.map(d => d.count), 1);
  
  // 分成 7 列（周），每列 7 行（天）
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }
  
  // 生成 HTML
  let html = '<div style="display: flex; gap: 3px; justify-content: center">';
  
  weeks.forEach(week => {
    html += '<div style="display: flex; flex-direction: column; gap: 3px">';
    
    week.forEach(day => {
      // 计算颜色深度
      let color = 'var(--c-brand-soft)'; // 没学习
      if (day.count > 0) {
        const intensity = day.count / maxCount;
        if (intensity > 0.75) color = '#4caf50';
        else if (intensity > 0.5) color = '#66bb6a';
        else if (intensity > 0.25) color = '#81c784';
        else color = '#a5d6a7';
      }
      
      html += `
        <div 
          style="
            width: 12px; 
            height: 12px; 
            border-radius: 2px;
            background: ${color};
          "
          title="${day.date}: 学了 ${day.count} 个单词"
        ></div>
      `;
    });
    
    html += '</div>';
  });
  
  html += '</div>';
  
  // 图例
  html += `
    <div style="display: flex; justify-content: flex-end; align-items: center; gap: 4px; margin-top: 12px; font-size: 11px; color: var(--c-muted)">
      少
      <div style="width: 10px; height: 10px; border-radius: 2px; background: var(--c-brand-soft)"></div>
      <div style="width: 10px; height: 10px; border-radius: 2px; background: #a5d6a7"></div>
      <div style="width: 10px; height: 10px; border-radius: 2px; background: #81c784"></div>
      <div style="width: 10px; height: 10px; border-radius: 2px; background: #66bb6a"></div>
      <div style="width: 10px; height: 10px; border-radius: 2px; background: #4caf50"></div>
      多
    </div>
  `;
  
  return html;
}
