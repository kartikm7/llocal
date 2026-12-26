import { Card } from '@renderer/ui/Card'
import { ComponentProps, useEffect, useState } from 'react'
import { twMerge } from 'tailwind-merge'
import { getDbReturn, useDb } from '@renderer/hooks/useDb'
import { useAtom, useAtomValue } from 'jotai'
import { selectedChatIndexAtom, streamingAtom, titleUpdateAtom } from '@renderer/store/mocks'
import { ChatMenu } from './ChatMenu/ChatMenu'
import { messageText } from '@renderer/utils/utils'

export const ChatList = ({ className, ...props }: ComponentProps<'div'>): React.ReactElement => {
  const { getMessageList } = useDb()
  const [selectedChatIndex, setSelectedChatIndex] = useAtom(selectedChatIndexAtom)
  const [chatList, setChatList] = useState<getDbReturn[]>([])
  const [stream] = useAtom(streamingAtom)
  const titleUpdate = useAtomValue(titleUpdateAtom)

  useEffect(() => {
    async function getList(): Promise<void> {
      const response = await getMessageList()
      setChatList(response)
    }
    getList()
  }, [selectedChatIndex, titleUpdate])

  async function handleClick(date: string): Promise<void> {
    // const response = await updateDate(date);
    // This is because if there's text streaming the user should not be able to switch chats
    if (!stream) setSelectedChatIndex(date)
  }

  return (
    <div className={twMerge('flex flex-col gap-2 overflow-auto', className)} {...props}>
      {chatList.map((val) => {
        return (
          <Card
            key={val.date}
            onClick={() => handleClick(val.date)}
            className={`group relative cursor-pointer ${selectedChatIndex === val.date ? 'opacity-100' : 'opacity-50'} ${stream && 'cursor-default'} transition-opacity hover:opacity-100`}
          >
            <ChatMenu
              date={val.date}
              className="absolute right-5 top-1/2 z-10 my-auto -translate-y-1/2 transform"
            />
            <h1 className={'group-hover:fade line-clamp-1'}>
              {val.title || messageText(val.chat[0])}
            </h1>
          </Card>
        )
      })}
    </div>
  )
}
