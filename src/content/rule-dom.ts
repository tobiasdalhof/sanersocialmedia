import type { RuleKey } from '~/sites'
import type { QuoteWidgetOptions } from '~/sites/site'
import { hasDarkBackground } from './background-color'
import { getRandomQuote } from './quotes'

const ruleIdAttribute = 'data-site-rule-id'

// Each rule activation has its own signal, even across repeated page syncs.
const quoteWidgets = new WeakMap<AbortSignal, HTMLElement>()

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

function createQuoteWidget(id: RuleKey): HTMLElement {
  const randomQuote = getRandomQuote()
  const widget = document.createElement('div')
  widget.setAttribute(ruleIdAttribute, id)
  widget.setAttribute('data-sanersocialmedia-widget', '')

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

function mountQuoteWidget(
  widget: HTMLElement,
  target: HTMLElement,
  { placement, muteMedia }: QuoteWidgetOptions,
) {
  if (muteMedia) {
    muteAndPauseMedia(target)
  }

  const darkBackground = hasDarkBackground(target)
  widget.toggleAttribute('data-is-dark', darkBackground)
  widget.toggleAttribute('data-is-light', !darkBackground)

  const inPlace =
    (placement === 'append' && widget.parentElement === target) ||
    (placement === 'before' && target.previousElementSibling === widget) ||
    (placement === 'after' && target.nextElementSibling === widget)

  if (!inPlace) {
    target[placement](widget)
  }
}

function watchQuoteWidget(
  widget: HTMLElement,
  signal: AbortSignal,
  selector: string,
  options: QuoteWidgetOptions,
) {
  const observer = new MutationObserver(() => {
    if (widget.isConnected) {
      return
    }

    // Release the old feed even if its replacement hasn't appeared yet.
    widget.remove()
    const target = document.querySelector<HTMLElement>(selector)
    if (target) {
      mountQuoteWidget(widget, target, options)
    }
  })
  observer.observe(document, { childList: true, subtree: true })
  signal.addEventListener('abort', () => observer.disconnect(), { once: true })
}

export async function insertQuoteWidget(
  id: RuleKey,
  signal: AbortSignal,
  selector: string,
  options: QuoteWidgetOptions,
) {
  const target = await waitForElement(selector)
  if (!target?.isConnected || signal.aborted) {
    return
  }

  let widget = quoteWidgets.get(signal)
  if (!widget) {
    widget = createQuoteWidget(id)
    Object.assign(widget.style, options.style)
    quoteWidgets.set(signal, widget)
    watchQuoteWidget(widget, signal, selector, options)
  }

  mountQuoteWidget(widget, target, options)
}
