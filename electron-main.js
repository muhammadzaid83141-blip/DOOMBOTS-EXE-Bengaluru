const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { spawn, execFile } = require('child_process');

let mainWindow = null;
let aiProcess = null;
let localServer = null;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function resolveAIDirectorPath() {
  if (app.isPackaged) {
    const packagedPath = path.join(process.resourcesPath, 'ai_director.py');
    return fs.existsSync(packagedPath) ? packagedPath : null;
  }
  const candidates = [
    path.join(__dirname, 'ai_director.py'),
    path.join(__dirname, '..', 'ai_director.py'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function startOpenVINOBackend() {
  if (aiProcess) return;
  try {
    const scriptPath = resolveAIDirectorPath();
    if (!scriptPath) return;

    const launch = (cmd, args = []) => {
      try {
        const child = spawn(cmd, [...args, scriptPath], {
          cwd: path.dirname(scriptPath),
          windowsHide: true,
          stdio: 'ignore',
        });
        child.on('error', () => {
          if (aiProcess === child) aiProcess = null;
          if (cmd === 'python' && process.platform === 'win32') {
            launch('py', ['-3']);
          }
        });
        child.on('exit', () => {
          if (aiProcess === child) aiProcess = null;
        });
        aiProcess = child;
      } catch {
        aiProcess = null;
      }
    };

    launch('python');
  } catch {
    aiProcess = null;
  }
}

function stopOpenVINOBackend() {
  if (!aiProcess) return;
  const proc = aiProcess;
  aiProcess = null;
  try {
    if (process.platform === 'win32' && proc.pid) {
      execFile('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { windowsHide: true }, () => {});
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // Process already exited cleanly
  }
}

function startStaticAppServer() {
  return new Promise((resolve, reject) => {
    const appRoot = app.getAppPath();
    const server = http.createServer((req, res) => {
      try {
        const rawUrl = (req.url || '/').split('?')[0];
        let relPath = decodeURIComponent(rawUrl);
        if (relPath === '/' || relPath === '') relPath = '/index.html';
        if (relPath === '/favicon.ico') {
          res.writeHead(204);
          res.end();
          return;
        }
        const safeRel = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
        const fullPath = path.join(appRoot, safeRel);
        if (!fullPath.startsWith(appRoot)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        const serveFile = (targetPath) => {
          fs.readFile(targetPath, (err, data) => {
            if (err) {
              const jsmPrefix = `node_modules${path.sep}three${path.sep}examples${path.sep}jsm${path.sep}`;
              if (app.isPackaged && safeRel.startsWith(jsmPrefix) && targetPath === fullPath) {
                const addonRel = safeRel.slice(jsmPrefix.length);
                const fallbackPath = path.join(process.resourcesPath, 'three-addons', addonRel);
                if (fallbackPath.startsWith(path.join(process.resourcesPath, 'three-addons'))) {
                  serveFile(fallbackPath);
                  return;
                }
              }
              console.error(`[HTTP_404] ${rawUrl} -> ${targetPath} (${err.code || err.message})`);
              res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
              res.end(`Not found: ${safeRel}`);
              return;
            }
            const ext = path.extname(targetPath).toLowerCase();
            const mime = MIME_TYPES[ext] || 'application/octet-stream';
            res.writeHead(200, {
              'Content-Type': mime,
              'Cache-Control': 'no-store',
            });
            res.end(data);
          });
        };
        serveFile(fullPath);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(String(err));
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      localServer = server;
      resolve(addr.port);
    });
  });
}

function stopStaticAppServer() {
  if (!localServer) return;
  try {
    localServer.close();
  } catch {
    // Ignore close error
  }
  localServer = null;
}

function createMainWindow(port) {
  Menu.setApplicationMenu(null);

  const isSmokeTest = process.env.DOOMBOTS_SMOKE_TEST === '1';

  mainWindow = new BrowserWindow({
    title: 'DOOMBOTS.EXE // BENGALURU OPEN WORLD',
    width: 1280,
    height: 800,
    fullscreen: !isSmokeTest,
    autoHideMenuBar: true,
    backgroundColor: '#090d16',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) mainWindow.show();
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || !mainWindow) return;
    if (input.key === 'F11') {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
      return;
    }
    if (input.key === 'Escape' && mainWindow.isFullScreen()) {
      // Allow Escape to release fullscreen cleanly while still forwarding Escape to Dashboard toggle
      mainWindow.setFullScreen(false);
    }
  });

  if (isSmokeTest) {
    const consoleErrors = [];
    mainWindow.webContents.on('console-message', (event, legacyLevel, legacyMsg) => {
      const lvl = event && typeof event.level !== 'undefined' ? event.level : legacyLevel;
      const msg = event && typeof event.message !== 'undefined' ? event.message : legacyMsg;
      const src = event && event.sourceId ? ` (${event.sourceId}:${event.lineNumber})` : '';
      if (lvl === 'error' || lvl >= 3) {
        consoleErrors.push(`[${lvl}] ${msg}${src}`);
      }
    });
    mainWindow.webContents.on('did-fail-load', (_e, code, desc, url) => {
      console.error(`[SMOKE_FAIL_LOAD] ${code} ${desc} ${url}`);
    });
    mainWindow.webContents.once('did-finish-load', async () => {
      try {
        await new Promise((r) => setTimeout(r, 3800));
        await mainWindow.webContents.executeJavaScript(`
          (() => {
            const btn = document.querySelector('.btn-level-play, .level-card button, #btn-close-settings');
            if (btn) btn.click();
          })()
        `);
        await new Promise((r) => setTimeout(r, 2500));
        const check = await mainWindow.webContents.executeJavaScript(`
          (() => {
            const errEl = document.getElementById('runtime-error-banner');
            const loadEl = document.getElementById('loading-overlay');
            const statusEl = document.getElementById('loading-status');
            const dash = document.getElementById('settings-modal');
            const fps = document.getElementById('fps-badge');
            const canvas = document.getElementById('webgl-canvas');
            const exitBtn = document.getElementById('btn-exit-quick');
            const dashExitBtn = document.getElementById('btn-dash-exit');
            return {
              ready: Boolean(window.__DOOMBOTS_READY),
              runtimeErrVisible: errEl ? getComputedStyle(errEl).display !== 'none' : false,
              runtimeErrText: errEl ? errEl.textContent : '',
              loadingHidden: loadEl ? loadEl.classList.contains('hidden') : false,
              loadingText: statusEl ? statusEl.textContent : '',
              dashboardOpen: dash ? !dash.classList.contains('hidden') : false,
              fpsText: fps ? fps.textContent : '',
              canvasW: canvas ? canvas.width : 0,
              canvasH: canvas ? canvas.height : 0,
              hasQuitAPI: Boolean(window.electronAPI && typeof window.electronAPI.quitGame === 'function'),
              hasExitButtons: Boolean(exitBtn && dashExitBtn),
            };
          })()
        `);
        const img = await mainWindow.webContents.capturePage();
        const outImg = process.env.DOOMBOTS_SMOKE_SHOT;
        if (outImg) {
          fs.writeFileSync(outImg, img.toPNG());
        }
        console.log('[SMOKE_RESULT]', JSON.stringify({ ...check, consoleErrors }));
        app.exit(check.ready && !check.runtimeErrVisible && consoleErrors.length === 0 ? 0 : 1);
      } catch (err) {
        console.error('[SMOKE_ERR]', err);
        app.exit(1);
      }
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    stopOpenVINOBackend();
    stopStaticAppServer();
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}/index.html`);
}

ipcMain.handle('quit-game', () => {
  stopOpenVINOBackend();
  stopStaticAppServer();
  app.quit();
});

ipcMain.handle('toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('exit-fullscreen', () => {
  if (!mainWindow) return false;
  if (mainWindow.isFullScreen()) mainWindow.setFullScreen(false);
  return false;
});

app.whenReady().then(async () => {
  startOpenVINOBackend();
  const port = await startStaticAppServer();
  createMainWindow(port);

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const nextPort = localServer ? localServer.address().port : await startStaticAppServer();
      createMainWindow(nextPort);
    }
  });
});

app.on('before-quit', () => {
  stopOpenVINOBackend();
  stopStaticAppServer();
});

app.on('window-all-closed', () => {
  stopOpenVINOBackend();
  stopStaticAppServer();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
