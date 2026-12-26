import { db } from '@renderer/utils/db'
import { Message, selectedChatIndexAtom, titleUpdateAtom } from '../store/mocks'
import { useAtom, useSetAtom } from 'jotai'
import { toast } from 'sonner';
import { t } from '@renderer/utils/utils';

export interface getDbReturn {
  date: string;
  title: string;
  chat: Message[];
}

type useDbReturn = {
  addChat: (messages: Message[], force?: boolean) => Promise<string>
  getMessageList: () => Promise<getDbReturn[]>
  getChat: (date?: string) => Promise<Message[]>
  updateDate: (date: string) => Promise<string>
  updateTitle: (date: string, title: string) => Promise<void>
  deleteChat: (date: string) => Promise<void>
}

/**
 * Chats stored before the UIMessage migration only carry { role, content },
 * normalizing them on read keeps the old chats usable.
 * The id is derived from the position in the array instead of being random, so
 * it stays stable across reads (React keys, LLM prompts) and can never collide
 * with the generateId() ids used for new messages.
 * */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeChat(chat: any): Message[] {
  if (!Array.isArray(chat)) return []
  return chat.map((message, index) => {
    if (Array.isArray(message?.parts)) return message as Message
    const role = message?.role === 'assistant' ? 'assistant' : 'user'
    return {
      id: message?.id ?? `legacy-${index}-${role}`,
      role,
      parts: [{ type: 'text', text: String(message?.content ?? '') }]
    } as Message
  })
}


export function useDb(): useDbReturn {
  const [selectedChatIndex, setSelectedChatIndex] = useAtom(selectedChatIndexAtom)
  const setTitleUpdate = useSetAtom(titleUpdateAtom)

  /* Force is to throw an error, so we can force fully add a new chat.
   * God bless coding, it so much fun
   * */
  const addChat = async (messages: Message[], force = false, title = ""): Promise<string> => {
    try {
      if (force) throw new Error("Forcefully add a new chat")
      const response = await db
        .collection('chat')
        .doc({ date: selectedChatIndex })
        .set({
          date: selectedChatIndex,
          title: title,
          chat: messages
        })
        .then((chat) => console.log('AddChat: ', chat))
      return response
    } catch (error) {
      const currentDate = new Date()
      const isoDateString = currentDate.toISOString()
      const response = await db
        .collection('chat')
        .add({
          date: isoDateString,
          title: title,
          chat: messages
        })
        .then((chat) => console.log('AddChat: ', chat))
      setSelectedChatIndex(isoDateString)
      return response
    }
  }

  const getChat = async (date = ""): Promise<Message[]> => {
    const response: getDbReturn = await db.collection('chat').doc({ date: date || selectedChatIndex }).get()
    return normalizeChat(response?.chat)
  }

  const deleteChat = async (date: string): Promise<void> => {
    try {
      await db.collection('chat').doc({ date: date }).delete()
      setSelectedChatIndex("") // this is incredibly important, because chat/chatlist state updates happen based on selectedChatIndex
      toast.success(t('The chat has been deleted'))
    } catch (error) {
      toast.error(t(`The chat could not be deleted due to the following error`) + `\n ${error}`)
    }
  }

  const getMessageList = async (): Promise<getDbReturn[]> => {
    const response = await db.collection('chat').orderBy('date').get()
    return response.reverse().map((chat: getDbReturn) => ({ ...chat, chat: normalizeChat(chat.chat) }))
  }

  const updateDate = async (date: string): Promise<string> => {
    const currentDate = new Date()
    const isoDateString = currentDate.toISOString()
    const response: getDbReturn = await db.collection('chat').doc({ date: date }).set({ date: isoDateString })
    return response.date
  }

  const updateTitle = async (date: string, title: string): Promise<void> => {
    try {
      await db.collection('chat').doc({ date: date }).update({ title: title })
      // TODO: honestly, I'm unsure if there's a better way to do the state update here
      setTitleUpdate(new Date().getTime())
    } catch (error) {
      toast.error(String(error))
    }
  }

  return { addChat, getMessageList, getChat, updateDate, updateTitle, deleteChat }
}
