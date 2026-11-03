import { app, BrowserWindow, globalShortcut, ipcMain } from 'electron';
import path from 'path';

let win: BrowserWindow | null = null;
let listening = false;

function createWindow() {
  win = new BrowserWindow({
    width: 360,
    height: 360,
    transparent: true,
    frame: false,
    resizable: true,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
  if (process.env.NODE_ENV === 'development') {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  createWindow();

  globalShortcut.register('R', () => {
    listening = !listening;
    if (win && !win.isDestroyed()) {
      win.webContents.send('toggle-listening', listening);
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

ipcMain.on('set-ignore-mouse', (_e, ignore: boolean) => {
  if (win && !win.isDestroyed()) {
    win.setIgnoreMouseEvents(ignore, { forward: true });
  }
});
