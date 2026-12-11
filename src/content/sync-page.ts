import type { SiteSettings } from '~/settings'
import type { RuleKey, RegisteredSite } from '~/sites'
import { getRuleMode } from '~/settings'
import { getSiteRuleEntries } from '~/sites'
import { ensureRuleCss, insertQuoteWidget, removeRuleElements } from './rule-dom'

const activeRules = new Map<RuleKey, AbortController>()

export function syncSiteRules(
  site: RegisteredSite,
  url: URL,
  siteSettings: SiteSettings,
  paused: boolean,
) {
  for (const { key, rule } of getSiteRuleEntries(site)) {
    const mode = getRuleMode(siteSettings.rules[rule.id])
    const enabled = siteSettings.enabled && mode !== 'off' && (!paused || mode === 'always')

    if (!enabled || !rule.matches(url)) {
      activeRules.get(key)?.abort()
      activeRules.delete(key)
      removeRuleElements(key)
      continue
    }

    if (rule.css !== undefined) {
      ensureRuleCss(key, rule.css)
    }

    const controller = activeRules.get(key) ?? new AbortController()
    activeRules.set(key, controller)
    const { signal } = controller

    void rule.updateDom?.({
      insertQuoteWidget: (selector, options) => insertQuoteWidget(key, signal, selector, options),
    })
  }
}
