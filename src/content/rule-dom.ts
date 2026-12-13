import type { RuleKey } from '~/sites'
import type { QuoteWidgetOptions } from '~/sites/site'
import { hasDarkBackground } from './background-color'
import { getRandomQuote } from './quotes'

const ruleIdAttribute = 'data-site-rule-id'

// Each rule activation has its own signal, even across repeated page syncs.
const quoteWidgets = new WeakMap<AbortSignal, HTMLElement>()
const pendingWidgets = new WeakSet<AbortSignal>()

export function ensureRuleCss(id: RuleKey, css: string) {
  if (document.querySelector(`style[${ruleIdAttribute}="${id}"]`)) {
    return
  }

  const style = document.createElement('style')
  style.appendChild(document.createTextNode(css))
  style.setAttribute(ruleIdAttribute, id)
  document.head.appendChild(style)
}

export function removeRuleElements(id: RuleKey) {
  const elements = document.querySelectorAll(`[${ruleIdAttribute}="${id}"]`)
  elements.forEach(element => element.remove())
}

function createQuoteWidget(id: RuleKey): HTMLElement {
  const { text, author } = getRandomQuote()
  const widget = document.createElement('figure')
  widget.setAttribute(ruleIdAttribute, id)
  widget.setAttribute('data-sanersocialmedia-widget', '')

  const quote = document.createElement('blockquote')
  quote.textContent = text

  const caption = document.createElement('figcaption')
  caption.textContent = author

  widget.append(quote, caption)

  return widget
}

function waitForElement(selector: string, signal: AbortSignal): Promise<HTMLElement | null> {
  return new Promise(resolve => {
    const element = document.querySelector<HTMLElement>(selector)
    if (element) {
      return resolve(element)
    }

    function finish(target: HTMLElement | null) {
      globalThis.clearTimeout(timeoutId)
      observer.disconnect()
      signal.removeEventListener('abort', cancel)
      resolve(target)
    }

    const cancel = () => finish(null)
    const observer = new MutationObserver(() => {
      const element = document.querySelector<HTMLElement>(selector)
      if (element) {
        finish(element)
      }
    })

    observer.observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    const timeoutId = globalThis.setTimeout(cancel, 1000)
    signal.addEventListener('abort', cancel, { once: true })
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
  if (signal.aborted || pendingWidgets.has(signal)) {
    return
  }
  pendingWidgets.add(signal)
  const target = await waitForElement(selector, signal).finally(() => pendingWidgets.delete(signal))
  if (!target?.isConnected || signal.aborted) {
    return
  }

  let widget = quoteWidgets.get(signal)
  if (!widget) {
    widget = createQuoteWidget(id)
    quoteWidgets.set(signal, widget)
    watchQuoteWidget(widget, signal, selector, options)
  }

  mountQuoteWidget(widget, target, options)
}
