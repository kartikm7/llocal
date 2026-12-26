import { createContext, type ReactNode } from 'react'
import { useLlm, type UseLLM } from '@renderer/hooks/useLlm'

export const ChatContext = createContext<UseLLM | null>(null)

interface ChatProviderProps {
  children: ReactNode
}

export const ChatProvider = ({ children }: ChatProviderProps): React.ReactElement => {
  const res = useLlm()
  return <ChatContext.Provider value={{ ...res }}>
    {children}
  </ChatContext.Provider>
}
