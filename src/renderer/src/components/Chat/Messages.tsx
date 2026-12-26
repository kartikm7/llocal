import { useDb } from '@renderer/hooks/useDb'
import { selectedChatIndexAtom } from '@renderer/store/mocks'
import { useAtom } from 'jotai'
import React, { ComponentProps, useEffect, useRef } from 'react'
import { twMerge } from 'tailwind-merge'
import 'react-loading-skeleton/dist/skeleton.css'
import Skeleton from 'react-loading-skeleton'
import { AiMessage, UserMessage } from '@renderer/ui/Message'
import { Accordion } from '@renderer/ui/Accordion'
import { Card } from '@renderer/ui/Card'
import { useTheme } from '@renderer/ui/ThemeProvider'
import { useChatContext } from '@renderer/hooks/useChatContext'
import {
  isToolUIPart,
  type UIDataTypes,
  type UIMessage,
  type UIMessagePart,
  type UITools
} from 'ai'

export const Messages = ({ className, ...props }: ComponentProps<'div'>): React.ReactElement => {
  const { messages, setMessages, status } = useChatContext()
  const { theme } = useTheme()
  const [selectedChatIndex] = useAtom(selectedChatIndexAtom)
  const { getChat } = useDb()
  const scrollRef = useRef<HTMLDivElement>(null)
  const pending = status == 'submitted' || status == 'streaming'
  const lastMessage = messages[messages.length - 1]

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    // Update the chat, based on selectedChatIndex
    async function getApi(): Promise<void> {
      const response = await getChat()
      setMessages(response)
    }
    if (selectedChatIndex) {
      getApi()
    } else {
      setMessages([]) // this required because when the chat is deleted then the state also must clear
    }
  }, [selectedChatIndex])

  return (
    <div
      className={twMerge('flex flex-col gap-2 w-full md:max-w-3xl mb-5 overflow-y-auto', className)}
      {...props}
    >
      {messages.map((message, index) => (
        <MessageFactory key={message.id} message={message} index={index} />
      ))}
      {pending && lastMessage?.role == 'user' && (
        <Card className="w-4/5">
          <Skeleton
            className="opacity-50"
            baseColor={theme == 'dark' ? '#FFFFFF' : '#202020'}
            highlightColor={theme == 'dark' ? '#bfbfbf' : ' #b3b3b3'}
            borderRadius={5}
            count={4}
          />
        </Card>
      )}
      <div ref={scrollRef}></div>
    </div>
  )
}

// this just renders based on the matching Message part type
function MessageFactory({ message, index }: { message: UIMessage; index: number }): React.ReactElement {
  const isUser = message.role == 'user'
  return <>
    {message.parts.map((part, idx) => (
      <PartFactory key={idx} part={part} isUser={isUser} index={index} />
    ))}
  </>
}

function PartFactory({
  part,
  isUser,
  index
}: {
  part: UIMessagePart<UIDataTypes, UITools>
  isUser: boolean
  index: number
}): React.ReactElement | null {
  if (isToolUIPart(part)) {
    // Forcing function name incase title is missing
    let functionName = part.type.split('-')[1] || ''
    functionName = functionName.charAt(0).toUpperCase() + functionName.slice(1)
    return (
      <Accordion
        title={part.title || functionName}
        content={
          typeof part.output == 'string'
            ? part.output
            : JSON.stringify(part.output ?? part.input ?? '')
        }
        loading={part.state == 'input-streaming' || part.state == 'input-available'}
      />
    )
  }
  switch (part.type) {
    case 'reasoning':
      return (
        <Accordion
          title={part.state == 'streaming' ? 'Thinking' : 'Chain of thought'}
          content={part.text}
          loading={part.state == 'streaming'}
          initialOpen={part.state == 'streaming'}
        />
      )
    case 'text':
      return isUser ? (
        <UserMessage message={part.text} />
      ) : (
        <AiMessage index={index} message={part.text} stream={part.state == 'streaming'} />
      )
    default:
      return null
  }
}
