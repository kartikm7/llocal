import React, {
  ChangeEvent,
  ComponentProps,
  useState
  // useCallback
} from 'react'
import { twMerge } from 'tailwind-merge'
import { PiPaperPlaneRightFill, PiStopCircleBold } from 'react-icons/pi'
import { SubmitHandler, useForm } from 'react-hook-form'
import { TextArea } from '@renderer/ui/TextArea'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@renderer/ui/Button'
import { MoreButton } from './MoreButton'
import { ContextCard } from './ContextCard'
import { AutoComplete } from './AutoComplete'
import { useAtom, useAtomValue } from 'jotai'
import {
  fileContextAtom,
  fileDropAtom,
  knowledgeBaseAtom,
  type Message
} from '@renderer/store/mocks'
import ToolTip from '@renderer/ui/ToolTip'
import { t } from '@renderer/utils/utils'
import { useChatContext } from '@renderer/hooks/useChatContext'
import { generateId } from 'ai'

// Ensuring there is atleast one valid character, and no whitespaces this helps eradicate the white space as a message edge case
const FormFieldsSchema = z.object({
  prompt: z.string().trim().min(1)
})

// defining the form type as usual
type FormFieldsType = {
  prompt?: string
}

export const InputForm = ({ className, ...props }: ComponentProps<'form'>): React.ReactElement => {
  const { register, handleSubmit, reset } = useForm<FormFieldsType>({
    resolver: zodResolver(FormFieldsSchema)
  })
  const { sendMessage, status, stop } = useChatContext()
  const isLoading = status == 'streaming' || status == 'submitted'
  const [autoCompleteList, setAutoCompleteList] = useAtom(knowledgeBaseAtom)
  const context = useAtomValue(fileContextAtom)
  const [isAutoComplete, setIsAutoComplete] = useState(false)
  const fileDrop = useAtomValue(fileDropAtom)
  function handleClick(): void {
    stop()
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      handleSubmit(onSubmit)()
    }
  }

  const onSubmit: SubmitHandler<FormFieldsType> = async (data) => {
    reset()
    setAutoCompleteList([])
    await promptReq(data.prompt || '')
  }

  // the knowledge base is a tool the agent calls on its own, just like web search
  async function promptReq(prompt: string): Promise<void> {
    // TODO: Let's shift to better practices, this is too bifurcated at this point, most likely assistant-ui should fill these gaps in
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      parts: [{ type: 'text', text: prompt }]
    }
    sendMessage(userMessage)
  }

  async function handleChange(e: ChangeEvent<HTMLTextAreaElement>): Promise<void> {
    const input = e.target.value
    if (input.trim().startsWith('/')) {
      const list = await window.api.getVectorDbList()
      const typed = input.replace('/', '') // this is to get whatever the user has typed after the /
      setAutoCompleteList(list.filter((val) => val.fileName.includes(typed)))
      setIsAutoComplete(true)
    } else {
      setAutoCompleteList([]) // set it empty when it does not start with /
      setIsAutoComplete(false)
    }
  }
  // TODO: Fix the sources to have new lines working (\n)
  // const handleContext = useCallback(() => {
  //   let formattedText = ""
  //   for (let i = 0; i < context.length; i++) {
  //     formattedText += context[i].fileName + ",\n"
  //   }
  //   return formattedText
  // }, [context])
  //
  return (
    <div className="relative flex w-full flex-col md:max-w-[48rem]">
      {isAutoComplete && autoCompleteList.length > 0 && (
        <AutoComplete
          className="absolute -bottom-3 -translate-y-1/2 transform"
          list={autoCompleteList}
          reset={reset}
        />
      )}
      <ToolTip
        className="m-1 mr-5 h-full w-fit self-end"
        tooltip={
          context.length > 1 ? `${context.length} ${t('files')}` : `${context.length} ${t('file')}`
        }
      >
        <ContextCard className="" />
      </ToolTip>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={twMerge(`relative h-12 w-full`, className)}
        {...props}
      >
        <TextArea
          name="prompt"
          register={register}
          disabled={isLoading}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          variant={'chat'}
          className={`h-full w-full pl-10 pr-8 ${fileDrop && 'opacity-50 outline-dotted outline-2 hover:opacity-100'}`}
          placeholder={t('Enter your prompt')}
        />
        <MoreButton className="absolute left-2 top-1/2 -translate-y-1/2 transform text-2xl" />

        {isLoading ? (
          <Button
            type="reset"
            variant={'icon'}
            onClick={handleClick}
            className="absolute right-2 top-1/2 -translate-y-1/2 transform text-2xl"
          >
            <PiStopCircleBold />
          </Button>
        ) : (
          <Button
            type="submit"
            variant={'icon'}
            disabled={isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 transform text-2xl"
          >
            <PiPaperPlaneRightFill />
          </Button>
        )}
      </form>
    </div>
  )
}
