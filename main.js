const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Keep a global reference of the window object
let mainWindow;
let hygDevServerUrl = 'https://localhost:8000'; // hyg dev server

// Enable live reload for Electron in development
const isDev = process.argv.includes('--dev');

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false // Allow loading from localhost with self-signed cert
    },
    // titleBarStyle: 'hiddenInset', // Removed to fix window dragging
    show: false // Don't show until ready
  });

  // Load hyg from dev server or production build
  if (isDev) {
    // In development, load from hyg dev server
    mainWindow.loadURL(hygDevServerUrl);
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load built hyg files (would need to be copied to app)
    mainWindow.loadFile(path.join(__dirname, 'hyg-dist', 'index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Handle certificate errors for localhost dev server
  mainWindow.webContents.on('certificate-error', (event, url, error, certificate, callback) => {
    if (isDev && url.startsWith(hygDevServerUrl)) {
      // In dev mode, ignore certificate errors for localhost
      event.preventDefault();
      callback(true);
    } else {
      // In production, use default behavior
      callback(false);
    }
  });

  // Fix for fullscreen issues - force refresh of web contents after fullscreen changes
  mainWindow.on('enter-full-screen', () => {
    console.log('Entering fullscreen');
  });

  mainWindow.on('leave-full-screen', () => {
    console.log('Leaving fullscreen');
    // Force a refresh of the renderer to fix mouse event issues
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        // Try to restore focus and trigger a repaint
        mainWindow.blur();
        mainWindow.focus();
        mainWindow.webContents.focus();

        // Send a synthetic mouse event to wake up event handling
        mainWindow.webContents.sendInputEvent({
          type: 'mouseMove',
          x: 100,
          y: 100
        });

        // If you still have issues, uncomment this line to force reload:
        // mainWindow.webContents.reload();
      }
    }, 200);
  });

  // Emitted when the window is closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Handle IPC communication with Haywire backend
ipcMain.handle('haywire:connect', async (event, options) => {
  // TODO: Connect to Haywire backend
  console.log('Connecting to Haywire:', options);
  return { success: true, message: 'Connected to Haywire' };
});

ipcMain.handle('haywire:readMemory', async (event, address, size) => {
  // TODO: Read memory from Haywire
  console.log(`Reading ${size} bytes from address ${address}`);
  return { data: new Uint8Array(size) };
});

// App event handlers
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Handle protocol for production builds
app.on('ready', () => {
  // Register custom protocol for loading local resources in production
  const { protocol } = require('electron');
  protocol.interceptFileProtocol('file', (request, callback) => {
    const url = request.url.substr(7); // Remove 'file://' prefix
    callback({ path: path.normalize(`${__dirname}/${url}`) });
  });
});