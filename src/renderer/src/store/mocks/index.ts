import { listModels } from '@renderer/hooks/useOllama'
import { atom } from 'jotai'
import type { UIMessage } from 'ai'

// llocal stores the AI SDK UIMessage shape, the content lives in `parts`
export type Message = UIMessage<any, never>

export interface fileContext {
  path: string,
  fileName: string
}

interface getVectorDb {
  path: string,
  fileName: string
}


export const messages: Message[] = [
  {
    id: 'mock-user-1',
    role: 'user',
    parts: [{ type: 'text', text: 'why is the sky blue?' }]
  },
  {
    id: 'mock-assistant-1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'due to rayleigh scattering.' }]
  },
  {
    id: 'mock-user-2',
    role: 'user',
    parts: [{ type: 'text', text: 'how is that different than mie scattering?' }]
  }
]

export const chatAtom = atom<Message[]>([]) // Current Chat
export const selectedChatIndexAtom = atom<string>('') // Selected Chat
export const streamingAtom = atom<string>('') // Handling Streaming
export const stopGeneratingAtom = atom<boolean>(false) // Handling the option to stop generating
export const imageAttatchmentAtom = atom<string>('') // Storing the base64 image
export const experimentalSearchAtom = atom<boolean>(false) // Toggle for websearch
export const fileContextAtom = atom<fileContext[]>([]) // For storing the current file for RAG
export const knowledgeBaseAtom = atom<getVectorDb[]>([]) // For storing the list of vector db's
export const modelListAtom = atom<listModels[]>(JSON.parse(localStorage.getItem('modelList') || '[]') as listModels[]) // Storing List of Models in Local Storage
export const settingsToggleAtom = atom<boolean>(false)
export const isOllamaInstalledAtom = atom<boolean>(false)
export const fileDropAtom = atom<boolean>(false)
export const titleUpdateAtom = atom<number>(0)

// User Preferences
const url = new URL('/src/assets/themes/galaxia.svg', import.meta.url).href
export const backgroundImageAtom = atom<string>(localStorage.getItem('bg') ?? url)
export const prefModelAtom = atom<string>(localStorage.getItem('prefModel') ?? '')
export const baseUrlAtom = atom<string>(localStorage.getItem('baseUrl') ?? 'http://localhost:11434') // The ollama instance llocal talks to
export const apiKeyAtom = atom<string>(localStorage.getItem('apiKey') ?? '') // Optional key for the endpoint above
export const transparencyModeAtom = atom<boolean>(String(localStorage.getItem('transparencyMode')) === 'true')
export const languageAtom = atom<string>("") // this is more of just a notifier, and the default value does not matter since the re-render happens on change
