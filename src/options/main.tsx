import type { SiteSettings, SitesSettings } from '~/settings'
import type { RegisteredSite } from '~/sites'
import { render } from 'preact'
import { useEffect, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import Button from '~/components/Button'
import Switch from '~/components/Switch'
import { chromeWebStoreReviewsLink, firefoxAddonsReviewsLink } from '~/links'
import { getSitesSettings, setAllSitesEnabled, toggleSite } from '~/settings'
import { sites } from '~/sites'
import SiteSettingsDialog from './SiteSettingsDialog'
import '~/ui.css'

const githubLink = 'https://github.com/tobiasdalhof/sanersocialmedia'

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
    <li class="flex items-center gap-2 px-4 py-1.5 max-[360px]:gap-1 max-[360px]:px-2 sm:gap-3">
      <button
        type="button"
        aria-label={`Edit ${site.name} rules`}
        aria-haspopup="dialog"
        onClick={onEdit}
        class={`flex min-w-0 cursor-pointer items-center gap-3 rounded-sm text-left ring-focus outline-hidden transition-colors hover:text-foreground-strong focus-visible:ring-2 max-[360px]:gap-2 ${settings.enabled ? '' : 'text-foreground-subtle'}`}
      >
        <img
          src={site.logoSvg}
          alt=""
          class={`size-7 shrink-0 rounded-md ${settings.enabled ? '' : 'opacity-60'}`}
        />
        <span class="min-w-0 leading-snug font-semibold wrap-break-word">{site.name}</span>
      </button>
      <Button
        aria-label={`Edit ${site.name} rules`}
        aria-haspopup="dialog"
        onClick={onEdit}
        size="icon"
        class="ml-auto"
      >
        <span aria-hidden="true" class="icon-[mdi--cog]" />
      </Button>
      <Switch
        aria-label={`Enable rules for ${site.name}`}
        checked={settings.enabled}
        onChange={() => toggleSite(site)}
      />
    </li>
  )
}

function SupportLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      class="rounded-sm underline underline-offset-2 ring-focus hover:text-foreground-strong focus-visible:ring-2"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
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
    <div class="mx-auto max-w-2xl px-4 pt-6 pb-8 max-[360px]:px-2 sm:px-6 sm:pt-8">
      <header class="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div class="flex items-center gap-3">
          <img src={logo} alt="" class="size-7 shrink-0 rounded-md" />
          <h1 class="font-semibold">Saner Social Media</h1>
        </div>
        <div class="ml-auto flex flex-wrap items-center justify-end gap-2">
          <Button onClick={() => void setAllSitesEnabled(true)}>Enable all</Button>
          <Button onClick={() => void setAllSitesEnabled(false)}>Disable all</Button>
        </div>
      </header>

      <main>
        <ul
          aria-label="Sites"
          class="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface/50"
        >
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

        <section class="mt-6">
          <h2 class="mb-2 font-semibold">Support the project</h2>
          <ul class="list-disc pl-5 text-sm leading-relaxed text-foreground-muted">
            <li>
              {'Leave a review on the '}
              <SupportLink href={chromeWebStoreReviewsLink}>Chrome Web Store</SupportLink>
              {' or '}
              <SupportLink href={firefoxAddonsReviewsLink}>Firefox Add-ons</SupportLink>.
            </li>
            <li>
              {'Share feedback or report issues on '}
              <SupportLink href={githubLink}>GitHub</SupportLink>.
            </li>
            <li>Recommend the extension to friends and colleagues.</li>
          </ul>
        </section>
      </main>
    </div>
  )
}

render(<App />, document.querySelector('#app')!)
