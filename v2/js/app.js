// ============================================
// app.js — 应用入口
// ============================================

import { router } from './router.js';
import { store } from './store.js';
import { render as renderHome } from './pages/home.js?v=29';
import { render as renderLearn } from './pages/learn.js?v=25';
import { render as renderDict } from './pages/dict.js?v=25';
import { render as renderWrong } from './pages/wrong.js?v=26';
import { render as renderFav } from './pages/fav.js?v=25';
import { render as renderStats } from './pages/stats.js?v=39';
import { render as renderSettings } from './pages/settings.js?v=25';
import { render as renderCategories } from './pages/categories.js?v=25';
import { render as renderDaily } from './pages/daily.js?v=27';
import { render as renderGrammar } from './pages/grammar.js?v=44';
import { render as renderConj } from './pages/conj.js?v=42';
import { render as renderReading } from './pages/reading.js?v=3';
import { render as renderWriting } from './pages/writing.js?v=3';
import { render as renderPractice } from './pages/practice.js?v=3';
import { render as renderPath } from './pages/path.js?v=1';
import { render as renderPlan } from './pages/plan.js?v=1';
import { render as renderSrs } from './pages/srs.js?v=1';
import { render as renderListening } from './pages/listening.js?v=1';
import { render as renderSpeaking } from './pages/speaking.js?v=1';
import { render as renderGraded } from './pages/graded.js?v=2';
import { render as renderGrammarSystem } from './pages/grammar-system.js?v=1';
import { render as renderExpressions } from './pages/expressions.js?v=1';
import { render as renderRoots } from './pages/roots.js?v=3';
import { initFeatures, renderSearch } from './features.js?v=1';

// 注册路由
router.register('/', () => renderHome());
router.register('/learn', () => renderLearn());
router.register('/dict', () => renderDict());
router.register('/wrong', () => renderWrong());
router.register('/fav', () => renderFav());
router.register('/stats', () => renderStats());
router.register('/settings', () => renderSettings());
router.register('/categories', () => renderCategories());
router.register('/daily', () => renderDaily());
router.register('/grammar', () => renderGrammar());
router.register('/conj', () => renderConj());
router.register('/reading', () => renderReading());
router.register('/writing', () => renderWriting());
router.register('/practice', () => renderPractice());
router.register('/path', () => renderPath());
router.register('/plan', () => renderPlan());
router.register('/srs', () => renderSrs());
router.register('/listening', () => renderListening());
router.register('/speaking', () => renderSpeaking());
router.register('/graded', () => renderGraded());
router.register('/grammar-system', () => renderGrammarSystem());
router.register('/expressions', () => renderExpressions());
router.register('/roots', () => renderRoots());
router.register('/search', () => renderSearch());

// 暴露到全局
window.router = router;
window.store = store;

// 应用主题（黑 / 白）
store.applyTheme();

// 启动
router.start();
initFeatures(); // 每日一句/全站搜索/跟读评分注入

console.log('✅ App 启动完成');
console.log('当前路由:', router.current);
