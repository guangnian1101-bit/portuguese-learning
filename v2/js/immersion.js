// ============================================
// immersion.js — 沉浸模式（全葡语界面开关）
// 协调者集成：在 app.js 启动时调用 applyImmersion() 一次即可，
// 之后靠 MutationObserver 自动处理路由切换产生的新节点；
// 设置页开关调用 setImmersion(on)。状态存 localStorage 'pt-immersion'。
// ============================================

const KEY = 'pt-immersion';

// 常用 UI 词典（中文 -> 欧葡），替换时按词长降序，避免短词先吃掉长词
export const UI_DICT = {
  '清空所有数据': 'Apagar todos os dados',
  '每天学习数量': 'Palavras por dia',
  '沉浸模式': 'Modo de imersão',
  '间隔复习': 'Revisão espaçada',
  '分级阅读': 'Leitura graduada',
  '词根类别': 'Raízes e sufixos',
  '动词变位': 'Conjugações',
  '真实表达': 'Expressões reais',
  '学习路径': 'Percurso de aprendizagem',
  '学习统计': 'O meu progresso',
  '全站搜索': 'Pesquisa global',
  '跟读评分': 'Pontuação de pronúncia',
  '每日一句': 'Frase do dia',
  '写作日记': 'Diário de escrita',
  '配对竞速': 'Jogo de pares',
  '深色模式': 'Modo escuro',
  '浅色模式': 'Modo claro',
  '数据管理': 'Gestão de dados',
  '词库数量': 'Número de palavras',
  '技术架构': 'Tecnologia',
  '发音自动播放': 'Pronúncia automática',
  '重新开始': 'Recomeçar',
  '再来一局': 'Jogar outra vez',
  '错词本': 'Caderno de erros',
  '收藏夹': 'Favoritos',
  '已开启': 'Ativado',
  '已关闭': 'Desativado',
  '初学者': 'Principiante',
  '首页': 'Início',
  '学习': 'Aprender',
  '词典': 'Dicionário',
  '错词': 'Erros',
  '统计': 'Estatísticas',
  '设置': 'Definições',
  '返回': 'Voltar',
  '开始': 'Começar',
  '继续': 'Continuar',
  '下一题': 'Seguinte',
  '上一题': 'Anterior',
  '提交': 'Enviar',
  '确认': 'Confirmar',
  '取消': 'Cancelar',
  '保存': 'Guardar',
  '收藏': 'Favoritos',
  '朗读': 'Ouvir',
  '搜索': 'Pesquisar',
  '语法': 'Gramática',
  '阅读': 'Leitura',
  '听力': 'Audição',
  '口语': 'Conversação',
  '写作': 'Escrita',
  '练习': 'Prática',
  '复习': 'Revisão',
  '单词': 'Palavras',
  '例句': 'Exemplos',
  '发音': 'Pronúncia',
  '翻译': 'Tradução',
  '释义': 'Significado',
  '正确': 'Correto',
  '错误': 'Errado',
  '得分': 'Pontuação',
  '时间': 'Tempo',
  '难度': 'Nível',
  '完成': 'Concluir',
  '今天': 'Hoje',
  '明天': 'Amanhã',
  '昨天': 'Ontem',
  '外观': 'Aparência',
  '主题': 'Tema',
  '关于': 'Sobre',
  '版本': 'Versão',
  '关闭': 'Fechar',
  '显示': 'Mostrar',
  '隐藏': 'Ocultar',
  '检查': 'Verificar',
  '批改': 'Corrigir',
  '答案': 'Resposta',
  '提示': 'Dica',
  '已学': 'Aprendidas',
  '待复习': 'Para rever',
  '连击': 'Sequência',
  '结算': 'Resultado',
  '历史': 'Histórico',
  '话题': 'Tema do dia',
};
const ENTRIES = Object.entries(UI_DICT).sort((a, b) => b[0].length - a[0].length);
const HAS_CN = /[\u4e00-\u9fff]/;

// 中文释义元素（启发式按 class 名匹配，覆盖现有 fx-daily__cn / pv-prompt-cn 等）
const GLOSS_SEL = '[class*="__cn"],[class*="-cn"],[class*="gloss"],[class*="translation"],[class*="meaning"],[class*="zh-cn"]';

const originals = new Map();      // 文本节点 -> 原文（恢复用）
const attrOriginals = new Map();  // 元素 -> {attr: 原文}
let observer = null;
let applying = false;

export function isImmersion() {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function setImmersion(on) {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
  applyImmersion();
}

function translateText(text) {
  let out = text;
  for (const [cn, pt] of ENTRIES) {
    if (out.includes(cn)) out = out.split(cn).join(pt);
  }
  return out;
}

function skipNode(node) {
  const el = node.parentElement;
  if (!el) return true;
  if (el.closest('script,style,textarea,input,[contenteditable="true"],[data-no-immersion]')) return true;
  return false;
}

function scan(root) {
  if (!root || applying) return;
  applying = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (skipNode(node) || !HAS_CN.test(node.nodeValue)) continue;
      const translated = translateText(node.nodeValue);
      if (translated !== node.nodeValue) {
        if (!originals.has(node)) originals.set(node, node.nodeValue);
        node.nodeValue = translated;
      }
    }
    // placeholder / title / aria-label 属性同样替换
    const els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    els.forEach(el => {
      for (const attr of ['placeholder', 'title', 'aria-label']) {
        const v = el.getAttribute(attr);
        if (!v || !HAS_CN.test(v)) continue;
        const t = translateText(v);
        if (t !== v) {
          if (!attrOriginals.has(el)) attrOriginals.set(el, {});
          if (!(attr in attrOriginals.get(el))) attrOriginals.get(el)[attr] = v;
          el.setAttribute(attr, t);
        }
      }
    });
    // 中文释义模糊：打标，点按显示（样式见 injectStyle）
    if (root.querySelectorAll) {
      root.querySelectorAll(GLOSS_SEL).forEach(el => {
        if (HAS_CN.test(el.textContent || '')) el.classList.add('pt-immersion-blur');
      });
    }
  } finally { applying = false; }
}

function restore() {
  applying = true;
  try {
    originals.forEach((text, node) => { if (node.isConnected) node.nodeValue = text; });
    originals.clear();
    attrOriginals.forEach((attrs, el) => {
      if (el.isConnected) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    });
    attrOriginals.clear();
    document.querySelectorAll('.pt-immersion-blur,.pt-immersion-revealed')
      .forEach(el => el.classList.remove('pt-immersion-blur', 'pt-immersion-revealed'));
  } finally { applying = false; }
}

function injectStyle() {
  if (document.getElementById('pt-immersion-style')) return;
  const st = document.createElement('style');
  st.id = 'pt-immersion-style';
  st.textContent = `
    body.pt-immersion-on .pt-immersion-blur{filter:blur(6px);cursor:pointer;user-select:none;
      transition:filter .25s ease;border-radius:6px}
    body.pt-immersion-on .pt-immersion-blur.pt-immersion-revealed{filter:none;user-select:auto}`;
  document.head.appendChild(st);
  // 点按模糊释义 -> 显示 / 再点 -> 重新模糊（委托，只绑一次）
  document.addEventListener('click', (e) => {
    if (!isImmersion()) return;
    const el = e.target.closest && e.target.closest('.pt-immersion-blur');
    if (el) el.classList.toggle('pt-immersion-revealed');
  }, true);
}

// 幂等：app.js 启动调用一次；开关切换时 setImmersion 内部也会调用
export function applyImmersion() {
  const on = isImmersion();
  injectStyle();
  document.body.classList.toggle('pt-immersion-on', on);
  if (on) {
    scan(document.body);
    if (!observer) {
      observer = new MutationObserver(muts => {
        if (applying || !isImmersion()) return;
        for (const m of muts) {
          if (m.type === 'characterData') scan(m.target.parentElement || document.body);
          m.addedNodes && m.addedNodes.forEach(n => {
            if (n.nodeType === 1) scan(n);
            else if (n.nodeType === 3 && n.parentElement) scan(n.parentElement);
          });
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  } else {
    if (observer) { observer.disconnect(); observer = null; }
    restore();
  }
}
