import type { ModificationKey } from '~/sites'
import { getRandomQuote } from '~/quotes'
import { hasDarkBackground } from '~/utils'

const modificationIdAttribute = 'data-site-action-id'

export function ensureCss(id: ModificationKey, css: string) {
  if (document.querySelector(`style[${modificationIdAttribute}="${id}"]`)) {
    return
  }

  const style = document.createElement('style')
  style.appendChild(document.createTextNode(css))
  style.setAttribute(modificationIdAttribute, id)
  document.querySelector('head')!.appendChild(style)
}

export function removeInjectedElements(id: ModificationKey) {
  const elements = document.querySelectorAll(`[${modificationIdAttribute}="${id}"]`)
  elements.forEach(element => element.remove())
}

export function createWidget(id: ModificationKey, target: HTMLElement): HTMLElement | undefined {
  const foundWidget = target.parentElement?.querySelector(
    `[${modificationIdAttribute}="${id}"][data-sanersocialmedia-widget]`,
  )
  if (foundWidget) {
    return undefined
  }

  const randomQuote = getRandomQuote()
  const widget = document.createElement('div')
  widget.setAttribute(modificationIdAttribute, id)
  widget.setAttribute('data-sanersocialmedia-widget', '')
  if (hasDarkBackground(target)) {
    widget.setAttribute('data-is-dark', '')
  } else {
    widget.setAttribute('data-is-light', '')
  }

  const quote = document.createElement('div')
  quote.setAttribute('data-quote', '')

  const quoteText = document.createElement('div')
  quoteText.setAttribute('data-quote-text', '')
  quoteText.textContent = randomQuote.text

  const quoteAuthor = document.createElement('div')
  quoteAuthor.setAttribute('data-quote-author', '')
  quoteAuthor.textContent = `— ${randomQuote.author}`

  quote.appendChild(quoteText)
  quote.appendChild(quoteAuthor)
  widget.appendChild(quote)

  return widget
}
