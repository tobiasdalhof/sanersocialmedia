import type { RegisteredSite, SiteId } from './sites'
import { sites } from './sites'

interface RuleSettings {
  enabled: boolean
  keepEnabledWhenPaused?: boolean
}

export type RuleMode = 'off' | 'on' | 'always'

export interface SiteSettings {
  enabled: boolean
  rules: Record<string, RuleSettings>
}

export type SitesSettings = Record<SiteId, SiteSettings>
type StoredSitesSettings = Partial<Record<SiteId, Partial<SiteSettings>>>

interface StorageSettings {
  sites: StoredSitesSettings
  pauseDurationMinutes: number
  /** Unix time in milliseconds, or 0 when not paused. */
  pauseUntilMs: number
}

export const defaultPauseDurationMinutes = 5

export async function getSettings<K extends keyof StorageSettings>(
  ...keys: K[]
): Promise<Pick<StorageSettings, K>> {
  const defaults: StorageSettings = {
    sites: {},
    pauseDurationMinutes: defaultPauseDurationMinutes,
    pauseUntilMs: 0,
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
  const rules = { ...settings?.rules }
  for (const { id } of site.rules) {
    rules[id] ??= { enabled: true }
  }
  return { enabled: settings?.enabled ?? false, rules }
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

export function setRuleMode(site: RegisteredSite, ruleId: string, mode: RuleMode) {
  return updateSitesSettings(storedSites => {
    const settings = getSiteSettings(site, storedSites)
    const rule = settings.rules[ruleId]
    settings.rules[ruleId] = {
      ...rule,
      enabled: mode !== 'off',
    }
    if (mode !== 'off') {
      settings.rules[ruleId].keepEnabledWhenPaused = mode === 'always'
    }
    storedSites[site.id] = settings
  })
}

export function getRuleMode(settings: RuleSettings): RuleMode {
  if (!settings.enabled) {
    return 'off'
  }

  return settings.keepEnabledWhenPaused ? 'always' : 'on'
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
