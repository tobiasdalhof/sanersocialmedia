import type { SitesSettings } from '~/settings'
import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import { getSitesSettings, setAllModifications, toggleModification, toggleSite } from '~/settings'
import { sites } from '~/sites'
import '~/ui.css'

const chromeWebStoreLink =
  'https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk'
const githubLink = 'https://github.com/tobiasdalhof/sanersocialmedia'

function App() {
  const [sitesSettings, updateSitesSettings] = useState<SitesSettings>()

  useEffect(() => {
    async function loadSitesSettings() {
      updateSitesSettings(await getSitesSettings())
    }

    function onStorageChanged(changes: Record<string, chrome.storage.StorageChange>, area: string) {
      if (area === 'sync' && changes.sites) {
        void loadSitesSettings()
      }
    }

    chrome.storage.onChanged.addListener(onStorageChanged)
    void loadSitesSettings()
    return () => chrome.storage.onChanged.removeListener(onStorageChanged)
  }, [])

  if (!sitesSettings) {
    return null
  }

  return (
    <div class="select-none">
      <div class="mb-6 bg-black/50">
        <div class="container mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 leading-none">
          <div class="flex items-center">
            <img src={logo} alt="Saner Social Media" class="mr-4 h-8 rounded-full" />
            <div class="font-semibold">Saner Social Media</div>
          </div>
          <div class="[&>a+a]:ml-6">
            <a href={chromeWebStoreLink} class="inline-flex items-center" target="_blank">
              <span aria-hidden="true" class="icon-[mdi--google-chrome] text-[24px]" />
              <span class="ml-2">Write a review</span>
            </a>
            <a href={githubLink} class="inline-flex items-center" target="_blank">
              <span aria-hidden="true" class="icon-[mdi--github] text-[24px]" />
              <span class="ml-2">Source code</span>
            </a>
          </div>
        </div>
      </div>

      <div class="container mx-auto max-w-4xl px-4">
        <div class="mb-2 flex gap-2">
          <button
            class="w-full cursor-pointer rounded-sm bg-dark-800 px-4 py-2.5 text-sm leading-none ring-blue-500 transition-all hover:bg-dark-500 active:ring-2"
            onClick={event => {
              event.preventDefault()
              void setAllModifications(true)
            }}
          >
            <span>Enable all blocking</span>
          </button>
          <button
            class="w-full cursor-pointer rounded-sm bg-dark-800 px-4 py-2.5 text-sm leading-none ring-blue-500 transition-all hover:bg-dark-500 active:ring-2"
            onClick={event => {
              event.preventDefault()
              void setAllModifications(false)
            }}
          >
            <span>Disable all blocking</span>
          </button>
        </div>

        <div class="mb-8 space-y-5">
          {sites.map(site => {
            const { enabled: siteEnabled, modifications } = sitesSettings[site.id]
            const headingId = `site-${site.id}`

            return (
              <section key={site.id} aria-labelledby={headingId}>
                <div class="mb-2 flex items-center justify-between gap-3 px-3 py-2">
                  <h2 id={headingId} class="flex items-center gap-2 font-semibold">
                    <img src={site.logoSvg} alt="" class="h-7 w-7 shrink-0" />
                    {site.name}
                  </h2>
                  <label class="inline-flex cursor-pointer items-center gap-2 text-sm">
                    Allow blocking
                    <input
                      type="checkbox"
                      role="switch"
                      class="peer sr-only"
                      aria-label={`Allow blocking on ${site.name}`}
                      checked={siteEnabled}
                      onChange={() => toggleSite(site)}
                    />
                    <span
                      aria-hidden="true"
                      class="relative h-6 w-10 shrink-0 rounded-full bg-gray-500 ring-blue-500 peer-checked:bg-green-700 peer-focus-visible:ring-2 after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-white peer-checked:after:translate-x-4"
                    />
                  </label>
                </div>
                <div class="space-y-2">
                  {site.modifications.map(modification => {
                    const { enabled } = modifications[modification.id]
                    return (
                      <button
                        key={modification.id}
                        type="button"
                        aria-pressed={enabled}
                        disabled={!siteEnabled}
                        class={`flex w-full items-center justify-between gap-3 rounded-sm bg-dark-800-translucent px-3 py-2 text-left leading-tight ring-blue-500 focus-visible:ring-2 enabled:cursor-pointer enabled:hover:bg-dark-500 ${siteEnabled && enabled ? '' : 'opacity-50'}`}
                        onClick={() => toggleModification(site, modification.id)}
                      >
                        {modification.name}
                        {enabled ? (
                          <span
                            aria-hidden="true"
                            class="icon-[mdi--check] block shrink-0 text-[28px] text-green-500"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            class="icon-[mdi--close] block shrink-0 text-[28px] text-red-500"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
