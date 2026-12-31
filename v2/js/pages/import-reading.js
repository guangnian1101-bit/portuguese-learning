// ============================================
// pages/import-reading.js — 导入阅读（路由 /import，协调者集成）
// 粘贴葡语文本 → 分词 → 按首字母批量查词库 → 生词高亮 → 点词面板
// 状态字段（均经 store.emit() 持久化到 localStorage）：
//   store.state.knownWords    { 归一化词形: true } 标记已知（learned 也算已知）
//   store.state.importedTexts [{ text, at }] 最近导入文本（最多 5 篇）
//   store.state.starred / store.state.srs 沿用现有结构
// 本地预览只有 dict-a.json 样本分片，查不到的词标为未知，不报错。
// ============================================

import { router } from '../router.js?v=47';
import { store } from '../store.js?v=47';
import { speak } from '../audio.js?v=47';
import { loadWordsByLetter } from '../data.js?v=47';

const EXAMPLE = `No sábado de manhã, acordei cedo e fui passear pelas ruas antigas de Sintra. O ar estava fresco e cheirava a pinheiros depois da chuva da noite anterior. Comprei um café numa pastelaria pequena, onde a empregada me cumprimentou com um sorriso e perguntou se eu queria também um pastel de nata ainda quente.

Depois do pequeno-almoço, subi a pé até ao palácio, devagar, porque o caminho é íngreme e eu queria apreciar a paisagem. Lá de cima, via-se o mar ao longe, brilhante sob o sol da manhã. Pensei que aprender uma língua nova é parecido com subir aquela colina: no início parece difícil, mas cada passo torna a vista mais bonita.

À tarde, voltei para casa, li algumas páginas de um livro português e anotei as palavras novas num caderno. Amanhã vou tentar usá-las numa conversa com os meus vizinhos.`;

const MAX_CHARS = 30000;
const WORD_RE = /[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[-'][A-Za-zÀ-ÖØ-öø-ÿ]+)*/g;

// ---------- 工具 ----------
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 归一化：小写 + 去重音（ç→c, ã→a, é→e），用于查词与已知词集
function norm(w) {
  return String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 防御式初始化新字段（storage.js 默认状态尚无这两项时也能用）
function knownWords() {
  const s = store.state;
  if (Array.isArray(s.knownWords)) { // 兼容数组形态 → 转对象
    s.knownWords = Object.fromEntries(s.knownWords.map((w) => [norm(w), true]));
  }
  if (!s.knownWords || typeof s.knownWords !== 'object') s.knownWords = {};
  return s.knownWords;
}
function importedTexts() {
  if (!Array.isArray(store.state.importedTexts)) store.state.importedTexts = [];
  return store.state.importedTexts;
}
function srsMap() {
  if (!store.state.srs || typeof store.state.srs !== 'object') store.state.srs = {};
  return store.state.srs;
}

// 轻量词形候选：复数/阴性等常见变化 → 可能的词库词头（命中时标注“词形推测”）
function candidates(n) {
  const out = [n];
  const add = (v) => { if (v && v.length >= 2 && !out.includes(v)) out.push(v); };
  if (n.endsWith('oes')) add(n.slice(0, -3) + 'ao');       // lições→lição
  if (n.endsWith('ais')) add(n.slice(0, -3) + 'al');       // animais→animal
  if (n.endsWith('eis')) add(n.slice(0, -3) + 'el');       // papéis→papel
  if (n.endsWith('es')) add(n.slice(0, -2));               // árvores→árvore? (arvores→arvor 不对，下面 -s 兜底)
  if (n.endsWith('s')) add(n.slice(0, -1));                // casas→casa, verdes→verde
  if (n.endsWith('a')) add(n.slice(0, -1) + 'o');          // nova→novo
  if (n.endsWith('as')) add(n.slice(0, -2) + 'o');         // novas→novo
  if (n.includes('-')) add(n.split('-')[0]);               // chamo-me→chamo
  return out;
}

// ---------- 页面状态 ----------
let tokens = [];        // [{raw, isWord, n, entry, approx}] entry=null 表示词库未收录
let selected = null;    // 当前点选词的归一化词形
let analyzedText = '';
let analyzing = false;
let showOnlyNew = false;

function isKnown(tok) {
  if (!tok || !tok.isWord) return false;
  const kw = knownWords();
  if (kw[tok.n]) return true;
  if (tok.entry) {
    if (kw[norm(tok.entry.pt)]) return true;
    if (store.state.learned && store.state.learned[tok.entry.id]) return true; // learned 也算已知
  }
  return false;
}
function isStarred(tok) {
  return !!(tok && tok.entry && store.state.starred && store.state.starred[tok.entry.id]);
}

function uniqueWords() {
  const map = new Map();
  for (const t of tokens) if (t.isWord && !map.has(t.n)) map.set(t.n, t);
  return [...map.values()];
}

function stats() {
  const words = tokens.filter((t) => t.isWord);
  const uniq = uniqueWords();
  const knownU = uniq.filter(isKnown).length;
  const hitU = uniq.filter((t) => t.entry).length;
  const knownTok = words.filter(isKnown).length;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  return {
    total: words.length, uniq: uniq.length, knownU, hitU,
    newRate: pct(uniq.length - knownU, uniq.length),
    hitRate: pct(hitU, uniq.length),
    knownTokRate: pct(knownTok, words.length),
  };
}

// ---------- 分析：分词 + 按首字母批量查词库 ----------
async function analyze(text) {
  const clean = String(text || '').slice(0, MAX_CHARS);
  analyzedText = clean;
  selected = null;
  // 分词（保留标点/空格/换行原样排版）
  const parts = clean.split(new RegExp(`(${WORD_RE.source})`, 'g'));
  tokens = parts.filter((p) => p !== '').map((p) => {
    const isWord = /^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(p);
    return { raw: p, isWord, n: isWord ? norm(p) : '', entry: null, approx: false };
  });
  const uniq = uniqueWords();
  if (!uniq.length) return;

  // 按首字母批量加载分片（本地只有 dict-a 样本时其余返回 []，不报错）
  const letters = [...new Set(uniq.map((t) => t.n[0]).filter((c) => c >= 'a' && c <= 'z'))];
  const shards = await Promise.all(letters.map(async (l) => {
    try { return await loadWordsByLetter(l); } catch { return []; }
  }));
  const index = new Map(); // 归一化词头 → 词条
  for (const shard of shards) {
    for (const w of shard || []) {
      if (!w || !w.pt) continue;
      const k = norm(w.pt);
      if (!index.has(k)) index.set(k, w);
    }
  }
  for (const t of tokens) {
    if (!t.isWord) continue;
    for (const c of candidates(t.n)) {
      const hit = index.get(c);
      if (hit) { t.entry = hit; t.approx = c !== t.n; break; }
    }
  }
}

function saveRecent(text) {
  const list = importedTexts();
  const trimmed = text.trim();
  if (!trimmed) return;
  const rest = list.filter((x) => x && x.text !== trimmed);
  store.state.importedTexts = [{ text: trimmed.slice(0, MAX_CHARS), at: todayStr() }, ...rest].slice(0, 5);
  store.emit();
}

// ---------- 入口 ----------
export function render() {
  const app = document.getElementById('app');
  if (!app) return;
  knownWords(); importedTexts();
  const recent = importedTexts();
  const prefill = analyzedText || (recent[0] ? recent[0].text : '');

  app.innerHTML = `
  <div class="page container pv-page" style="max-width:820px;margin:0 auto">
    <div class="pv-head">
      <button class="icon-btn" id="ir-home" aria-label="返回首页"
        style="border:1px solid var(--c-border);background:var(--c-surface);color:var(--c-ink);border-radius:999px;min-width:40px;height:40px;padding:0 10px;font-size:17px;cursor:pointer;flex-shrink:0">←</button>
      <div>
        <h1>📥 导入阅读</h1>
        <p>粘贴任意葡语文本 · 生词高亮 · 点词查义收藏</p>
      </div>
    </div>

    <div class="card pv-card" style="margin-top:0;padding:16px">
      <textarea id="ir-input" class="pv-input" rows="7" maxlength="${MAX_CHARS}"
        placeholder="把葡语文章、新闻、歌词粘贴到这里，然后点「分析文本」…"
        aria-label="粘贴葡语文本"
        style="width:100%;box-sizing:border-box;resize:vertical;font-size:16px;line-height:1.6;padding:12px 14px">${esc(prefill)}</textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn--primary" id="ir-analyze">🔍 分析文本</button>
        <button class="btn btn--ghost" id="ir-example">📄 示例文本</button>
        <button class="btn btn--ghost" id="ir-speak-all">🔊 朗读全文</button>
        <button class="btn btn--ghost" id="ir-clear">清空</button>
        <span id="ir-status" style="align-self:center;color:var(--c-muted);font-size:13px"></span>
      </div>
      <div id="ir-recent" style="margin-top:12px"></div>
    </div>

    <div id="ir-stats" style="margin-top:14px"></div>

    <div class="card pv-card" id="ir-reading-card" style="margin-top:14px;padding:18px;display:none">
      <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--c-muted);margin-bottom:12px">
        <span><span style="background:rgba(255,193,7,.45);border-radius:4px;padding:0 6px;color:var(--c-ink)">生词</span> 未学</span>
        <span><span style="background:rgba(255,193,7,.22);border-bottom:2px dotted #d97706;border-radius:4px;padding:0 6px;color:var(--c-ink)">未知</span> 词库未收录</span>
        <span><span style="background:rgba(46,204,113,.25);border-radius:4px;padding:0 6px;color:var(--c-ink)">已知</span> 已学 / 已标记</span>
        <span>★ 已收藏</span>
        <label style="margin-left:auto;cursor:pointer"><input type="checkbox" id="ir-only-new" ${showOnlyNew ? 'checked' : ''}> 只看生词列表</label>
      </div>
      <div id="ir-text" style="font-size:18px;line-height:1.9;word-break:break-word;white-space:pre-wrap"></div>
    </div>

    <div id="ir-panel"></div>
    <div id="ir-newlist" style="margin-top:14px"></div>
    <p class="pv-note">点任意单词看释义；标记「已知」后下次导入同一词会自动变绿。本地预览词库只有样本分片，未知词会比线上多。</p>
  </div>`;

  const input = app.querySelector('#ir-input');
  const status = app.querySelector('#ir-status');
  app.querySelector('#ir-home').addEventListener('click', () => router.navigate('/'));

  const run = async () => {
    const text = input.value.trim();
    if (!text) { status.textContent = '先粘贴一段葡语文本，或点「示例文本」。'; input.focus(); return; }
    if (analyzing) return;
    analyzing = true;
    status.textContent = '正在查词库…';
    try {
      await analyze(text);
      saveRecent(text);
      status.textContent = '';
      drawAll(app);
      const card = app.querySelector('#ir-reading-card');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      status.textContent = '分析失败，请重试。';
      console.warn('[import-reading]', e);
    } finally { analyzing = false; }
  };

  app.querySelector('#ir-analyze').addEventListener('click', run);
  app.querySelector('#ir-example').addEventListener('click', () => { input.value = EXAMPLE; run(); });
  app.querySelector('#ir-clear').addEventListener('click', () => {
    input.value = ''; tokens = []; analyzedText = ''; selected = null;
    status.textContent = ''; drawAll(app); input.focus();
  });
  app.querySelector('#ir-speak-all').addEventListener('click', () => {
    const text = (analyzedText || input.value).trim();
    if (text) speak(text); else status.textContent = '没有可朗读的文本。';
  });
  app.querySelector('#ir-only-new').addEventListener('change', (e) => {
    showOnlyNew = e.target.checked; drawNewList(app);
  });

  drawRecent(app, input, run);
  if (tokens.length && analyzedText) drawAll(app);
  else if (prefill) run(); // 恢复最近导入文本并自动分析
}

function drawAll(app) {
  drawStats(app); drawText(app); drawPanel(app); drawNewList(app);
  const input = app.querySelector('#ir-input');
  drawRecent(app, input, null);
}

function drawRecent(app, input, run) {
  const box = app.querySelector('#ir-recent');
  if (!box) return;
  const list = importedTexts();
  if (!list.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div style="font-size:13px;color:var(--c-muted);margin-bottom:6px">最近导入（点开重读）</div>
    <div style="display:flex;flex-direction:column;gap:6px">${list.map((x, i) => `
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn btn--ghost" data-recent="${i}"
          style="flex:1;text-align:left;justify-content:flex-start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-height:38px">
          ${esc(x.at || '')} · ${esc(String(x.text).replace(/\s+/g, ' ').slice(0, 60))}…</button>
        <button class="btn btn--ghost" data-recent-del="${i}" aria-label="删除这条记录" style="min-height:38px;padding:0 12px">✕</button>
      </div>`).join('')}</div>`;
  box.querySelectorAll('[data-recent]').forEach((b) => b.addEventListener('click', () => {
    const item = importedTexts()[Number(b.dataset.recent)];
    if (!item || !input) return;
    input.value = item.text;
    if (run) run();
    else app.querySelector('#ir-analyze')?.click();
  }));
  box.querySelectorAll('[data-recent-del]').forEach((b) => b.addEventListener('click', () => {
    importedTexts().splice(Number(b.dataset.recentDel), 1);
    store.emit(); drawRecent(app, input, run);
  }));
}

function drawStats(app) {
  const box = app.querySelector('#ir-stats');
  if (!box) return;
  if (!tokens.length) { box.innerHTML = ''; return; }
  const s = stats();
  const cell = (v, label) => `<div style="flex:1;min-width:96px;text-align:center;padding:6px 2px">
    <div style="font-size:24px;font-weight:800;color:var(--c-ink)">${v}</div>
    <div style="font-size:12px;color:var(--c-muted);margin-top:2px">${label}</div></div>`;
  box.innerHTML = `<div class="card pv-card" style="margin-top:0;padding:12px 10px;display:flex;flex-wrap:wrap;gap:4px">
    ${cell(s.total, '总词数')}
    ${cell(s.uniq, '不重复词')}
    ${cell(`${s.knownU}`, `已知词量（覆盖 ${s.knownTokRate}% 词次）`)}
    ${cell(`${s.newRate}%`, '生词率')}
    ${cell(`${s.hitRate}%`, '词库命中率')}
  </div>
  <div class="pv-progress" style="margin-top:10px" aria-hidden="true"><div style="width:${s.uniq ? Math.round((s.knownU / s.uniq) * 100) : 0}%"></div></div>`;
}

function wordStyle(tok) {
  const base = 'cursor:pointer;border-radius:4px;padding:0 2px;';
  if (isKnown(tok)) return base + 'background:rgba(46,204,113,.25)';
  if (tok.entry) return base + 'background:rgba(255,193,7,.45)';
  return base + 'background:rgba(255,193,7,.22);border-bottom:2px dotted #d97706';
}

function drawText(app) {
  const card = app.querySelector('#ir-reading-card');
  const box = app.querySelector('#ir-text');
  if (!card || !box) return;
  if (!tokens.length) { card.style.display = 'none'; box.innerHTML = ''; return; }
  card.style.display = '';
  box.innerHTML = tokens.map((t) => {
    if (!t.isWord) return esc(t.raw);
    const star = isStarred(t) ? '<sup style="color:#f59e0b;font-size:11px">★</sup>' : '';
    const sel = selected === t.n ? ';outline:2px solid var(--pv-brand);outline-offset:1px' : '';
    return `<span data-word="${esc(t.n)}" role="button" tabindex="0" title="点词查义" style="${wordStyle(t)}${sel}">${esc(t.raw)}${star}</span>`;
  }).join('');
  box.querySelectorAll('[data-word]').forEach((el) => {
    const open = () => { selected = el.dataset.word; drawText(app); drawPanel(app, true); };
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

function drawPanel(app, scroll) {
  const box = app.querySelector('#ir-panel');
  if (!box) return;
  const tok = tokens.find((t) => t.isWord && t.n === selected);
  if (!tok) { box.innerHTML = ''; return; }
  const e = tok.entry;
  const known = isKnown(tok);
  const learnedKnown = !!(e && store.state.learned && store.state.learned[e.id]);
  const starred = isStarred(tok);
  const inSrs = !!(e && srsMap()[e.id]);
  const btn = 'min-height:42px;padding:0 14px';
  box.innerHTML = `
  <div class="card pv-card" style="margin-top:14px;padding:16px;position:sticky;bottom:104px;z-index:5;box-shadow:0 8px 28px rgba(0,0,0,.14)">
    <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:200px">
        <div style="font-size:24px;font-weight:800;color:var(--c-ink)">${esc(e ? e.pt : tok.raw)}${starred ? ' <span style="color:#f59e0b">★</span>' : ''}
          ${e && tok.raw.toLowerCase() !== String(e.pt).toLowerCase() ? `<span style="font-size:14px;font-weight:400;color:var(--c-muted)">（文中：${esc(tok.raw)}${tok.approx ? ' · 词形推测' : ''}）</span>` : ''}
        </div>
        ${e ? `<div style="font-size:16px;line-height:1.6;color:var(--c-ink-secondary);margin-top:4px">${esc(e.cn || '暂无释义')}</div>
        <div style="font-size:13px;color:var(--c-muted);margin-top:6px">
          ${e.level ? `<span class="pv-tag">${esc(e.level)}</span>` : ''}
          ${e.pos ? `<span class="pv-tag">${esc(e.pos)}</span>` : ''}
          ${e.cat ? `<span class="pv-tag">${esc(e.cat)}</span>` : ''}
          <span style="margin-left:4px">${known ? '✅ 已知' : '🟡 生词'}${inSrs ? ` · SRS 到期 ${esc(srsMap()[e.id].due || '')}` : ''}</span>
        </div>`
        : `<div style="font-size:15px;line-height:1.6;color:var(--c-ink-secondary);margin-top:4px">
            词库暂未收录这个词（本地预览只有样本分片，线上命中率更高）。可以先朗读，或标记为已知。</div>`}
      </div>
      <button class="btn btn--ghost" data-act="close" aria-label="关闭" style="min-height:38px;padding:0 12px">✕</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
      <button class="btn btn--ghost" data-act="speak" style="${btn}">🔊 朗读</button>
      <button class="btn ${starred ? 'btn--primary' : 'btn--ghost'}" data-act="star" style="${btn}" ${e ? '' : 'disabled title="词库未收录，无法收藏"'}>${starred ? '★ 已收藏' : '☆ 收藏'}</button>
      <button class="btn ${inSrs ? 'btn--primary' : 'btn--ghost'}" data-act="srs" style="${btn}" ${e ? '' : 'disabled title="词库未收录，无法加入 SRS"'}>${inSrs ? '✓ 已在 SRS' : '＋ 加入 SRS'}</button>
      ${learnedKnown
        ? `<button class="btn btn--primary" style="${btn}" disabled title="已在已学词中，自动算已知">✓ 已学 · 已知</button>`
        : `<button class="btn ${known ? 'btn--primary' : 'btn--ghost'}" data-act="known" style="${btn}">${known ? '✓ 已知（点取消）' : '标记已知'}</button>`}
    </div>
  </div>`;
  if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  box.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    const act = b.dataset.act;
    if (act === 'close') { selected = null; drawText(app); drawPanel(app); return; }
    if (act === 'speak') { speak(e ? e.pt : tok.raw); return; }
    if (act === 'star' && e) store.toggleStar(e.id);
    if (act === 'srs' && e && !srsMap()[e.id]) {
      srsMap()[e.id] = { ef: 2.5, interval: 0, reps: 0, due: todayStr() };
      store.emit();
    }
    if (act === 'known') {
      const kw = knownWords();
      const keys = [tok.n, ...(e ? [norm(e.pt)] : [])];
      if (known) keys.forEach((k) => delete kw[k]);
      else keys.forEach((k) => { kw[k] = true; });
      store.emit();
    }
    drawStats(app); drawText(app); drawPanel(app); drawNewList(app);
  }));
}

function drawNewList(app) {
  const box = app.querySelector('#ir-newlist');
  if (!box) return;
  if (!tokens.length) { box.innerHTML = ''; return; }
  const uniq = uniqueWords();
  const list = showOnlyNew ? uniq.filter((t) => !isKnown(t)) : uniq.filter((t) => !isKnown(t) && t.entry);
  const addable = list.filter((t) => t.entry && !srsMap()[t.entry.id]);
  if (!list.length) {
    box.innerHTML = `<div class="card pv-card" style="margin-top:0;padding:16px;text-align:center;color:var(--c-muted)">
      🎉 这篇文本里没有${showOnlyNew ? '' : '词库可查的'}生词了。</div>`;
    return;
  }
  box.innerHTML = `
  <div class="card pv-card" style="margin-top:0;padding:16px">
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">
      <b style="color:var(--c-ink)">🟡 ${showOnlyNew ? '全部生词' : '生词表（词库可查）'} · ${list.length} 个</b>
      ${addable.length ? `<button class="btn btn--primary" id="ir-add-all-srs" style="margin-left:auto;min-height:40px">＋ 全部加入 SRS（${addable.length}）</button>` : ''}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      ${list.map((t) => `<button class="pv-chip" data-new="${esc(t.n)}" title="${esc(t.entry ? (t.entry.cn || '') : '词库未收录')}">
        ${esc(t.entry ? t.entry.pt : t.raw)}${isStarred(t) ? ' ★' : ''}${t.entry && t.entry.level ? ` · ${esc(t.entry.level)}` : ''}</button>`).join('')}
    </div>
  </div>`;
  box.querySelectorAll('[data-new]').forEach((b) => b.addEventListener('click', () => {
    selected = b.dataset.new; drawText(app); drawPanel(app, true);
  }));
  const addAll = box.querySelector('#ir-add-all-srs');
  if (addAll) addAll.addEventListener('click', () => {
    for (const t of addable) srsMap()[t.entry.id] = { ef: 2.5, interval: 0, reps: 0, due: todayStr() };
    store.emit();
    drawPanel(app); drawNewList(app);
  });
}
