import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  onToggleListening: (cb: (listening: boolean) => void) => {
    ipcRenderer.on('toggle-listening', (_e, v) => cb(v));
  },
  setIgnoreMouse: (ignore: boolean) => ipcRenderer.send('set-ignore-mouse', ignore),
});
