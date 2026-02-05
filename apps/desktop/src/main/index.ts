import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { getLocalIP, scanNetwork } from '@speedtest-gaming/core';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: true, // Only for demo, secure apps should avoid this
      contextIsolation: false // Only for demo
    },
  });

  // Load local web app or embedded file
  // For dev: load localhost:3000 (Next.js)
  // For prod: load index.html
  mainWindow.loadURL('http://localhost:3000');

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();
};

app.whenReady().then(() => {
  createWindow();

  // Handle Network Scan Requests from Renderer
  ipcMain.handle('get-local-ip', async () => {
     return getLocalIP();
  });

  ipcMain.handle('scan-network', async () => {
     return await scanNetwork();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
