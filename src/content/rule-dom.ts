import type { RuleKey } from '~/sites'
import type { QuoteWidgetOptions } from '~/sites/site'
import { hasDarkBackground } from './background-color'
import { getRandomQuote } from './quotes'

const ruleIdAttribute = 'data-site-rule-id'

export function ensureRuleCss(id: RuleKey, css: string) {
  if (document.querySelector(`style[${ruleIdAttribute}="${id}"]`)) {
    return
  }

  const style = document.createElement('style')
  style.appendChild(document.createTextNode(css))
  style.setAttribute(ruleIdAttribute, id)
  document.querySelector('head')!.appendChild(style)
}

export function removeRuleElements(id: RuleKey) {
  const elements = document.querySelectorAll(`[${ruleIdAttribute}="${id}"]`)
  elements.forEach(element => element.remove())
}

function createQuoteWidget(id: RuleKey, target: HTMLElement): HTMLElement | undefined {
  const foundWidget = target.parentElement?.querySelector(
    `[${ruleIdAttribute}="${id}"][data-sanersocialmedia-widget]`,
  )
  if (foundWidget) {
    return undefined
  }

  const randomQuote = getRandomQuote()
  const widget = document.createElement('div')
  widget.setAttribute(ruleIdAttribute, id)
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

function waitForElement(selector: string): Promise<HTMLElement | null> {
  return new Promise(resolve => {
    const element = document.querySelector<HTMLElement>(selector)
    if (element) {
      return resolve(element)
    }

    const observer = new MutationObserver(() => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element) {
        window.clearTimeout(timeoutId)
        observer.disconnect()
        resolve(element)
      }
    })

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    const timeoutId = window.setTimeout(() => {
      observer.disconnect()
      resolve(null)
    }, 1000)
  })
}

function muteAndPauseMedia(target: HTMLElement) {
  target.querySelectorAll<HTMLMediaElement>('video, audio').forEach(element => {
    element.muted = true
    element.pause()
  })
}

export async function insertQuoteWidget(
  id: RuleKey,
  signal: AbortSignal,
  selector: string,
  { placement, muteMedia, style }: QuoteWidgetOptions,
) {
  const target = await waitForElement(selector)
  if (!target || signal.aborted) {
    return
  }

  if (muteMedia) {
    muteAndPauseMedia(target)
  }

  const widget = createQuoteWidget(id, target)
  if (!widget) {
    return
  }

  Object.assign(widget.style, style)
  target[placement](widget)
}
