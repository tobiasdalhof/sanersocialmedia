export interface Site {
  id: string
  name: string
  logoSvg: string
  matches: (url: URL) => boolean
  modifications: readonly SiteModification[]
}

export function defineSite<const T extends Site>(site: T): T {
  return site
}

export interface SiteModification {
  id: string
  name: string
  group?: string
  matches: (url: URL) => boolean
  /** Installed while the modification is active, before update runs. */
  css?: string
  update?: (context: ModificationContext) => void | Promise<void>
}

export interface QuoteWidgetOptions {
  placement: 'before' | 'after' | 'append'
  /** Mutes and pauses media within the target while the modification is active. */
  muteMedia?: boolean
  style?: Partial<CSSStyleDeclaration>
}

export interface ModificationContext {
  insertQuoteWidget: (selector: string, options: QuoteWidgetOptions) => Promise<void>
}
