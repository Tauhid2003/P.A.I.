const { app, BrowserWindow, ipcMain, shell, clipboard } = require('electron');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0b0d14',
    icon: path.join(__dirname, 'assets', 'app_icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.webContents.session.setPermissionCheckHandler(() => true);
  mainWindow.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => callback(true));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Window Controls
ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

// Native Clipboard Writer (Guaranteed 100% reliable copy)
ipcMain.on('copy-text', (event, text) => {
  if (text !== undefined && text !== null) {
    clipboard.writeText(text);
  }
});

// External URL Opener
ipcMain.on('open-external', (event, url) => {
  if (url) shell.openExternal(url);
});

// Hardware Telemetry & System Specs Handler
ipcMain.handle('get-system-specs', async () => {
  const totalRamGB = (os.totalmem() / (1024 * 1024 * 1024)).toFixed(1);
  const freeRamGB = (os.freemem() / (1024 * 1024 * 1024)).toFixed(1);
  const cpuModel = os.cpus()[0]?.model.trim() || 'Generic CPU';
  const cpuCores = os.cpus().length;

  return new Promise((resolve) => {
    exec('powershell -Command "Get-CimInstance Win32_VideoController | Select-Object Name, AdapterRAM"', (err, stdout) => {
      let gpus = [];
      if (!err && stdout) {
        const lines = stdout.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('Name') && !l.startsWith('----'));
        lines.forEach(line => {
          const parts = line.split(/\s{2,}/);
          if (parts.length >= 1) {
            const name = parts[0];
            const ramBytes = parseInt(parts[1]) || 0;
            const vramMB = Math.round(ramBytes / (1024 * 1024));
            gpus.push({ name, vramMB });
          }
        });
      }
      resolve({ totalRamGB, freeRamGB, cpuModel, cpuCores, gpus });
    });
  });
});

// Native Ollama Auto-Launcher
ipcMain.handle('start-ollama-server', async () => {
  return new Promise((resolve) => {
    // Attempt 1: Run 'ollama list' via CLI (starts Ollama background daemon on Windows)
    exec('ollama list', (err) => {
      if (!err) {
        return resolve({ success: true });
      }
      // Attempt 2: Direct launch of Ollama executable if path exists
      const ollamaExe = path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Ollama', 'ollama app.exe');
      exec(`"${ollamaExe}"`, (err2) => {
        resolve({ success: !err2 });
      });
    });
  });
});

// Native Fast Ollama Model Fetcher
ipcMain.handle('fetch-ollama-models', async (event, hostUrl) => {
  let targetHost = hostUrl || 'http://127.0.0.1:11434';
  if (targetHost.includes('localhost')) {
    targetHost = targetHost.replace('localhost', '127.0.0.1');
  }

  return new Promise((resolve) => {
    const http = require('http');
    let url;
    try {
      url = new URL(`${targetHost}/api/tags`);
    } catch (e) {
      url = new URL('http://127.0.0.1:11434/api/tags');
    }
    
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ success: true, models: parsed.models || [] });
        } catch (e) {
          resolve({ success: false, error: e.message });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ success: false, error: err.message });
    });

    req.setTimeout(3500, () => {
      req.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
