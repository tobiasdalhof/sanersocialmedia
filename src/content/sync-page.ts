import type { SiteSettings } from '~/settings'
import type { ModificationKey, RegisteredSite } from '~/sites'
import { getModificationMode } from '~/settings'
import { getSiteModificationEntries } from '~/sites'
import {
  ensureModificationCss,
  insertQuoteWidget,
  removeModificationElements,
} from './modification-dom'

const activeModifications = new Map<ModificationKey, AbortController>()

export function syncSiteModifications(
  site: RegisteredSite,
  url: URL,
  siteSettings: SiteSettings,
  snoozed: boolean,
) {
  for (const { key, modification } of getSiteModificationEntries(site)) {
    const mode = getModificationMode(siteSettings.modifications[modification.id])
    if (
      !siteSettings.enabled ||
      mode === 'off' ||
      (snoozed && mode !== 'always') ||
      !modification.matches(url)
    ) {
      activeModifications.get(key)?.abort()
      activeModifications.delete(key)
      removeModificationElements(key)
      continue
    }

    if (modification.css !== undefined) {
      ensureModificationCss(key, modification.css)
    }

    const controller = activeModifications.get(key) ?? new AbortController()
    activeModifications.set(key, controller)
    const { signal } = controller

    void modification.update?.({
      insertQuoteWidget: (selector, options) => insertQuoteWidget(key, signal, selector, options),
    })
  }
}
