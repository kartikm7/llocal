import { ComponentProps, useRef } from 'react'
import { Card } from './Card'
import Markdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { Code } from './Code'
import { Accordion } from './Accordion'
import { customTagValidator, formatCustomBlock } from '@renderer/utils/utils'
import { BreadCrumb } from './BreadCrumb'
import { BsGlobeCentralSouthAsia } from 'react-icons/bs'
import { Table } from './Table'
import { CopyButton } from './CopyButton'
import { TextToSpeech } from '@renderer/components/Chat/Messages/TextToSpeech'
import { Branch } from '@renderer/components/Chat/Messages/Branch'

interface Message extends ComponentProps<'div'> {
  message: string
  stream?: boolean
  index?: number
}

export const AiMessage = ({
  message,
  stream,
  index = 0,
  ...props
}: Message): React.ReactElement => {
  // TODO: Expand this to support multiple custom tags, at the moment it only supports <think></think>

  // this is crucial, since during streaming we need to see the custom tag irrespective.
  // the validation, invalidate's it which is technically correct, but UX wise incorrect.
  let validation = true // optimistic validation
  if (!stream) {
    validation = customTagValidator(message, 'think')
    if (validation) message = formatCustomBlock(message, 'think')
  }

  return (
    <div className="group space-y-2 transition-all">
      <Card className="w-fit p-0 px-2" variant="noBackground" {...props}>
        <Markdown
          className="markdown"
          rehypePlugins={validation ? [rehypeRaw] : []}
          remarkPlugins={[remarkGfm]}
          components={{
            // @ts-ignore because
            think: (data) => {
              return data.children?.constructor == Array ? (
                <Accordion
                  title={
                    <span className="opacity-60">
                      {stream ? 'Thinking' : 'Chain of thought'}
                    </span>
                  }
                  content={data.children}
                  loading={stream}
                  initialOpen={stream}
                  contentClassName="opacity-60"
                />
              ) : (
                <></>
              )
            },
            a: (props) => {
              return (
                <a href={props.href} className="" target="_blank" rel="noreferrer">
                  <BreadCrumb className="inline-block w-1/6 max-w-fit truncate">
                    <BsGlobeCentralSouthAsia className="mr-1 inline-flex" />
                    {props.children}
                  </BreadCrumb>
                </a>
              )
            },
            table: (props) => {
              return <Table {...props} />
            },
            code(props) {
              const myRef = useRef<SyntaxHighlighter>(null)
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { children, className, node, ...rest } = props

              const match = /language-(\w+)/.exec(className || '')
              return match ? (
                <Code language={match[1]} ref={myRef} {...rest}>
                  {String(children).replace(/\n$/, '')}
                </Code>
              ) : (
                <code className={className + ' text-wrap'} {...rest}>
                  {children}
                </code>
              )
            }
          }}
        >
          {message}
        </Markdown>
      </Card>
      <div className="mx-2 flex gap-2 opacity-0 group-hover:animate-fadeIn group-hover:opacity-100">
        <CopyButton className="opacity-75" text={message} />
        <TextToSpeech className="opacity-75" text={message} />
        <Branch index={index} />
      </div>
    </div>
  )
}

export const UserMessage = ({ message, ...props }: Message): React.ReactElement => {
  return (
    <div className="group flex flex-col space-y-2 self-end transition-all">
      <Card className="w-full whitespace-pre-line bg-opacity-10 dark:bg-opacity-10" {...props}>
        <p className="break-words">{message}</p>
      </Card>
      <div className="mx-5 flex gap-2 self-end opacity-0 group-hover:animate-fadeIn group-hover:opacity-100">
        <CopyButton className="opacity-75" text={message} />
      </div>
    </div>
  )
}