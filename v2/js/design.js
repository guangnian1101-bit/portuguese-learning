// design.js — 动态交互:打卡/完成庆祝 confetti + 路由切换微动效
// 设计来源: VoltAgent/awesome-design-md (Notion + Spotify)
(function () {
  var COLORS = ['#5645d4', '#1ed760', '#ff64c8', '#f5d75e', '#2a9d99', '#dd5b00'];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
