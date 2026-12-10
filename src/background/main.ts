import { getSettings, setSettings } from '~/settings'

chrome.runtime.onInstalled.addListener(details => {
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage()
  }
})

let snoozeInterval: NodeJS.Timeout

async function snoozeTick() {
  const now = Date.now()
  const { snoozeUntilMs } = await getSettings('snoozeUntilMs')
  const diff = snoozeUntilMs - now

  if (diff <= 0) {
    await setSettings({ snoozeUntilMs: 0 })
    return
  }

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  await chrome.action.setBadgeText({ text: minutes.toString() })
  await chrome.action.setBadgeBackgroundColor({ color: '#666666' })
  await chrome.action.setBadgeTextColor({ color: '#EEEEEE' })
}

async function setupSnooze() {
  clearInterval(snoozeInterval)
  const { snoozeUntilMs } = await getSettings('snoozeUntilMs')
  if (snoozeUntilMs <= Date.now()) {
    await chrome.action.setBadgeText({ text: '' })
    return
  }

  await snoozeTick()
  snoozeInterval = setInterval(snoozeTick, 1000)
}

chrome.runtime.onInstalled.addListener(() => setupSnooze())
chrome.runtime.onStartup.addListener(() => setupSnooze())
chrome.storage.onChanged.addListener(() => setupSnooze())
