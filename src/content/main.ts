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
  globalThis.setInterval(checkUrlChanged, 100)
}

function loadSettings() {
  return getSettings('sites', 'pauseUntilMs')
}

let cachedSettings: ReturnType<typeof loadSettings> | undefined

async function syncCurrentPage() {
  const url = new URL(window.location.href)
  const site = sites.find(site => site.matches(url))
  if (!site || !document.head) {
    return
  }

  const pending = (cachedSettings ??= loadSettings())
  const { sites: storedSites, pauseUntilMs } = await pending.catch(error => {
    if (pending === cachedSettings) {
      cachedSettings = undefined
    }
    throw error
  })
  if (pending !== cachedSettings || !document.head) {
    return
  }

  const siteSettings = getSiteSettings(site, storedSites)
  syncSiteRules(site, new URL(window.location.href), siteSettings, pauseUntilMs > Date.now())
}

if (document.head) {
  void syncCurrentPage()
} else {
  const observer = new MutationObserver(() => {
    if (document.head) {
      observer.disconnect()
      void syncCurrentPage()
    }
  })
  observer.observe(document, { childList: true, subtree: true })
}

globalThis.setInterval(syncCurrentPage, 1000)
onUrlChange(syncCurrentPage)

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.sites || changes.pauseUntilMs)) {
    cachedSettings = undefined
    void syncCurrentPage()
  }
})
