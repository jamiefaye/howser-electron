const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('haywireAPI', {
  // Connect to Haywire backend
  connect: (options) => ipcRenderer.invoke('haywire:connect', options),

  // Memory operations
  readMemory: (address, size) => ipcRenderer.invoke('haywire:readMemory', address, size),

  // Process operations
  getProcessList: () => ipcRenderer.invoke('haywire:getProcessList'),
  attachToProcess: (pid) => ipcRenderer.invoke('haywire:attachToProcess', pid),

  // Beacon operations
  scanBeacons: () => ipcRenderer.invoke('haywire:scanBeacons'),
  readBeacon: (id) => ipcRenderer.invoke('haywire:readBeacon', id),

  // Event listeners
  onMemoryUpdate: (callback) => {
    ipcRenderer.on('memory-update', (event, data) => callback(data));
  },

  onProcessUpdate: (callback) => {
    ipcRenderer.on('process-update', (event, data) => callback(data));
  },

  // Remove listeners
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});

// Also expose Electron info for debugging
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
});