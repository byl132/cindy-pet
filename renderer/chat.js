'use strict';
const $ = (s) => document.querySelector(s);
const log = $('#log'), inp = $('#inp'), form = $('#form'), roleLabel = $('#role-label');

// ---------- 语言：跟随 cfg.language（未设置则跟随系统），与设置页、面板规则一致 ----------
let LANG = 'zh-CN';
function resolveLang(raw) {
  const s = String(raw || '').toLowerCase().replace('_', '-');
  if (s.startsWith('zh')) return /(tw|hk|mo|hant)/.test(s) ? 'zh-TW' : 'zh-CN';
  if (s.startsWith('pt')) return s.includes('pt-pt') ? 'pt-PT' : 'pt-BR';
  const base = s.split('-')[0];
  return ['ja', 'ko', 'es', 'fr', 'de'].includes(base) ? base : 'en';
}
function tr(zh, vars) {
  let out = zh;
  if (LANG !== 'zh-CN') {
    const t = (window.pet && window.pet.i18nTables && window.pet.i18nTables[LANG]) || {};
    if (t[zh] !== undefined) out = t[zh];
  }
  if (vars) for (const k of Object.keys(vars)) out = out.split('{' + k + '}').join(String(vars[k]));
  return out;
}
let cfg = null;
let history = [];
let currentRoleId = null;

const LINES = new Proxy({}, { get: (_, k) => { const src = {
  chatOpen: ['想聊点什么？', '我在听。', '说吧，我不会笑你的。'],
  noKey: ['（我现在还不会说很多话——右键「设置」填入 AI 接口，就能真正聊天了。）'],
  tired: ['听起来你累了……先坐下来，喝口水吧。', '辛苦了。今天已经很努力啦。'],
  sad: ['过来，我陪着你。想说就说，不想说我就安静待着。', '难过的时候，不用硬撑。我在这儿。'],
  praise: ['你已经做得很好了，真的。', '我一直都看着呢，你很棒。'],
  sleepy: ['这么晚了……早点睡，明天的你会感谢现在睡觉的你。'],
  fallback: ['嗯，我听着呢。', '这样啊……然后呢？', '我在这里陪你。', '嗯呢，继续说吧。'],
}; return (src[k] || []).map((x) => tr(x)); } });
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function addMsg(who, text) {
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
  while (log.children.length > 60) log.firstChild.remove();
}

function activeRole() {
  if (!cfg) return { name: '桌宠', prompt: '' };
  return cfg.roles.find(r => r.id === cfg.activeRole) || cfg.roles[0];
}

function applyI18n() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const a = el.dataset.i18nAttr;
    if (!el.dataset.i18nSrc) el.dataset.i18nSrc = el.getAttribute(a);
    el.setAttribute(a, tr(el.dataset.i18nSrc));
  });
}
function applyConfig() {
  if (!cfg) return;
  LANG = resolveLang(cfg.language || navigator.language);
  applyI18n();
  const r = activeRole();
  roleLabel.textContent = tr('与「{name}」聊天', { name: r.name });
  if (currentRoleId && currentRoleId !== r.id) {
    history = [];
    log.innerHTML = '';
    addMsg('bot', pick(LINES.chatOpen));
  }
  currentRoleId = r.id;
}

function localReply(text) {
  if (/累|困|疲|熬|加班|忙/.test(text)) return { mood: 'comfort', text: pick(LINES.tired) };
  if (/难过|伤心|烦|焦虑|崩溃|哭|孤独|失眠|压力|不开心|委屈/.test(text)) return { mood: 'comfort', text: pick(LINES.sad) };
  if (/完成|做完|成功|搞定|通过|升职|开心|高兴/.test(text)) return { mood: 'happy', text: pick(LINES.praise) };
  if (/晚安|睡/.test(text)) return { mood: 'shy', text: pick(LINES.sleepy) };
  return { mood: 'talk', text: pick(LINES.fallback) };
}
function parseReply(t) {
  const m = /^\s*\[mood:(\w+)\]\s*/i.exec(t);
  return { mood: m ? m[1].toLowerCase() : 'talk', text: t.replace(/^\s*\[mood:\w+\]\s*/i, '').trim() };
}

// 接收 config 更新（broadcast 发来）与聚焦通知
window.pet.on('config:changed', (c) => { cfg = c; applyConfig(); });
window.pet.on('chat:focus', () => { setTimeout(() => inp.focus(), 60); });

// 初始化：拿配置
(async () => {
  cfg = await window.pet.getConfig();
  applyConfig();
  if (!log.children.length) addMsg('bot', pick(LINES.chatOpen));
  setTimeout(() => inp.focus(), 80);
})();

// 关闭按钮
$('#btn-close').onclick = () => window.pet.chatClose();

// 发送消息
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = inp.value.trim();
  if (!text || !cfg) return;
  inp.value = '';
  window.pet.chatSent();
  addMsg('user', text);
  history.push({ role: 'user', content: text });

  const thinking = document.createElement('div');
  thinking.className = 'msg sys';
  thinking.textContent = '……';
  log.appendChild(thinking);
  log.scrollTop = log.scrollHeight;
  $('#send-btn').disabled = true;

  const r = await window.pet.chat(history.slice(-16));
  thinking.remove();
  $('#send-btn').disabled = false;

  let out;
  if (r.ok) out = parseReply(r.text);
  else if (r.error === 'no-key') { out = localReply(text); addMsg('sys', pick(LINES.noKey)); }
  else { addMsg('sys', '（接口出错：' + r.error + '）'); out = localReply(text); }

  history.push({ role: 'assistant', content: out.text });
  addMsg('bot', out.text);

  // 通知桌宠做表情/动作
  window.pet.chatMood(out.mood);
  if (out.mood === 'happy' || out.mood === 'shy') window.pet.addAffection(1);

  inp.focus();
});

// 回车发送，Shift+Enter 换行
inp.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
});
