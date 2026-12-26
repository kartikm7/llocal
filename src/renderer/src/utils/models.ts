import { createOpenAICompatible } from '@ai-sdk/openai-compatible'

// llocal talks to an ollama instance, which exposes an OpenAI compatible
// endpoint under /v1
export const DEFAULT_OLLAMA_HOST = 'http://localhost:11434'

/**
 * Normalises a user supplied base url into the host the ollama client expects,
 * i.e. without a trailing slash and without the OpenAI compatible `/v1` suffix.
 * Tolerates `http://host:port`, `http://host:port/` and `http://host:port/v1`
 * */
export function ollamaHost(baseUrl?: string): string {
  const host = (baseUrl || DEFAULT_OLLAMA_HOST).trim().replace(/\/+$/, '')
  return host.replace(/\/v1$/, '')
}

/**
 * Returns a provider factory, call it with a model id to get a model instance.
 * const llm = createModel('llama3', 'http://localhost:11434', 'my-key'); llm('llama3')
 * */
export function createModel(selectedModel?: string, baseUrl?: string, apiKey?: string) {
  return createOpenAICompatible({
    name: selectedModel || 'ollama',
    // the base url is used as given, no `/v1` is appended
    baseURL: ollamaHost(baseUrl),
    // ollama ignores the key, but the provider requires one to be present
    apiKey: apiKey || 'ollama',
    includeUsage: true
  })
}
