const OUTFITS = new Set(['default', 'hoodie', 'gothic', 'pajama', 'christmas']);
const ASSET_REVISION = '0.8.17';
const MOODS = new Set(['talk', 'happy', 'shy', 'comfort', 'cheer', 'idle']);
const ACTIONS = {
  sit: { pose: 'sit', ms: 9000 },
  stretch: { pose: 'stretch', ms: 3500 },
  hug: { pose: 'hug', ms: 6500 },
  lie: { pose: 'lie', ms: 12000 },
  cheer: { pose: 'cheer', ms: 2600 },
  drink: { pose: 'drink', ms: 6500 },
  music: { pose: 'listen_music', ms: 20000 },
  video: { pose: 'watch_video', ms: 20000 },
  decorate: { pose: 'cheer', ms: 2600 },
  sleigh: { pose: 'sleigh', ms: 12000 }
};
const STATES = new Set(['idle', 'running', 'waiting', 'failed']);

function activityState(value) {
  return typeof value === 'string' && STATES.has(value) ? value : 'idle';
}

export function start(protocol) {
  const pet = document.querySelector('#pet');
  const sprite = document.querySelector('#sprite');
  if (!pet || !sprite || !protocol) return () => {};

  const state = {
    outfit: 'default',
    activity: 'idle',
    status: 'other',
    typing: false,
    sleeping: false,
    reducedMotion: false,
    layout: null,
    transient: null
  };
  const failedImages = new Set();
  let channel = null;
  let desktopChannel = null;
  let syncTimer = 0;
  let syncRunning = false;
  let lastOutfitRevision = 0;
  let hasReadComposerPetVisibility = false;
  let lastComposerPetVisibility = null;
  let pendingComposerPetVisibility = null;
  let transientTimer = 0;
  let imageToken = 0;
  let currentImage = '';
  let disposed = false;
  let landingFrame = 0;

  const clearTransient = () => {
    clearTimeout(transientTimer);
    transientTimer = 0;
    state.transient = null;
  };

  function basePose() {
    if (state.activity === 'failed') return 'work_error';
    if (state.activity === 'waiting' || state.status === 'waiting') return 'work_wait';
    if (state.activity === 'running' || state.status === 'working') return 'work_think';
    if (state.typing) return 'talk';
    if (state.sleeping) return 'sleep';
    return 'idle';
  }

  function currentPose() {
    if (state.transient && state.transient.until > performance.now()) return state.transient.pose;
    return basePose();
  }

  function currentMotion(poseName) {
    if (poseName === 'work_error') return 'failed';
    if (poseName === 'work_wait') return 'waiting';
    if (poseName.startsWith('work_')) return 'busy';
    if (state.transient && state.transient.until > performance.now()) return 'reaction';
    if (poseName === 'sleep') return 'sleep';
    return 'idle';
  }

  function imagePath(poseName) {
    let path = state.outfit + '/' + poseName + '.png';
    if (failedImages.has(path)) path = 'default/' + poseName + '.png';
    if (failedImages.has(path)) path = 'default/idle.png';
    return path;
  }

  function render() {
    if (disposed || !state.layout) {
      pet.hidden = true;
      return;
    }
    pet.hidden = false;
    const poseName = currentPose();
    pet.dataset.pose = poseName;
    pet.dataset.motion = currentMotion(poseName);
    pet.dataset.state = state.activity;
    pet.dataset.reducedMotion = state.reducedMotion ? 'true' : 'false';

    const path = imagePath(poseName);
    const assetUrl = new URL('./' + path, document.baseURI);
    assetUrl.searchParams.set('v', ASSET_REVISION);
    const url = assetUrl.href;
    if (url === currentImage) return;
    currentImage = url;
    const token = ++imageToken;
    sprite.onerror = () => {
      if (disposed || token !== imageToken) return;
      failedImages.add(path);
      currentImage = '';
      if (path === 'default/idle.png') {
        const message = document.querySelector('#message');
        message.textContent = '桌宠图片没有加载出来，请重新打开。';
        message.hidden = false;
      } else {
        render();
      }
    };
    sprite.onload = () => {
      if (token !== imageToken) return;
      const message = document.querySelector('#message');
      message.hidden = true;
    };
    sprite.src = url;
  }

  function readToolValue(result) {
    if (!result || result.isError) throw new Error('composer_pet_sync failed');
    let value = result.structuredContent ?? result.result ?? result;
    for (let i = 0; i < 4 && value && typeof value === 'object'; i++) {
      if (value.structuredContent && typeof value.structuredContent === 'object') value = value.structuredContent;
      else if (value.result && typeof value.result === 'object') value = value.result;
      else break;
    }
    if (value && Array.isArray(value.content)) {
      const block = value.content.find(item => item && item.type === 'text' && typeof item.text === 'string');
      if (block) { try { value = JSON.parse(block.text); } catch {} }
    }
    if (typeof value === 'string') { try { value = JSON.parse(value); } catch {} }
    if (!value || typeof value !== 'object') throw new Error('composer_pet_sync returned no data');
    return value;
  }

  async function callComposerPetTool(args, timeout = 21_000) {
    if (typeof protocol.callServerTool !== 'function') throw new Error('MCP Apps tool channel is unavailable');
    const result = await protocol.callServerTool('composer_pet_sync', args, { timeout, maxTotalTimeout: timeout });
    return readToolValue(result);
  }

  function scheduleComposerPetSync(delay = 0) {
    if (disposed || syncTimer) return;
    syncTimer = setTimeout(() => { syncTimer = 0; void pollComposerPetSync(); }, delay);
  }

  function setComposerPetVisibility(visible) {
    if (typeof visible !== 'boolean') return;
    if (!protocol.origin || !protocol.layout) {
      pendingComposerPetVisibility = visible;
      return;
    }
    if (lastComposerPetVisibility === visible && pendingComposerPetVisibility === null) return;
    lastComposerPetVisibility = visible;
    pendingComposerPetVisibility = null;
    window.parent.postMessage({ type: 'cindy:pet-visibility', visible }, protocol.origin);
  }

  function waitForOutfitImage(outfit, timeoutMs = 7000) {
    const isLoaded = () => {
      if (!sprite.complete || sprite.naturalWidth <= 0) return false;
      try { return new URL(sprite.currentSrc || sprite.src, document.baseURI).pathname.split('/').includes(outfit); }
      catch { return false; }
    };
    if (isLoaded()) return Promise.resolve(true);
    return new Promise(resolve => {
      let settled = false;
      const finish = result => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        sprite.removeEventListener('load', onLoad);
        sprite.removeEventListener('error', onError);
        resolve(result);
      };
      const onLoad = () => { if (isLoaded()) finish(true); };
      const onError = () => finish(false);
      const timer = setTimeout(() => finish(false), timeoutMs);
      sprite.addEventListener('load', onLoad);
      sprite.addEventListener('error', onError);
      if (isLoaded()) finish(true);
    });
  }

  async function applyComposerPetOutfit(signal) {
    if (!Number.isSafeInteger(signal.revision) || signal.revision < 1 || !OUTFITS.has(signal.outfit)) return false;
    state.outfit = signal.outfit;
    currentImage = '';
    render();
    const applied = await waitForOutfitImage(signal.outfit);
    if (disposed) return false;
    const receipt = await callComposerPetTool({
      action: 'ack', revision: signal.revision, outfit: signal.outfit, applied,
      ...(applied ? {} : { error: 'outfit image did not load' })
    }, 10_000);
    if (receipt.accepted === true && receipt.received === true) {
      lastOutfitRevision = Math.max(lastOutfitRevision, signal.revision);
      return receipt.applied === true;
    }
    return false;
  }

  async function pollComposerPetSync() {
    if (disposed || syncRunning) return;
    if (!state.layout) { scheduleComposerPetSync(1000); return; }
    syncRunning = true;
    let nextDelay = 0;
    try {
      const result = await callComposerPetTool({
        action: 'poll', afterRevision: lastOutfitRevision,
        waitMs: hasReadComposerPetVisibility ? 15_000 : 0
      });
      if (disposed) return;
      if (typeof result.enabled === 'boolean') {
        hasReadComposerPetVisibility = true;
        setComposerPetVisibility(result.enabled);
      }
      const signal = result.signal;
      if (signal) {
        const applied = await applyComposerPetOutfit(signal);
        if (!applied) nextDelay = 1000;
      }
    } catch {
      nextDelay = 2500;
    } finally {
      syncRunning = false;
      if (!disposed) scheduleComposerPetSync(nextDelay);
    }
  }

  function react(poseName, ms = 2400) {
    clearTransient();
    if (!poseName || poseName === 'idle') {
      render();
      return;
    }
    state.transient = { pose: poseName, until: performance.now() + ms };
    transientTimer = setTimeout(() => {
      state.transient = null;
      render();
    }, ms);
    render();
  }

  function doAction(name) {
    const action = ACTIONS[name];
    if (!action) return;
    if (action.pose === 'sleigh' && state.outfit !== 'christmas') {
      react('cheer', 2600);
      return;
    }
    react(action.pose, action.ms);
  }

  function cancelLanding() {
    if (landingFrame) cancelAnimationFrame(landingFrame);
    landingFrame = 0;
  }

  function sendPosition(left, lift, settled = false) {
    const origin = protocol.origin;
    if (!origin || !Number.isFinite(left) || !Number.isFinite(lift)) return;
    window.parent.postMessage({ type: 'cindy:pet-position', left, lift, settled }, origin);
  }

  function smoothLand(event) {
    cancelLanding();
    const layout = protocol.layout || {};
    const startLeft = Number.isFinite(event.left) ? event.left : (Number.isFinite(layout.left) ? layout.left : 0);
    const startLift = Number.isFinite(event.lift) ? event.lift : (Number.isFinite(layout.lift) ? layout.lift : 0);
    const maxLeft = Number.isFinite(layout.maxLeft) ? layout.maxLeft : startLeft;
    const finalLeft = Math.max(0, Math.min(maxLeft, startLeft));
    const started = performance.now();
    const duration = state.reducedMotion ? 180 : 720;
    const frame = now => {
      const p = Math.max(0, Math.min(1, (now - started) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      const settle = p < 0.82 ? 0 : Math.sin((p - 0.82) / 0.18 * Math.PI) * 1.5;
      sendPosition(startLeft + (finalLeft - startLeft) * eased, startLift * (1 - eased) - settle, p >= 1);
      if (p < 1) landingFrame = requestAnimationFrame(frame);
      else landingFrame = 0;
    };
    landingFrame = requestAnimationFrame(frame);
  }

  function onPetSignal({ data }) {
    if (!data || typeof data !== 'object') return;
    if (data.type === 'visibility') {
      if (typeof data.visible === 'boolean') setComposerPetVisibility(data.visible);
    } else if (data.type === 'action') {
      if (typeof data.name === 'string') doAction(data.name);
    } else if (data.type === 'mood') {
      const mood = data.mood;
      if (typeof mood === 'string' && ACTIONS[mood]) doAction(mood);
      else if (typeof mood === 'string' && MOODS.has(mood)) react(mood === 'idle' ? null : mood, mood === 'talk' ? 4500 : 2600);
    } else if (data.type === 'rua') {
      react('happy', 1800);
    } else if (data.type === 'sleep') {
      clearTransient();
      state.sleeping = true;
      render();
    } else if (data.type === 'wake') {
      state.sleeping = false;
      react('happy', 1800);
    }
  }

  function onComposerEvent(event) {
    if (!event || typeof event.kind !== 'string') return;
    if (event.kind === 'layout') {
      state.layout = event;
      state.reducedMotion = event.reducedMotion === true;
      state.activity = activityState(event.activity);
      if (typeof event.status === 'string') state.status = event.status;
      if (pendingComposerPetVisibility !== null) setComposerPetVisibility(pendingComposerPetVisibility);
      render();
      scheduleComposerPetSync();
    } else if (event.kind === 'activity') {
      state.activity = activityState(event.state);
      render();
    } else if (event.kind === 'status') {
      state.status = typeof event.state === 'string' ? event.state : 'other';
      render();
    } else if (event.kind === 'typing') {
      state.typing = true;
      render();
    } else if (event.kind === 'typingend') {
      state.typing = false;
      render();
    } else if (event.kind === 'tap' || event.kind === 'enter') {
      react('happy', 1800);
    } else if (event.kind === 'doubletap') {
      react('cheer', 2600);
    } else if (event.kind === 'dragstart') {
      cancelLanding();
    } else if (event.kind === 'drop') {
      smoothLand(event);
      react('happy', 1400);
    } else if (event.kind === 'land') {
      react('happy', 1400);
    } else if (event.kind === 'exit' || event.kind === 'leave' || event.kind === 'cancel') {
      cancelLanding();
      if (state.transient && state.transient.pose === 'happy') {
        clearTransient();
        render();
      }
    }
  }

  const unsubscribe = protocol.subscribe(onComposerEvent);
  try {
    channel = new BroadcastChannel('qpet-composer-pet');
    channel.addEventListener('message', onPetSignal);
    desktopChannel = new BroadcastChannel('desk-pet');
    desktopChannel.addEventListener('message', onPetSignal);
  } catch {
    channel = null;
    desktopChannel = null;
  }
  scheduleComposerPetSync();

  function stop() {
    if (disposed) return;
    disposed = true;
    clearTimeout(transientTimer);
    clearTimeout(syncTimer);
    unsubscribe();
    if (channel) channel.close();
    if (desktopChannel) desktopChannel.close();
    pet.hidden = true;
  }

  return stop;
}
