import type { RuleMode, SiteSettings } from '~/settings'
import type { SiteRule } from '~/sites/site'
import type { RegisteredSite } from '~/sites'
import { useLayoutEffect, useRef } from 'preact/hooks'
import Button from '~/components/Button'
import Select from '~/components/Select'
import { getRuleMode, setRuleMode } from '~/settings'
import './SiteSettingsDialog.css'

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

export default function SiteSettingsDialog({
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
      class="site-settings-dialog fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface text-foreground scheme-dark shadow-2xl backdrop:bg-overlay/65 sm:max-h-[calc(100dvh-4rem)]"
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
