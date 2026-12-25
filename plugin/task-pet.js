'use strict';

const OUTFITS = new Set(['default', 'hoodie', 'gothic', 'pajama', 'christmas']);
const ASSET_REVISION = '0.8.16';
const ACTIONS = {
  sit: ['sit', 9000], stretch: ['stretch', 3500], hug: ['hug', 6500], lie: ['lie', 12000],
  cheer: ['cheer', 2600], drink: ['drink', 6500], music: ['listen_music', 20000],
  video: ['watch_video', 20000], decorate: ['cheer', 2600], sleigh: ['sleigh', 12000]
};
const MOODS = new Set(['talk', 'happy', 'shy', 'comfort', 'cheer', 'idle']);
const WALK = ['walk1', 'walk2', 'walk3', 'walk4'];
const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const petLayer = $('#petLayer');
const sprite = $('#sprite');
const shadow = $('#shadow');
const status = $('#status');
const state = { outfit: 'default', activity: 'idle', status: 'other', sleeping: false, transient: null };
const failed = new Set();
let disposed = false;
let x = 18;
let direction = 1;
let speed = 38;
let size = 220;
let walkFrame = 0;
let last = performance.now();
let nextFrameAt = 0;
let imagePath = '';
let transientTimer = 0;
let targetX = null;

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function setStatus(text) {
  status.textContent = text || '';
  status.hidden = !text;
}
function pathFor(pose) {
  let path = state.outfit + '/' + pose + '.png';
  if (failed.has(path)) path = 'default/' + pose + '.png';
  if (failed.has(path)) path = 'default/idle.png';
  return path;
}
function basePose() {
  if (state.activity === 'failed') return 'work_error';
  if (state.activity === 'waiting' || state.status === 'waiting') return 'work_wait';
  if (state.activity === 'running' || state.status === 'working') return 'work_think';
  if (state.sleeping) return 'sleep';
  return WALK[walkFrame % WALK.length];
}
function currentPose() {
  if (state.transient && state.transient.until > performance.now()) return state.transient.pose;
  state.transient = null;
  return basePose();
}
function updateSize() {
  const w = scene.clientWidth || 320;
  const h = scene.clientHeight || 280;
  size = Math.round(clamp(Math.min(w * .64, h * .72), 180, 240));
  petLayer.style.width = size + 'px';
  petLayer.style.height = size + 'px';
  x = clamp(x, 0, Math.max(0, w - size));
  if (targetX !== null) targetX = clamp(targetX, 0, Math.max(0, w - size));
}
function render() {
  if (disposed) return;
  updateSize();
  const pose = currentPose();
  const path = pathFor(pose);
  const assetUrl = new URL('/assets/' + path, document.baseURI);
  assetUrl.searchParams.set('v', ASSET_REVISION);
  const url = assetUrl.href;
  if (url !== imagePath) {
    imagePath = url;
    sprite.onerror = () => {
      failed.add(path);
      imagePath = '';
      render();
    };
    sprite.src = url;
  }
  petLayer.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) scaleX(' + direction + ')';
  shadow.style.width = Math.round(size * .42) + 'px';
  shadow.style.transform = 'translateX(' + Math.round(x + size * .29) + 'px)';
  if (state.transient) setStatus(state.transient.label || '');
  else if (state.activity === 'running') setStatus('任务进行中');
  else if (state.activity === 'waiting') setStatus('等待你的确认');
  else if (state.activity === 'failed') setStatus('任务出现问题');
  else if (targetX !== null) setStatus('走到你点的位置');
  else setStatus('');
}
function action(name) {
  const item = ACTIONS[name];
  if (!item) return;
  if (name === 'sleigh' && state.outfit !== 'christmas') {
    transient('cheer', 2600, '先换上圣诞装');
    return;
  }
  transient(item[0], item[1], name === 'sleigh' ? '圣诞雪橇' : '');
}
function transient(pose, ms, label) {
  clearTimeout(transientTimer);
  state.transient = { pose, until: performance.now() + ms, label };
  transientTimer = setTimeout(() => { state.transient = null; render(); }, ms);
  render();
}
function applyMessage(data) {
  if (!data || typeof data !== 'object') return;
  if (data.type === 'outfit' && OUTFITS.has(data.outfit)) { state.outfit = data.outfit; imagePath = ''; render(); return; }
  if (data.type === 'action') { action(data.name); return; }
  if (data.type === 'mood') {
    if (ACTIONS[data.mood]) action(data.mood);
    else if (MOODS.has(data.mood) && data.mood !== 'idle') transient(data.mood, data.mood === 'talk' ? 4500 : 2200, '');
    return;
  }
  if (data.type === 'rua') { transient('happy', 1800, ''); return; }
  if (data.type === 'sleep') { state.sleeping = true; state.transient = null; render(); return; }
  if (data.type === 'wake') { state.sleeping = false; transient('happy', 1800, ''); return; }
  if (data.type === 'agent') {
    const s = data.agent && (data.agent.state || data.agent.status);
    if (/error|fail/i.test(String(s))) state.activity = 'failed';
    else if (/wait|confirm|answer/i.test(String(s))) state.activity = 'waiting';
    else if (/run|work|think/i.test(String(s))) state.activity = 'running';
    else state.activity = 'idle';
    render();
    return;
  }
  if (data.type === 'say' && data.mood) applyMessage({ type: 'mood', mood: data.mood });
  if (data.type === 'act' && data.act) applyMessage({ type: data.act.kind, name: data.act.name });
  if (data.type === 'media' && data.media) action(data.media.kind === 'music' ? 'music' : data.media.kind === 'video' ? 'video' : '');
}
function animate(now) {
  if (disposed) return;
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  const w = scene.clientWidth || 320;
  const maxX = Math.max(0, w - size);
  if (!state.transient && !state.sleeping) {
    if (targetX !== null) {
      const delta = targetX - x;
      direction = delta >= 0 ? 1 : -1;
      const step = 120 * dt;
      if (Math.abs(delta) <= step) { x = targetX; targetX = null; }
      else x += direction * step;
    } else {
      const factor = state.activity === 'idle' ? 1 : .45;
      x += direction * speed * factor * dt;
      if (x <= 0 || x >= maxX) { x = clamp(x, 0, maxX); direction *= -1; }
    }
    if (now >= nextFrameAt) { walkFrame++; nextFrameAt = now + 150; imagePath = ''; }
  }
  render();
  requestAnimationFrame(animate);
}
scene.addEventListener('pointerdown', event => {
  if (event.button !== undefined && event.button !== 0) return;
  const rect = scene.getBoundingClientRect();
  const maxX = Math.max(0, scene.clientWidth - size);
  targetX = clamp(event.clientX - rect.left - size / 2, 0, maxX);
  state.sleeping = false;
  direction = targetX >= x ? 1 : -1;
  render();
});
window.addEventListener('resize', updateSize);
let outfitChannel;
let desktopChannel;
try {
  outfitChannel = new BroadcastChannel('qpet-composer-pet');
  outfitChannel.addEventListener('message', event => applyMessage(event.data));
  desktopChannel = new BroadcastChannel('desk-pet');
  desktopChannel.addEventListener('message', event => applyMessage(event.data));
} catch {}
fetch('/kv', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(saved => {
  if (!disposed && saved && OUTFITS.has(saved.outfit)) { state.outfit = saved.outfit; imagePath = ''; render(); }
}).catch(() => {});
updateSize();
render();
requestAnimationFrame(animate);
