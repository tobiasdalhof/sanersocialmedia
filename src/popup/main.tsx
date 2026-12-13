import { render } from 'preact'
import { useEffect, useLayoutEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import Button from '~/components/Button'
import { chromeWebStoreReviewsLink } from '~/links'
import { defaultPauseDurationMinutes, getSettings, setSettings } from '~/settings'
import EnterCode from './EnterCode'
import '~/ui.css'

type Screen = 'active' | 'paused' | 'enter_code'

function pauseMinutes(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : defaultPauseDurationMinutes
}

function formatCountdown(remainingSeconds: number) {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function App() {
  const [screen, setScreen] = useState<Screen>()
  const [duration, setDuration] = useState('')
  const [pauseUntilMs, setPauseUntil] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    async function init() {
      const { pauseDurationMinutes, pauseUntilMs } = await getSettings(
        'pauseDurationMinutes',
        'pauseUntilMs',
      )
      setPauseUntil(pauseUntilMs)
      setDuration(String(pauseMinutes(pauseDurationMinutes)))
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

  useLayoutEffect(() => {
    if (screen !== 'paused') {
      return
    }

    let timeout: ReturnType<typeof globalThis.setTimeout> | undefined

    function updateTimer() {
      const remaining = pauseUntilMs - Date.now()
      if (remaining <= 0) {
        setScreen('active')
        return
      }

      setRemainingSeconds(Math.ceil(remaining / 1000))
      timeout = globalThis.setTimeout(updateTimer, Math.min(remaining, 1000))
    }

    updateTimer()
    return () => globalThis.clearTimeout(timeout)
  }, [screen, pauseUntilMs])

  function savePause(paused: boolean) {
    const minutes = pauseMinutes(Number(duration))
    const until = paused ? Date.now() + minutes * 60000 : 0
    setPauseUntil(until)
    setScreen(paused ? 'paused' : 'active')
    return setSettings({ pauseUntilMs: until })
  }

  if (!screen) {
    return null
  }

  return (
    <div class="w-64 p-3 select-none">
      <header class="mb-3 flex items-center justify-between gap-3">
        <img src={logo} alt="Saner Social Media" class="size-7 rounded-md" />
        <Button class="h-8" onClick={() => chrome.runtime.openOptionsPage()}>
          <span aria-hidden="true" class="icon-[mdi--cog]" />
          <span>Settings</span>
        </Button>
      </header>
      <section
        aria-labelledby="popup-heading"
        class="flex flex-col gap-3 rounded-xl border border-border bg-surface-raised p-4 text-center"
      >
        {screen === 'active' && (
          <>
            <div class="flex flex-col items-center gap-2">
              <h2 id="popup-heading" class="font-semibold text-foreground-strong">
                Rules are active
              </h2>
              <div class="flex flex-col items-center gap-2">
                <p class="text-foreground-muted">Temporarily pause for</p>
                <div class="flex items-center justify-center gap-2">
                  <input
                    aria-label="Pause duration"
                    aria-describedby="minutes-unit"
                    value={duration}
                    onInput={event => setDuration(event.currentTarget.value)}
                    onBlur={event => {
                      const minutes = pauseMinutes(event.currentTarget.valueAsNumber)
                      setDuration(String(minutes))
                      void setSettings({ pauseDurationMinutes: minutes })
                    }}
                    class="w-11 rounded-md bg-white p-0.5 text-center text-input-foreground tabular-nums scheme-light outline-hidden focus-visible:outline-1 focus-visible:outline-foreground-subtle [&::-webkit-inner-spin-button]:opacity-100"
                    type="number"
                    min="1"
                    step="1"
                  />
                  <span id="minutes-unit">minutes</span>
                </div>
              </div>
            </div>
            <Button
              variant="critical"
              class="h-8 w-full"
              title="Always-on rules stay active."
              onClick={() => setScreen('enter_code')}
            >
              Pause rules
            </Button>
          </>
        )}
        {screen === 'paused' && (
          <>
            <div class="flex flex-col items-center gap-2">
              <h2 id="popup-heading" class="font-semibold text-foreground-strong">
                Rules are paused
              </h2>
              <div class="text-3xl leading-none font-light text-primary tabular-nums">
                {formatCountdown(remainingSeconds)}
              </div>
            </div>
            <Button variant="primary" class="h-8 w-full" onClick={() => savePause(false)}>
              Resume now
            </Button>
            <footer class="flex flex-col items-center gap-1 text-xs text-foreground-subtle">
              <p>Finding SSM helpful?</p>
              <a
                href={chromeWebStoreReviewsLink}
                target="_blank"
                rel="noreferrer"
                class="rounded-sm font-medium text-foreground underline underline-offset-2 ring-focus hover:text-foreground-strong focus-visible:ring-2"
              >
                Leave a review
              </a>
            </footer>
          </>
        )}
        {screen === 'enter_code' && (
          <>
            <EnterCode onConfirmed={() => savePause(true)} />
            <Button variant="primary" class="mt-1 h-8 w-full" onClick={() => setScreen('active')}>
              Cancel
            </Button>
          </>
        )}
      </section>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
