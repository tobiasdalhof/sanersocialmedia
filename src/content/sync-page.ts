import type { SiteSettings } from '~/settings'
import type { ModificationKey, RegisteredSite } from '~/sites'
import { checkSnoozed } from '~/settings'
import { getSiteModifications } from '~/sites'
import { mute } from '~/utils'
import { createWidget, ensureCss, removeInjectedElements } from './modification-dom'

const activeModifications = new Map<ModificationKey, AbortController>()

export async function syncPage(site: RegisteredSite, url: URL, siteSettings: SiteSettings) {
  const snoozed = await checkSnoozed()

  for (const { key, modification } of getSiteModifications(site)) {
    const { enabled, keepEnabledWhenSnoozed } = siteSettings.modifications[modification.id]
    if (
      !siteSettings.enabled ||
      !enabled ||
      (snoozed && !keepEnabledWhenSnoozed) ||
      !modification.matches(url)
    ) {
      activeModifications.get(key)?.abort()
      activeModifications.delete(key)
      removeInjectedElements(key)
      continue
    }

    if (modification.css !== undefined) {
      ensureCss(key, modification.css)
    }

    const controller = activeModifications.get(key) ?? new AbortController()
    activeModifications.set(key, controller)
    const { signal } = controller

    void modification.update?.({
      createWidget: target => (signal.aborted ? undefined : createWidget(key, target)),
      muteMedia: target => {
        if (!signal.aborted) {
          mute(target)
        }
      },
    })
  }
}
