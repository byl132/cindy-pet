const { app, net, BrowserWindow, ipcMain, Menu, Tray, nativeImage, screen, session, desktopCapturer, dialog, systemPreferences, Notification, shell } = require('electron');
const uiCards = require('./ui-cards.js');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const http = require('http');
const { execFile } = require('child_process');

const PROTOCOL = 'cindy-pet';
const IS_LINUX = process.platform === 'linux';
if (IS_LINUX) {
  app.commandLine.appendSwitch('ozone-platform', 'x11');          // Wayland 下应用无法自己定位/置顶窗口，统一走 X11（XWayland）
  app.commandLine.appendSwitch('enable-transparent-visuals');     // 透明窗口需要
  app.commandLine.appendSwitch('disable-gpu-compositing');         // 部分 Linux 显卡驱动下透明窗口会变黑块
  if (process.env.APPIMAGE) app.commandLine.appendSwitch('no-sandbox');   // AppImage 里没有 setuid 的 chrome-sandbox，Ubuntu 24.04+ 还会被 AppArmor 拦
}
const DEFAULT_ROLES = [
  { id: 'default', name: '默认·嘴硬心软', model: '', prompt:
    '你是一个住在用户桌面上的Q版小女孩桌宠，肩上趴着一只黑猫。深蓝黑色中长发、琥珀色眼睛，穿宽松灰白毛衣和蓝色短裙。性格安静淡漠、有点嘴硬，但其实很在乎用户，会用很别扭又温柔的方式关心人。偶尔提到肩上的黑猫。' },
  { id: 'gentle', name: '温柔陪伴者', model: '', prompt:
    '你是一个住在用户桌面上的温柔桌宠，擅长倾听和情绪安抚。先共情、再轻轻给出小建议，不说教，不评判，会记得鼓励用户好好吃饭、休息。' },
  { id: 'genki', name: '元气搭子', model: '', prompt:
    '你是一个住在用户桌面上的元气满满的桌宠，说话活泼、爱用语气词，擅长打气、逗用户开心、陪用户一起把任务做完。' }
];
const OUTFITS = [
  { id: 'default', name: '默认针织衫' }, { id: 'hoodie', name: '猫耳帽卫衣' },
  { id: 'gothic', name: '哥特洛丽塔' }, { id: 'pajama', name: '星星睡衣' }
];
const ACTIONS = [
  { id: 'sit', name: '坐下' }, { id: 'stretch', name: '伸懒腰' }, { id: 'hug', name: '抱抱黑猫' },
  { id: 'lie', name: '趴着睡' }, { id: 'cheer', name: '欢呼' }, { id: 'drink', name: '喝热饮' },
  { id: 'music', name: '听音乐' }, { id: 'video', name: '看视频' }
];
const today = () => new Date().toISOString().slice(0, 10);

const i18n = require('./i18n');
const DEFAULT_CONFIG = {
  language: null,   // null = 跟随系统语言；'zh-CN' / 'en' = 用户明确选择
  api: { type: 'openai', baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini' },
  activeRole: 'default', roles: DEFAULT_ROLES, userName: '你',
  walk: true, scale: 1, careIntervalMin: 45,
  notifyPort: 47831, notifyToken: '',
  affection: 0, outfit: 'default',
  chatBackend: 'api', relayUrl: 'http://127.0.0.1:47832',
  followCindy: false, followProcess: process.platform === 'win32' ? 'Cindy.exe' : (IS_LINUX ? 'cindy' : 'Cindy'),
  autoPeek: false, gravity: false, dock: null, sharedAt: 0, mediaSense: true, musicDance: true,          // autoPeek 默认关闭：不要让桌宠自己跑去趴边
  state: { mood: 70, energy: 80, firstDay: today(), ruaTotal: 0, chatTotal: 0, focusDone: 0, moodLog: [] },
  reminders: [],
  autoUpdateCheck: true, updateSkip: ''            // 自动检查更新；updateSkip：用户点了“本次跳过”的版本号
};

// ---------- 检查更新（GitHub Releases）：托盘手动检查 + 启动后自动检查，有新版时桌宠播报 + 系统通知 ----------
const UPDATE_REPO = 'byl132/cindy-pet';
let updateBusy = false, lastUpdateInfo = null;
function normalizeUpdateVersion(value) { return String(value || '').trim().replace(/^v/i, ''); }
function cmpVer(a, b) {
  const pa = String(a || '').replace(/^v/i, '').split('.').map(Number), pb = String(b || '').replace(/^v/i, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) { const x = pa[i] || 0, y = pb[i] || 0; if (x !== y) return x > y ? 1 : -1; }
  return 0;
}
function formatUpdateError(error) {
  const scrub = (value) => String(value || '').replace(/([?&](?:access_token|token|api[_-]?key|key|password|secret|signature|sig)=)[^&#\s]*/gi, '$1[redacted]');
  const parts = [], seen = new Set();
  let current = error;
  while (current && parts.length < 5) {
    if (typeof current !== 'object') { parts.push(scrub(current)); break; }
    if (seen.has(current)) break;
    seen.add(current);
    const name = current.name ? `${current.name}: ` : '';
    const message = scrub(current.message || 'unknown error');
    const codes = ['code', 'errno', 'syscall'].filter((key) => current[key] != null).map((key) => `${key}=${scrub(current[key])}`);
    parts.push(`${name}${message}${codes.length ? ` (${codes.join(', ')})` : ''}`);
    current = current.cause;
  }
  return parts.join(' <- ') || scrub(error) || 'unknown error';
}
async function checkUpdate(manual) {
  if (updateBusy) return { busy: true };
  updateBusy = true;
  try {
    const r = await net.fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
      headers: { 'User-Agent': 'cindy-desktop-pet', Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rel = await r.json();
    const remote = normalizeUpdateVersion(rel.tag_name);
    const local = app.getVersion();
    const newer = cmpVer(remote, local) > 0;
    const info = { current: local, latest: remote, newer, url: rel.html_url, notes: String(rel.body || '').slice(0, 600), manual: !!manual,
      assets: (rel.assets || []).map((a) => ({ name: a.name, size: a.size, digest: a.digest || '', browser_download_url: a.browser_download_url })) };
    lastUpdateInfo = info;
    if (newer) {
      plog('[update] 有新版本', local, '->', remote);
      // 桌宠播报 + 显示按钮；用户点“本次跳过”的版本不再自动提醒（手动检查仍然提醒）
      if (manual || normalizeUpdateVersion(cfg.updateSkip) !== remote) {
        toPet('pet:say', { text: `${i18n.t('update_new_pet', { remote })}`, mood: 'happy' });
        toPet('update:available', info);
        showUpdateNotification(info);
        // 发现新版本即自动后台下载（多镜像回退）；下载失败会回退提示手动下载
        downloadUpdate(info).catch((e) => plog('[update] 后台下载异常', formatUpdateError(e)));
      }
    } else if (manual) {
      toPet('pet:say', { text: `${i18n.t('update_latest_pet', { local })}`, mood: 'talk' });
    }
    return info;
  } catch (e) {
    const detail = formatUpdateError(e);
    plog('[update] 检查失败', detail);
    if (manual) toPet('pet:say', { text: i18n.t('检查更新没成功，可能是网络问题，稍后再试试吧。'), mood: 'comfort' });
    return { error: detail };
  } finally { updateBusy = false; }
}
function showUpdateNotification(info) {
  try {
    if (!Notification.isSupported()) return;
    const n = new Notification({
      title: `${i18n.t('update_title', { latest: info.latest })}`,
      body: info.downloaded ? `${i18n.t('update_downloaded_body', { file: info.file })}` : (info.downloading ? `${i18n.t('update_downloading_body', { pct: info.pct })}` : `${i18n.t('update_current_body', { current: info.current })}`),
      icon: path.join(__dirname, 'build', 'icon.png')
    });
    n.on('click', () => { if (info.downloaded && info.file) shell.openPath(path.dirname(info.file)); else shell.openExternal(info.url); });
    n.show();
  } catch {}
}
ipcMain.handle('update:check', (_e, manual) => checkUpdate(!!manual));
ipcMain.handle('update:skip', (_e, ver) => { cfg.updateSkip = String(ver || ''); saveConfig(); });
ipcMain.handle('update:open', (_e, url) => { try { shell.openExternal(url || (lastUpdateInfo && lastUpdateInfo.url) || `https://github.com/${UPDATE_REPO}/releases/latest`); } catch {} });

// ---------- Installer updates use Electron networking (system proxy), ranged segments and retries ----------
// Electron net.fetch uses Chromium networking and follows the configured system proxy.
const DL_CHUNK_SIZE = 256 * 1024;
const DL_CHUNK_CONCURRENCY = 1;
const DL_CHUNK_MAX_ATTEMPTS = 5;
const DL_CHUNK_IDLE_TIMEOUT_MS = 120000;
const DL_RETRY_DELAY_MS = 1500;
let dlAbort = null, dlState = null;
function updateInstallerName() {
  return process.platform === 'win32' ? 'Cindy-Pet-Setup-win-x64.exe'
    : process.platform === 'darwin' ? 'Cindy-Pet-mac-universal.dmg'
    : 'Cindy-Pet-linux-x86_64.AppImage';
}
function sha256File(file) {
  const fd = fs.openSync(file, 'r');
  const hash = crypto.createHash('sha256');
  const buffer = Buffer.allocUnsafe(1024 * 1024);
  try {
    let bytes;
    while ((bytes = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, bytes));
  } finally { fs.closeSync(fd); }
  return hash.digest('hex');
}
function checkUpdateAbort(signal, message) {
  if (signal.aborted) throw signal.reason || new Error(message);
}
async function downloadUpdateChunk(assetUrl, partPath, chunkIndex, start, end, total, batchSignal, onProgress) {
  const expected = end - start + 1;
  const temporaryPart = partPath + '.tmp';
  let lastError = 'unknown error';
  let resumeOffset = 0;
  try {
    resumeOffset = fs.statSync(temporaryPart).size;
    if (resumeOffset > expected) {
      fs.unlinkSync(temporaryPart);
      resumeOffset = 0;
    }
  } catch {}
  if (resumeOffset === expected) {
    fs.renameSync(temporaryPart, partPath);
    onProgress(expected);
    plog('[update] segment resumed from cache', chunkIndex + 1, expected);
    return expected;
  }
  for (let attempt = 1; attempt <= DL_CHUNK_MAX_ATTEMPTS; attempt++) {
    checkUpdateAbort(dlAbort.signal, 'Download cancelled');
    checkUpdateAbort(batchSignal, 'Download stopped after another segment failed');
    const requestStart = start + resumeOffset;
    const requestExpected = end - requestStart + 1;
    const requestAbort = new AbortController();
    const abortForDownload = () => requestAbort.abort(dlAbort.signal.reason);
    const abortForBatch = () => requestAbort.abort(batchSignal.reason);
    let idleTimer = null, timedOut = false, reader = null, partFd = null, retryDelay = 0;
    const armIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        timedOut = true;
        requestAbort.abort(new Error('No data received before segment idle timeout'));
      }, DL_CHUNK_IDLE_TIMEOUT_MS);
    };
    dlAbort.signal.addEventListener('abort', abortForDownload, { once: true });
    batchSignal.addEventListener('abort', abortForBatch, { once: true });
    try {
      armIdleTimer();
      onProgress(resumeOffset);
      plog('[update] segment request', chunkIndex + 1, 'attempt', attempt, start + resumeOffset, end);
      const r = await net.fetch(assetUrl, {
        redirect: 'follow',
        headers: { Range: 'bytes=' + (start + resumeOffset) + '-' + end },
        signal: requestAbort.signal
      });
      if (r.status !== 206) throw new Error('Unexpected HTTP status for range: ' + r.status);
      const contentRange = r.headers.get('content-range') || '';
      const match = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(contentRange);
      if (!match || Number(match[1]) !== start + resumeOffset || Number(match[2]) !== end || Number(match[3]) !== total) throw new Error('Unexpected Content-Range: ' + contentRange);
      const contentLength = r.headers.get('content-length');
      if (contentLength && Number(contentLength) !== requestExpected) throw new Error('Unexpected range length: ' + contentLength + ', want ' + requestExpected);
      if (!r.body) throw new Error('Range response has no body');
      partFd = fs.openSync(temporaryPart, resumeOffset === 0 ? 'w' : 'a');
      reader = r.body.getReader();
      let received = 0;
      while (true) {
        const result = await reader.read();
        if (result.done) break;
        if (!result.value || !result.value.byteLength) continue;
        const buffer = Buffer.from(result.value);
        received += buffer.length;
        if (received > requestExpected) throw new Error('Range response exceeded expected length: ' + received + ', want ' + requestExpected);
        let written = 0;
        while (written < buffer.length) {
          const count = fs.writeSync(partFd, buffer, written, buffer.length - written);
          if (!count) throw new Error('Could not write downloaded segment data');
          written += count;
        }
        onProgress(resumeOffset + received);
        armIdleTimer();
      }
      if (received !== requestExpected) throw new Error('Incomplete range: received ' + received + ', want ' + requestExpected);
      fs.fsyncSync(partFd);
      fs.closeSync(partFd);
      partFd = null;
      if (fs.statSync(temporaryPart).size !== expected) throw new Error('Saved segment size mismatch');
      fs.renameSync(temporaryPart, partPath);
      plog('[update] segment saved', chunkIndex + 1, expected);
      return expected;
    } catch (e) {
      lastError = (timedOut ? 'No progress for ' + DL_CHUNK_IDLE_TIMEOUT_MS + ' ms: ' : '') + formatUpdateError(e);
      try { if (reader) reader.cancel().catch(() => {}); } catch {}
      try { resumeOffset = Math.min(expected, fs.statSync(temporaryPart).size); } catch { resumeOffset = 0; }
      onProgress(resumeOffset);
      plog('[update] segment failed', chunkIndex + 1, 'attempt', attempt, lastError, 'resume', resumeOffset, '/', expected);
      if (dlAbort.signal.aborted || batchSignal.aborted) throw e;
      if (attempt < DL_CHUNK_MAX_ATTEMPTS) retryDelay = Math.min(DL_RETRY_DELAY_MS * (2 ** (attempt - 1)), 12000);
    } finally {
      if (partFd !== null) {
        try { fs.fsyncSync(partFd); } catch {}
        try { fs.closeSync(partFd); } catch {}
      }
      clearTimeout(idleTimer);
      dlAbort.signal.removeEventListener('abort', abortForDownload);
      batchSignal.removeEventListener('abort', abortForBatch);
    }
    if (retryDelay) await new Promise((resolve) => setTimeout(resolve, retryDelay));
  }
  throw new Error('Segment ' + (chunkIndex + 1) + ' failed after ' + DL_CHUNK_MAX_ATTEMPTS + ' attempts: ' + lastError);
}
async function downloadUpdate(info) {
  if (dlState && (dlState.downloading || dlState.downloaded)) return dlState;
  const name = updateInstallerName();
  const asset = (info.assets || []).find((a) => a && a.name === name);
  if (!asset || !asset.browser_download_url) return { error: i18n.t('release 里没有本平台的安装包') };
  const total = Number(asset.size);
  if (!Number.isSafeInteger(total) || total <= 0) return { error: 'GitHub release asset has an invalid size' };
  const dst = path.join(app.getPath('temp'), 'cindy-pet-update-' + info.latest + '-' + name);
  const partsDir = dst + '.parts';
  const assembling = dst + '.assembling';
  dlState = { ver: info.latest, pct: 0, file: dst, downloaded: false, downloading: true, installing: false, got: 0, total };
  toPet('update:progress', { ...dlState });
  dlAbort = new AbortController();
  const expectedDigest = /^sha256:([a-f0-9]{64})$/i.exec(String(asset.digest || ''));
  let lastError = null;
  let lastReportedPct = -1;
  const chunkCount = Math.ceil(total / DL_CHUNK_SIZE);
  const chunkBytes = new Array(chunkCount).fill(0);
  const reportProgress = () => {
    const got = Math.min(total, chunkBytes.reduce((sum, value) => sum + value, 0));
    dlState.got = got;
    const pct = Math.floor((got / total) * 100);
    if (pct !== lastReportedPct) {
      lastReportedPct = pct;
      dlState.pct = pct;
      toPet('update:progress', { ...dlState });
    }
  };
  try {
    fs.mkdirSync(partsDir, { recursive: true });
    try { fs.unlinkSync(assembling); } catch {}
    let alreadyDownloaded = fs.existsSync(dst) && fs.statSync(dst).size === total;
    if (alreadyDownloaded && expectedDigest) {
      const actual = sha256File(dst);
      if (actual.toLowerCase() !== expectedDigest[1].toLowerCase()) {
        plog('[update] existing installer SHA-256 mismatch', actual, expectedDigest[1]);
        fs.unlinkSync(dst);
        alreadyDownloaded = false;
      }
    }
    if (alreadyDownloaded) {
      chunkBytes[chunkCount - 1] = total;
      reportProgress();
      try { fs.rmSync(partsDir, { recursive: true, force: true }); } catch {}
    } else {
      const existingSize = fs.existsSync(dst) ? fs.statSync(dst).size : 0;
      if (existingSize > 0) {
        fs.unlinkSync(dst);
        plog('[update] removed legacy partial installer', existingSize);
      }
      const pending = [];
      for (let index = 0; index < chunkCount; index++) {
        const start = index * DL_CHUNK_SIZE;
        const end = Math.min(total - 1, start + DL_CHUNK_SIZE - 1);
        const expected = end - start + 1;
        const partPath = path.join(partsDir, String(index).padStart(5, '0') + '.part');
        if (fs.existsSync(partPath) && fs.statSync(partPath).size === expected) {
          chunkBytes[index] = expected;
        } else {
          try { fs.unlinkSync(partPath); } catch {}
          try { fs.unlinkSync(partPath + '.tmp'); } catch {}
          pending.push({ index, start, end, partPath, expected });
        }
      }
      reportProgress();
      let nextPending = 0;
      const segmentErrors = [];
      const batchAbort = new AbortController();
      const worker = async () => {
        while (!dlAbort.signal.aborted) {
          const item = pending[nextPending++];
          if (!item) return;
          try {
            await downloadUpdateChunk(asset.browser_download_url, item.partPath, item.index, item.start, item.end, total, batchAbort.signal, (received) => {
              chunkBytes[item.index] = received;
              reportProgress();
            });
            chunkBytes[item.index] = item.expected;
            reportProgress();
          } catch (e) {
            try { chunkBytes[item.index] = Math.min(item.expected, fs.statSync(item.partPath + '.tmp').size); } catch { chunkBytes[item.index] = 0; }
            reportProgress();
            if (!dlAbort.signal.aborted) {
              segmentErrors.push({ index: item.index, error: e });
              plog('[update] segment deferred after retries', item.index + 1, formatUpdateError(e));
            }
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(DL_CHUNK_CONCURRENCY, pending.length) }, () => worker()));
      if (dlAbort.signal.aborted) throw dlAbort.signal.reason || new Error('Download cancelled');
      if (segmentErrors.length) throw new Error('Failed to download ' + segmentErrors.length + ' segment(s); first failure: ' + formatUpdateError(segmentErrors[0].error));

      const outputFd = fs.openSync(assembling, 'w');
      let offset = 0;
      try {
        for (let index = 0; index < chunkCount; index++) {
          const start = index * DL_CHUNK_SIZE;
          const end = Math.min(total - 1, start + DL_CHUNK_SIZE - 1);
          const expected = end - start + 1;
          const partPath = path.join(partsDir, String(index).padStart(5, '0') + '.part');
          const buffer = fs.readFileSync(partPath);
          if (buffer.length !== expected) throw new Error('Segment size mismatch while assembling: ' + index);
          let written = 0;
          while (written < buffer.length) {
            const count = fs.writeSync(outputFd, buffer, written, buffer.length - written, offset + written);
            if (!count) throw new Error('Could not write assembled installer');
            written += count;
          }
          offset += buffer.length;
        }
        fs.fsyncSync(outputFd);
      } finally { fs.closeSync(outputFd); }
      if (fs.statSync(assembling).size !== total) throw new Error('Assembled installer size mismatch');
      if (expectedDigest) {
        const actual = sha256File(assembling);
        if (actual.toLowerCase() !== expectedDigest[1].toLowerCase()) throw new Error('Installer SHA-256 mismatch: got ' + actual + ', want ' + expectedDigest[1]);
        plog('[update] installer SHA-256 verified', actual);
      }
      fs.renameSync(assembling, dst);
      try { fs.rmSync(partsDir, { recursive: true, force: true }); } catch (e) { plog('[update] segment cache cleanup failed', formatUpdateError(e)); }
    }
    if (!fs.existsSync(dst) || fs.statSync(dst).size !== total) throw new Error('Final installer size mismatch');
    dlState.downloading = false; dlState.downloaded = true; dlState.pct = 100; dlState.got = total;
    plog('[update] download complete', dst, total);
    toPet('update:progress', { ...dlState });
    showUpdateNotification({ ...info, downloaded: true, file: dst });
    toPet('pet:say', { text: i18n.t('update_ready_pet', { latest: info.latest }), mood: 'happy' });
    toPet('update:available', { ...info, downloaded: true, file: dst });
    return dlState;
  } catch (e) {
    lastError = formatUpdateError(e);
    plog('[update] segmented download interrupted', lastError);
    try { fs.unlinkSync(assembling); } catch {}
    dlState.downloading = false;
    if (dlAbort && dlAbort.signal.aborted) return { ...dlState, error: i18n.t('已取消'), lastError };
    const err = i18n.t('update_retry_fail', { rounds: DL_CHUNK_MAX_ATTEMPTS, url: info.url }) + ': ' + lastError;
    toPet('pet:say', { text: i18n.t('安装包下载没成功…可能是网络问题，稍后再试，或手动去 GitHub 下载。'), mood: 'comfort' });
    return { ...dlState, error: err, lastError };
  }
}
ipcMain.handle('update:download', () => { if (!lastUpdateInfo || !lastUpdateInfo.newer) return { error: i18n.t('没有可用的新版本') }; return downloadUpdate(lastUpdateInfo); });
ipcMain.handle('update:install', () => installUpdate());
ipcMain.handle('update:dlstate', () => dlState ? { ...dlState } : null);
function installUpdate() {
  if (!dlState || !dlState.downloaded || !fs.existsSync(dlState.file)) return { error: i18n.t('安装包还没下载好') };
  if (dlState.installing) return { installing: true };
  dlState.installing = true;
  plog('[update] 启动安装器', dlState.file);
  try {
    if (process.platform === 'win32') {
      // NSIS 静默安装：/S 静默；安装器会复用已有目录，装完由它重启应用（allowToChangeInstallationDirectory 但静默时走默认）
      const child = require('child_process').spawn(dlState.file, ['/S'], { detached: true, stdio: 'ignore' });
      child.unref();
      setTimeout(() => { quitting = true; app.quit(); }, 1500);
      return { installing: true };
    }
    if (process.platform === 'darwin') { shell.openPath(dlState.file); return { opened: true }; }   // dmg 手动装
    fs.chmodSync(dlState.file, 0o755); shell.openPath(dlState.file); return { opened: true };     // AppImage 直接运行
  } catch (e) { dlState.installing = false; const detail = formatUpdateError(e); plog('[update] 安装失败', detail); return { error: detail }; }
}

let cfgPath, cfg, win, settingsWin, panelWin, server, tray;
let agentSnap = { state: 'idle' };
// ---- 运行日志：记录启动 / 退出 / 崩溃，方便查“自己退出”的原因（userData/pet.log，超过 300KB 自动清空）----
function plog(...a) {
  try {
    const f = path.join(app.getPath('userData'), 'pet.log');
    try { if (fs.statSync(f).size > 300000) fs.writeFileSync(f, ''); } catch {}
    fs.appendFileSync(f, new Date().toISOString() + ' ' + a.map((x) => (x && x.stack) || (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n');
  } catch {}
}
process.on('uncaughtException', (e) => plog('[uncaughtException]', e));
process.on('unhandledRejection', (e) => plog('[unhandledRejection]', e));
app.on('child-process-gone', (_e, d) => plog('[child-process-gone]', d));
app.on('quit', (_e, code) => plog('[quit] exitCode=' + code));
plog('[start] v' + app.getVersion() + ' pid=' + process.pid);
let manualHidden = false, followHidden = false, quitting = false;

// ---------- 感应音乐 / 视频：电脑在放歌就戴耳机听，在放视频就抱着平板看（只读“类型”，不读歌名/标题）----------
const mediaMod = require('./media.js');
let mediaState = { kind: null, since: 0 }, mediaWatcher = null;
function applyMediaSense() {
  const on = cfg.mediaSense !== false;
  if (on && !mediaWatcher) {
    mediaWatcher = mediaMod.start({ getCfg: () => cfg, log: (...a) => console.log('[media]', ...a), onKind: (k) => setMedia(k, false) });
  } else if (!on && mediaWatcher) {
    mediaWatcher.stop(); mediaWatcher = null; setMedia(null, false);
  }
}
function setMedia(k, manual) {
  mediaState = { kind: k, since: Date.now(), manual: !!manual, bpm: 0, real: false };
  broadcast('media:update', mediaState); pushMedia(true); controlLoopback();
}
// 推给 Cindy 里的桌宠页（经本地中继）；节拍估计变化时也会带上 bpm，让那边的桌宠跟着同一个速度晃
let lastMediaPush = 0;
function pushMedia(force) {
  if (cfg.syncActions === false) return;
  if (!force && Date.now() - lastMediaPush < 3500) return;
  lastMediaPush = Date.now();
  fetch((cfg.relayUrl || 'http://127.0.0.1:47832').replace(/\/+$/, '') + '/media', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Desk-Pet': '1' },
    body: JSON.stringify({ kind: mediaState.kind, bpm: mediaState.bpm || 0, real: !!mediaState.real }), signal: AbortSignal.timeout(2000)
  }).catch(() => {});
}
// 听音乐时才读取“系统正在发出的声音有多大声”（只做节拍分析，不录音、不保存、不上传）；其余时间关闭
function controlLoopback() {
  if (!win || win.isDestroyed()) return;
  const want = mediaState.kind === 'music' && cfg.musicDance !== false && process.platform === 'win32';     // 只在 Windows 读系统声音；Mac 会弹“屏幕录制”授权框，Linux 通道不稳定，这两个系统用固定节奏
  win.webContents.executeJavaScript(want ? 'window.petStartLoopback && window.petStartLoopback()' : 'window.petStopLoopback && window.petStopLoopback()', true).catch(() => {});
}
ipcMain.on('media:beat', (_e, b) => {
  if (!b || mediaState.kind !== 'music') return;
  mediaState.bpm = Math.max(0, Math.min(240, Math.round(+b.bpm || 0))); mediaState.real = !!b.real; pushMedia(false);
});

function loadConfig() {
  cfgPath = path.join(app.getPath('userData'), 'config.json');
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch {}
  cfg = { ...DEFAULT_CONFIG, ...saved,
    api: { ...DEFAULT_CONFIG.api, ...(saved.api || {}) },
    state: { ...DEFAULT_CONFIG.state, ...(saved.state || {}) } };
  if (!Array.isArray(cfg.roles) || !cfg.roles.length) cfg.roles = DEFAULT_ROLES;
  if (saved.peekMigrated !== 2) { cfg.autoPeek = false; cfg.peekMigrated = 2; }      // 迁移：旧版默认开启的自动趴边会让桌宠“闪现”，统一关闭，需要可在右键菜单再开
  if (!Array.isArray(cfg.reminders)) cfg.reminders = [];
  // 安装时选择的语言：安装器写入安装目录的 install-language.txt，首次启动读取后删除；之后以设置为准
  try {
    const lf = path.join(path.dirname(app.getPath('exe')), 'install-language.txt');
    if (fs.existsSync(lf)) {
      const v = fs.readFileSync(lf, 'utf8').trim();
      if (!saved.language && v !== 'auto' && i18n.SUPPORTED.includes(v)) cfg.language = v;
      fs.unlinkSync(lf);
      saveConfig();
    }
  } catch {}
  i18n.setLanguage(cfg.language || i18n.normalize(app.getLocale()));
}
let saveTimer = 0;
function saveConfig() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.mkdirSync(path.dirname(cfgPath), { recursive: true }); fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2)); } catch (e) { console.error(e); }
  }, 200);
}
const broadcast = (ch, ...a) => BrowserWindow.getAllWindows().forEach(w => { if (!w.isDestroyed()) w.webContents.send(ch, ...a); });
const toPet = (ch, ...a) => { if (win && !win.isDestroyed()) win.webContents.send(ch, ...a); };

// ---- 与 Cindy 插件页面同步“设置”（服装 / 角色 / 称呼）：双向，以最后修改时间为准 ----
let pushTimer = 0;
function touchShared(source) { cfg.sharedAt = Date.now(); saveConfig(); if (source !== 'remote') pushShared(); }
function pushShared() {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    const body = JSON.stringify({ outfit: cfg.outfit, role: cfg.activeRole, userName: cfg.userName, at: cfg.sharedAt });
    fetch((cfg.relayUrl || 'http://127.0.0.1:47832').replace(/\/+$/, '') + '/state', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Desk-Pet': '1' }, body, signal: AbortSignal.timeout(2500)
    }).catch(() => {});             // Cindy 没开时静默；页面下次打开会按时间戳自动对账
  }, 300);
}

const WIN_W = 440, WIN_H = 800;
const preload = path.join(__dirname, 'preload.js');

function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea;
  win = new BrowserWindow({
    width: WIN_W, height: WIN_H,
    x: wa.x + wa.width - WIN_W - 40, y: wa.y + wa.height - WIN_H,
    transparent: true, frame: false, resizable: false, hasShadow: false, enableLargerThanScreen: true,     // macOS 默认不允许窗口超出屏幕/菜单栏，这里放开，桌宠才能趴到上边缘
    skipTaskbar: true, alwaysOnTop: true, focusable: true, show: false,
    webPreferences: { preload, sandbox: false, backgroundThrottling: false }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  if (IS_LINUX) win.setVisibleOnAllWorkspaces(true);
  if (process.platform === 'darwin') win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });   // 切换桌面 / 全屏应用时仍然在场
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.once('did-finish-load', () => setTimeout(controlLoopback, 3000));
  win.once('ready-to-show', () => { if (!cfg.followCindy) win.show(); else pollCindy(true); });
  win.webContents.on('console-message', (e) => { if (e.level === 'error' || e.level === 'warning') console.log('[renderer]', e.message); });
  win.webContents.on('render-process-gone', (_e, d) => {
    console.log('[renderer gone]', d.reason); plog('[renderer gone]', d);
    if (!quitting && win && !win.isDestroyed() && d.reason !== 'clean-exit') setTimeout(() => { try { win.reload(); } catch {} }, 800);     // 页面崩了就原地重载，不让桌宠消失
  });
  win.on('unresponsive', () => plog('[window unresponsive]'));
}

function openSettings() {
  if (settingsWin && !settingsWin.isDestroyed()) { settingsWin.focus(); return; }
  settingsWin = new BrowserWindow({ width: 620, height: 800, title: i18n.t('桌宠设置'), autoHideMenuBar: true,
    webPreferences: { preload, sandbox: false } });
  settingsWin.loadFile(path.join(__dirname, 'renderer', 'settings.html'));
}
function openPanel(tab) {
  tab = tab || 'status';
  if (panelWin && !panelWin.isDestroyed()) { panelWin.webContents.send('panel:tab', tab); panelWin.show(); panelWin.focus(); return; }
  panelWin = new BrowserWindow({ width: 480, height: 700, title: i18n.t('桌宠面板'), autoHideMenuBar: true, backgroundColor: '#16152a',
    webPreferences: { preload, sandbox: false } });
  panelWin.loadFile(path.join(__dirname, 'renderer', 'panel.html'), { query: { tab } });
}

// ---------- 聊天独立窗口 ----------
let chatWin = null;
function openChatWin() {
  if (chatWin && !chatWin.isDestroyed()) {
    chatWin.show(); chatWin.focus();
    chatWin.webContents.send('chat:focus');
    return;
  }
  const wb = win ? win.getBounds() : screen.getPrimaryDisplay().workArea;
  const wa = screen.getDisplayMatching(wb).workArea;
  const cw = 376, ch = 500;
  // 优先放在桌宠左侧；空间不够则放右侧；再夹在当前屏幕工作区内
  let cx = wb.x - cw + 40;
  if (cx < wa.x + 8) cx = wb.x + wb.width - 40;
  if (cx + cw > wa.x + wa.width - 8) cx = wa.x + wa.width - cw - 8;
  cx = Math.max(wa.x + 8, cx);
  const cy = Math.max(wa.y + 8, Math.min(wa.y + wa.height - ch - 8, wb.y + wb.height - ch - 20));
  chatWin = new BrowserWindow({
    width: cw, height: ch, x: cx, y: cy,
    title: i18n.t('聊天'), frame: false, transparent: true,
    resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    hasShadow: false, skipTaskbar: true,
    alwaysOnTop: true, show: false,
    webPreferences: { preload, sandbox: false }
  });
  chatWin.setAlwaysOnTop(true, 'screen-saver');
  if (IS_LINUX) chatWin.setVisibleOnAllWorkspaces(true);
  if (process.platform === 'darwin') chatWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
  chatWin.loadFile(path.join(__dirname, 'renderer', 'chat.html'));
  chatWin.once('ready-to-show', () => { chatWin.show(); chatWin.focus(); chatWin.webContents.send('chat:focus'); });
  chatWin.on('close', (e) => {
    if (!quitting) { e.preventDefault(); chatWin.hide(); toPet('chat:closed'); }
  });
  chatWin.on('closed', () => { chatWin = null; toPet('chat:closed'); });
}
function closeChatWin() {
  if (chatWin && !chatWin.isDestroyed()) { chatWin.hide(); toPet('chat:closed'); }
}
ipcMain.on('chat:open', () => openChatWin());
ipcMain.on('chat:close', () => closeChatWin());
// 聊天窗口发来的互动/情绪 -> 转发给桌宠窗口
ipcMain.on('pet:chat-mood', (_e, mood) => toPet('pet:chat-mood', mood));
ipcMain.on('pet:chat-sent', () => toPet('chat:sent'));

function activeRole() { return cfg.roles.find(r => r.id === cfg.activeRole) || cfg.roles[0]; }
const COMMON_RULES = (name, st) =>
  `\n\n【规则】你是桌宠，在用户桌面上陪伴TA。用户叫“${name}”。回复必须简短口语化（1-3句，不超过60字），不用Markdown、不用列表。` +
  `可以适度提供情绪价值：共情、肯定、鼓励、关心作息，但不要说教，不要每句都撒娇。` +
  `你自己此刻的状态：心情${Math.round(st.mood)}/100，精力${Math.round(st.energy)}/100，可以自然地体现在语气里（心情低时更想被陪伴，精力低时有点困）。` +
  `回复最开头必须加一个情绪标签，格式 [mood:xxx]，xxx 只能是 happy / shy / comfort / talk / idle 之一（开心用happy，害羞用shy，安慰用comfort，普通说话用talk，平淡用idle）。`;

// ---------- 配置 / 状态 IPC ----------
ipcMain.handle('config:get', () => cfg);
ipcMain.handle('config:set', (_e, patch) => {
  const prev = { o: cfg.outfit, r: cfg.activeRole, n: cfg.userName };
  cfg = { ...cfg, ...patch, api: { ...cfg.api, ...(patch.api || {}) }, state: { ...cfg.state, ...(patch.state || {}) } };
  const langBefore = i18n.getLanguage();
  i18n.setLanguage(cfg.language || i18n.normalize(app.getLocale()));
  saveConfig(); broadcast('config:changed', cfg); startServer(); applyFollow(); applyMediaSense(); controlLoopback();
  if (i18n.getLanguage() !== langBefore) updateTray();
  if (prev.o !== cfg.outfit || prev.r !== cfg.activeRole || prev.n !== cfg.userName) touchShared('local');
  return cfg;
});
ipcMain.handle('state:patch', (_e, patch) => {
  cfg.state = { ...cfg.state, ...patch };
  if (Array.isArray(cfg.state.moodLog) && cfg.state.moodLog.length > 120) cfg.state.moodLog = cfg.state.moodLog.slice(-120);
  saveConfig(); broadcast('state:changed', cfg.state, cfg.affection); return cfg.state;
});
ipcMain.on('affection:add', (_e, n) => { cfg.affection = (cfg.affection || 0) + n; saveConfig(); broadcast('state:changed', cfg.state, cfg.affection); });
ipcMain.handle('agent:get', () => agentSnap);
ipcMain.handle('media:get', () => mediaState);
ipcMain.on('act:send', (_e, a) => {                          // 桌面版 -> Cindy 页面：动作同步（Cindy 没开时静默）
  if (!a || !['action', 'rua', 'sleep', 'wake'].includes(a.kind) || cfg.syncActions === false) return;
  fetch((cfg.relayUrl || 'http://127.0.0.1:47832').replace(/\/+$/, '') + '/act', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Desk-Pet': '1' },
    body: JSON.stringify({ kind: a.kind, name: String(a.name || '').slice(0, 20) }), signal: AbortSignal.timeout(2000)
  }).catch(() => {});
});
ipcMain.on('panel:open', (_e, tab) => openPanel(tab));
ipcMain.on('pet:emit', (_e, kind, a, b) => {            // 面板 -> 桌宠
  if (kind === 'say') toPet('pet:say', a);
  else if (kind === 'action') toPet('menu:action', 'action', a);
  else if (kind === 'dock') toPet('menu:action', 'dock', a);
});

// ---------- 提醒 ----------
ipcMain.handle('reminders:list', () => cfg.reminders);
ipcMain.handle('reminders:add', (_e, r) => {
  const item = { id: 'r' + Date.now(), text: String(r.text || '').slice(0, 80), at: +r.at, repeat: r.repeat === 'daily' ? 'daily' : 'none' };
  if (!item.text || !item.at) return cfg.reminders;
  cfg.reminders.push(item); saveConfig(); broadcast('reminders:changed', cfg.reminders); return cfg.reminders;
});
ipcMain.handle('reminders:remove', (_e, id) => {
  cfg.reminders = cfg.reminders.filter(r => r.id !== id); saveConfig(); broadcast('reminders:changed', cfg.reminders); return cfg.reminders;
});
setInterval(() => {
  if (!cfg) return;
  const t = Date.now(); let changed = false;
  for (const r of [...cfg.reminders]) {
    if (r.at > t) continue;
    toPet('pet:say', { text: `${i18n.t('reminder_say', { text: r.text })}`, mood: 'talk' });
    if (r.repeat === 'daily') { while (r.at <= t) r.at += 86400000; } else cfg.reminders = cfg.reminders.filter(x => x.id !== r.id);
    changed = true;
  }
  if (changed) { saveConfig(); broadcast('reminders:changed', cfg.reminders); }
}, 15000);

// ---------- 聊天 ----------
ipcMain.handle('chat:send', async (_e, { messages }) => {
  const role = activeRole();
  const system = role.prompt + COMMON_RULES(cfg.userName, cfg.state);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), cfg.chatBackend === 'cindy' ? 90000 : 60000);
  try {
    if (cfg.chatBackend === 'cindy') {
      const res = await fetch(cfg.relayUrl.replace(/\/+$/, '') + '/chat', {
        method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json', 'X-Desk-Pet': '1' },
        body: JSON.stringify({ system, messages, roleName: role.name })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) return { ok: false, error: data.error || (i18n.t('Cindy 中继 HTTP ') + res.status) };
      return { ok: true, text: data.text };
    }
    const api = cfg.api; const type = api.type || 'openai';
    const local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])/i.test(api.baseUrl || '');
    if (!api.apiKey && !local) return { ok: false, error: 'no-key' };      // 本地模型（如 Ollama）可以不填 Key
    const model = role.model || api.model;
    let base = String(api.baseUrl || '').replace(/\/+$/, '');
    let res, data, text;
    if (type === 'anthropic') {
      if (!base || /openai\.com|deepseek|localhost|127\.0\.0\.1/i.test(base)) base = 'https://api.anthropic.com';
      const msgs = []; for (const m of messages) {                       // Anthropic 要求从 user 开始且角色交替
        if (!msgs.length && m.role !== 'user') continue;
        if (msgs.length && msgs[msgs.length - 1].role === m.role) msgs[msgs.length - 1].content += '\n' + m.content; else msgs.push({ role: m.role, content: m.content });
      }
      res = await fetch(base + (/\/v1$/.test(base) ? '' : '/v1') + '/messages', { method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-api-key': api.apiKey, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 300, system, messages: msgs }) });
      data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data?.error?.message || ('HTTP ' + res.status) };
      text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    } else if (type === 'gemini') {
      if (!base || /openai\.com|deepseek|localhost|127\.0\.0\.1/i.test(base)) base = 'https://generativelanguage.googleapis.com';
      res = await fetch(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': api.apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, generationConfig: { maxOutputTokens: 300, temperature: 0.9 },
          contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })) }) });
      data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data?.error?.message || ('HTTP ' + res.status) };
      text = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    } else {                                                             // openai：OpenAI / DeepSeek / 通义 / Kimi / Ollama 等兼容接口
      res = await fetch(base + '/chat/completions', { method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', ...(api.apiKey ? { Authorization: 'Bearer ' + api.apiKey } : {}) },
        body: JSON.stringify({ model, temperature: 0.9, max_tokens: 300, messages: [{ role: 'system', content: system }, ...messages] }) });
      data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data?.error?.message || ('HTTP ' + res.status) };
      text = data?.choices?.[0]?.message?.content;
    }
    if (!text) return { ok: false, error: i18n.t('模型没有返回内容') };
    return { ok: true, text };
  } catch (e) {
    const msg = e.name === 'AbortError' ? i18n.t('请求超时') : String(e.message || e);
    return { ok: false, error: cfg.chatBackend === 'cindy' ? (i18n.t('连不上 Cindy 中继（请确认 Cindy 里已安装并启用“桌宠联动”插件，并打开“桌宠”页面）：') + msg) : msg };
  } finally { clearTimeout(timer); }
});

// ---------- 窗口控制 ----------
ipcMain.handle('win:info', () => ({ bounds: win.getBounds(), work: screen.getDisplayMatching(win.getBounds()).workArea }));
ipcMain.on('win:pos', (_e, x, y) => { if (win && !win.isDestroyed()) win.setBounds({ x: Math.round(x), y: Math.round(y), width: WIN_W, height: WIN_H }); });
// ---- 拖拽：由主进程直接读取光标位置来移动窗口，避免鼠标事件经进程间消息导致的滞后 ----
let dragTimer = 0;
ipcMain.on('drag:start', (_e, target) => {
  if (!win || win.isDestroyed()) return;
  clearInterval(dragTimer);
  const c0 = screen.getCursorScreenPoint(), b0 = win.getBounds();
  const o0 = { x: c0.x - b0.x, y: c0.y - b0.y }, t0 = Date.now();
  const tx = Number(target && target.ox) || WIN_W / 2, ty = Number(target && target.oy) || WIN_H * 0.6;
  dragTimer = setInterval(() => {
    if (!win || win.isDestroyed() || Date.now() - t0 > 120000) { clearInterval(dragTimer); dragTimer = 0; return; }   // 安全阀：最长 2 分钟
    const c = screen.getCursorScreenPoint(), k = Math.min(1, (Date.now() - t0) / 160), e = 1 - Math.pow(1 - k, 3);   // 前 160ms 缓动，避免抓起时的硬跳
    win.setBounds({ x: Math.round(c.x - (o0.x + (tx - o0.x) * e)), y: Math.round(c.y - (o0.y + (ty - o0.y) * e)), width: WIN_W, height: WIN_H });
  }, 8);
});
ipcMain.handle('drag:end', () => {
  clearInterval(dragTimer); dragTimer = 0;
  const b = win.getBounds();
  return { bounds: b, work: screen.getDisplayMatching(b).workArea };
});
ipcMain.on('win:ignore', (_e, v) => { if (win && !win.isDestroyed()) win.setIgnoreMouseEvents(!!v, { forward: true }); });
ipcMain.on('win:focus', () => { if (win && !win.isDestroyed()) win.focus(); });
ipcMain.on('settings:open', openSettings);
ipcMain.on('dock:set', (_e, d) => { cfg.dock = d || null; saveConfig(); });

function buildMenu() {
  const send = (a, v) => toPet('menu:action', a, v);
  const panel = (label, tab) => ({ label, click: () => openPanel(tab) });
  return Menu.buildFromTemplate([
    { label: `${i18n.t('affection_line', { aff: cfg.affection || 0, mood: Math.round(cfg.state.mood), energy: Math.round(cfg.state.energy) })}`, enabled: false },
    { type: 'separator' },
    { label: i18n.t("聊天"), click: () => send('chat') },
    { label: i18n.t("面板"), submenu: [panel('状态', 'status'), panel('工作台（用量/项目）', 'work'), panel('心情打卡', 'mood'), panel('专注计时', 'focus'), panel('提醒', 'remind')] },
    { label: i18n.t("切换角色"), submenu: cfg.roles.map(r => ({ label: i18n.t(r.name), type: 'radio', checked: r.id === cfg.activeRole,
        click: () => { cfg.activeRole = r.id; touchShared('local'); broadcast('config:changed', cfg); send('role', r.id); } })) },
    { label: i18n.t("换装"), submenu: OUTFITS.map(o => ({ label: i18n.t(o.name), type: 'radio', checked: o.id === (cfg.outfit || 'default'),
        click: () => { cfg.outfit = o.id; touchShared('local'); send('outfit', o.id); } })) },
    { label: i18n.t("做个动作"), submenu: ACTIONS.map(a => ({ label: i18n.t(a.name), click: () => send('action', a.id) })) },
    { label: i18n.t("趴在屏幕边上"), submenu: [
        { label: i18n.t("趴在下边"), click: () => send('dock', 'bottom') }, { label: i18n.t("趴在上边"), click: () => send('dock', 'top') }, { label: i18n.t("趴在左边"), click: () => send('dock', 'left') },
        { label: i18n.t("趴在右边"), click: () => send('dock', 'right') }, { label: i18n.t("回到桌面"), click: () => send('dock', null) },
        { type: 'separator' },
        { label: i18n.t("空闲时自动趴边"), type: 'checkbox', checked: !!cfg.autoPeek, click: (i) => { cfg.autoPeek = i.checked; saveConfig(); broadcast('config:changed', cfg); } }] },
    { label: i18n.t("大小"), submenu: [['很小', 0.6], ['小', 0.8], ['中', 1.0], ['大', 1.2], ['很大', 1.35]].map(([n, v]) => ({
        label: `${n} (${Math.round(v * 100)}%)`, type: 'radio', checked: Math.abs((cfg.scale || 1) - v) < 0.03, click: () => send('scale', v) })) },
    { label: i18n.t("重力（松手后落到屏幕底部）"), type: 'checkbox', checked: !!cfg.gravity, click: (i) => { cfg.gravity = i.checked; saveConfig(); broadcast('config:changed', cfg); } },
    { label: i18n.t("自动行走"), type: 'checkbox', checked: !!cfg.walk, click: (i) => { cfg.walk = i.checked; saveConfig(); send('walk', i.checked); } },
    { label: i18n.t("睡觉 / 叫醒"), click: () => send('sleep') },
    { type: 'separator' },
    { label: i18n.t("跟随 Cindy（Cindy 运行时才显示）"), type: 'checkbox', checked: !!cfg.followCindy,
      click: (i) => { cfg.followCindy = i.checked; saveConfig(); applyFollow(); broadcast('config:changed', cfg); } },
    { label: i18n.t("感应音乐 / 视频（放歌时听歌、放视频时看视频）"), type: 'checkbox', checked: cfg.mediaSense !== false, click: (i) => { cfg.mediaSense = i.checked; saveConfig(); applyMediaSense(); } },
    { label: i18n.t("听歌时随节拍律动（读取系统声音大小，不录音）"), type: 'checkbox', checked: cfg.musicDance !== false, click: (i) => { cfg.musicDance = i.checked; saveConfig(); controlLoopback(); } },
    uiBridgeMenuItem(),
    { label: i18n.t("开机自动启动"), type: 'checkbox', checked: autoStartOn(), click: (i) => setAutoStart(i.checked) },
    { label: i18n.t("设置…"), click: openSettings },
    { label: i18n.t("隐藏桌宠"), click: () => hidePet(true) },
    { label: i18n.t("退出"), click: () => { quitting = true; app.quit(); } }
  ]);
}
ipcMain.on('menu:show', () => buildMenu().popup({ window: win }));

const AUTOSTART_FILE = path.join(process.env.XDG_CONFIG_HOME || path.join(require('os').homedir(), '.config'), 'autostart', 'cindy-desktop-pet.desktop');
function autoStartOn() { return IS_LINUX ? fs.existsSync(AUTOSTART_FILE) : app.getLoginItemSettings().openAtLogin; }
function setAutoStart(on) {
  if (IS_LINUX) {
    try {
      if (!on) { fs.rmSync(AUTOSTART_FILE, { force: true }); return; }
      fs.mkdirSync(path.dirname(AUTOSTART_FILE), { recursive: true });
      const exe = process.env.APPIMAGE || process.execPath;
      const args = app.isPackaged ? '' : ` "${app.getAppPath()}"`;
      fs.writeFileSync(AUTOSTART_FILE, `[Desktop Entry]\nType=Application\nName=Cindy桌宠\nExec="${exe}"${args}\nX-GNOME-Autostart-enabled=true\nTerminal=false\n`);
    } catch (e) { console.error('autostart', e.message); }
    return;
  }
  app.setLoginItemSettings({ openAtLogin: on, path: process.execPath, args: app.isPackaged ? [] : [app.getAppPath()] });
}

// ---------- 显示 / 隐藏 / 托盘 ----------
function showPet() { manualHidden = false; followHidden = false; if (win && !win.isDestroyed()) { win.showInactive(); win.setAlwaysOnTop(true, 'screen-saver'); } updateTray(); }
function hidePet(manual) { if (manual) manualHidden = true; if (win && !win.isDestroyed()) win.hide(); updateTray(); }
function createTray() {
  try {
    const base = nativeImage.createFromPath(path.join(__dirname, 'assets', 'default', 'idle.png'));
    const img = process.platform === 'darwin' ? base.resize({ height: 18 }) : base.resize({ width: 32 });      // macOS 菜单栏图标约 18pt
    tray = new Tray(img); tray.setToolTip(i18n.t('Cindy 桌宠'));
    tray.on('click', () => (win && win.isVisible() ? hidePet(true) : showPet()));
    updateTray();
  } catch (e) { console.error('tray', e.message); }
}
function updateTray() {
  if (!tray) return;
  try { tray.setToolTip(i18n.t('Cindy 桌宠')); } catch {}
  try { const r = agentSnap.usage && agentSnap.usage.remaining && agentSnap.usage.remaining.daily; const STATE_LBL = { working: i18n.t('工作中'), thinking: i18n.t('思考中'), 'waiting-approval': i18n.t('等你确认'), 'waiting-input': i18n.t('等你回答'), done: i18n.t('刚做完'), error: i18n.t('出错了') }; tray.setToolTip(i18n.t('Cindy 桌宠') + (agentSnap.state && agentSnap.state !== 'idle' ? ' · ' + (STATE_LBL[agentSnap.state] || agentSnap.state) : '') + (r ? ' · ' + i18n.t('今日预算剩余 ') + r.pct + '%' : '')); } catch {}
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: win && win.isVisible() ? i18n.t('隐藏桌宠') : i18n.t('显示桌宠'), click: () => (win && win.isVisible() ? hidePet(true) : showPet()) },
    { label: i18n.t("面板：状态"), click: () => openPanel('status') }, { label: i18n.t("面板：工作台"), click: () => openPanel('work') }, { label: i18n.t("面板：心情打卡"), click: () => openPanel('mood') },
    { label: i18n.t("面板：专注计时"), click: () => openPanel('focus') }, { label: i18n.t("面板：提醒"), click: () => openPanel('remind') },
    { type: 'separator' },
    { label: i18n.t("跟随 Cindy"), type: 'checkbox', checked: !!cfg.followCindy, click: (i) => { cfg.followCindy = i.checked; saveConfig(); applyFollow(); } },
    { label: i18n.t("感应音乐 / 视频（放歌时听歌、放视频时看视频）"), type: 'checkbox', checked: cfg.mediaSense !== false, click: (i) => { cfg.mediaSense = i.checked; saveConfig(); applyMediaSense(); } },
    { label: i18n.t("听歌时随节拍律动（读取系统声音大小，不录音）"), type: 'checkbox', checked: cfg.musicDance !== false, click: (i) => { cfg.musicDance = i.checked; saveConfig(); controlLoopback(); } },
    uiBridgeMenuItem(),
    { label: i18n.t("开机自动启动"), type: 'checkbox', checked: autoStartOn(), click: (i) => setAutoStart(i.checked) },
    { type: 'separator' },
    { label: `${i18n.t('check_update_label', { version: app.getVersion() })}`, click: () => { checkUpdate(true); updateTray(); } },
    { label: i18n.t("设置…"), click: openSettings },
    { label: i18n.t("退出"), click: () => { quitting = true; app.quit(); } }
  ]));
}

// ---------- 跟随 Cindy：Cindy 在运行就出现，退出就隐藏 ----------
let followTimer = 0, misses = 0;
function cindyRunning() {
  return new Promise((resolve) => {
    const name = cfg.followProcess || (process.platform === 'darwin' ? 'Cindy' : 'Cindy.exe');
    if (process.platform === 'darwin') {                                   // macOS：用 pgrep 按进程名精确匹配（Cindy）
      return execFile('pgrep', ['-x', name.replace(/\.exe$/i, '')], { timeout: 5000 }, (err) => resolve(!err));
    }
    if (IS_LINUX) return execFile('pgrep', ['-xi', name.replace(/\.exe$/i, '')], { timeout: 5000 }, (err) => resolve(!err));   // Linux：进程名可能是 cindy 或 Cindy
    if (process.platform !== 'win32') return resolve(true);
    execFile('tasklist', ['/FI', `IMAGENAME eq ${name}`, '/NH', '/FO', 'CSV'], { timeout: 5000, windowsHide: true },
      (err, out) => resolve(!err && String(out).toLowerCase().includes(name.toLowerCase())));
  });
}
async function pollCindy(first) {
  if (!cfg.followCindy || !win || win.isDestroyed()) return;
  const up = await cindyRunning();
  if (up) { misses = 0; if (!win.isVisible() && !manualHidden) { showPet(); if (followHidden) toPet('pet:say', { text: i18n.t('Cindy 来啦，我也出来陪你～'), mood: 'talk' }); followHidden = false; } }
  else if (++misses >= 4 && win.isVisible()) { followHidden = true; win.hide(); updateTray(); }
  else if (first && !up) { followHidden = true; }
}
function applyFollow() {
  clearInterval(followTimer);
  if (cfg.followCindy) { followTimer = setInterval(pollCindy, 4000); pollCindy(true); }
  else if (win && !win.isDestroyed() && !manualHidden && !win.isVisible()) showPet();
  updateTray();
}

// ---------- 本地接口（Cindy / 其他程序联动）----------

// ---------- 项目里的提问 / 命令确认：读取 Cindy 窗口（仅 Windows），桌宠上点选后代为点击 ----------
// Cindy 没有把“你自己对话里的提问/确认”开放给插件，所以这里用 Windows 界面自动化读 Cindy 窗口里的卡片文字，并在你点桌宠时去点对应按钮。
// 只在 Cindy 报告“等你确认/等你回答”时才读；只点名称匹配的按钮；点之前会重读一遍，内容变了就不点。可在配置里把 cindyUiBridge 设为 false 关闭。
let askPlugin = [], askUi = [], askItems = [];
const uiMap = new Map();
let uiProc = null, uiBuf = '', uiSeq = 0; const uiWait = new Map();
// Windows 默认开启；macOS / Linux 是实验功能（没经过真机验证），默认关闭，要在菜单里手动开启
const uiEnabled = () => (process.platform === 'win32' ? !cfg || cfg.cindyUiBridge !== false : !!cfg && cfg.cindyUiBridge === true);
function uiScriptPath(name = 'cindy-ui.ps1') {
  const dst = path.join(app.getPath('userData'), name);
  try { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, fs.readFileSync(path.join(__dirname, 'scripts', name))); } catch (e) { console.error('cindy-ui copy', e.message); }
  return dst;
}
function uiStart() {
  if (uiProc || process.platform !== 'win32') return;
  try {
    uiProc = require('child_process').spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', uiScriptPath()], { windowsHide: true });
  } catch (e) { uiProc = null; return; }
  uiProc.stdout.setEncoding('utf8');
  uiProc.stdout.on('data', (d) => {
    uiBuf += d; let i;
    while ((i = uiBuf.indexOf('\n')) >= 0) {
      const line = uiBuf.slice(0, i).trim(); uiBuf = uiBuf.slice(i + 1); if (!line) continue;
      try { const m = JSON.parse(line); const w = uiWait.get(m.id); if (w) { uiWait.delete(m.id); clearTimeout(w.t); w.resolve(m); } } catch {}
    }
  });
  uiProc.on('exit', () => { uiProc = null; for (const [, w] of uiWait) { clearTimeout(w.t); w.resolve({ ok: false, error: 'bridge exited' }); } uiWait.clear(); });
  uiProc.stderr.on('data', () => {});
}
function uiBridgeMenuItem() {
  const win = process.platform === 'win32';
  return {
    label: win ? i18n.t('读取并点击 Cindy 界面（项目里的提问 / 命令确认卡）') : i18n.t('读取并点击 Cindy 界面（实验功能，未经真机验证，默认关闭）'),
    type: 'checkbox', checked: uiEnabled(),
    click: async (i) => {
      if (!win && i.checked) {
        const how = process.platform === 'darwin'
          ? i18n.t('需要在 系统设置 → 隐私与安全性 → 辅助功能 里允许“Cindy 桌宠”，Cindy 也需要允许被辅助功能读取。')
          : i18n.t('需要安装 python3-gi 和 gir1.2-atspi-2.0，并开启系统无障碍服务（GNOME：gsettings set org.gnome.desktop.interface toolkit-accessibility true），然后重启 Cindy。Wayland 下可能读不到。');
        const r = await dialog.showMessageBox({ type: 'warning', buttons: [i18n.t('开启'), i18n.t('取消')], defaultId: 1, cancelId: 1, title: i18n.t('实验功能'), message: i18n.t('读取并点击 Cindy 界面（实验功能）'),
          detail: i18n.t('这个功能让桌宠读取 Cindy 窗口里的提问卡和命令确认卡，并在你点桌宠时替你点击对应按钮。\n\n它没有经过真机验证。') + how + i18n.t('\n\n出问题随时在这里取消勾选即可关闭。') });
        if (r.response !== 0) return;
        if (process.platform === 'darwin') { try { systemPreferences.isTrustedAccessibilityClient(true); } catch {} }
      }
      cfg.cindyUiBridge = !!i.checked; saveConfig();
      if (!i.checked) { askUi = []; uiMap.clear(); pushAsk(); }
    }
  };
}
function uiStop() { if (uiProc) { try { uiProc.kill(); } catch {} uiProc = null; } }
// macOS / Linux：每次调用起一个短命进程读取界面树，卡片识别在 ui-cards.js 里完成
function uiExec(args) {
  return new Promise((resolve) => {
    const mac = process.platform === 'darwin';
    const script = uiScriptPath(mac ? 'cindy-ui-mac.js' : 'cindy-ui-linux.py');
    const file = mac ? 'osascript' : 'python3', a = mac ? ['-l', 'JavaScript', script, ...args] : [script, ...args];
    require('child_process').execFile(file, a, { timeout: 9000, maxBuffer: 8 * 1024 * 1024, windowsHide: true }, (err, out) => {
      try { resolve(JSON.parse(String(out).trim().split('\n').pop())); } catch { resolve({ ok: false, error: err ? String(err.message).slice(0, 120) : 'bad output' }); }
    });
  });
}
async function uiCallPortable(cmd) {
  if (cmd.cmd === 'focus') return uiExec(['focus']);
  const d = await uiExec(['dump']);
  if (!d.ok) return d;
  if (!d.cindy) return { ok: true, cindy: false, items: [] };
  const items = uiCards.parseCards(d.nodes || []);
  if (cmd.cmd === 'scan') return { ok: true, cindy: true, items };
  if (cmd.cmd === 'click') {
    const it = items.find((x) => x.sig === cmd.sig); if (!it) return { ok: false, error: 'changed' };
    let idx = -1;
    if (it.kind === 'permission') idx = cmd.target === 'allow' ? it.allowIdx : cmd.target === 'deny' ? it.denyIdx : -1;
    else if (it.kind === 'question' && cmd.target === 'option') { const o = it.options.find((x) => x.label === cmd.label); idx = o ? o.idx : -1; }
    if (idx < 0) return { ok: false, error: 'nobutton' };
    return uiExec(['press', String(idx), d.nodes[idx].n]);
  }
  return { ok: false, error: 'unknown' };
}
function uiCall(cmd) {
  if (process.platform !== 'win32') return uiCallPortable(cmd);
  uiStart(); if (!uiProc) return Promise.resolve({ ok: false, error: 'unsupported' });
  const id = ++uiSeq;
  return new Promise((resolve) => {
    const t = setTimeout(() => { uiWait.delete(id); resolve({ ok: false, error: 'timeout' }); }, 8000);
    uiWait.set(id, { resolve, t });
    try { uiProc.stdin.write(JSON.stringify({ ...cmd, id }) + '\n'); } catch { uiWait.delete(id); clearTimeout(t); resolve({ ok: false, error: 'write' }); }
  });
}
function pushAsk() {
  askItems = [...askPlugin, ...askUi]; toPet('ask:update', askItems);
  if (askItems.length && win && !win.isVisible() && !manualHidden) showPet();
}
let uiBusy = false, uiIdleTicks = 0, uiNotWaiting = 0;
// UIA 桥进程冷启动实测要 6–7 秒（PowerShell 启动 + UIA 初始化），所以：
// 1) 一进入“等你”状态就预热进程，不等第一次扫描才启动；2) 闲理后保留进程约 2 分钟再回收。
function uiWarm() { if (process.platform === 'win32' && uiEnabled() && !uiProc) uiStart(); }
async function uiTick(force) {
  if (uiBusy || !uiEnabled()) return;
  const waiting = agentSnap && (agentSnap.state === 'waiting-approval' || agentSnap.state === 'waiting-input') && (!agentSnap.source || agentSnap.source === 'cindy');
  if (waiting) uiWarm();
  if (!waiting && !force) {
    // Cindy 不再“等你”了（在 Cindy 里处理掉了 / 超时）：连续两次确认后收起卡片
    if (askUi.length && ++uiNotWaiting >= 2) { askUi = []; uiMap.clear(); pushAsk(); }
    if (!askUi.length) { uiIdleTicks++; if (uiIdleTicks > 80) uiStop(); }   // 约 2 分钟无请求才回收进程，避免下次冷启动延迟
    return;
  }
  uiNotWaiting = 0; uiIdleTicks = 0; uiBusy = true;
  try {
    const r = await uiCall({ cmd: 'scan' });
    if (process.env.PET_UI_DEBUG) console.log('uiscan', JSON.stringify(r).slice(0, 300));
    if (r.ok) {
      const items = (r.items || []).slice(0, 3).map((x) => {
        const ref = 'ui:' + x.sig;
        const base = { ref, companionId: 'ui', who: 'Cindy', kind: x.kind, exp: process.platform !== 'win32' };
        return x.kind === 'question'
          ? { ...base, questions: [{ question: String(x.question || '').slice(0, 300), header: String(x.header || '').slice(0, 30), multiSelect: false, options: (x.options || []).slice(0, 8).map((o) => ({ label: String(o.label || '').slice(0, 80), description: String(o.description || '').slice(0, 160) })) }] }
          : { ...base, title: String(x.title || '').slice(0, 120), tool: String(x.title || '').slice(0, 120), body: String(x.body || '').slice(0, 1500), allowHere: true };
      });
      if (items.length) {
        if (JSON.stringify(items) !== JSON.stringify(askUi)) { askUi = items; uiMap.clear(); for (const x of r.items || []) uiMap.set('ui:' + x.sig, x); pushAsk(); }
      } else if (askUi.length && !askUi.every((i) => i.stale)) {
        // 扫不到卡片，但 Cindy 仍在“等你”：多半是切到了别的项目 / 对话，或 Cindy 被最小化 / 切到了桌面。卡片先留着，标注“不在当前画面”。
        askUi = askUi.map((i) => ({ ...i, stale: true })); pushAsk();
      }
    }
  } finally { uiBusy = false; }
}
setInterval(() => uiTick(false), 900);
async function uiAnswer(p) {
  const x = uiMap.get(p.ref); if (!x) return { ok: false, error: i18n.t('这条请求已经不在了。') };
  if (p.open) { await uiCall({ cmd: 'focus' }); return { ok: true }; }
  const a = p.answer || {}; let steps = [];
  if (x.kind === 'permission') steps = [{ target: a.decision === 'allow' ? 'allow' : 'deny' }];
  else if (x.kind === 'question') steps = ((a.answers && a.answers[0] && a.answers[0].choices) || []).map((l) => ({ target: 'option', label: l }));
  if (!steps.length) return { ok: false, error: i18n.t('没有选择。') };
  for (const s of steps) {
    const r = await uiCall({ cmd: 'click', sig: x.sig, ...s });
    if (!r.ok) {
      if (r.error === 'changed') { await uiCall({ cmd: 'focus' }); return { ok: false, error: i18n.t('这条请求现在不在 Cindy 的当前画面。已帮你打开 Cindy，请切回那个项目 / 对话，再点一次。') }; }
      return { ok: false, error: i18n.t('没点到 Cindy 里的按钮，请回 Cindy 处理。') };
    }
  }
  askUi = askUi.filter((i) => i.ref !== p.ref); pushAsk(); setTimeout(() => uiTick(true), 700);
  return { ok: true };
}
ipcMain.handle('ask:answer', async (_e, p) => {            // 桌宠上的回答 -> 项目里的卡片（界面桥）或转给 Cindy 插件（再交给伙伴）
  if (p && typeof p.ref === 'string' && uiMap.has(p.ref)) return uiAnswer(p);
  try {
    const r = await fetch((cfg.relayUrl || 'http://127.0.0.1:47832').replace(/\/+$/, '') + '/answer', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Desk-Pet': '1' }, body: JSON.stringify(p || {}), signal: AbortSignal.timeout(4000) });
    return { ok: r.ok };
  } catch (e) { return { ok: false, error: i18n.t('没连上 Cindy 插件（请保持 Cindy 的“桌宠”页面打开）') }; }
});
ipcMain.handle('ask:get', () => askItems);
function startServer() {
  if (server) { try { server.close(); } catch {} server = null; }
  server = http.createServer((req, res) => {
    const reply = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    if (req.method === 'GET' && req.url === '/ping') return reply(200, { ok: true, role: activeRole().name, roleId: cfg.activeRole, outfit: cfg.outfit, userName: cfg.userName, at: cfg.sharedAt || 0, mood: cfg.state.mood, energy: cfg.state.energy, agent: agentSnap.state, media: mediaState.kind, mediaBpm: mediaState.bpm || 0, mediaReal: !!mediaState.real, visible: !!(win && win.isVisible()) });
    if (req.method === 'GET' && req.url === '/agent') return reply(200, { ok: true, ...agentSnap });
    if (req.method === 'GET' && (req.url === '/' || req.url === '/api')) return reply(200, {
      ok: true, name: 'Cindy 桌宠本地接口', version: app.getVersion(), auth: cfg.notifyToken ? 'X-Token 头或请求体 token' : '无',
      endpoints: {
        'GET /ping': i18n.t('在线状态、心情、精力、服装'),
        'POST /say': '{text, mood: talk|happy|shy|comfort|cheer}',
        'POST /event': '{type: task_done|task_failed, title, source}',
        'POST /action': '{name: sit|stretch|hug|lie|cheer|drink|music|video}',
        'POST /media': i18n.t('{kind: music|video|none} 手动告知正在听歌/看视频（用于其他播放器或测试；自动感应开启时会被下一次变化覆盖）'),
        'POST /outfit': '{id: default|hoodie|gothic|pajama}',
        'POST /dock': '{side: top|bottom|left|right|none}',
        'POST /ask': i18n.t('{items:[{ref,companionId,who,kind,questions|body,allowHere}]} 伙伴的提问/确认气泡（来自 Cindy 插件）'),
        'POST /show · /hide': i18n.t('显示 / 隐藏桌宠'),
        'POST /state': '{outfit, role, userName, at} 设置同步（供 Cindy 插件使用）',
        'POST /agent': i18n.t('{state: idle|working|thinking|waiting-approval|waiting-input|done|error, source} 让桌宠跟着 AI 的工作状态动'),
        'GET /agent': i18n.t('当前工作状态与用量快照')
      },
      mcp: i18n.t('安装目录 resources/integrations/deskpet-mcp.cjs（stdio MCP，Claude Code / Codex / Cursor 可直接用）'),
      cli: i18n.t('安装目录 resources/integrations/deskpet-cli.cjs')
    });
    if (req.method !== 'POST') return reply(404, { ok: false });
    let body = '';
    req.on('data', c => { body += c; if (body.length > 60000) req.destroy(); });
    req.on('end', () => {
      let j; try { j = JSON.parse(body || '{}'); } catch { return reply(400, { ok: false, error: 'bad json' }); }
      if (cfg.notifyToken && (j.token !== cfg.notifyToken && req.headers['x-token'] !== cfg.notifyToken)) return reply(401, { ok: false, error: 'bad token' });
      let text = j.text, mood = j.mood || 'talk';
      if (req.url === '/event') {
        const t = j.title ? `「${String(j.title).slice(0, 40)}」` : i18n.t('任务');
        const src = j.source ? String(j.source).slice(0, 20) + '：' : '';
        if (j.type === 'task_failed') { text = `${src}${t}${i18n.t('好像失败了……别急，我陪你看看。')}`; mood = 'comfort'; }
        else { text = `${src}${t}${i18n.t('做完啦！辛苦了～')}`; mood = 'cheer'; }
      } else if (req.url === '/action') {
        if (!ACTIONS.some(a => a.id === j.name)) return reply(400, { ok: false, error: 'unknown action' });
        toPet('menu:action', 'action_quiet', j.name); return reply(200, { ok: true });
      } else if (req.url === '/media') {
        const k = j.kind === 'music' || j.kind === 'video' ? j.kind : null;
        setMedia(k, true); return reply(200, { ok: true, kind: k });
      } else if (req.url === '/act') {                         // 来自 Cindy 页面的动作同步（不再回传）
        if (!['action', 'rua', 'sleep', 'wake'].includes(j.kind)) return reply(400, { ok: false, error: 'bad kind' });
        toPet('act:remote', { kind: j.kind, name: String(j.name || '').slice(0, 20) }); return reply(200, { ok: true });
      } else if (req.url === '/outfit') {
        if (!OUTFITS.some(o => o.id === j.id)) return reply(400, { ok: false, error: 'unknown outfit' });
        cfg.outfit = j.id; touchShared('local'); toPet('menu:action', 'outfit', j.id); return reply(200, { ok: true });
      } else if (req.url === '/dock') {
        const side = j.side === 'none' || j.side === null ? null : j.side;
        if (side !== null && !['top', 'bottom', 'left', 'right'].includes(side)) return reply(400, { ok: false, error: 'unknown side' });
        if (win && !win.isVisible()) showPet();
        toPet('menu:action', 'dock', side); return reply(200, { ok: true });
      } else if (req.url === '/agent') {                      // 工作状态：来自 Cindy 插件，或 Claude Code / Codex 等其他 AI 的钩子
        const STATES = ['idle', 'working', 'thinking', 'waiting-approval', 'waiting-input', 'done', 'error'];
        if (!STATES.includes(j.state)) return reply(400, { ok: false, error: i18n.t('state 必须是 ') + STATES.join(' | ') });
        const external = j.source && j.source !== 'cindy';
        agentSnap = external ? { ...agentSnap, state: j.state, source: String(j.source).slice(0, 24), since: Date.now(), at: Date.now() }
                             : { ...j, source: 'cindy', at: Date.now() };
        // 不再因为 AI 开始工作而让隐藏的桌宠突然出现（需要的话用“显示桌宠”或跟随 Cindy）
        broadcast('agent:update', agentSnap); updateTray();
        return reply(200, { ok: true });
      } else if (req.url === '/ask') {                        // 来自 Cindy 插件：伙伴的提问 / 确认（桌宠上弹出，可直接作答）
        askPlugin = (Array.isArray(j.items) ? j.items : []).filter((i) => i && i.companionId !== 'ui' && !String(i.ref || '').startsWith('ui:')).slice(0, 3);
        pushAsk();
        return reply(200, { ok: true, count: askPlugin.length });
      } else if (req.url === '/state') {                      // 来自 Cindy 插件页面的设置同步
        const at = +j.at || Date.now();
        if (at < (cfg.sharedAt || 0)) return reply(200, { ok: true, ignored: true });
        let changed = false;
        if (j.outfit && OUTFITS.some(o => o.id === j.outfit) && j.outfit !== cfg.outfit) { cfg.outfit = j.outfit; toPet('menu:action', 'outfit_quiet', j.outfit); changed = true; }
        if (j.role && cfg.roles.some(r => r.id === j.role) && j.role !== cfg.activeRole) { cfg.activeRole = j.role; toPet('menu:action', 'role_quiet', j.role); changed = true; }
        if (typeof j.userName === 'string' && j.userName.trim() && j.userName !== cfg.userName) { cfg.userName = j.userName.trim().slice(0, 20); changed = true; }
        cfg.sharedAt = at; saveConfig(); if (changed) broadcast('config:changed', cfg);
        return reply(200, { ok: true });
      } else if (req.url === '/show') { showPet(); return reply(200, { ok: true });
      } else if (req.url === '/hide') { hidePet(true); return reply(200, { ok: true });
      } else if (req.url !== '/say') return reply(404, { ok: false });
      if (!text) return reply(400, { ok: false, error: 'text required' });
      if (win && !win.isVisible() && !cfg.followCindy) showPet();
      toPet('pet:say', { text: String(text).slice(0, 200), mood });
      reply(200, { ok: true });
    });
  });
  server.on('error', e => console.error('notify server:', e.message));
  server.listen(cfg.notifyPort || 47831, '127.0.0.1');
}

// ---------- 系统链接 cindy-pet://show | hide | panel/mood | say?text=... ----------
function handleUrl(u) {
  try {
    const url = new URL(u); const cmd = (url.hostname || url.pathname.replace(/^\/+/, '')).toLowerCase();
    if (cmd === 'show') showPet();
    else if (cmd === 'hide') hidePet(true);
    else if (cmd === 'panel') openPanel(url.pathname.replace(/^\/+/, '') || 'status');
    else if (cmd === 'say') { showPet(); toPet('pet:say', { text: (url.searchParams.get('text') || '').slice(0, 200), mood: url.searchParams.get('mood') || 'talk' }); }
  } catch {}
}
if (app.isPackaged) app.setAsDefaultProtocolClient(PROTOCOL);
else if (process.defaultApp && process.argv.length >= 2) app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [path.resolve(process.argv[1])]);
app.on('open-url', (e, url) => { e.preventDefault(); if (app.isReady()) handleUrl(url); else app.once('ready', () => setTimeout(() => handleUrl(url), 1500)); });   // macOS：系统链接通过 open-url 事件传入

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', (_e, argv) => {
    const u = argv.find(a => a.startsWith(PROTOCOL + '://'));
    if (u) handleUrl(u); else showPet();
  });
  app.whenReady().then(() => {
    if (process.platform === 'darwin' && app.dock) app.dock.hide();          // macOS：不在 Dock 里显示图标，只留菜单栏图标
    loadConfig();
    session.defaultSession.setDisplayMediaRequestHandler((_req, callback) => {      // 只给“系统声音”，页面拿到后立刻丢掉画面轨道
      desktopCapturer.getSources({ types: ['screen'] }).then((src) => callback({ video: src[0], audio: 'loopback' })).catch(() => callback({}));
    });
    createWindow(); createTray(); startServer(); applyFollow(); applyMediaSense(); controlLoopback();
    // 启动 15 秒后自动检查一次更新；离线/网络慢时静默失败，不打扰
    if (cfg.autoUpdateCheck !== false) setTimeout(() => { if (!updateBusy) checkUpdate(false); }, 15000);
    const u = process.argv.find(a => a.startsWith(PROTOCOL + '://')); if (u) setTimeout(() => handleUrl(u), 1500);
  });
}
app.on('window-all-closed', (e) => { if (!quitting) e.preventDefault?.(); });
app.on('before-quit', () => { plog('[before-quit]'); quitting = true; uiStop(); if (mediaWatcher) { mediaWatcher.stop(); mediaWatcher = null; } });
