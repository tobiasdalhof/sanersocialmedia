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

interface StoredSettings {
  sites?: StoredSitesSettings
  snoozeMinutes?: number | ''
  /** Unix time in milliseconds, or 0 when not snoozed. */
  snoozeUntilUnix?: number
}

function withSiteDefaults(site: RegisteredSite, settings?: Partial<SiteSettings>): SiteSettings {
  const modifications = { ...settings?.modifications }
  for (const { id } of site.modifications) {
    modifications[id] ??= { enabled: true }
  }
  return { enabled: settings?.enabled ?? true, modifications }
}

async function getStoredSites() {
  const { sites: storedSites } = await chrome.storage.sync.get<StoredSettings>(['sites'])
  return storedSites ?? {}
}

export async function getSitesSettings(): Promise<SitesSettings> {
  const storedSites = await getStoredSites()
  return Object.fromEntries(
    sites.map(site => [site.id, withSiteDefaults(site, storedSites[site.id])]),
  ) as SitesSettings
}

export async function getSiteSettings(site: RegisteredSite) {
  const storedSites = await getStoredSites()
  return withSiteDefaults(site, storedSites[site.id])
}

async function updateSitesSettings(update: (storedSites: StoredSitesSettings) => void) {
  const storedSites = await getStoredSites()
  update(storedSites)
  await chrome.storage.sync.set<StoredSettings>({ sites: storedSites })
}

export function setModificationMode(
  site: RegisteredSite,
  modificationId: string,
  mode: ModificationMode,
) {
  return updateSitesSettings(storedSites => {
    const settings = withSiteDefaults(site, storedSites[site.id])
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

export function toggleSite(site: RegisteredSite) {
  return updateSitesSettings(storedSites => {
    const settings = withSiteDefaults(site, storedSites[site.id])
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

export async function getSnoozeMinutes() {
  const { snoozeMinutes } = await chrome.storage.sync.get<StoredSettings>(['snoozeMinutes'])
  return snoozeMinutes ?? 5
}

export function setSnoozeMinutes(minutes: number | '') {
  return chrome.storage.sync.set<StoredSettings>({ snoozeMinutes: minutes })
}

export async function getSnoozeUntilUnix() {
  const { snoozeUntilUnix } = await chrome.storage.sync.get<StoredSettings>(['snoozeUntilUnix'])
  return snoozeUntilUnix ?? 0
}

export function setSnoozeUntilUnix(snoozeUntilUnix: number) {
  return chrome.storage.sync.set<StoredSettings>({ snoozeUntilUnix })
}

export async function checkSnoozed() {
  return (await getSnoozeUntilUnix()) > Date.now()
}
