import type { ModificationMode, SiteSettings, SitesSettings } from '~/settings'
import type { SiteModification } from '~/site'
import type { RegisteredSite } from '~/sites'
import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import { getSitesSettings, setAllSitesEnabled, setModificationMode, toggleSite } from '~/settings'
import { sites } from '~/sites'
import '~/ui.css'

const chromeWebStoreLink =
  'https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk'
const githubLink = 'https://github.com/tobiasdalhof/sanersocialmedia'

function SiteRules({ site, settings }: { site: RegisteredSite; settings: SiteSettings }) {
  const groups = new Map<string | undefined, SiteModification[]>()
  const modifications: readonly SiteModification[] = site.modifications

  for (const modification of modifications) {
    const group = groups.get(modification.group) ?? []
    group.push(modification)
    groups.set(modification.group, group)
  }

  return (
    <div class="space-y-4 px-4 py-4 sm:px-5">
      {!settings.enabled && (
        <p class="text-xs text-gray-300">Enable site blocking in the list to edit these rules.</p>
      )}
      {Array.from(groups, ([group, modifications]) => (
        <div key={group ?? ''}>
          {group && <h3 class="mb-1 text-xs font-medium text-gray-400">{group}</h3>}
          <div class="space-y-1">
            {modifications.map(modification => {
              const { enabled, keepEnabledWhenSnoozed } = settings.modifications[modification.id]
              const mode = !enabled ? 'off' : keepEnabledWhenSnoozed ? 'always' : 'block'

              return (
                <label
                  key={modification.id}
                  class="flex min-h-11 items-center justify-between gap-3 py-1 text-sm leading-snug"
                >
                  <span
                    class={`min-w-0 wrap-break-word ${settings.enabled ? '' : 'text-gray-400'}`}
                  >
                    {modification.name}
                  </span>
                  <select
                    aria-label={`${site.name}: ${modification.name}`}
                    value={mode}
                    disabled={!settings.enabled}
                    class={`min-h-9 w-32 shrink-0 rounded-md border border-dark-300 bg-dark-500 px-2.5 py-1.5 text-sm scheme-dark ring-blue-500 transition-colors focus-visible:ring-2 enabled:cursor-pointer enabled:hover:border-dark-100 disabled:opacity-50 sm:w-36 ${enabled ? 'text-light-800' : 'text-gray-400'}`}
                    onChange={event =>
                      setModificationMode(
                        site,
                        modification.id,
                        event.currentTarget.value as ModificationMode,
                      )
                    }
                  >
                    <option value="off">Off</option>
                    <option value="block">Block</option>
                    <option value="always">Always block</option>
                  </select>
                </label>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function SiteSettingsDialog({
  site,
  settings,
  onClose,
}: {
  site: RegisteredSite
  settings: SiteSettings
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="site-settings-heading"
      class="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-dark-300 bg-dark-800 text-light-800 shadow-xl backdrop:bg-black/70"
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close()
        }
      }}
    >
      <header class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-dark-300 bg-dark-800 px-4 py-2 sm:px-5">
        <h2 id="site-settings-heading" class="flex min-w-0 items-center gap-3 font-semibold">
          <img src={site.logoSvg} alt="" class="size-7 shrink-0 rounded-md" />
          {site.name} settings
        </h2>
        <button
          type="button"
          aria-label="Close"
          class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400 ring-blue-500 transition-colors hover:bg-dark-500 hover:text-white focus-visible:ring-2"
          onClick={() => dialogRef.current?.close()}
        >
          <span aria-hidden="true" class="icon-[mdi--close] text-lg" />
        </button>
      </header>
      <SiteRules site={site} settings={settings} />
    </dialog>
  )
}

function SiteRow({
  site,
  settings,
  onEdit,
}: {
  site: RegisteredSite
  settings: SiteSettings
  onEdit: () => void
}) {
  return (
    <li class="flex items-center gap-2 bg-dark-800 px-4 py-1 sm:gap-3 sm:px-5">
      <div class="flex min-w-0 flex-1 items-center gap-3 font-semibold">
        <img src={site.logoSvg} alt="" class="size-7 shrink-0 rounded-md" />
        <span class="min-w-0">{site.name}</span>
      </div>
      <button
        type="button"
        aria-label={`Edit ${site.name} settings`}
        aria-haspopup="dialog"
        class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400 ring-blue-500 transition-colors hover:bg-dark-500 hover:text-white focus-visible:ring-2"
        onClick={onEdit}
      >
        <span aria-hidden="true" class="icon-[mdi--cog] text-lg" />
      </button>
      <label class="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm">
        <input
          type="checkbox"
          role="switch"
          class="peer sr-only"
          aria-label={`Allow blocking on ${site.name}`}
          checked={settings.enabled}
          onChange={() => toggleSite(site)}
        />
        <span
          aria-hidden="true"
          class="relative h-5 w-9 shrink-0 rounded-full bg-gray-500 ring-blue-500 transition-colors peer-checked:bg-green-700 peer-focus-visible:ring-2 after:absolute after:top-0.75 after:left-0.75 after:size-3.5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4 motion-reduce:transition-none motion-reduce:after:transition-none"
        />
      </label>
    </li>
  )
}

function App() {
  const [sitesSettings, updateSitesSettings] = useState<SitesSettings>()
  const [editingSite, setEditingSite] = useState<RegisteredSite>()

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
    <div class="mx-auto max-w-2xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8">
      <header class="mb-6">
        <div class="flex items-center gap-3">
          <img src={logo} alt="" class="size-7 rounded-full" />
          <h1 class="font-semibold">Saner Social Media</h1>
        </div>
        <p class="mt-2 text-sm text-gray-400">Manage distractions across your sites.</p>
      </header>

      <main>
        <div class="mb-2 flex flex-wrap items-center justify-between gap-x-3">
          <h2 class="font-semibold">Sites</h2>
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="min-h-10 cursor-pointer rounded-md px-2 text-sm text-gray-400 ring-blue-500 transition-colors hover:bg-dark-500 hover:text-white focus-visible:ring-2"
              onClick={() => void setAllSitesEnabled(true)}
            >
              Enable all
            </button>
            <span aria-hidden="true" class="text-gray-500">
              ·
            </span>
            <button
              type="button"
              class="min-h-10 cursor-pointer rounded-md px-2 text-sm text-gray-400 ring-blue-500 transition-colors hover:bg-dark-500 hover:text-white focus-visible:ring-2"
              onClick={() => void setAllSitesEnabled(false)}
            >
              Disable all
            </button>
          </div>
        </div>

        <ul class="divide-y divide-dark-300 overflow-hidden rounded-lg border border-dark-300">
          {sites.map(site => (
            <SiteRow
              key={site.id}
              site={site}
              settings={sitesSettings[site.id]}
              onEdit={() => setEditingSite(site)}
            />
          ))}
        </ul>

        {editingSite && (
          <SiteSettingsDialog
            site={editingSite}
            settings={sitesSettings[editingSite.id]}
            onClose={() => setEditingSite(undefined)}
          />
        )}

        <footer class="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-gray-300">
          <a
            href={chromeWebStoreLink}
            class="inline-flex min-h-11 items-center gap-2 rounded-sm px-1 ring-blue-500 hover:text-white focus-visible:ring-2"
            target="_blank"
            rel="noreferrer"
          >
            <span aria-hidden="true" class="icon-[mdi--google-chrome] text-lg" />
            Write a review
          </a>
          <a
            href={githubLink}
            class="inline-flex min-h-11 items-center gap-2 rounded-sm px-1 ring-blue-500 hover:text-white focus-visible:ring-2"
            target="_blank"
            rel="noreferrer"
          >
            <span aria-hidden="true" class="icon-[mdi--github] text-lg" />
            Source code
          </a>
        </footer>
      </main>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
