const { app, BrowserWindow, session } = require('electron');
const path = require('path');

function createWindow() {
  // Enforce strict offline privacy: block external network requests except local file/dev
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url;
    const isLocal =
      url.startsWith('file://') ||
      url.startsWith('devtools://') ||
      url.startsWith('data:') ||
      url.startsWith('blob:') ||
      url.startsWith('http://localhost:') ||
      url.startsWith('http://127.0.0.1:');
    callback({ cancel: !isLocal });
  });

  const win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 400,
    minHeight: 640,
    backgroundColor: '#050507',
    title: 'PrismKit — Everything Local. Zero Cloud.',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
