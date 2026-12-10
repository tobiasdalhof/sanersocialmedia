import { getSettings, getSiteSettings } from '~/settings'
import { sites } from '~/sites'
import { syncSiteModifications } from './sync-page'
import './quote-widget.css'

function onPathnameChange(handler: () => void) {
  let previousPath = window.location.pathname

  function checkPathChanged() {
    const currentPath = window.location.pathname
    if (currentPath !== previousPath) {
      handler()
      previousPath = currentPath
    }
  }

  window.addEventListener('popstate', checkPathChanged)
  window.setInterval(checkPathChanged, 100)
}

let isSyncing = false
async function syncCurrentPage() {
  if (isSyncing) {
    return
  }

  isSyncing = true
  try {
    const url = new URL(window.location.href)
    const site = sites.find(site => site.matches(url))
    if (!site) {
      return
    }

    const { sites: storedSites, snoozeUntilMs } = await getSettings('sites', 'snoozeUntilMs')
    const siteSettings = getSiteSettings(site, storedSites)
    syncSiteModifications(site, url, siteSettings, snoozeUntilMs > Date.now())
  } finally {
    isSyncing = false
  }
}

void syncCurrentPage()
setInterval(syncCurrentPage, 1000)
onPathnameChange(syncCurrentPage)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.sites || changes.snoozeUntilMs)) {
    void syncCurrentPage()
  }
})
