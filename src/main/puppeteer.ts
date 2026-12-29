import { loadWebsite } from '.'
import TurndownService from 'turndown'

export async function puppeteerSearch(url: string): Promise<string> {
  if (url.includes('github')) return 'Github is out of bounds, since they are blacklisting networks'
  const htmlContent = await loadWebsite(url)

  // initializing turndownService this is the html to markdown converter
  const turnDownService = new TurndownService()

  turnDownService.remove([
    'script',
    'style',
    'head',
    'noscript',
    'nav',
    'header',
    'footer',
    'form',
    'iframe',
    'template',
    'img',
    'video'
  ])

  // converting HTML to markdown
  const markdownContent = turnDownService.turndown(htmlContent)

  return markdownContent
}
