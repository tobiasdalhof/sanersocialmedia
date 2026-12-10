import { getSettings, setSettings } from '~/settings'

chrome.runtime.onInstalled.addListener(details => {
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage()
  }
})

let pauseInterval: NodeJS.Timeout

async function pauseTick() {
  const now = Date.now()
  const { pauseUntilMs } = await getSettings('pauseUntilMs')
  const diff = pauseUntilMs - now

  if (diff <= 0) {
    await setSettings({ pauseUntilMs: 0 })
    return
  }

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  await chrome.action.setBadgeText({ text: minutes.toString() })
  await chrome.action.setBadgeBackgroundColor({ color: '#666666' })
  await chrome.action.setBadgeTextColor({ color: '#EEEEEE' })
}

async function setupPause() {
  clearInterval(pauseInterval)
  const { pauseUntilMs } = await getSettings('pauseUntilMs')
  if (pauseUntilMs <= Date.now()) {
    await chrome.action.setBadgeText({ text: '' })
    return
  }

  await pauseTick()
  pauseInterval = setInterval(pauseTick, 1000)
}

chrome.runtime.onInstalled.addListener(() => setupPause())
chrome.runtime.onStartup.addListener(() => setupPause())
chrome.storage.onChanged.addListener(() => setupPause())
