const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  copyText: (text) => ipcRenderer.send('copy-text', text),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  getSystemSpecs: () => ipcRenderer.invoke('get-system-specs'),
  fetchOllamaModels: (hostUrl) => ipcRenderer.invoke('fetch-ollama-models', hostUrl),
  startOllamaServer: () => ipcRenderer.invoke('start-ollama-server')
});
