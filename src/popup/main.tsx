import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import Button from '~/components/Button'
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
        <Button onClick={() => chrome.runtime.openOptionsPage()}>
          <span aria-hidden="true" class="icon-[mdi--cog]" />
          <span>Settings</span>
        </Button>
      </header>
      <section class="flex min-h-42 flex-col justify-center rounded-lg border border-border bg-surface-raised p-4 text-center">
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
                class="mx-2 my-2 inline-block w-10 rounded-sm bg-input p-0.5 text-center text-input-foreground [&::-webkit-inner-spin-button]:opacity-100"
                type="number"
                min="1"
                step="1"
              />
              <label for="minutes">minutes.</label>
            </div>
            <Button variant="critical" class="w-full" onClick={() => setScreen('enter_code')}>
              Pause blocking
            </Button>
          </div>
        )}
        {screen === 'unblocked' && (
          <div>
            <h2 class="mb-2 font-bold">Blocking is snoozed</h2>
            <div class="mb-4 text-4xl font-light text-primary tabular-nums">
              {formatCountdown(remainingSeconds)}
            </div>
            <Button variant="primary" class="w-full" onClick={unsnooze}>
              Resume blocking
            </Button>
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
