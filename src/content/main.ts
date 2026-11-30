import { getSiteSettings } from '~/settings'
import { sites } from '~/sites'
import { onRouteChange } from '~/utils'
import { syncPage } from './sync-page'
import './styles.css'

let waitInit = false
async function init(url: URL) {
  if (waitInit) {
    return
  }

  waitInit = true
  try {
    const site = sites.find(site => site.matches(url))
    if (!site) {
      return
    }

    const siteSettings = await getSiteSettings(site)
    await syncPage(site, url, siteSettings)
  } finally {
    waitInit = false
  }
}

init(new URL(window.location.href))
setInterval(() => init(new URL(window.location.href)), 1000)
onRouteChange(() => init(new URL(window.location.href)))
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.sites || changes.snoozeUntilUnix)) {
    void init(new URL(window.location.href))
  }
})
