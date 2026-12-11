import { getSettings, getSiteSettings } from '~/settings'
import { sites } from '~/sites'
import { syncSiteRules } from './sync-page'
import './quote-widget.css'

function onUrlChange(handler: () => void) {
  let previousUrl = window.location.href

  function checkUrlChanged() {
    const currentUrl = window.location.href
    if (currentUrl !== previousUrl) {
      previousUrl = currentUrl
      handler()
    }
  }

  window.addEventListener('popstate', checkUrlChanged)
  window.setInterval(checkUrlChanged, 100)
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

    const { sites: storedSites, pauseUntilMs } = await getSettings('sites', 'pauseUntilMs')
    const siteSettings = getSiteSettings(site, storedSites)
    syncSiteRules(site, new URL(window.location.href), siteSettings, pauseUntilMs > Date.now())
  } finally {
    isSyncing = false
  }
}

void syncCurrentPage()
setInterval(syncCurrentPage, 1000)
onUrlChange(syncCurrentPage)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.sites || changes.pauseUntilMs)) {
    void syncCurrentPage()
  }
})
