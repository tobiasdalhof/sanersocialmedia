import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import { getSettings, setSettings } from '~/settings'
import EnterCode from './EnterCode'
import '~/ui.css'

type Screen = 'blocked' | 'unblocked' | 'enter_code'

function formatCountdown(remainingSeconds: number) {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function App() {
  const [screen, setScreen] = useState<Screen>()
  const [minutes, setMinutes] = useState(0)
  const [snoozeUntilMs, setSnoozeUntil] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    async function init() {
      const { snoozeDurationMinutes, snoozeUntilMs } = await getSettings(
        'snoozeDurationMinutes',
        'snoozeUntilMs',
      )
      setSnoozeUntil(snoozeUntilMs)
      setMinutes(snoozeDurationMinutes)
      setScreen(snoozeUntilMs > Date.now() ? 'unblocked' : 'blocked')
    }

    function onStorageChanged(changes: Record<string, chrome.storage.StorageChange>, area: string) {
      if (area === 'sync' && changes.snoozeUntilMs) {
        const until = changes.snoozeUntilMs.newValue as number | undefined
        setSnoozeUntil(until ?? 0)
      }
    }

    chrome.storage.onChanged.addListener(onStorageChanged)
    void init()
    return () => chrome.storage.onChanged.removeListener(onStorageChanged)
  }, [])

  useEffect(() => {
    if (screen !== 'unblocked') {
      return
    }

    let timeout: number | undefined

    function updateTimer() {
      const remaining = snoozeUntilMs - Date.now()
      if (remaining <= 0) {
        setScreen('blocked')
        return
      }

      setRemainingSeconds(Math.floor(remaining / 1000))
      timeout = window.setTimeout(updateTimer, Math.min(remaining, 1000))
    }

    updateTimer()
    return () => window.clearTimeout(timeout)
  }, [screen, snoozeUntilMs])

  function snooze() {
    const until = Date.now() + minutes * 60 * 1000
    setScreen('unblocked')
    setSnoozeUntil(until)
    return setSettings({ snoozeUntilMs: until })
  }

  function unsnooze() {
    setScreen('blocked')
    setSnoozeUntil(0)
    return setSettings({ snoozeUntilMs: 0 })
  }

  if (!screen) {
    return null
  }

  return (
    <div class="w-64 p-3 select-none">
      <header class="mb-3 flex items-center justify-between">
        <img src={logo} alt="Saner Social Media" class="mr-2 h-7 rounded-full" />
        <button
          class="flex cursor-pointer items-center rounded-sm bg-dark-800 px-3 py-2 leading-none font-semibold ring-blue-500 hover:bg-dark-500 active:ring-2"
          onClick={() => chrome.runtime.openOptionsPage()}
        >
          <span aria-hidden="true" class="mr-1.5 icon-[mdi--cog]" />
          <span>Settings</span>
        </button>
      </header>
      <section class="flex min-h-42 flex-col justify-center rounded-lg border border-dark-300 bg-dark-500 p-4 text-center">
        {screen === 'blocked' && (
          <div>
            <h2 class="mb-2 font-bold">Extension is active</h2>
            <div class="mb-2">
              <label for="minutes">Temporarily pause blocking for</label>
              <input
                id="minutes"
                value={minutes}
                onInput={event => {
                  const { value } = event.currentTarget
                  const newMinutes = Number(value)
                  if (newMinutes !== minutes) {
                    setMinutes(newMinutes)
                    void setSettings({ snoozeDurationMinutes: newMinutes })
                  }
                }}
                onChange={event => {
                  event.currentTarget.value = String(Number(event.currentTarget.value))
                }}
                class="mx-2 my-2 inline-block w-10 rounded-sm bg-white p-0.5 text-center text-dark-500 [&::-webkit-inner-spin-button]:opacity-100"
                type="number"
                min="1"
                step="1"
              />
              <label for="minutes">minutes.</label>
            </div>
            <button
              class="block w-full cursor-pointer rounded-sm bg-red-500 px-3 py-2 text-center leading-none font-semibold text-red-50 hover:bg-red-600 active:bg-red-700"
              onClick={() => setScreen('enter_code')}
            >
              Pause blocking
            </button>
          </div>
        )}
        {screen === 'unblocked' && (
          <div>
            <h2 class="mb-2 font-bold">Blocking is snoozed</h2>
            <div class="mb-4 text-4xl font-light text-blue-500">
              {formatCountdown(remainingSeconds)}
            </div>
            <button
              class="block w-full cursor-pointer rounded-sm bg-blue-500 px-3 py-2 text-center leading-none font-semibold text-blue-50 hover:bg-blue-600 active:bg-blue-700"
              onClick={unsnooze}
            >
              Resume blocking
            </button>
          </div>
        )}
        {screen === 'enter_code' && (
          <EnterCode onConfirmed={snooze} onCancel={() => setScreen('blocked')} />
        )}
      </section>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
