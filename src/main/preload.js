const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  dbOperation: (operation, data) => ipcRenderer.invoke('db-operation', operation, data),
  
  // Agent operations
  agentOperation: (agent, operation, data) => ipcRenderer.invoke('agent-operation', agent, operation, data),
  
  // File operations
  selectFile: () => ipcRenderer.invoke('select-file'),
  saveFile: (data) => ipcRenderer.invoke('save-file', data),
  
  // Window operations
  windowControl: (action) => ipcRenderer.invoke('window-control', action)
});
