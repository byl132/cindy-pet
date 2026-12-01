'use strict';
// 界面语言（轻量 i18n）：默认简体中文，可选 Español。
// 词典以中文原文为键：语言是 zh-CN 或缺少译文时原样返回中文，所以中文用户看到的文案和行为都不变。
// 主进程直接 require；页面通过 preload.js 拿到 window.i18n（同一份代码、同一个当前语言）。
// 新增语言：在 locales/ 下放一份 <lang>.json（中文原文 → 译文），再加进下面的 LANGS 即可。
const LANGS = { 'zh-CN': '简体中文', es: 'Español' };
const dicts = {};
let lang = 'zh-CN';

function dict(l) {
  if (l === 'zh-CN') return null;
  if (!(l in dicts)) { try { dicts[l] = require('./locales/' + l + '.json'); } catch { dicts[l] = null; } }
  return dicts[l];
}
// pref：设置里的选择（'auto' | 'zh-CN' | 'es'）；auto 时按系统语言，西班牙语系统用 es，其余一律保持中文
function resolve(pref, systemLocales) {
  if (LANGS[pref]) return pref;
  const sys = [].concat(systemLocales || []).filter(Boolean);
  return sys.length && /^es\b/i.test(sys[0]) ? 'es' : 'zh-CN';
}
function setLang(l) { lang = LANGS[l] && (l === 'zh-CN' || dict(l)) ? l : 'zh-CN'; return lang; }
function getLang() { return lang; }
// t('发现新版本 v{0}！', ver)：查词典后把 {0} {1}… 换成参数
function t(s, ...args) {
  const d = dict(lang);
  let r = (d && typeof s === 'string' && d[s]) || s;
  if (args.length && typeof r === 'string') r = r.replace(/\{(\d+)\}/g, (m, i) => (args[i] === undefined ? m : String(args[i])));
  return r;
}
// 整张台词表 / 选项表一起翻译（对象、数组里的字符串逐个 t）
function T(v) {
  if (typeof v === 'string') return t(v);
  if (Array.isArray(v)) return v.map(T);
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = T(v[k]); return o; }
  return v;
}
// 翻译页面里写死的文字（文本节点 + placeholder / title / alt），只替换整段与词典完全相同的文字
function applyDom(doc) {
  if (lang === 'zh-CN' || !doc || !doc.documentElement) return;
  doc.documentElement.lang = lang;
  if (doc.title) doc.title = t(doc.title.trim());
  const walker = doc.createTreeWalker(doc.body || doc.documentElement, 4 /* NodeFilter.SHOW_TEXT */);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const s = n.nodeValue, k = s.trim(); if (!k) continue;
    const r = t(k); if (r !== k) n.nodeValue = s.replace(k, () => r);
  }
  for (const el of doc.querySelectorAll('[placeholder],[title],[alt]')) {
    for (const a of ['placeholder', 'title', 'alt']) { const v = el.getAttribute(a); if (v) { const r = t(v); if (r !== v) el.setAttribute(a, r); } }
  }
}
module.exports = { LANGS, resolve, setLang, getLang, t, T, applyDom };
