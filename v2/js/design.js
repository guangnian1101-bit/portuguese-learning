// design.js — 动态交互:全局侧边栏(桌面)/打卡庆祝 confetti/按钮涟漪/答题反馈
// 设计来源: VoltAgent/awesome-design-md (Notion + Spotify)
// 侧边栏注入在 body 下、#app 之外:position:fixed 不受页面转场 transform 影响,
// 不随滚动消失;所有页面一致显示。移动端由 CSS 隐藏,沿用页内底部 tabbar。
(function () {
  var COLORS = ['#5645d4', '#1ed760', '#ff64c8', '#f5d75e', '#2a9d99', '#dd5b00'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 全局侧边栏(桌面 ≥1024px 显示,见 design.css) ---------- */
  var SIDEBAR_KEY = 'pt-sidebar-collapsed';
  var ICON = function (inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  };
  var NAV = [
    ['/', '首页', ICON('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>')],
    ['/learn', '学习', ICON('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>')],
    ['/dict', '词典', ICON('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>')],
    ['/wrong', '错词', ICON('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>')],
    ['/stats', '统计', ICON('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>')]
  ];

  function buildSidebar() {
    if (document.querySelector('.d-sidebar')) return;
    var nav = document.createElement('nav');
    nav.className = 'd-sidebar';
    nav.setAttribute('aria-label', '主导航');

    var brand = document.createElement('div');
    brand.className = 'd-sidebar__brand';
    brand.innerHTML = '<span class="d-sidebar__flag" aria-hidden="true">🇵🇹</span>' +
      '<span class="d-sidebar__label d-sidebar__brand-text">Aprender<br>Português</span>';
    nav.appendChild(brand);

    NAV.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'd-sidebar__item';
      btn.dataset.route = item[0];
      btn.setAttribute('aria-label', item[1]);
      btn.title = item[1];
      btn.innerHTML = item[2] + '<span class="d-sidebar__label">' + item[1] + '</span>';
      btn.addEventListener('click', function () {
        if ((window.location.hash.slice(1) || '/') === item[0]) {
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        } else {
          window.location.hash = item[0];
        }
      });
      nav.appendChild(btn);
    });

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'd-sidebar__item d-sidebar__toggle';
    toggle.innerHTML = ICON('<polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/>') +
      '<span class="d-sidebar__label">收起</span>';
    toggle.addEventListener('click', function () {
      var collapsed = document.documentElement.classList.toggle('d-sidebar-collapsed');
      try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
      syncToggle(toggle, collapsed);
    });
    nav.appendChild(toggle);

    document.body.appendChild(nav);

    var collapsed = false;
    try { collapsed = localStorage.getItem(SIDEBAR_KEY) === '1'; } catch (e) {}
    document.documentElement.classList.toggle('d-sidebar-collapsed', collapsed);
    syncToggle(toggle, collapsed);
    syncActive();
  }

  function syncToggle(toggle, collapsed) {
    toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    toggle.setAttribute('aria-label', collapsed ? '展开侧边栏' : '收起侧边栏');
    toggle.title = collapsed ? '展开侧边栏' : '收起侧边栏';
    var label = toggle.querySelector('.d-sidebar__label');
    if (label) label.textContent = collapsed ? '展开' : '收起';
  }

  function syncActive() {
    var route = window.location.hash.slice(1) || '/';
    document.querySelectorAll('.d-sidebar__item[data-route]').forEach(function (btn) {
      var on = btn.dataset.route === route;
      btn.classList.toggle('is-active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', syncActive);
  if (document.body) buildSidebar();
  else document.addEventListener('DOMContentLoaded', buildSidebar);

  /* ---------- 按钮涟漪(委托,不侵入页面 JS) ---------- */
  if (!reduced) {
    document.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var el = e.target.closest && e.target.closest('.btn, .pv-chip, .pv-option');
      if (!el || el.disabled) return;
      var rect = el.getBoundingClientRect();
      var d = Math.max(rect.width, rect.height) * 2;
      var ripple = document.createElement('span');
      ripple.className = 'd-ripple';
      ripple.style.width = ripple.style.height = d + 'px';
      ripple.style.left = (e.clientX - rect.left - d / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - d / 2) + 'px';
      el.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 600);
    }, { passive: true });

    /* learn 页测验选项无 is-right/is-wrong 类,靠内联底色判定,补弹跳/抖动 */
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.btn--quiz-option');
      if (!btn) return;
      setTimeout(function () {
        var bg = btn.style.background || '';
        var cls = /76,\s*175,\s*80|#4caf50/i.test(bg) ? 'd-anim-pop'
          : /244,\s*67,\s*54|#f44336/i.test(bg) ? 'd-anim-shake' : null;
        if (!cls) return;
        btn.classList.remove('d-anim-pop', 'd-anim-shake');
        void btn.offsetWidth; /* 重启动画 */
        btn.classList.add(cls);
      }, 0);
    });
  }

  /* ---------- 打卡/完成庆祝 confetti ---------- */
  window.celebrate = function (n) {
    if (reduced) return;
    n = n || 60;
    var box = document.createElement('div');
    box.className = 'd-confetti';
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = COLORS[i % COLORS.length];
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      p.style.animationDelay = Math.random() * 0.35 + 's';
      if (Math.random() > 0.5) p.style.borderRadius = '50%';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3600);
  };
  // 完成类按钮/结果页出现时自动庆祝(监听 DOM,节流)
  var last = 0;
  new MutationObserver(function () {
    var now = Date.now();
    if (now - last < 4000) return;
    var score = document.querySelector('.pv-result__score');
    if (score && parseInt(score.textContent, 10) >= 80) { last = now; window.celebrate(70); }
  }).observe(document.body, { childList: true, subtree: true });
})();
