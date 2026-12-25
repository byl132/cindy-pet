'use strict';
const $ = (s) => document.querySelector(s);
const sprite = $('#sprite'), bubble = $('#bubble'), fx = $('#fx');
const WIN_W = 440, WIN_H = 800, BASE_H = 360;

let cfg = null;
let readyResolve; const whenReady = new Promise((r) => { readyResolve = r; });   // 素材加载完成前，外部事件（说话/工作状态/动作…）先排队
const onEvt = (ch, cb) => window.pet.on(ch, async (...a) => { await whenReady; try { cb(...a); } catch (e) { console.error(ch, e); } });
const sets = {};      // 服装 -> { 姿势名 -> { url, w, h, mask, bbox:{t,b,h} } }
let imgs = {};        // 当前服装的素材
let outfit = 'default';
let outfitRequestSeq = 0;
const POSE_FILES = ['idle', 'happy', 'talk', 'comfort', 'sleep', 'shy'];
const WORK_FILES = ['work_type', 'work_read', 'work_think', 'work_wait', 'work_error', 'work_sleep'];
const ACTION_FILES = ['sit', 'stretch', 'hug', 'lie', 'cheer', 'drink', 'sleigh'];
const MEDIA_FILES = ['listen_music', 'watch_video'];      // 听音乐 / 看视频（缺素材时不报错，只是没有这个动作）
const WALK_FILES = ['walk1', 'walk2', 'walk3', 'walk4'];
const PEEK_FILES = ['peek_b_idle', 'peek_b_sleep', 'peek_b_happy', 'peek_s_idle', 'peek_s_sleep', 'peek_s_happy', 'peek_t_idle', 'peek_t_sleep', 'peek_t_happy'];
const PEEK_K = 0.92;     // 趴边图相对站立图的大小系数
const OUTFIT_NAMES = new Proxy({}, { get: (_, k) => PET_T().OUTFIT_NAMES[k] || PETI.PET.en.OUTFIT_NAMES[k] || PET_T().OUTFIT_NAMES.default });
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const now = () => performance.now();

// ---------- 台词 ----------
let I18N_CUR = 'en';
function I18N_LANG() { return I18N_CUR; }
const PETI = window.pet.i18nPet;   // 台词与界面文字：i18n-pet.js（10 种语言）
function PET_T() { return PETI.PET[I18N_CUR] || PETI.PET.en; }
// 按当前语言取文案：tt('中文', 'English')；键为中文原文，缺译时回退英文参数
function tt(zh, en) { if (I18N_CUR === 'zh-CN') return zh; const v = PET_T().TT[zh]; return v !== undefined ? v : en; }
const LINES = new Proxy({}, { get: (_, k) => PET_T().LINES[k] });
const CARE = new Proxy({}, { get: (_, k) => PET_T().CARE[k] });
function timeGreeting() {
  const h = new Date().getHours();
  if (h < 5) return tt('这么晚还没睡……我陪你一会儿，但别太晚。', "Still up this late… I'll keep you company a bit, but don't stay up too long.");
  if (h < 11) return tt('早上好。今天也一起加油吧。', "Good morning. Let's do our best together today.");
  if (h < 14) return tt('中午啦，记得吃饭。', "It's noon, remember to eat.");
  if (h < 18) return tt('下午好，要不要喝点水？', 'Good afternoon, want some water?');
  if (h < 23) return tt('晚上好，今天辛苦了。', 'Good evening, you worked hard today.');
  return tt('夜深了，快去休息吧。', "It's late, go get some rest.");
}

// ---------- 素材 ----------
function tintChristmasPalette(canvas) {
  const g = canvas.getContext('2d');
  const image = g.getImageData(0, 0, canvas.width, canvas.height);
  const p = image.data, w = canvas.width, h = canvas.height;
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w, i = (y * w + x) * 4;
      if (p[i + 3] < 40) continue;
      const r = p[i], gg = p[i + 1], b = p[i + 2], light = (r + gg + b) / 3;
      // Recolor the default sweater while retaining the original shading and folds.
      if (ny > .37 && ny < .69 && nx > .24 && nx < .77 && light > 108 && Math.max(r, gg, b) - Math.min(r, gg, b) < 34) {
        p[i] = Math.min(255, Math.round(56 + light * .70));
        p[i + 1] = Math.min(255, Math.round(7 + light * .20));
        p[i + 2] = Math.min(255, Math.round(16 + light * .23));
      }
      // Turn the blue skirt into deep evergreen without touching hair or stockings.
      if (ny > .61 && ny < .81 && nx > .26 && nx < .76 && b > r + 20 && b > gg + 8 && r < 112) {
        const shade = (r + gg + b) / 3;
        p[i] = Math.min(255, Math.round(8 + shade * .34));
        p[i + 1] = Math.min(255, Math.round(32 + shade * .56));
        p[i + 2] = Math.min(255, Math.round(14 + shade * .31));
      }
    }
  }
  g.putImageData(image, 0, 0);
}

async function loadImage(o, name, store) {
  const readAsset = (assetPath) => {
    const data = window.pet.asset(assetPath);
    if (!data || !data.length) throw new Error('Missing pet sprite: ' + assetPath);
    return data;
  };
  let bytes;
  if (o === 'christmas') {
    try { bytes = readAsset('christmas/' + name + '.png'); }
    catch (error) {
      if (name === 'sleigh') throw error;
      const peek = /^peek_([bst])_(?:sleep|happy)$/.exec(name);
      const fallback = peek ? 'peek_' + peek[1] + '_idle' : 'idle';
      if (fallback === name) throw error;
      bytes = readAsset('christmas/' + fallback + '.png');
    }
  } else bytes = readAsset(o + '/' + name + '.png');
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const displayUrl = url;
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const mask = new Uint8Array(c.width * c.height);
  let top = c.height, bot = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (d[(y * c.width + x) * 4 + 3] > 40) { mask[y * c.width + x] = 1; if (y < top) top = y; if (y > bot) bot = y; }
  }
  store[name] = { url: displayUrl, w: c.width, h: c.height, mask, bbox: { t: top, b: bot, h: bot - top + 1 } };
}
async function loadOutfit(o) {
  if (sets[o]) return sets[o];
  const store = {};
  const names = [...POSE_FILES, ...WALK_FILES, ...ACTION_FILES.filter(n => n !== 'sleigh'), ...WORK_FILES, 'held1', 'held2'];
  if (o === 'christmas') names.push('sleigh');
  await Promise.all(names.map(async n => {
    try { await loadImage(o, n, store); }
    catch (error) { if (o !== 'christmas' || n !== 'sleigh') throw error; }
  }));
  await Promise.all(PEEK_FILES.map(async n => {
    try { await loadImage(o, n, store); }
    catch {
      if (o === 'christmas') {
        const peek = /^peek_([bst])_/.exec(n);
        const fallback = peek ? 'peek_' + peek[1] + '_idle' : 'idle';
        try { await loadImage(o, fallback, store); }
        catch { await loadImage(o, 'idle', store); }
      } else await loadImage('default', n, store);
    }
  }));
  await Promise.all(MEDIA_FILES.map(async n => { try { await loadImage(o, n, store); } catch {} }));
  sets[o] = store; return store;
}
async function setOutfit(o, announce) {
  if (!OUTFIT_NAMES[o]) o = 'default';
  const requestSeq = ++outfitRequestSeq;
  const nextImgs = await loadOutfit(o);
  if (requestSeq !== outfitRequestSeq) return false;
  imgs = nextImgs; outfit = o; render();
  if (announce) { setPose(imgs.cheer ? 'cheer' : 'talk', 2500); hearts(2); say(tt('换好啦：', 'Outfit changed: ') + OUTFIT_NAMES[o] + tt('。怎么样？', '. How does it look?'), 5000); }
  return true;
}

// ---------- 状态 ----------
let pose = 'idle';           // 当前显示的姿势名（POSE_FILES 之一）或 'walk'
let walkFrame = 0, facing = 1; // 1=向右
let busyUntil = 0;           // 临时姿势持续到
let tempPose = null;
let lastInteract = now();
let sleeping = false;
let chatOpen = false;
let dragging = false;
let walking = null;          // { targetX }
let winX = 0, winY = 0, work = { x: 0, y: 0, width: 1920, height: 1080 };
let nextDecision = now() + 5000;
let lastCare = now();

let freeX = null, freeY = null;                      // 趴边之前的位置
let dock = null, dockUntil = 0, dockAuto = false;   // dock: null | 'bottom' | 'left' | 'right'
function peekVariant() {
  if (pose === 'sleep' || pose === 'lie' || pose === 'work_sleep') return 'sleep';
  if (['happy', 'talk', 'cheer', 'shy', 'work_wait'].includes(pose)) return 'happy';
  return 'idle';
}
function curImg() {
  if (dock) {
    const edge = dock === 'bottom' ? 'peek_b_' : dock === 'top' ? 'peek_t_' : 'peek_s_';
    return imgs[edge + peekVariant()] || imgs[edge + 'idle'] || imgs.idle;
  }
  if (pose === 'walk') return imgs[WALK_FILES[walkFrame % 4]] || imgs.idle;
  return imgs[pose] || imgs.idle;
}
let dragDir = 1;           // 拖动时的水平方向：1 向右，-1 向左（被拎起的姿势按方向镜像）
const isHeld = () => pose === 'held1' || pose === 'held2';
const isFlipped = () => (dock ? dock === 'right' : isHeld() ? dragDir < 0 : pose === 'walk' && facing < 0);
function render() {
  const im = curImg();
  if (!im) { sprite.removeAttribute('src'); sprite.style.width = '0px'; sprite.style.height = '0px'; return; }
  // 行走图单独按自身身高归一；其余姿势统一按 idle 的身高归一，保持各动作相对大小
  const ref = pose === 'walk' && !dock ? im.bbox.h : imgs.idle.bbox.h;
  const s = (BASE_H * (cfg?.scale || 1)) / ref * (dock ? PEEK_K : 1);
  sprite.src = im.url;
  sprite.style.width = im.w * s + 'px'; sprite.style.height = im.h * s + 'px';
  sprite.classList.toggle('flip', !dock && ((pose === 'walk' && facing < 0) || (isHeld() && dragDir < 0)));
  sprite.classList.toggle('bob', !dock && pose === 'walk');
  sprite.classList.toggle('breath', !dock && pose === 'idle');
  sprite.classList.toggle('dock-b', dock === 'bottom');
  sprite.classList.toggle('dock-t', dock === 'top');
  sprite.classList.toggle('dock-l', dock === 'left');
  sprite.classList.toggle('dock-r', dock === 'right');
  placeBubble(); if (typeof placeAsk === 'function') placeAsk(); if (typeof updCardPos === 'function') updCardPos();
}
function setPose(p, ms = 0) {
  tempPose = ms ? p : null;
  busyUntil = ms ? now() + ms : 0;
  pose = p; render();
}
function spriteTop() { const im = curImg(); if (!im) return WIN_H; const r = sprite.getBoundingClientRect(); const s = r.height / im.h; return r.top + im.bbox.t * s; }
function placeBubble() {
  const top = spriteTop();
  if (dock === 'top') {                               // 趴在上边缘：气泡显示在下方，箭头朝上
    const r = sprite.getBoundingClientRect();
    bubble.classList.add('below'); bubble.style.bottom = 'auto'; bubble.style.top = (r.bottom + 16) + 'px'; bubble.style.left = '50%';
    return;
  }
  bubble.classList.remove('below'); bubble.style.top = '';
  let bottom = WIN_H - top + 14;
  // 桌宠被拖到屏幕下方/贴底时，头顶会超出窗口顶部范围，气泡会被窗口裁掉：改贴窗口顶部显示，不再消失
  if (bottom + 60 > WIN_H || top < 80) bottom = WIN_H - 60;
  bubble.style.bottom = Math.max(8, bottom) + 'px';
  if (dock === 'left' || dock === 'right') {        // 贴边时气泡跟着露出来的身体走，别超出窗口
    const r = sprite.getBoundingClientRect(); const half = 150;
    bubble.style.left = Math.max(half, Math.min(WIN_W - half, r.left + r.width / 2)) + 'px';
  } else bubble.style.left = '50%';
}

// ---------- 气泡 / 聊天 ----------
let bubbleTimer = 0;
function say(text, ms) {
  bubble.textContent = text; bubble.classList.remove('hidden'); placeBubble();
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.add('hidden'), ms || Math.min(9000, 2800 + text.length * 120));
}
bubble.addEventListener('click', () => bubble.classList.add('hidden'));
function activeRole() { return cfg.roles.find(r => r.id === cfg.activeRole) || cfg.roles[0]; }
// 聊天框：独立 Electron 窗口，可在全屏任意位置自由拖动
function openChat() {
  chatOpen = true; walking = null; bubble.classList.add('hidden');
  window.pet.chatOpen();
  setPose('talk', 2500);
}
function closeChat() { chatOpen = false; window.pet.chatClose(); }
onEvt('chat:closed', () => { chatOpen = false; setPose('idle'); });
onEvt('chat:sent', () => { lastInteract = now(); wake(true); bump(2, 0, { chatTotal: (cfg.state.chatTotal || 0) + 1 }); setPose('talk', 20000); });
onEvt('pet:chat-mood', (mood) => { reactMood(mood, 4500); });

const MOOD_POSE = { happy: 'talk', talk: 'talk', shy: 'shy', comfort: 'comfort', idle: 'idle', sleep: 'sleep' };
function reactMood(mood, ms = 4500) { if (ACTION_INFO[mood] && imgs[mood]) return doAction(mood, true); setPose(MOOD_POSE[mood] || 'talk', ms); }


// ---------- 特效 ----------
function hearts(n = 1) {
  const r = sprite.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div'); h.className = 'heart'; h.textContent = pick(['💗', '💖', '✨', '💕']);
    h.style.left = (r.left + r.width * rand(.25, .75)) + 'px'; h.style.top = (spriteTop() + 20) + 'px';
    fx.appendChild(h); setTimeout(() => h.remove(), 1500);
  }
}

// ---------- 命中检测 & 穿透 ----------
let ignoring = false;
function hitSprite(cx, cy) {
  const r = sprite.getBoundingClientRect(); const im = curImg();
  if (!im || cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
  let lx = (cx - r.left) / r.width; const ly = (cy - r.top) / r.height;
  if (isFlipped()) lx = 1 - lx;
  const px = Math.min(im.w - 1, Math.floor(lx * im.w)), py = Math.min(im.h - 1, Math.floor(ly * im.h));
  if (!im.mask[py * im.w + px]) return null;
  const rel = (py - im.bbox.t) / im.bbox.h;
  return { head: rel < 0.4 };
}
function isUi(cx, cy) { const el = document.elementFromPoint(cx, cy); return !!(el && el.closest('.ui')); }
function updateIgnore(cx, cy) {
  const hit = dragging || !!hitSprite(cx, cy) || isUi(cx, cy);
  if (hit === ignoring) { ignoring = !hit; window.pet.ignore(ignoring); }
}

// ---------- 鼠标交互：rua / 戳 / 拖拽 ----------
let lastScreenY = 0;
let strokes = []; let ruaUntil = 0; let ruaTimer = 0; let ruaCount = 0;
let down = null; let lastMouse = null;
window.addEventListener('mousemove', (e) => {
  updateIgnore(e.clientX, e.clientY); lastScreenY = e.screenY;
  const hit = hitSprite(e.clientX, e.clientY);
  if (down) {
    const dx = e.screenX - down.sx, dy = e.screenY - down.sy;
    if (!down.moved && Math.hypot(dx, dy) > 6) { down.moved = true; dragging = true; walking = null; sleeping = false; if (dock) { dock = null; dockAuto = false; window.pet.setDock(null); } setPose(imgs.held1 ? 'held1' : 'shy', 60000); if (Math.random() < .5) say(pick(LINES.drag));
      const r0 = sprite.getBoundingClientRect(); window.pet.dragStart({ ox: WIN_W / 2, oy: r0.top + r0.height * 0.14 });   // 由主进程直接跟随光标，把桌宠“挂”在光标正下方
    }
    if (down.moved) {
      tiltTarget = Math.max(-12, Math.min(12, e.movementX * 1.1));
      if (Math.abs(e.movementX) > 1.5 && (e.movementX > 0 ? 1 : -1) !== dragDir) { dragDir = e.movementX > 0 ? 1 : -1; render(); }
    }
  } else if (hit && lastMouse) {
    // 在头部来回移动 = rua
    if (hit.head) {
      const d = Math.hypot(e.clientX - lastMouse.x, e.clientY - lastMouse.y);
      const t = now(); strokes.push({ t, d }); strokes = strokes.filter(s => t - s.t < 1200);
      if (strokes.reduce((a, s) => a + s.d, 0) > 260) startRua();
    }
  }
  lastMouse = { x: e.clientX, y: e.clientY };
});
function startRua() {
  lastInteract = now(); wake(true);
  walking = null; ruaUntil = now() + 1600;
  if (pose !== 'happy') {
    setPose('happy', 60000); hearts(3);
    say(pick(LINES.rua)); ruaCount++; syncAct('rua'); bump(3, 0, { ruaTotal: (cfg.state.ruaTotal || 0) + 1 });
    if (ruaCount % 3 === 0) window.pet.addAffection(1);
    clearInterval(ruaTimer);
    ruaTimer = setInterval(() => {
      if (now() > ruaUntil) { clearInterval(ruaTimer); setPose(restPose()); nextDecision = now() + 4000; }
      else hearts(1);
    }, 450);
  }
}
window.addEventListener('mousedown', async (e) => {
  if (e.button === 2) { if (hitSprite(e.clientX, e.clientY)) window.pet.menu(); return; }
  if (e.button !== 0 || !hitSprite(e.clientX, e.clientY)) return;
  const info = await window.pet.info();
  winX = info.bounds.x; winY = info.bounds.y; work = info.work;
  down = { sx: e.screenX, sy: e.screenY, wx: winX, wy: winY, moved: false, head: hitSprite(e.clientX, e.clientY).head };
  if (glide) { glide = null; setPose('idle'); }            // 正在走路时被抓住：立刻停下
  lastInteract = now(); wake(true);
});
window.addEventListener('mouseup', async () => {
  if (!down) return;
  const d = down; down = null;
  if (d.moved) {
    try { const info = await window.pet.dragEnd(); winX = info.bounds.x; winY = info.bounds.y; work = info.work; } catch {}   // 停止跟随光标，取回最终位置（也可能拖到了另一块屏幕）
    dragging = false; setPose(cfg.gravity && imgs.held2 && winY < groundY() - 2 ? 'held2' : 'idle');
    const cxm = winX + WIN_W / 2;                       // 拖到屏幕左右边缘附近 = 趴上去
    if (lastScreenY < work.y + 90) dockTo('top', false);
    else if (cxm < work.x + 150) dockTo('left', false); else if (cxm > work.x + work.width - 150) dockTo('right', false); else if (cfg.gravity) startFall();
  }
  else if (!chatOpen) { setPose(d.head ? 'talk' : 'shy', 1800); say(pick(LINES.poke)); bump(0.5, 0); }
});
window.addEventListener('dblclick', (e) => { if (hitSprite(e.clientX, e.clientY)) openChat(); });
window.addEventListener('contextmenu', (e) => { e.preventDefault(); });

// ---------- 动作 ----------
const ACTION_INFO = new Proxy({}, { get: (_, k) => PET_T().ACTION_INFO[k] });
const ACTION_ALIAS = { music: 'listen_music', video: 'watch_video', decorate: 'cheer' };
function doAction(name, quiet) {
  const requested = name;
  name = ACTION_ALIAS[name] || name;
  const info = ACTION_INFO[name]; if (!info || !imgs[name]) {
    if (!imgs[name]) say(name === 'sleigh' ? tt('乘雪橇要先换上圣诞红绒装哦。', 'Switch to the Christmas velvet outfit first to ride the sleigh.') : tt('这套衣服还没有这个动作，换回默认针织衫试试～', "This outfit doesn't have that action yet. Try switching back to the default sweater~"));
    return;
  }
  walking = null; wake(true);
  if (dock || glide) { if (!glide) undock(true, () => doAction(requested, quiet)); return; }   // 趴着时先走回桌面再做动作，不再瞬移
  setPose(name, info.ms);
  if (name === 'cheer') { hearts(3); bump(1.5, 0); if (requested === 'decorate') christmasTree(); }
  if (name === 'drink') bump(1, 8);
  if (name === 'stretch') bump(0, 5);
  if (name === 'hug') bump(2, 0);
  if (requested === 'decorate') { if (!quiet) say(tt('圣诞树也装点好了。才不是特意陪你过节呢。', 'The tree is ready. I did not decorate it just for you.'), 4500); }
  else if (!quiet && Math.random() < .7) say(pick(info.lines), Math.min(info.ms, 4500));
}
function christmasTree() {
  const r = sprite.getBoundingClientRect(), f = fx.getBoundingClientRect();
  const tree = document.createElement('div'); tree.className = 'holiday-tree'; tree.textContent = '🎄';
  const treeW = 250, treeH = 300, gap = 8;
  const petLeft = r.left - f.left, petRight = r.right - f.left;
  const treeX = WIN_W - petRight >= petLeft ? petRight + gap : petLeft - treeW - gap;
  tree.style.left = Math.max(8, Math.min(WIN_W - treeW - 8, treeX)) + 'px';
  tree.style.top = Math.max(8, Math.min(WIN_H - treeH - 8, r.bottom - f.top - treeH + 8)) + 'px';
  fx.appendChild(tree); setTimeout(() => tree.remove(), 3000);
}

// ---------- 大小 ----------
async function setScale(v) {
  v = Math.max(0.5, Math.min(1.4, Math.round(v * 100) / 100));
  cfg = await window.pet.setConfig({ scale: v }); render();
}
window.addEventListener('wheel', (e) => {            // 在桌宠身上滚轮 = 调大小
  if (!hitSprite(e.clientX, e.clientY)) return;
  e.preventDefault(); setScale((cfg.scale || 1) + (e.deltaY < 0 ? 0.05 : -0.05));
}, { passive: false });

// ---------- 趴在屏幕边上 ----------
// 不再瞬移：走到边缘再趴下，回桌面时也是走回去。窗口平滑移动，期间用行走姿势。
let glide = null;
function glideTo(tx, ty, done) {
  const dist = Math.hypot(tx - winX, ty - winY);
  if (dist < 4) { winX = tx; winY = ty; window.pet.setPos(winX, winY); if (done) done(); return; }
  walking = null; facing = tx >= winX ? 1 : -1;
  glide = { sx: winX, sy: winY, tx, ty, t0: now(), ms: Math.max(450, Math.min(3200, dist / 0.45)), done };
  pose = 'walk'; render();
}
function stepGlide(t, dt) {
  const g = glide; if (!g) return;
  const p = Math.min(1, (t - g.t0) / g.ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  winX = g.sx + (g.tx - g.sx) * e; winY = g.sy + (g.ty - g.sy) * e; window.pet.setPos(winX, winY);
  walkAnimT += dt; if (walkAnimT > 150) { walkAnimT = 0; walkFrame++; }
  pose = 'walk'; render();
  if (p >= 1) { glide = null; if (g.done) g.done(); }
}
const EDGE_INSET = 30;       // 站立的小人走到边缘时，身体中心距边缘的距离
function edgeWinX(side) { return side === 'left' ? work.x + EDGE_INSET - WIN_W / 2 : work.x + work.width - EDGE_INSET - WIN_W / 2; }
function dockTo(side, auto) {
  if (!side) { return undock(false); }
  if (glide) return;                                            // 正在走路，忽略重复请求
  const startDock = dock;
  if (!dock) { freeX = winX; freeY = winY; if (side === 'left' || side === 'right') freeX = Math.round(work.x + work.width / 2 - WIN_W / 2); }
  walking = null; dock = null;                                  // 先站起来，走到位再趴下
  let tx, ty, endX, endY;
  if (side === 'bottom') { tx = endX = Math.max(work.x - 40, Math.min(work.x + work.width - WIN_W + 40, winX)); ty = endY = groundY(); }
  else if (side === 'top') { tx = endX = Math.max(work.x - 40, Math.min(work.x + work.width - WIN_W + 40, winX)); ty = work.y - 220; endY = work.y; }
  else {
    tx = edgeWinX(side); endX = side === 'left' ? work.x : work.x + work.width - WIN_W;
    // Keep the drag-release window Y; edge docking should only adjust X.
    ty = endY = winY;
  }
  setPose('idle');
  glideTo(tx, ty, () => {
    dock = side; dockAuto = !!auto; dockUntil = auto ? now() + rand(50000, 130000) : 0;
    winX = endX; winY = endY; window.pet.setPos(winX, winY); window.pet.setDock(auto ? null : side);
    setPose('idle'); say(pick(tt(['我趴一会儿～', '这里视野不错。', '偷偷看着你。'], ["I'll perch here for a bit~", 'Nice view from here.', "Just keeping an eye on you."])), 3000);
  });
}
function undock(silent, then) {
  if (!dock || glide) { if (!dock && then) then(); return; }
  const side = dock; dock = null; dockAuto = false; window.pet.setDock(null);
  // 把窗口挪到“站立小人正好在边缘”的位置（视觉上人不动），再走回去
  if (side === 'left' || side === 'right') winX = edgeWinX(side); else if (side === 'top') winY = work.y - 220;
  window.pet.setPos(winX, winY);
  const tx = freeX != null ? freeX : Math.max(work.x, Math.min(work.x + work.width - WIN_W, winX)), ty = freeY != null ? freeY : groundY();
  setPose('idle');
  glideTo(tx, ty, () => { setPose('idle'); nextDecision = now() + 4000; if (!silent) say(tt('我出来啦。', "I'm back out."), 2500); if (then) then(); });
}

// ---------- 心情 / 精力 ----------
const clamp = (v) => Math.max(0, Math.min(100, v));
let stDirty = false, lastStatePush = now(), lastLonely = now(), lastTired = now();
function bump(dm, de, extra) {
  const st = cfg.state; st.mood = clamp(st.mood + dm); st.energy = clamp(st.energy + de);
  if (extra) Object.assign(st, extra); stDirty = true;
}
function tickState(dtMin) {
  const st = cfg.state; const asleep = sleeping || pose === 'sleep' || (dock && peekVariant() === 'sleep');
  st.energy = clamp(st.energy + (asleep ? 2.2 : -0.22) * dtMin);
  const idleMin = (now() - lastInteract) / 60000;
  if (idleMin > 20) st.mood = clamp(st.mood - 0.22 * dtMin); else st.mood = clamp(st.mood + (60 - st.mood) * 0.012 * dtMin);
  stDirty = true;
  const t = now();
  if (st.mood < 28 && t - lastLonely > 25 * 60000 && !chatOpen && !sleeping) {
    lastLonely = t; setPose('comfort', 6000); say(pick(tt(['有点寂寞……能陪我说说话吗？', '好久没人摸摸我了。', '你在忙吗？我不吵你，就待在这儿。'], ['A bit lonely… will you talk to me?', "Nobody's petted me in ages.", "Are you busy? I won't bother you, I'll just stay here."])), 8000);
  }
  if (st.energy < 15 && t - lastTired > 20 * 60000 && !sleeping && !chatOpen) {
    lastTired = t; say(pick(tt(['我有点困了……', '精力快见底了，想睡一会儿。'], ["I'm getting sleepy…", "Energy's almost gone, I want a nap."])), 6000); if (!dock) sleepNow();
  }
  if (sleeping && st.energy > 85 && now() - lastInteract > 60000) wake(false);
}
setInterval(() => {
  if (!cfg) return; tickState(0.5);
  if (stDirty && now() - lastStatePush > 25000) {
    lastStatePush = now(); stDirty = false;
    window.pet.patchState({ mood: cfg.state.mood, energy: cfg.state.energy, ruaTotal: cfg.state.ruaTotal, chatTotal: cfg.state.chatTotal });
  }
}, 30000);

// ---------- 与 Cindy 页面同步动作（手动动作 / rua / 睡觉；远端触发的不再回传）----------
function syncAct(kind, name) { if (cfg && cfg.syncActions !== false) window.pet.sendAct({ kind, name }); }
onEvt('act:remote', (a) => {
  if (!a || agentPose || dock || glide) return; lastInteract = now();
  if (a.kind === 'action' && ACTION_INFO[ACTION_ALIAS[a.name] || a.name]) doAction(a.name, true);
  else if (a.kind === 'rua') { wake(true); walking = null; setPose('happy', 1800); hearts(3); }
  else if (a.kind === 'sleep') sleepNow(); else if (a.kind === 'wake') wake(true);
});

// ---------- 睡觉 ----------
let agentPose = null;                                  // Cindy / 其他 AI 正在干活时桌宠保持的工作姿势
const restPose = () => agentPose || mediaPose || (sleeping ? 'sleep' : 'idle');

// ---------- 感应音乐 / 视频（主进程检测系统里正在播放的内容，只告诉我们“音乐”还是“视频”）----------
const MEDIA_POSE = { music: 'listen_music', video: 'watch_video' };
const MEDIA_LINES = new Proxy({}, { get: (_, k) => PET_T().MEDIA_LINES[k] });
let mediaKind = null, mediaPose = null, lastMediaSay = 0;
const mediaBusy = () => !!(agentPose || dock || glide || dragging || down || chatOpen || sleeping);
function syncMediaPose() {                                       // 让当前姿势和感应结果一致；忙的时候不打断，空下来由主循环补上
  if (mediaBusy() || walking || tempPose) return;
  if (mediaPose && pose !== mediaPose) setPose(mediaPose);
  else if (!mediaPose && (pose === 'listen_music' || pose === 'watch_video')) setPose(restPose());
}
function applyMedia(kind, announce) {
  mediaKind = kind || null;
  const want = mediaKind && cfg && cfg.mediaSense !== false && imgs[MEDIA_POSE[mediaKind]] ? MEDIA_POSE[mediaKind] : null;
  if (want === mediaPose) return;
  mediaPose = want;
  if (want) {
    if (want === 'listen_music') loadNotes();
    bump(1, 0);
    if (announce && now() - lastMediaSay > 60000 && !mediaBusy()) { lastMediaSay = now(); say(pick(MEDIA_LINES[mediaKind]), 4000); }
    if (!mediaBusy()) walking = null;
  }
  syncMediaPose();
}
onEvt('media:update', (m) => applyMedia(m && m.kind, true));

// ---------- 听歌时跟着节拍动：身体弹跳 + 左右摇摆 + 音符一个个飘起来 ----------
// 节拍来自系统正在播放的声音（只分析低频音量，不录音、不保存）。拿不到系统声音时，用固定节奏代替。
const NOTE_FILES = ['n_y1', 'n_y2', 'n_b1', 'n_b2'];
const noteUrls = [];
function loadNotes() {
  if (noteUrls.length) return;
  for (const n of NOTE_FILES) { try { noteUrls.push(URL.createObjectURL(new Blob([window.pet.asset('notes/' + n + '.png')], { type: 'image/png' }))); } catch {} }
}
let audio = null, realBeat = false;
let beatEnv = 0, sway = 0, swayTarget = 0, bassAvg = 0, lastBeat = 0, beatDir = 1, beatTimes = [], quietMs = 0, fakeNext = 0, lastNoteAt = 0, lastReport = 0, danced = false, curBpm = 0;
window.petStartLoopback = async () => {
  if (audio || (cfg && cfg.musicDance === false)) return;
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    stream.getVideoTracks().forEach((t) => { t.stop(); stream.removeTrack(t); });            // 只要声音，画面轨道立刻丢掉
    if (!stream.getAudioTracks().length) { realBeat = false; return; }
    const ctx = new AudioContext(); await ctx.resume();
    const an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.15;
    ctx.createMediaStreamSource(stream).connect(an);                                       // 只接分析器，不接扬声器，不会出声
    audio = { stream, ctx, an, buf: new Uint8Array(an.frequencyBinCount) };
    stream.getAudioTracks()[0].onended = () => window.petStopLoopback();
    realBeat = true; bassAvg = 0;
  } catch (e) { realBeat = false; }                                                        // 没有系统声音通道（如 macOS）就用固定节奏
};
window.petStopLoopback = () => {
  if (audio) { try { audio.stream.getTracks().forEach((t) => t.stop()); audio.ctx.close(); } catch {} audio = null; }
  realBeat = false;
};
function spawnNote(strength) {
  if (!noteUrls.length || fx.querySelectorAll('.note').length > 14) return;
  const r = sprite.getBoundingClientRect(), im = curImg(); if (!im) return;
  const top = r.top + im.bbox.t * (r.height / im.h), side = Math.random() < .5 ? -1 : 1;
  const el = document.createElement('img'); el.className = 'note'; el.src = pick(noteUrls);
  const size = (24 + Math.random() * 14) * (cfg.scale || 1) * (0.9 + strength * 0.35);
  el.style.width = size + 'px';
  el.style.left = (r.left + r.width * (0.5 + side * rand(0.3, 0.46)) - size / 2) + 'px';
  el.style.top = (top + r.height * rand(0.1, 0.26)) + 'px';
  el.style.setProperty('--dx', (side * rand(14, 38)) + 'px'); el.style.setProperty('--r0', (side * rand(8, 24)) + 'deg');
  el.style.setProperty('--dur', (1.5 + Math.random() * 0.9).toFixed(2) + 's');
  fx.appendChild(el); setTimeout(() => el.remove(), 2600);
}
function onBeat(strength, t) {
  lastBeat = t; beatEnv = Math.max(beatEnv, 0.55 + 0.45 * strength);
  beatDir = -beatDir; swayTarget = beatDir * (1.6 + 1.8 * strength);
  if (t - lastNoteAt > 180) { lastNoteAt = t; spawnNote(strength); if (strength > 0.8 && Math.random() < .5) setTimeout(() => spawnNote(strength), 90); }
  beatTimes.push(t); if (beatTimes.length > 14) beatTimes.shift();
  if (beatTimes.length >= 5) {                                                             // 由最近几拍的间隔估计速度（BPM）
    const iv = []; for (let i = 1; i < beatTimes.length; i++) { const d = beatTimes[i] - beatTimes[i - 1]; if (d > 250 && d < 1100) iv.push(d); }
    if (iv.length >= 3) { iv.sort((a, b) => a - b); let b = 60000 / iv[Math.floor(iv.length / 2)]; while (b < 70) b *= 2; while (b > 170) b /= 2; curBpm = Math.round(b); }
  }
}
function danceStep(t, dt) {
  const on = cfg && cfg.musicDance !== false && !dock && !dragging && !glide && pose === 'listen_music';
  if (!on) { if (danced) { danced = false; sprite.style.transform = ''; sprite.style.transformOrigin = ''; } return; }
  if (audio) {
    audio.an.getByteFrequencyData(audio.buf);
    const b = audio.buf, binHz = audio.ctx.sampleRate / audio.an.fftSize;
    let bass = 0, nb = 0; for (let i = Math.max(1, Math.round(30 / binHz)); i <= Math.round(180 / binHz); i++) { bass += b[i]; nb++; }
    bass = nb ? bass / nb : 0;
    let all = 0; for (let i = 1; i < 64; i++) all += b[i]; all /= 63;
    quietMs = all < 6 ? quietMs + dt : 0;
    bassAvg += (bass - bassAvg) * Math.min(1, dt / 700);
    if (quietMs < 500 && bass > bassAvg * 1.12 + 10 && bass > 70 && t - lastBeat > 230) onBeat(Math.min(1, (bass - bassAvg) / 70 + 0.3), t);
    else if (quietMs < 500) beatEnv = Math.max(beatEnv, Math.min(0.3, all / 255 * 0.5));   // 没有明显鼓点时随整体音量轻轻起伏
  } else if (t > fakeNext) {                                                                // 没有系统声音：固定节奏（约 104 拍/分钟）
    fakeNext = t + 575; onBeat(0.2, t); curBpm = 104;
  }
  beatEnv *= Math.exp(-dt / 150);
  sway += (swayTarget - sway) * (1 - Math.exp(-dt / 110)); swayTarget *= Math.exp(-dt / 600);
  const sc = cfg.scale || 1;
  sprite.style.transformOrigin = '50% 96%';
  sprite.style.transform = `translateX(-50%) translateY(${(-beatEnv * (audio ? 7 : 3) * sc).toFixed(1)}px) rotate(${sway.toFixed(2)}deg) scale(${(1 - beatEnv * 0.015).toFixed(3)}, ${(1 + beatEnv * 0.03).toFixed(3)})`;
  danced = true;
  if (t - lastReport > 4000) { lastReport = t; window.pet.reportBeat({ bpm: curBpm, real: !!audio }); }        // 告诉 Cindy 里的桌宠页同一个速度
}
function sleepNow() { sleeping = true; walking = null; setPose('sleep'); }
function wake(silent) { if (!sleeping) return; sleeping = false; setPose(restPose()); if (!silent) say(pick(LINES.wake)); }

// ---------- 跟着任务活动工作（来自 Cindy 插件或其他 AI 的 /agent 推送）----------
const STATE_TEXT = new Proxy({}, { get: (_, k) => PET_T().STATE_TEXT[k] });
let AG = { state: 'idle' }, lastAgSay = 0, workAlt = 0, lastBudgetWarn = '', agStale = 0;
const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n || 0)));
function onAgent(a) {
  if (!a || !cfg) return;
  const prev = AG.state; AG = a; clearInterval(workAlt); clearTimeout(agStale);
  const say2 = (text, ms) => { if (now() - lastAgSay > 8000) { lastAgSay = now(); say(text, ms || 5000); } };
  const src = a.source && a.source !== 'cindy' ? a.source + '：' : '';
  if (['working', 'thinking', 'waiting-approval', 'waiting-input', 'error'].includes(a.state)) {
    agStale = setTimeout(() => onAgent({ state: 'idle', source: a.source }), 10 * 60 * 1000);     // 10 分钟没有新消息就当它结束了
    wake(true); walking = null; lastInteract = now();
    const map = { working: 'work_type', thinking: 'work_think', 'waiting-approval': 'work_wait', 'waiting-input': 'work_wait', error: 'work_error' };
    agentPose = imgs[map[a.state]] ? map[a.state] : null;
    if (agentPose && !dock) setPose(agentPose);
    if (a.state === 'working') workAlt = setInterval(() => { if (dock || !agentPose) return; if (agentPose === 'work_type' && imgs.work_read) { agentPose = 'work_read'; setPose(agentPose); } else if (agentPose === 'work_read') { agentPose = 'work_type'; setPose(agentPose); } }, 22000);
    if (prev !== a.state) {
      if (a.state === 'working' && (prev === 'idle' || prev === 'done')) say2(src + pick(tt(['开工啦，我陪着你～', '它开始干活了，我也认真起来。'], ["Let's get going, I'm with you~", 'It has started working, so I will get serious too.'])));
      else if (a.state === 'thinking') say2(src + tt('在想事情……', 'Thinking it over…'), 2500);
      else if (a.state === 'waiting-approval') say2(src + tt('需要你确认一下哦～', 'I need you to confirm something~'), 8000);
      else if (a.state === 'waiting-input') say2(src + tt('它在等你回答呢。', "It's waiting for your answer."), 8000);
      else if (a.state === 'error') say2(src + tt('出错了……别急，先看看日志。', 'Something went wrong… take your time, check the log first.'), 7000);
    }
  } else {
    agentPose = null;
    if (a.state === 'done' && prev !== 'done') { bump(2, 0); if (!dock) doAction('cheer', true); say2(src + tt('这一轮做完啦！', 'This round is done!') + (a.usage ? tt('今天累计 ', 'Total today: ') + fmtN(a.usage.today.total) + tt(' tokens。', ' tokens.') : ''), 6000); }
    else if (prev !== a.state && !dock) setPose(restPose());
  }
  const r = a.usage && a.usage.remaining && a.usage.remaining.daily;
  if (r && r.pct <= 10) {
    const k = new Date().toDateString() + ':' + (r.pct <= 0 ? 0 : 10);
    if (k !== lastBudgetWarn) { lastBudgetWarn = k; if (!dock) setPose(imgs.work_sleep ? 'work_sleep' : 'comfort', 6000); say(r.pct <= 0 ? tt('今天的预算用完啦……累趴了。', "Today's budget is used up… I'm worn out.") : tt('今天的预算只剩一点点了，省着点用～', 'Only a little budget left today, use it wisely~'), 8000); }
  }
}
onEvt('agent:update', onAgent);

// ---------- 重力落地 ----------
let fallV = 0;
function groundY() { return work.y + work.height - WIN_H; }
function startFall() { fallV = 0; }

// ---------- 主循环 ----------
let lastT = now(), walkAnimT = 0;
let tilt = 0, tiltTarget = 0, tiltOn = false;
function loop() {
  const t = now(), dt = Math.min(50, t - lastT); lastT = t;
  if (!cfg) return;
  // 被拎起：姿势保持稳定，只随鼠标移动方向轻微倾斜
  if (dragging) {
    tiltTarget *= 0.9; tilt += (tiltTarget - tilt) * 0.25; tiltOn = true;
    sprite.style.transformOrigin = '50% 6%'; sprite.style.transform = `translateX(-50%) rotate(${tilt.toFixed(2)}deg) scaleX(${dragDir < 0 ? -1 : 1})`;
  } else if (tiltOn) { tiltOn = false; tilt = 0; tiltTarget = 0; sprite.style.transform = ''; sprite.style.transformOrigin = ''; }
  // 临时姿势到期
  if (glide) { stepGlide(t, dt); return; }                // 正在走到边缘 / 走回桌面：平滑移动，期间不做其他安排
  if (tempPose && busyUntil && t > busyUntil && !dragging && now() > ruaUntil) { tempPose = null; busyUntil = 0; setPose(restPose()); }
  // 落地
  if (cfg.gravity && !dock && !dragging && !down && winY < groundY() - 0.5) {
    fallV += 0.0016 * dt; winY = Math.min(groundY(), winY + fallV * dt); window.pet.setPos(winX, winY);
    if (winY >= groundY()) { setPose('idle'); bump(-1, 0); if (Math.random() < .5) say(pick(LINES.fall)); }
  }
  // 行走
  if (walking && !dragging) {
    const speed = 0.12 * (cfg.scale || 1) * dt; const dx = walking.targetX - winX;
    facing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= speed) { winX = walking.targetX; walking = null; setPose('idle'); nextDecision = t + rand(5000, 14000); }
    else { winX += Math.sign(dx) * speed; }
    window.pet.setPos(winX, winY);
    walkAnimT += dt; if (walkAnimT > 150) { walkAnimT = 0; walkFrame++; pose = 'walk'; render(); }
  }
  if (mediaPose || pose === 'listen_music' || pose === 'watch_video') syncMediaPose();
  danceStep(t, dt);
  // 自主行为
  if (dock && dockAuto && t > dockUntil && !chatOpen && !down) undock(false);
  const free = !agentPose && !dock && !dragging && !down && !chatOpen && !walking && !tempPose && !sleeping && pose === 'idle';
  if (free && t > nextDecision) {
    const r = Math.random(); const st = cfg.state;
    if (cfg.autoPeek && r < .1) dockTo(pick(['bottom', 'left', 'right', 'top']), true);
    else if (st.mood < 30 && imgs.hug && r < .6) { doAction(pick(['hug', 'sit']), false); nextDecision = t + rand(12000, 22000); }
    else if (st.mood > 85 && imgs.cheer && r < .3) { doAction('cheer', false); nextDecision = t + rand(10000, 18000); }
    else if (cfg.walk && r < .55) startWalk();
    else if (imgs.sit && r < .75) { doAction(pick(['sit', 'stretch', 'hug', 'drink']), false); nextDecision = t + rand(10000, 20000); }
    else { setPose(Math.random() < .3 ? 'talk' : 'idle', 1800); nextDecision = t + rand(6000, 14000); }
  }
  // 久不互动 -> 睡觉
  if (!agentPose && !mediaPose && !sleeping && !chatOpen && !walking && !dragging && t - lastInteract > (dock ? 2 : 5) * 60 * 1000) { sleepNow(); say('……zzz', 2500); }
  // 关怀
  if (t - lastCare > (cfg.careIntervalMin || 45) * 60 * 1000 && !chatOpen && !sleeping) { lastCare = t; careNow(); }
}
function startWalk() {
  const pad = (WIN_W - BASE_H * 0.55 * (cfg.scale || 1)) / 2;
  const minX = work.x - pad, maxX = work.x + work.width - WIN_W + pad;
  let tx = winX + rand(-700, 700); tx = Math.max(minX, Math.min(maxX, tx));
  if (Math.abs(tx - winX) < 120) tx = winX < (minX + maxX) / 2 ? Math.min(maxX, winX + 300) : Math.max(minX, winX - 300);
  walking = { targetX: tx }; pose = 'walk'; facing = tx >= winX ? 1 : -1; render();
}
function careNow() {
  const h = new Date().getHours();
  if (dock) { say(pick(tt(['我在边上看着你呢。', '要不要喝点水？'], ["I'm watching you from the edge.", 'Want some water?'])), 6000); return; }
  const line = (h >= 23 || h < 5) ? pick(CARE.night) : pick([...CARE.water, ...CARE.stretch, ...(h >= 11 && h < 14 ? CARE.meal : [])]);
  if (imgs.drink && /水/.test(line)) doAction('drink', true); else setPose('talk', 5000);
  say(line, 8000);
}

// ---------- 伙伴的提问 / 确认：在桌宠上弹出，带内容和选项，可直接点选 ----------
const askEl = $('#ask'); let askItems = [], askSig = '', askSel = {};
// 桌宠站在屏幕边缘时，窗口有一部分在屏幕外，居中的选项卡会被切掉：弹出时把窗口临时挪进屏幕，收起后挪回去
let askShift = 0;
function keepAskOnScreen(show) {
  if (!work) return;
  if (!show) { if (askShift) { winX += askShift; askShift = 0; window.pet.setPos(winX, winY); } return; }
  if (askShift) return;
  const cardL = winX + (WIN_W - 360) / 2, cardR = cardL + 360, M = 8;
  let shift = 0;
  if (cardR > work.x + work.width - M) shift = cardR - (work.x + work.width - M);
  else if (cardL < work.x + M) shift = cardL - (work.x + M);
  if (Math.abs(shift) >= 1) { askShift = Math.round(shift); winX -= askShift; window.pet.setPos(winX, winY); }
}
function placeAsk() {
  if (askEl.classList.contains('hidden')) return;
  const top = spriteTop();
  if (dock === 'top') { const r = sprite.getBoundingClientRect(); askEl.style.bottom = 'auto'; askEl.style.top = (r.bottom + 16) + 'px'; }
  else { askEl.style.top = 'auto'; askEl.style.bottom = Math.max(8, WIN_H - top + 14) + 'px'; }
  askEl.style.maxHeight = Math.max(160, Math.min(470, (dock === 'top' ? WIN_H - sprite.getBoundingClientRect().bottom - 24 : top - 24))) + 'px';
}
function askSend(it, payload) {
  askEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  window.pet.askAnswer({ ref: it.ref, companionId: it.companionId, ...payload }).then((r) => {
    if (r && r.ok) { askItems = askItems.filter((x) => x !== it); askSig = ''; drawAsk(); setPose('happy', 1500); }
    else { say((r && r.error) || tt('没发出去，去 Cindy 里回答吧。', "Couldn't send it. Answer in Cindy."), 5000); drawAsk(true); }
  });
}
function mk(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function drawAsk(force) {
  const sig = JSON.stringify(askItems);
  if (!force && sig === askSig) return; askSig = sig;
  askEl.textContent = '';
  if (!askItems.length) { askEl.classList.add('hidden'); askSel = {}; keepAskOnScreen(false); return; }
  const it = askItems[0];
  keepAskOnScreen(true);
  askEl.classList.remove('hidden'); bubble.classList.add('hidden');
  walking = null; if (sleeping) wake(true); lastInteract = now();
  const k = it.companionId + '|' + it.ref; if (!askSel[k]) askSel = { [k]: it.questions ? it.questions.map(() => []) : [] };
  askEl.appendChild(mk('div', 'a-who', '「' + it.who + '」' + (it.kind === 'question' ? tt('想问你：', 'asks you:') : it.kind === 'plan' ? tt('请你审阅计划：', 'Please review the plan:') : it.kind === 'permission' ? tt('请你确认：', 'Please confirm:') : '需要你处理：')));
  const toCindy = () => { const b = mk('button', '', tt('去 Cindy 里处理', 'Handle in Cindy')); b.onclick = () => askSend(it, { open: true }); return b; };
  if (it.kind === 'question' && it.questions && it.questions.length) {
    const sel = askSel[k]; const quick = it.questions.length === 1 && !it.questions[0].multiSelect;
    it.questions.forEach((q, qi) => {
      askEl.appendChild(mk('div', 'a-q', (q.header ? '【' + q.header + '】' : '') + q.question));
      const box = mk('div', 'a-opts');
      q.options.forEach((o) => {
        const b = mk('button', sel[qi].includes(o.label) ? 'on' : '', o.label); if (o.description) b.appendChild(mk('small', '', o.description));
        b.onclick = () => {
          if (quick) return askSend(it, { answer: { kind: 'question', answers: [{ choices: [o.label] }] } });
          const cur = sel[qi]; const i = cur.indexOf(o.label);
          if (i >= 0) cur.splice(i, 1); else if (q.multiSelect) cur.push(o.label); else { cur.length = 0; cur.push(o.label); }
          drawAsk(true);
        };
        box.appendChild(b);
      });
      askEl.appendChild(box);
    });
    const row = mk('div', 'a-row');
    if (!quick) { const go = mk('button', 'a-go', tt('提交', 'Submit')); go.disabled = !sel.every((c) => c.length); go.onclick = () => askSend(it, { answer: { kind: 'question', answers: sel.map((c) => ({ choices: c.slice() })) } }); row.appendChild(go); }
    row.appendChild(toCindy()); askEl.appendChild(row);
  } else if (it.kind === 'permission' || it.kind === 'plan') {
    if (it.title || it.tool) askEl.appendChild(mk('div', 'a-q', it.tool || it.title));
    if (it.body) askEl.appendChild(mk('div', 'a-body', it.body));
    const row = mk('div', 'a-row');
    if (it.allowHere) { const ok = mk('button', 'a-go', it.companionId === 'ui' ? tt('允许一次', 'Allow once') : tt('允许', 'Allow')); ok.onclick = () => askSend(it, { answer: { kind: it.kind, decision: 'allow' } }); row.appendChild(ok); }
    const no = mk('button', '', tt('拒绝', 'Deny')); no.onclick = () => askSend(it, { answer: { kind: it.kind, decision: 'deny' } }); row.appendChild(no);
    row.appendChild(toCindy()); askEl.appendChild(row);
    askEl.appendChild(mk('div', 'a-n', it.companionId === 'ui' ? tt('点按钮会直接替你点 Cindy 里对应的按钮。', 'The button clicks the matching button in Cindy for you.') : it.allowHere ? tt('点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。', 'After you click Allow, Cindy shows one more confirmation. It only takes effect once you confirm there.') : tt('这条请求内容太长或类型特殊，只能在 Cindy 里允许。', 'This request is too long or unusual to allow here. Allow it in Cindy.')));
  } else {
    askEl.appendChild(mk('div', 'a-q', it.title || tt('有一个请求在等你', 'A request is waiting for you')));
    const row = mk('div', 'a-row'); row.appendChild(toCindy()); askEl.appendChild(row);
  }
  if (it.exp) askEl.appendChild(mk('div', 'a-n', tt('实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。', "Experimental: reading and clicking Cindy's interface has not been verified on real hardware on this system. If a click misses, handle it in Cindy.")));
  if (it.stale) askEl.appendChild(mk('div', 'a-n', tt('这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。', "This request isn't on Cindy's current screen (you may have switched project or chat, or minimized it). The button will take you back first.")));
  if (askItems.length > 1) askEl.appendChild(mk('div', 'a-n', tt('还有 ', 'There are ') + (askItems.length - 1) + tt(' 个请求在等你', ' more requests waiting for you')));
  placeAsk();
}
onEvt('ask:update', (items) => { askItems = Array.isArray(items) ? items : []; drawAsk(); });

// ---------- 事件来源：菜单 / 外部 ----------
onEvt('menu:action', async (a, v) => {
  if (a === 'chat') openChat();
  else if (a === 'sleep') { if (sleeping) { wake(); syncAct('wake'); } else { sleepNow(); syncAct('sleep'); } }
  else if (a === 'outfit') { await setOutfit(v, true); }
  else if (a === 'outfit_quiet') { await setOutfit(v, false); }
  else if (a === 'role_quiet') { cfg = await window.pet.getConfig(); }
  else if (a === 'action') { lastInteract = now(); doAction(v); syncAct('action', v); }
  else if (a === 'action_quiet') { lastInteract = now(); doAction(v); }
  else if (a === 'scale') { await setScale(v); }
  else if (a === 'dock') { lastInteract = now(); wake(true); dockTo(v, false); }
  else if (a === 'walk') { cfg.walk = v; if (!v) walking = null; }
  else if (a === 'role') { cfg = await window.pet.getConfig(); setPose('talk', 3000); say(tt('我现在是「', "I'm now \"") + activeRole().name + tt('」啦。', '\".')); }
});
onEvt('pet:say', ({ text, mood }) => { wake(true); lastInteract = now(); reactMood(mood || 'talk', 6000); say(text, 9000); });
onEvt('update:available', (info) => { try { drawUpdateCard(info); } catch (e) { console.error(e); } });
onEvt('update:progress', (st) => { try { updProgress(st); } catch (e) { console.error(e); } });

// ---------- 更新提醒卡片：自动下载，进度实时刷新；下完后一键更新 ----------
// 卡片跟桌宠位置走（在头顶上方），而不是钉死在屏幕右下角，避免挡住桌宠本体
function updCardPos() {
  const top = spriteTop();
  const card = document.getElementById('upd-card');
  if (!card) return;
  // 默认在桌宠头顶上方；如果桌宠贴在屏幕底/被拖到屏幕外导致头顶超出窗口，则改贴窗口顶部，保证卡片始终可见
  const bottom = WIN_H - top + 14;
  if (bottom + 150 > WIN_H || top < 160) { card.style.bottom = 'auto'; card.style.top = '8px'; }
  else { card.style.top = 'auto'; card.style.bottom = bottom + 'px'; }
}
function drawUpdateCard(info) {
  const old = document.getElementById('upd-card'); if (old) old.remove();
  const card = mk('div', ''); card.id = 'upd-card'; card.classList.add('ui');   // ui：让按钮可以被点击（否则鼠标会穿透）
  card.style.cssText = 'position:absolute;z-index:9999;display:flex;flex-direction:column;gap:6px;padding:10px 14px;border-radius:12px;background:rgba(40,44,74,.92);color:#fff;font-size:13px;width:230px;box-shadow:0 4px 16px rgba(0,0,0,.35);left:50%;transform:translateX(-50%);';
  const t = mk('div', '', tt(`桌宠有新版本 v${info.latest}（当前 v${info.current}）`, `A new pet version v${info.latest} is available (current v${info.current})`));
  t.style.cssText = 'font-weight:600;';
  card.appendChild(t);
  // 进度条
  const barWrap = mk('div', ''); barWrap.style.cssText = 'height:6px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden;';
  const bar = mk('div', ''); bar.id = 'upd-bar'; bar.style.cssText = 'height:100%;width:0%;background:#4f7cff;transition:width .3s;';
  barWrap.appendChild(bar); card.appendChild(barWrap);
  const stTxt = mk('div', '', info.downloaded ? tt('下载完成，是否现在安装？', 'Download complete. Install now?') : tt('有新版本可以下载了', 'A new version is ready to download')); stTxt.id = 'upd-st'; stTxt.style.cssText = 'font-size:11px;opacity:.85;';
  card.appendChild(stTxt);
  const row = mk('div', ''); row.style.cssText = 'display:flex;gap:8px;';
  const mkBtn = (label, bg, cb) => { const b = mk('button', '', label); b.style.cssText = `flex:1;padding:4px 8px;border:0;border-radius:8px;background:${bg};color:#fff;font-size:12px;cursor:pointer;`; b.onclick = cb; return b; };
  // 下载：直接在桌宠里下载安装包（不再打开浏览器）；下载完成后按钮变成“安装”
  const goBtn = mkBtn(tt('下载', 'Download'), '#4f7cff', async () => {
    goBtn.disabled = true; goBtn.textContent = tt('下载中…', 'Downloading…');
    const r = await window.pet.updateDownload().catch(() => null);
    if (r && r.error) { goBtn.disabled = false; goBtn.textContent = tt('重试下载', 'Retry'); }
  });
  goBtn.id = 'upd-go';
  row.appendChild(goBtn);
  row.appendChild(mkBtn(tt('跳过', 'Skip'), 'rgba(255,255,255,.18)', () => { window.pet.updateSkip(info.latest); card.remove(); }));
  card.appendChild(row);
  const close = mk('div', '✕'); close.style.cssText = 'position:absolute;top:2px;right:6px;cursor:pointer;opacity:.6;font-size:11px;'; close.onclick = () => card.remove(); card.appendChild(close);
  document.body.appendChild(card);
  updCardPos();
  // 下载已完成时重新打开卡片（主进程会先推进度再推“已下载”），直接显示“是否现在安装”
  if (info.downloaded) updProgress({ downloaded: true, pct: 100 });
  setTimeout(() => { if (card.isConnected) card.remove(); }, 60000);
}
function updProgress(st) {
  const bar = document.getElementById('upd-bar'), stEl = document.getElementById('upd-st'), card = document.getElementById('upd-card');
  if (!card) return;
  updCardPos();
  if (bar && st.pct != null) bar.style.width = Math.min(100, st.pct) + '%';
  if (stEl) {
    if (st.downloaded) stEl.textContent = tt('下载完成，可以更新了', 'Download complete, ready to update');
    else if (st.error) stEl.textContent = tt('下载失败：', 'Download failed: ') + st.error;
    else if (st.downloading) stEl.textContent = tt(`正在下载 ${st.pct}%（${Math.round((st.got||0)/1048576)} / ${Math.round((st.total||0)/1048576)} MB）`, `Downloading ${st.pct}% (${Math.round((st.got||0)/1048576)} / ${Math.round((st.total||0)/1048576)} MB)`);
  }
  if (st.downloaded) {
    // 下载完成：弹出“是否现在安装”的提示，安装 → 打开安装向导；稍后 → 关闭提示
    const q = document.getElementById('upd-st'); if (q) q.textContent = tt('下载完成，是否现在安装？', 'Download complete. Install now?');
    const go = document.getElementById('upd-go');
    if (go) {
      go.disabled = false; go.textContent = tt('安装', 'Install'); go.style.background = '#38b03a';
      go.onclick = async () => { go.textContent = tt('正在打开安装程序…', 'Opening installer…'); await window.pet.updateInstall(); };
      const row = go.parentElement;
      if (row && !row.querySelector('.upd-later')) {
        [...row.querySelectorAll('button')].forEach((b) => { if (b !== go) b.remove(); });
        const later = mk('button', '', tt('稍后', 'Later')); later.className = 'upd-later';
        later.style.cssText = 'flex:1;padding:4px 8px;border:0;border-radius:8px;background:rgba(255,255,255,.18);color:#fff;font-size:12px;cursor:pointer;';
        later.onclick = () => card.remove();
        row.appendChild(later);
      }
    }
    // 重置自动收起计时：下载完多给 5 分钟
    setTimeout(() => { if (card.isConnected) card.remove(); }, 300000);
  }
}
onEvt('config:changed', (c) => { const keep = cfg ? cfg.state : null; cfg = c; I18N_CUR = PETI.resolve((c && c.language && c.language !== 'auto') ? c.language : navigator.language); if (keep) cfg.state = { ...c.state, mood: keep.mood, energy: keep.energy }; render(); drawAsk(); });
onEvt('state:changed', (st) => { if (!cfg) return; cfg.state = { ...st, mood: cfg.state.mood, energy: cfg.state.energy }; });

// ---------- 启动 ----------
(async function init() {
  cfg = await window.pet.getConfig(); I18N_CUR = PETI.resolve((cfg && cfg.language && cfg.language !== 'auto') ? cfg.language : navigator.language);
  await setOutfit(cfg.outfit || 'default', false);
  const info = await window.pet.info(); winX = info.bounds.x; winY = info.bounds.y; work = info.work;
  readyResolve();                                  // 素材与位置都就绪，放行排队中的事件
  window.pet.getAgent().then((a) => { if (a && a.state && a.state !== 'idle') onAgent(a); }).catch(() => {});
  window.pet.getMedia().then((m) => { if (m && m.kind) applyMedia(m.kind, false); }).catch(() => {});
  window.pet.ignore(true); ignoring = true;
  window.pet.getAsks().then((a) => { askItems = a || []; drawAsk(); }).catch(() => {});
  if (cfg.dock) dockTo(cfg.dock, false);
  setTimeout(() => { setPose('talk', 4500); say(timeGreeting(), 6000); }, 600);
  setInterval(loop, 16);
})();
