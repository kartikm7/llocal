import { apiKeyAtom, backgroundImageAtom, baseUrlAtom, modelListAtom, prefModelAtom, transparencyModeAtom, } from '@renderer/store/mocks'
import { useSetAtom } from 'jotai'
import { listModels } from './useOllama'
import { providerHost } from '@renderer/utils/models'
import { setOllamaHost } from '@renderer/utils/ollama'
interface useLocalReturn {
  setBackground: (pref: string) => void
  setModelChoice: (pref: string) => void
  setList: (list: listModels[]) => void
  setTransparency: (pref: boolean) => void
  setBaseUrl: (pref: string) => void
  setApiKey: (pref: string) => void
}
export const useLocal = (): useLocalReturn => {
  const setBackgroundImage = useSetAtom(backgroundImageAtom)
  const setPrefModel = useSetAtom(prefModelAtom)
  const setModelList = useSetAtom(modelListAtom)
  const setTransparencyMode = useSetAtom(transparencyModeAtom)
  const setBaseUrlAtom = useSetAtom(baseUrlAtom)
  const setApiKeyAtom = useSetAtom(apiKeyAtom)

  const setBackground = (pref: string): void => {
    if (pref == 'none') {
      localStorage.setItem('bg', pref)
      setBackgroundImage(pref)
    } else {
      const url = new URL(`/src/assets/themes/${pref}.svg`, import.meta.url).href
      localStorage.setItem('bg', url)
      setBackgroundImage(url)
    }
    localStorage.setItem('settingsState', pref)
  }


  /*
   * Deprecated
   * */
  // const setMode = (pref: string): void => {
  //   localStorage.setItem('darkMode', `${pref}`)
  //   setDarkMode(pref)
  // }

  const setModelChoice = (pref: string): void => {
    // the embed model should not be set as model choice
    if (pref?.includes('all-minilm')) return
    localStorage.setItem('prefModel', pref)
    setPrefModel(pref)
  }

  const setList = (list: listModels[]): void => {
    setModelList(list)
    localStorage.setItem('modelList', JSON.stringify(list))
  }

  const setTransparency = (pref: boolean): void => {
    localStorage.setItem('transparencyMode', String(pref))
    setTransparencyMode(pref)
  }

  const setBaseUrl = (pref: string): void => {
    localStorage.setItem('baseUrl', pref)
    setBaseUrlAtom(pref)
    // the ollama client used for listing/pulling/deleting models follows the same endpoint
    setOllamaHost(providerHost(pref))
    // the provider endpoint keeps a `/v1` suffix, since a provider's base url may end in `/v1`
    window.api.setEndpoint(providerHost(pref), localStorage.getItem('apiKey') ?? '')
  }

  const setApiKey = (pref: string): void => {
    localStorage.setItem('apiKey', pref)
    setApiKeyAtom(pref)
    window.api.setEndpoint(providerHost(localStorage.getItem('baseUrl') ?? undefined), pref)
  }

  return { setBackground, setModelChoice, setList, setTransparency, setBaseUrl, setApiKey }
}
