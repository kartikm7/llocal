import { clsx, ClassValue } from "clsx"
import { createPortal } from "react-dom"
import { twMerge } from "tailwind-merge"
import { ReactNode, ReactPortal } from "react"
import { isToolUIPart, type UIMessage } from "ai"

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Adds a new line before the ending </customtag>
 * */
export function formatCustomBlock(message: string, tagName: string): string {
  const tag = `</${tagName}>`
  let response = ""
  if (!message.includes(tag)) response = message
  else {
    const position = message.indexOf(tag)
    response = message.slice(0, position) + "\n" + message.slice(position)
  }
  return response
}

/**
 * Checks whether or not both opening and closing tags exist.
 * Inherently the above two checks result in understanding whether the tag exists/is complete.
 * */
export function customTagValidator(message: string, tagName: string): boolean {
  let validator = false // validating flag initialized as false
  const tag = [`<${tagName}>`, `</${tagName}>`] // defining the opening and closing tag
  for (const type of tag) {
    validator = message.includes(type)
  }
  return validator
}

/**
 * A wrapper function over window.api.translate(key:string, options) => string;
 * just to reduce the overhead
 * */
export function t(key: string, options = {}): string {
  return window.api.translate(key, options)
}

/**
 * UIMessage keeps its content inside `parts`, this pulls out the plain text
 * */
export function messageText(message?: UIMessage): string {
  if (!message) return ''
  const texts: string[] = []
  for (const part of message.parts) {
    if (part.type === 'text') texts.push(part.text)
  }
  return texts.join('\n')
}

/**
 * Resolves any in-flight part state to a terminal one.
 *
 * The SDK does not settle part states when a stream is aborted: `write()`
 * early-returns once the signal is aborted, so text/reasoning parts keep
 * `state: 'streaming'` and tool parts keep `state: 'input-streaming'` /
 * `'input-available'`. Persisting those makes the message render as if it were
 * still streaming after a reload, so we settle them before saving.
 *
 * Parts that are already terminal are returned untouched (same reference), so a
 * normally completed message is a no-op. The input message is never mutated.
 * */
export function finalizeMessage<M extends UIMessage>(message: M): M {
  const parts = message.parts.map((part): UIMessage['parts'][number] => {
    if (part.type === 'text' || part.type === 'reasoning') {
      return part.state === 'streaming' ? { ...part, state: 'done' as const } : part
    }
    if (
      isToolUIPart(part) &&
      (part.state === 'input-streaming' || part.state === 'input-available')
    ) {
      // the tool never returned, so an error is the honest terminal state
      return {
        ...part,
        state: 'output-error' as const,
        errorText: 'interrupted',
        input: part.input
      }
    }
    return part
  })
  return { ...message, parts }
}


type Portal = (children: ReactNode, container?: Element | DocumentFragment, key?: string | null | undefined) => ReactPortal

/**
 * Helper with default values for container i.e the first <main> or fallsback to <body>
 * This is so fucking interesting, and just a basic helper, to smooth things out.
 * */
export const Portal: Portal = (children, container = document.getElementsByTagName("main")[0] ?? document.body, key = null) => {
  return createPortal(children, container, key)
}

