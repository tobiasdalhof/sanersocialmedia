import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import {
  getSnoozeMinutes,
  getSnoozeUntilUnix,
  setSnoozeMinutes,
  setSnoozeUntilUnix,
} from '~/settings'
import EnterCode from './EnterCode'
import '~/ui.css'

type Screen = 'blocked' | 'unblocked' | 'enter_code'

function withLeadingZero(value: number) {
  return value < 10 ? `0${value}` : value
}

function App() {
  const [screen, setScreen] = useState<Screen>()
  const [minutes, setMinutes] = useState<number | ''>(0)
  const [snoozeUntilUnix, setSnoozeUntil] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    async function init() {
      const [until, storedMinutes] = await Promise.all([getSnoozeUntilUnix(), getSnoozeMinutes()])
      setSnoozeUntil(until)
      setMinutes(storedMinutes)
      setScreen(until > Date.now() ? 'unblocked' : 'blocked')
    }

    function onStorageChanged(changes: Record<string, chrome.storage.StorageChange>, area: string) {
      if (area === 'sync' && changes.snoozeUntilUnix) {
        const until = changes.snoozeUntilUnix.newValue as number | undefined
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
      const remaining = snoozeUntilUnix - Date.now()
      if (remaining <= 0) {
        setScreen('blocked')
        return
      }

      setRemainingSeconds(Math.floor(remaining / 1000))
      timeout = window.setTimeout(updateTimer, Math.min(remaining, 1000))
    }

    updateTimer()
    return () => window.clearTimeout(timeout)
  }, [screen, snoozeUntilUnix])

  function snooze() {
    const until = Date.now() + Number(minutes) * 60 * 1000
    setScreen('unblocked')
    setSnoozeUntil(until)
    return setSnoozeUntilUnix(until)
  }

  function unsnooze() {
    setScreen('blocked')
    setSnoozeUntil(0)
    return setSnoozeUntilUnix(0)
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
              <label for="minutes">Temporarly unblock all sites for</label>
              <input
                id="minutes"
                value={minutes}
                onInput={event => {
                  const { value } = event.currentTarget
                  const newMinutes = value === '' ? '' : Number.parseFloat(value)
                  if (newMinutes !== minutes) {
                    setMinutes(newMinutes)
                    void setSnoozeMinutes(newMinutes)
                  }
                }}
                onChange={event => {
                  const { value } = event.currentTarget
                  if (value !== '') {
                    event.currentTarget.value = String(Number.parseFloat(value))
                  }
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
              Unblock sites
            </button>
          </div>
        )}
        {screen === 'unblocked' && (
          <div>
            <h2 class="mb-2 font-bold">Extension is temporarily deactivated</h2>
            <div class="mb-4 text-4xl font-light text-blue-500">
              {`${withLeadingZero(Math.floor(remainingSeconds / 60))}:${withLeadingZero(remainingSeconds % 60)}`}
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
