import { useDb } from '@renderer/hooks/useDb'
import { selectedChatIndexAtom } from '@renderer/store/mocks'
import { useAtom } from 'jotai'
import React, { ComponentProps, useEffect, useRef, type ReactNode } from 'react'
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
import { PiBrain, PiTerminal } from 'react-icons/pi'

// pick a type icon for a part; extend this map to cover more families
function iconForPart(part: UIMessagePart<UIDataTypes, UITools>): ReactNode {
  if (part.type === 'reasoning') return <PiBrain />
  if (part.type.includes('tool')) return <PiTerminal />
  return undefined
}

// a part is "in flight" while its own state is still streaming
function partLoading(part: UIMessagePart<UIDataTypes, UITools>): boolean {
  if (part.type === 'reasoning') return part.state === 'streaming'
  if (isToolUIPart(part)) {
    return part.state === 'input-streaming' || part.state === 'input-available'
  }
  return false
}

// JSON.stringify can throw on cyclic structures; fall back to a plain string
function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

// tool accordions show the tool's input in the title; the tool name is dimmed, the input full opacity
function toolTitle(title: string, part: UIMessagePart<UIDataTypes, UITools>): ReactNode {
  if (!isToolUIPart(part) || part.input == null) {
    return <span className="opacity-60">{title}</span>
  }
  return (
    <>
      <span className="opacity-60">{title}</span> {safeStringify(part.input)}
    </>
  )
}

// tool accordions show the output (or error text) in the content
function toolOutput(part: UIMessagePart<UIDataTypes, UITools>): string {
  if (!isToolUIPart(part)) return ''
  if (part.state === 'output-error') return part.errorText
  if (part.output == null) return ''
  return typeof part.output === 'string' ? part.output : safeStringify(part.output)
}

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
      className={twMerge('mb-5 flex w-full flex-col gap-2 overflow-y-auto md:max-w-3xl', className)}
      {...props}
    >
      {messages.map((message, index) => (
        <MessageFactory
          key={message.id}
          message={message}
          index={index}
          streaming={pending && message === lastMessage}
        />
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

// policy A: step-start parts are boundaries the runtime emits, they don't split the thinking run,
// so they are skipped entirely and reasoning/tool adjacency decides the grouping
function groupParts(parts: UIMessage['parts']): { trace: boolean; parts: UIMessage['parts'] }[] {
  const runs: { trace: boolean; parts: UIMessage['parts'] }[] = []

  for (const part of parts) {
    if (part.type === 'step-start') continue

    const trace = part.type === 'reasoning' || part.type.includes('tool')
    const last = runs.at(-1)
    if (last?.trace === trace) {
      last.parts.push(part)
    } else {
      runs.push({ trace: trace, parts: [part] })
    }
  }

  return runs
}

// this just renders based on the matching Message part type
function MessageFactory({
  message,
  index,
  streaming
}: {
  message: UIMessage
  index: number
  streaming: boolean
}): React.ReactElement {
  const isUser = message.role === 'user'
  // the thinking phase is over once answer text exists; running = live stream, no text yet
  const answering = message.parts.some((part) => part.type === 'text')
  const running = streaming && !answering

  return (
    <>
      {groupParts(message.parts).map(({ trace, parts }, idx) => {
        if (trace) {
          const count = parts.length
          const unit = count === 1 ? 'step' : 'steps'
          const title =
            count === 1 && parts[0].type === 'reasoning' ? (
              <span className="opacity-60">{running ? 'Thinking' : 'Thought'}</span>
            ) : (
              <>
                <span className="opacity-60">{running ? 'Running' : 'Ran'} </span>
                {count} {unit}
              </>
            )

          return (
            <Accordion key={idx} title={title} running={running} loading={running}>
              {parts.map((part, idx) => {
                return (
                  <Accordion
                    key={idx}
                    title={toolTitle(part.type, part)}
                    icon={iconForPart(part)}
                    loading={partLoading(part)}
                    content={part.type === 'reasoning' ? part.text : toolOutput(part)}
                    contentClassName={part.type === 'reasoning' ? 'opacity-60' : 'opacity-60'}
                  />
                )
              })}
            </Accordion>
          )
        }
        return parts.map((part, idx) => {
          return (
            <PartFactory
              key={idx}
              part={part}
              isUser={isUser}
              index={index}
              streaming={streaming}
            />
          )
        })
      })}
    </>
  )
}

function PartFactory({
  part,
  isUser,
  index,
  streaming
}: {
  part: UIMessagePart<UIDataTypes, UITools>
  isUser: boolean
  index: number
  streaming: boolean
}): React.ReactElement | null {
  if (isToolUIPart(part)) {
    // Forcing function name incase title is missing
    let functionName = part.type.split('-')[1] || ''
    functionName = functionName.charAt(0).toUpperCase() + functionName.slice(1)
    return (
      <Accordion
        title={toolTitle(part.title || functionName, part)}
        icon={<PiTerminal />}
        content={toolOutput(part)}
        loading={part.state == 'input-streaming' || part.state == 'input-available'}
      />
    )
  }
  switch (part.type) {
    case 'reasoning':
      return (
        <Accordion
          title={
            <span className="opacity-60">
              {part.state === 'streaming' ? 'Thinking' : 'Chain of thought'}
            </span>
          }
          icon={<PiBrain />}
          content={part.text}
          loading={part.state === 'streaming'}
          initialOpen={part.state === 'streaming'}
          contentClassName="opacity-60"
        />
      )
    case 'text':
      return isUser ? (
        <UserMessage message={part.text} />
      ) : (
        <AiMessage index={index} message={part.text} stream={streaming} />
      )
    default:
      return null
  }
}