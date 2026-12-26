import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useEffect, useMemo } from 'react'
import { DirectChatTransport, stepCountIs, ToolLoopAgent, type ToolSet, type UIMessage } from 'ai'
import { useChat, type UseChatHelpers } from '@ai-sdk/react'
import { apiKeyAtom, baseUrlAtom, prefModelAtom, streamingAtom } from '@renderer/store/mocks'
import { createModel } from '@renderer/utils/models'
import { getTools } from '@renderer/utils/tools/tools'
import { systemPrompt } from '@renderer/utils/prompts'
import { finalizeMessage } from '@renderer/utils/utils'
import { useDb } from './useDb'

export const DEFAULT_AGENT_STEP_COUNT = 10

export type UseLLM = UseChatHelpers<UIMessage<any, never>>

export const useLlm = (): UseLLM => {
  const [modelName] = useAtom(prefModelAtom)
  const baseUrl = useAtomValue(baseUrlAtom)
  const apiKey = useAtomValue(apiKeyAtom)
  const { addChat } = useDb()
  const setStream = useSetAtom(streamingAtom)

  const llm = useMemo(() => createModel(modelName, baseUrl, apiKey), [modelName, baseUrl, apiKey])
  const tools = useMemo(() => getTools(), [])

  // no model selected yet -> keep the app usable, error only when a message is sent
  const transport = useMemo(
    () =>
      modelName
        ? new DirectChatTransport({
            agent: new ToolLoopAgent({
              model: llm(modelName),
              instructions: systemPrompt,
              tools: tools as ToolSet,
              stopWhen: [stepCountIs(DEFAULT_AGENT_STEP_COUNT)]
            })
          })
        : {
            sendMessages: async () => {
              throw new Error('No model selected (choose a model in settings)')
            },
            reconnectToStream: async () => null
          },
    [llm, modelName, tools]
  )

  const res = useChat({
    transport,
    onFinish: ({ message, messages }) => {
      // useChat keeps a snapshot of the assistant message in `messages`; swap in the live one.
      // If it never landed (abort / error), append instead of replacing.
      const last = messages[messages.length - 1]
      // The SDK does not resolve part states on abort — write() early-returns once the signal is
      // aborted, so parts keep 'streaming' / 'input-streaming'. Settle them before persisting so
      // an interrupted message does not render as permanently streaming after a reload.
      const finalized = finalizeMessage(message)
      addChat(
        last?.id === message.id ? [...messages.slice(0, -1), finalized] : [...messages, finalized]
      )
    }
  })

  // the rest of the app (chat list, new chat) only cares whether we are streaming
  useEffect(() => {
    setStream(res.status === 'streaming' || res.status === 'submitted' ? 'streaming' : '')
  }, [res.status])

  return { ...res }
}
