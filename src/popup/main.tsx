import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import Button from '~/components/Button'
import { getSettings, setSettings } from '~/settings'
import EnterCode from './EnterCode'
import '~/ui.css'

type Screen = 'active' | 'paused' | 'enter_code'

function formatCountdown(remainingSeconds: number) {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function App() {
  const [screen, setScreen] = useState<Screen>()
  const [minutes, setMinutes] = useState(0)
  const [pauseUntilMs, setPauseUntil] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    async function init() {
      const { pauseDurationMinutes, pauseUntilMs } = await getSettings(
        'pauseDurationMinutes',
        'pauseUntilMs',
      )
      setPauseUntil(pauseUntilMs)
      setMinutes(pauseDurationMinutes)
      setScreen(pauseUntilMs > Date.now() ? 'paused' : 'active')
    }

    function onStorageChanged(changes: Record<string, chrome.storage.StorageChange>, area: string) {
      if (area === 'sync' && changes.pauseUntilMs) {
        const until = changes.pauseUntilMs.newValue as number | undefined
        setPauseUntil(until ?? 0)
      }
    }

    chrome.storage.onChanged.addListener(onStorageChanged)
    void init()
    return () => chrome.storage.onChanged.removeListener(onStorageChanged)
  }, [])

  useEffect(() => {
    if (screen !== 'paused') {
      return
    }

    let timeout: number | undefined

    function updateTimer() {
      const remaining = pauseUntilMs - Date.now()
      if (remaining <= 0) {
        setScreen('active')
        return
      }

      setRemainingSeconds(Math.floor(remaining / 1000))
      timeout = window.setTimeout(updateTimer, Math.min(remaining, 1000))
    }

    updateTimer()
    return () => window.clearTimeout(timeout)
  }, [screen, pauseUntilMs])

  function pause() {
    const until = Date.now() + minutes * 60 * 1000
    setScreen('paused')
    setPauseUntil(until)
    return setSettings({ pauseUntilMs: until })
  }

  function resume() {
    setScreen('active')
    setPauseUntil(0)
    return setSettings({ pauseUntilMs: 0 })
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
        {screen === 'active' && (
          <div>
            <h2 class="mb-2 font-bold">Extension is active</h2>
            <div class="mb-2">
              <label for="minutes">Pause rules for</label>
              <input
                id="minutes"
                value={minutes}
                onInput={event => {
                  const { value } = event.currentTarget
                  const newMinutes = Number(value)
                  if (newMinutes !== minutes) {
                    setMinutes(newMinutes)
                    void setSettings({ pauseDurationMinutes: newMinutes })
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
              Pause
            </Button>
          </div>
        )}
        {screen === 'paused' && (
          <div>
            <h2 class="mb-2 font-bold">Rules are paused</h2>
            <div class="mb-4 text-4xl font-light text-primary tabular-nums">
              {formatCountdown(remainingSeconds)}
            </div>
            <Button variant="primary" class="w-full" onClick={resume}>
              Resume
            </Button>
          </div>
        )}
        {screen === 'enter_code' && (
          <EnterCode onConfirmed={pause} onCancel={() => setScreen('active')} />
        )}
      </section>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
