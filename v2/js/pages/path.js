// ============================================
// pages/path.js — 学习路径（A1 → C2 六阶段路线图）
// 进度按 store.learnedCount 对各阶段累计词汇量估算
// ============================================

import { router } from '../router.js?v=46';
import { store } from '../store.js?v=46';

const STAGES = [
  {
    level: 'A1',
    title: '入门生存',
    vocab: 500,
    goal: '能自我介绍、点餐购物、问路，处理最基本的日常场景。',
    grammar: [
      'ser / estar / ter / haver 的区别与现在时变位',
      '规则动词现在时（-ar / -er / -ir）',
      '名词阴阳性与定冠词 o/a、os/as',
      '疑问词：quem, o quê, onde, quando, quanto',
      'ir + 不定式表将来（vou fazer）',
      '介词 em / de / a 与冠词缩合（no, da, ao）',
    ],
    pass: '能不看稿完成 3 分钟自我介绍 + 一次点餐对话；核心 500 词听读能认。',
  },
  {
    level: 'A2',
    title: '日常独立',
    vocab: 1000,
    goal: '能聊过去的经历和周末计划，在商店、诊所、车站独立办事。',
    grammar: [
      '简单过去时 pretérito perfeito（falei, comi, fui）',
      '未完成过去时 imperfeito 表习惯与背景（era, tinha, ia）',
      '反身动词：levantar-se, chamar-se',
      '比较级与最高级：mais…do que, o mais…',
      '直接/间接宾语代词入门（o, a, lhe）',
      'estar a + 不定式表正在进行（欧葡用法）',
    ],
    pass: '能叙述昨天/上周做了什么并回答追问；累计 1000 词，日常办事不用切换英语。',
  },
  {
    level: 'B1',
    title: '流利聊天',
    vocab: 2000,
    goal: '能就熟悉话题连续聊天，表达意见、讲清一件事的来龙去脉。',
    grammar: [
      '虚拟式现在时 presente do conjuntivo（quero que faças）',
      '条件式 condicional 表礼貌与假设（gostaria, faria）',
      '将来时 futuro 与将来完成',
      'por / para 的区别',
      '代词位置：欧葡的 ênclise 与 próclise 规则',
      '关系代词 que / quem / onde / cujo',
    ],
    pass: '能和母语者聊 15 分钟日常话题不冷场；累计 2000 词，能看懂简单新闻。',
  },
  {
    level: 'B2',
    title: '自如表达',
    vocab: 4000,
    goal: '能讨论抽象话题、看懂影视剧大意，在工作与学习场景自如沟通。',
    grammar: [
      '虚拟式过去时 imperfeito do conjuntivo（se eu tivesse…）',
      '复合时态：pretérito perfeito composto（tenho feito）',
      '被动语态与 ser + 过去分词',
      '不定式人称变位 infinitivo pessoal',
      '间接引语与时态呼应',
      '连接词进阶：embora, apesar de, no entanto',
    ],
    pass: '能就社会话题陈述观点并反驳；累计 4000 词，新闻与播客能抓主旨。',
  },
  {
    level: 'C1',
    title: '精准得体',
    vocab: 8000,
    goal: '能精准、得体地表达细微差别，读懂文学与专业文本，写作结构完整。',
    grammar: [
      '虚拟式将来时 futuro do conjuntivo（quando eu for…）',
      '复合虚拟时态与条件句全套搭配',
      '代词叠加：mo, ta, lho 等缩合形式',
      '动词短语与固定搭配（dar-se conta de, levar a cabo）',
      '语体切换：正式 / 口语 / 书面语的选词差异',
      '欧葡特有表达与习语（estar-se nas tintas 等）',
    ],
    pass: '能写结构完整的议论文、做 10 分钟即兴演讲；累计 8000 词。',
  },
  {
    level: 'C2',
    title: '母语水平',
    vocab: 12000,
    goal: '接近母语者水平：幽默、讽刺、方言色彩都能听懂并恰当使用。',
    grammar: [
      '古旧与文学时态的识别（mais-que-perfeito simples）',
      '句法倒装与强调结构（é que, foi…que）',
      '地域变体辨识：里斯本 / 波尔图 / 岛屿口音与用词',
      '修辞与文体：反讽、双关、谚语的灵活运用',
      '专业领域术语（法律、医学、学术写作）',
    ],
    pass: '任何场景无障碍沟通，能欣赏文学原著的语言之美；累计 12000 词。',
  },
];

export function render() {
  const app = document.getElementById('app');
  const learned = store.learnedCount;

  // 当前阶段：第一个累计词汇量还没达到的阶段；全部达到则停在 C2
  let currentIdx = STAGES.findIndex((s) => learned < s.vocab);
  if (currentIdx === -1) currentIdx = STAGES.length - 1;
  const current = STAGES[currentIdx];

  const stageCards = STAGES.map((s, i) => {
    const pct = Math.min(100, Math.round((learned / s.vocab) * 100));
    const isCurrent = i === currentIdx;
    const isDone = learned >= s.vocab;
    const badge = isDone ? '✅ 已达成' : isCurrent ? '📍 当前阶段' : '🔒 待解锁';
    const border = isCurrent
      ? 'border:2px solid var(--pv-brand);'
      : 'border:1px solid var(--c-border);';
    const opacity = !isDone && !isCurrent ? 'opacity:.75;' : '';

    return `
      <section class="card pv-card" style="margin-bottom:14px;${border}${opacity}">
        <div class="pv-card__top">
          <span class="pv-badge" style="font-size:16px">${s.level} · ${s.title}</span>
          <span class="pv-count">${badge}</span>
        </div>

        <p style="margin:12px 0 8px;line-height:1.6">${s.goal}</p>

        <div style="font-size:13px;color:var(--c-muted);margin-top:10px">核心语法</div>
        <ul style="margin:6px 0 0;padding-left:20px;line-height:1.7;color:var(--c-ink-secondary)">
          ${s.grammar.map((g) => `<li>${g}</li>`).join('')}
        </ul>

        <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--c-muted);margin-top:14px">
          <span>词汇进度 ${Math.min(learned, s.vocab)} / ${s.vocab}（累计）</span>
          <span>${pct}%</span>
        </div>
        <div class="pv-progress" style="margin:6px 0 12px"><div style="width:${pct}%"></div></div>

        <p style="margin:0;font-size:14px;line-height:1.6;color:var(--c-ink-secondary)">
          <strong style="color:var(--c-ink)">过关标准：</strong>${s.pass}
        </p>
      </section>`;
  }).join('');

  app.innerHTML = `
    <div class="page container pv-page">
      <div class="pv-head">
        <button class="icon-btn" onclick="router.navigate('/')" aria-label="返回首页">←</button>
        <div>
          <h1>学习路径</h1>
          <p>A1 → C2 六个阶段，一步步来</p>
        </div>
      </div>

      <div class="pv-hero">
        <div class="pv-hero__row">
          <div>
            <div class="pv-hero__label">当前阶段（按已学词汇估算）</div>
            <div class="pv-hero__big">${current.level} ${current.title}</div>
            <div class="pv-hero__sub">已学 ${learned} 词 · 本阶段目标累计 ${current.vocab} 词</div>
          </div>
          <div style="text-align:right">
            <div class="pv-hero__label">阶段进度</div>
            <div class="pv-hero__big">${Math.min(100, Math.round((learned / current.vocab) * 100))}%</div>
          </div>
        </div>
        <div class="pv-hero__bar">
          <div style="width:${Math.min(100, Math.round((learned / current.vocab) * 100))}%"></div>
        </div>
      </div>

      <div class="pv-chips" aria-label="阶段总览">
        ${STAGES.map((s, i) => `
          <span class="pv-chip ${i === currentIdx ? 'is-on' : ''}">${s.level} · ${s.vocab}词</span>
        `).join('')}
      </div>

      ${stageCards}

      <p class="pv-note">进度按已学单词数对累计词汇量估算，仅供参考；真正的流利来自每天开口说。</p>
    </div>
  `;
}
