import type { RegisteredSite, SiteId } from './sites'
import { sites } from './sites'

interface ModificationSettings {
  enabled: boolean
  keepEnabledWhenSnoozed?: boolean
}

export type ModificationMode = 'off' | 'block' | 'always'

export interface SiteSettings {
  enabled: boolean
  modifications: Record<string, ModificationSettings>
}

export type SitesSettings = Record<SiteId, SiteSettings>
type StoredSitesSettings = Partial<Record<SiteId, Partial<SiteSettings>>>

interface StorageSettings {
  sites: StoredSitesSettings
  snoozeDurationMinutes: number
  /** Unix time in milliseconds, or 0 when not snoozed. */
  snoozeUntilMs: number
}

export async function getSettings<K extends keyof StorageSettings>(
  ...keys: K[]
): Promise<Pick<StorageSettings, K>> {
  const defaults: StorageSettings = {
    sites: {},
    snoozeDurationMinutes: 5,
    snoozeUntilMs: 0,
  }
  const stored = await chrome.storage.sync.get<Partial<Pick<StorageSettings, K>>>(keys)
  return Object.fromEntries(keys.map(key => [key, stored[key] ?? defaults[key]])) as Pick<
    StorageSettings,
    K
  >
}

export function setSettings(settings: Partial<StorageSettings>) {
  return chrome.storage.sync.set<StorageSettings>(settings)
}

export function getSiteSettings(
  site: RegisteredSite,
  storedSites: StoredSitesSettings,
): SiteSettings {
  const settings = storedSites[site.id]
  const modifications = { ...settings?.modifications }
  for (const { id } of site.modifications) {
    modifications[id] ??= { enabled: true }
  }
  return { enabled: settings?.enabled ?? true, modifications }
}

export async function getSitesSettings(): Promise<SitesSettings> {
  const { sites: storedSites } = await getSettings('sites')
  return Object.fromEntries(
    sites.map(site => [site.id, getSiteSettings(site, storedSites)]),
  ) as SitesSettings
}

async function updateSitesSettings(update: (storedSites: StoredSitesSettings) => void) {
  const { sites: storedSites } = await getSettings('sites')
  update(storedSites)
  await setSettings({ sites: storedSites })
}

export function setModificationMode(
  site: RegisteredSite,
  modificationId: string,
  mode: ModificationMode,
) {
  return updateSitesSettings(storedSites => {
    const settings = getSiteSettings(site, storedSites)
    const modification = settings.modifications[modificationId]
    settings.modifications[modificationId] = {
      ...modification,
      enabled: mode !== 'off',
    }
    if (mode !== 'off') {
      settings.modifications[modificationId].keepEnabledWhenSnoozed = mode === 'always'
    }
    storedSites[site.id] = settings
  })
}

export function getModificationMode(settings: ModificationSettings): ModificationMode {
  if (!settings.enabled) {
    return 'off'
  }

  return settings.keepEnabledWhenSnoozed ? 'always' : 'block'
}

export function toggleSite(site: RegisteredSite) {
  return updateSitesSettings(storedSites => {
    const settings = getSiteSettings(site, storedSites)
    storedSites[site.id] = { ...settings, enabled: !settings.enabled }
  })
}

export function setAllSitesEnabled(enabled: boolean) {
  return updateSitesSettings(storedSites => {
    for (const site of sites) {
      storedSites[site.id] = { ...storedSites[site.id], enabled }
    }
  })
}
