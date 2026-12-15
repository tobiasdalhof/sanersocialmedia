import type { RuleMode } from '../settings'

export interface Site {
  id: string
  name: string
  logoSvg: string
  matches: (url: URL) => boolean
  rules: readonly SiteRule[]
}

export function defineSite<const T extends Site>(site: T): T {
  return site
}

export interface SiteRule {
  id: string
  name: string
  /** Defaults to 'on' until the user saves a preference. */
  defaultMode?: RuleMode
  /** Group all rules on a site or none. Keep one or two rules flat. */
  group?: 'Feeds' | 'Video pages' | 'Shorts' | 'Navigation' | 'Sidebar'
  matches: (url: URL) => boolean
  /** Installed while the rule is active, before updateDom runs. */
  css?: string
  updateDom?: (context: RuleContext) => void | Promise<void>
}

export interface QuoteWidgetOptions {
  placement: 'before' | 'after' | 'append'
  /** Mutes and pauses media within the target while the rule is active. */
  muteMedia?: boolean
}

export interface RuleContext {
  insertQuoteWidget: (selector: string, options: QuoteWidgetOptions) => Promise<void>
}
