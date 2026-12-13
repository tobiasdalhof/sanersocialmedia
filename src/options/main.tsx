import type { RuleMode, SiteSettings, SitesSettings } from '~/settings'
import type { SiteRule } from '~/sites/site'
import type { RegisteredSite } from '~/sites'
import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import logo from '~/assets/logo.svg'
import Button from '~/components/Button'
import Select from '~/components/Select'
import Switch from '~/components/Switch'
import { chromeWebStoreReviewsLink } from '~/links'
import {
  getRuleMode,
  getSitesSettings,
  setAllSitesEnabled,
  setRuleMode,
  toggleSite,
} from '~/settings'
import { sites } from '~/sites'
import '~/ui.css'

const githubLink = 'https://github.com/tobiasdalhof/sanersocialmedia'

function SiteRules({ site, settings }: { site: RegisteredSite; settings: SiteSettings }) {
  const groups = new Map<string | undefined, SiteRule[]>()
  const rules: readonly SiteRule[] = site.rules

  for (const rule of rules) {
    const group = groups.get(rule.group) ?? []
    group.push(rule)
    groups.set(rule.group, group)
  }

  return (
    <div class="space-y-4 p-4 sm:p-5">
      {Array.from(groups, ([group, rules]) => {
        const Group = group ? 'fieldset' : 'div'
        return (
          <Group
            key={group ?? ''}
            class={
              group ? 'min-w-0 rounded-xl border border-border px-3 pt-1.5 pb-2 sm:px-4' : undefined
            }
          >
            {group && (
              <legend class="rounded-md bg-neutral px-2 py-0.5 text-xs font-semibold text-foreground-muted ring-1 ring-border">
                {group}
              </legend>
            )}
            <div class="space-y-1">
              {rules.map(rule => {
                const mode = getRuleMode(settings.rules[rule.id])
                const labelId = `rule-${site.id}-${rule.id}`

                return (
                  <div
                    key={rule.id}
                    class="flex min-h-10 items-center justify-between gap-3 py-1 text-sm leading-snug max-[400px]:flex-col max-[400px]:items-stretch max-[400px]:gap-2"
                  >
                    <span id={labelId} class="min-w-0 wrap-break-word">
                      {rule.name}
                    </span>
                    <Select
                      aria-labelledby={labelId}
                      value={mode}
                      class={`w-32 shrink-0 max-[400px]:w-full sm:w-36 ${mode !== 'off' ? 'text-foreground' : 'text-foreground-subtle'}`}
                      onChange={event =>
                        setRuleMode(site, rule.id, event.currentTarget.value as RuleMode)
                      }
                    >
                      <option value="off">Off</option>
                      <option value="on">On</option>
                      <option value="always">Always on</option>
                    </Select>
                  </div>
                )
              })}
            </div>
          </Group>
        )
      })}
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
      class="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface text-foreground shadow-2xl backdrop:bg-overlay/65 sm:max-h-[calc(100dvh-4rem)]"
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close()
        }
      }}
    >
      <header class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-5">
        <h2
          id="site-settings-heading"
          class="flex min-w-0 items-center gap-3 text-lg font-semibold tracking-tight text-foreground-strong"
        >
          <img src={site.logoSvg} alt="" class="size-7 shrink-0 rounded-md" />
          {site.name}
        </h2>
        <Button size="icon" aria-label="Close" onClick={() => dialogRef.current?.close()}>
          <span aria-hidden="true" class="icon-[mdi--close] text-lg" />
        </Button>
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
          <img src={logo} alt="" class="size-7 shrink-0 rounded-full" />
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
              <SupportLink href={chromeWebStoreReviewsLink}>Chrome Web Store</SupportLink>.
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
