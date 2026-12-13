import { getSettings, setSettings } from '~/settings'

chrome.runtime.onInstalled.addListener(details => {
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage()
  }
})

let pauseInterval: ReturnType<typeof globalThis.setInterval>
let pauseRevision = 0

async function pauseTick(revision: number) {
  const { pauseUntilMs } = await getSettings('pauseUntilMs')
  if (revision !== pauseRevision) {
    return
  }
  const diff = pauseUntilMs - Date.now()

  if (diff <= 0) {
    globalThis.clearInterval(pauseInterval)
    void chrome.action.setBadgeText({ text: '' })
    await setSettings({ pauseUntilMs: 0 })
    return
  }

  const minutes = Math.ceil(diff / 60000)
  await chrome.action.setBadgeText({ text: minutes.toString() })
  await chrome.action.setBadgeBackgroundColor({ color: '#666666' })
  await chrome.action.setBadgeTextColor({ color: '#EEEEEE' })
}

async function setupPause() {
  const revision = ++pauseRevision
  globalThis.clearInterval(pauseInterval)
  const { pauseUntilMs } = await getSettings('pauseUntilMs')
  if (revision !== pauseRevision) {
    return
  }
  if (pauseUntilMs <= Date.now()) {
    await chrome.action.setBadgeText({ text: '' })
    return
  }

  pauseInterval = globalThis.setInterval(() => pauseTick(revision), 1000)
  await pauseTick(revision)
}

chrome.runtime.onInstalled.addListener(() => setupPause())
chrome.runtime.onStartup.addListener(() => setupPause())
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.pauseUntilMs) {
    void setupPause()
  }
})
