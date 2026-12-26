import { useContext } from 'react'
import { ChatContext } from '@renderer/providers/ChatProvider'
import type { UseLLM } from './useLlm'

export const useChatContext = (): UseLLM => {
  const chat = useContext(ChatContext)
  if (!chat) throw new Error('ChatContext should be called within the Provider!')
  return chat
}
