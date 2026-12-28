import { contextBridge, ipcRenderer } from 'electron'
// import { electronAPI } from '@electron-toolkit/preload'

interface webSearchType {
  prompt: string
  sources: string
}

// Custom APIs for renderer
const api = {
  checkingOllama: (): Promise<boolean> => ipcRenderer.invoke('checkingOllama'),
  checkingBinaries: (): Promise<boolean> => ipcRenderer.invoke('checkingBinaries'),
  checkingBinarySize: (): Promise<boolean> => ipcRenderer.invoke('checkingBinarySize'),
  downloadingOllama: (): Promise<string> => ipcRenderer.invoke('downloadingOllama'),
  installingOllama: (): Promise<boolean> => ipcRenderer.invoke('installingOllama'),
  checkVersion: (): Promise<string> => ipcRenderer.invoke('checkVersion'),
  checkPlatform: (): Promise<string> => ipcRenderer.invoke('checkPlatform'),
  listModels: (host: string, apiKey?: string): Promise<listModelsType[]> => ipcRenderer.invoke('listModels', host, apiKey),
  experimentalSearch: (searchQuery: string, links: string[]): Promise<webSearchType> => ipcRenderer.invoke('experimentalSearch', searchQuery, links),
  addKnowledge: (file?: string): Promise<addKnowledgeType> => ipcRenderer.invoke('addKnowledge', file),
  similaritySearch: (chosenVectorDbsPath: addKnowledgeType[], prompt: string): Promise<ragReturn> => ipcRenderer.invoke('similaritySearch', chosenVectorDbsPath, prompt),
  getVectorDbList: (): Promise<addKnowledgeType[]> => ipcRenderer.invoke('getVectorDbList'),
  deleteVectorDb: (indexPath: string): Promise<boolean> => ipcRenderer.invoke('deleteVectorDb', indexPath),
  translate: (key: string, options: object): string => ipcRenderer.sendSync('translate', key, options),
  changeLanguage: (language: string): Promise<boolean> => ipcRenderer.invoke('changeLanguage', language),
  getLanguages: (): Promise<readonly string[]> => ipcRenderer.invoke('getLanguages'),
  titleBar: (event: string): void => ipcRenderer.send('titleBar', event),
  setEndpoint: (host: string, apiKey?: string): void => ipcRenderer.send('setEndpoint', host, apiKey),
  textToSpeech: (text: string): Promise<ArrayBuffer> => ipcRenderer.invoke('textToSpeech', text)
}


// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (!process.contextIsolated) {
  throw new Error('contextIsolation must be enabled in the browserwindow')
}
try {
  // this does not work for some reason
  // contextBridge.exposeInMainWorld('electron', electronAPI)
  contextBridge.exposeInMainWorld('api', api)
} catch (error) {
  console.error(error)
}
