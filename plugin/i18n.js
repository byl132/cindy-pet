'use strict';
// 桌宠页面的界面语言（轻量 i18n）：只跟随 Cindy 的界面语言（/app-context 的 uiLocale ?? locale），
// 西班牙语用 i18n/es.json，其余（包括拿不到语言的旧版 Cindy）一律保持简体中文。
// 词典以中文原文为键：中文或缺少译文时原样返回中文。先确定语言，再加载 data-main 指定的页面脚本。
(function () {
  let lang = 'zh-CN', dict = null;
  function t(s, ...args) {
    let r = (dict && typeof s === 'string' && dict[s]) || s;
    if (args.length && typeof r === 'string') r = r.replace(/\{(\d+)\}/g, (m, i) => (args[i] === undefined ? m : String(args[i])));
    return r;
  }
  function T(v) {
    if (typeof v === 'string') return t(v);
    if (Array.isArray(v)) return v.map(T);
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = T(v[k]); return o; }
    return v;
  }
  function applyDom(doc) {
    if (!dict) return;
    doc.documentElement.lang = lang;
    if (doc.title) doc.title = t(doc.title.trim());
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const s = n.nodeValue, k = s.trim(); if (!k) continue;
      const r = t(k); if (r !== k) n.nodeValue = s.replace(k, () => r);
    }
    for (const el of doc.querySelectorAll('[placeholder],[title],[alt]')) {
      for (const a of ['placeholder', 'title', 'alt']) { const v = el.getAttribute(a); if (v) { const r = t(v); if (r !== v) el.setAttribute(a, r); } }
    }
  }
  window.i18n = { get lang() { return lang; }, t, T };
  const main = document.currentScript && document.currentScript.dataset.main;
  fetch('/app-context', { signal: AbortSignal.timeout(2000) }).then((r) => r.json()).then(async (r) => {
    const c = (r && r.context) || {};
    if (/^es\b/i.test(c.uiLocale || c.locale || '')) { dict = await (await fetch('/i18n/es.json')).json(); lang = 'es'; }
  }).catch(() => { dict = null; lang = 'zh-CN'; }).finally(() => {
    applyDom(document);
    if (main) { const s = document.createElement('script'); s.src = main; document.body.appendChild(s); }
  });
})();
