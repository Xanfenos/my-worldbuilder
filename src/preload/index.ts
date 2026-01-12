import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Renderer (React) için özel API'ler
const api = {
  minimize: (): void => ipcRenderer.send('minimize-window'),
  maximize: (): void => ipcRenderer.send('maximize-window'),
  close: (): void => ipcRenderer.send('close-window')
}

// API'leri ana dünyaya (Window objesine) maruz bırak
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api) // Burası çok önemli!
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (types in dts)
  window.electron = electronAPI
  // @ts-ignore (types in dts)
  window.api = api
}