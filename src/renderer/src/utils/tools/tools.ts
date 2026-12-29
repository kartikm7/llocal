import { tool } from 'ai'
import { getDefaultStore } from 'jotai'
import { z } from 'zod/v4'
import { fileContextAtom } from '@renderer/store/mocks'

/**
 * Reuses llocal's existing web search (main process -> google-sr + embeddings),
 * exposed to the renderer through the experimentalSearch IPC.
 * */
export const WebFetchTool = tool({
  title: 'WebFetch',
  description:
    'Fetch and read the contents of a specific web page from a known URL, returns the page text as context along with its source. Use this when you already know the exact URL to visit; use GoogleSearch instead when you need to search the web for information by a query',
  inputSchema: z.object({
    url: z.string().describe('The url of the page to fetch')
  }),
  execute: async ({ url }) => {
    return await window.api.webSearch(url)
  }
})

export const GoogleSearchTool = tool({
  title: 'GoogleSearch',
  description:
    'Search the web for a query using Google, returns the most relevant results as context along with their sources. Use this when you need to find information on the web by a search query; use WebFetch instead when you already know the exact URL of the page to read',
  inputSchema: z.object({
    query: z.string().describe('The search query to look up on the web')
  }),
  execute: async ({ query }) => {
    return await window.api.googleSearch(query)
  }
})

/**
 * Reuses llocal's existing knowledge base (main process -> faiss + embeddings),
 * exposed to the renderer through the similaritySearch IPC. The files the user
 * has loaded live in fileContextAtom, so the model only supplies the query.
 * */
export const KnowledgeBaseTool = tool({
  title: 'KnowledgeBase',
  description:
    'Search the files the user added to their knowledge base, returns the most relevant excerpts as context along with their sources',
  inputSchema: z.object({
    query: z.string().describe('The query to look up in the knowledge base')
  }),
  execute: async ({ query }) => {
    const knowledge = getDefaultStore().get(fileContextAtom)
    if (knowledge.length === 0) {
      return 'No knowledge base is loaded, tell the user to add a file to the knowledge base first'
    }
    const response = await window.api.similaritySearch(knowledge, query)
    return `${response.prompt}\n${response.sources}`
  }
})

export const getTools = () => ({
  WebFetchTool,
  GoogleSearchTool,
  KnowledgeBaseTool
})