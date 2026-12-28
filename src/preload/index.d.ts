import { ElectronAPI } from '@electron-toolkit/preload'

interface webSearchType {
  prompt: string
  sources: string
}

interface addKnowledgeType {
  // status: boolean
  path: string
  fileName: string
}

interface ragReturn {
  prompt: string
  sources: string
}

interface listModelsType {
  modelName: string
  modelParameters: string
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      checkingOllama: () => Promise<boolean>,
      checkingBinaries: () => Promise<boolean>,
      checkingBinarySize: () => Promise<boolean>,
      downloadingOllama: () => Promise<string>,
      installingOllama: () => Promise<boolean>,
      checkVersion: () => Promise<string>,
      checkPlatform: () => Promise<string>,
      listModels: (host: string, apiKey?: string) => Promise<listModelsType[]>,
      experimentalSearch: (searchQuery: string, links: string[]) => Promise<webSearchType>,
      addKnowledge: (file?: string) => Promise<addKnowledgeType>,
      similaritySearch: (selectedKnowledge: addKnowledgeType[], prompt: string) => Promise<ragReturn>,
      getVectorDbList: () => Promise<addKnowledgeType[]>,
      deleteVectorDb: (indexPath: string) => Promise<boolean>,
      translate: (key: string, options: object) => string,
      changeLanguage: (language: string) => Promise<boolean>,
      getLanguages: () => Promise<readonly string[]>,
      titleBar: (event: string) => void,
      setEndpoint: (host: string, apiKey?: string) => void,
      textToSpeech: (text: string) => Promise<ArrayBuffer>
    }
  }
}
