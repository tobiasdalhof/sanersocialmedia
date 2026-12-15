import type { RuleMode } from '../settings'

export interface Site {
  id: string
  name: string
  logoSvg: string
  matches: (url: URL) => boolean
  rules: readonly SiteRule[]
}

export function defineSite<const T extends Site>({ rules, ...site }: T) {
  const siteRules: T['rules'] = rules
  const grouped = siteRules.some(rule => rule.group !== undefined)
  return { ...site, rules: [...siteRules, grayscaleRule(grouped)] as const }
}

function grayscaleRule(grouped: boolean) {
  return {
    id: 'grayscale',
    name: 'Apply grayscale filter',
    defaultMode: 'off',
    group: grouped ? 'Appearance' : undefined,
    matches: () => window.self === window.top,
    // Fullscreen elements and view transition snapshots can bypass the root filter.
    css: `
      :root,
      :fullscreen {
        filter: grayscale(100%) !important;
      }
      ::view-transition {
        filter: grayscale(100%) !important;
      }
    `,
  } as const satisfies SiteRule
}

export interface SiteRule {
  id: string
  name: string
  /** Defaults to 'on' until the user saves a preference. */
  defaultMode?: RuleMode
  /** Group all rules on a site or none. Flat lists can have three rules including grayscale. */
  group?: 'Feeds' | 'Video pages' | 'Shorts' | 'Navigation' | 'Sidebar' | 'Appearance'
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
