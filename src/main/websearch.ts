import {
  search,
  OrganicResult // Import the result types you need
} from 'google-sr'

export interface webSearchType {
  prompt: string
  sources: string
}

export async function webSearch(searchQuery: string) {
  // depcrecated this, since there are issues with the headers causing the search to break
  // initiating  the search
  // const searchResults = await DDG.search(searchQuery, {
  //   safeSearch: DDG.SafeSearchType.STRICT
  // });
  //
  // const results = searchResults.results

  const results = await search({
    query: searchQuery,
    // Specify the result types explicitly ([OrganicResult] is the default, but it is recommended to always specify the result type)
    resultTypes: [OrganicResult],
    // Optional: Customize the request using AxiosRequestConfig (e.g., enabling safe search)
    requestConfig: {
      params: {
        safe: 'active' // Enable "safe mode"
      }
    }
  })

  // Formatting the docs correctly for
  const docs = results.map((val) => {
    return {
      pageContent: JSON.stringify({ title: val.title, snippet: val.description }),
      metadata: { source: val.link, title: val.title }
    }
  })

  return docs
}
