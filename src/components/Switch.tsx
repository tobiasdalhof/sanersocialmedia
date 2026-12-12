import type { JSX } from 'preact'

type SwitchProps = {
  checked: boolean
  onChange: JSX.IntrinsicElements['input']['onChange']
} & Pick<JSX.IntrinsicElements['input'], 'aria-label' | 'aria-labelledby' | 'aria-describedby'>

export default function Switch(props: SwitchProps) {
  return (
    <label class="group flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm">
      <input type="checkbox" role="switch" class="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        class="relative h-5 w-9 shrink-0 rounded-full bg-switch-off inset-ring ring-focus inset-ring-switch-off-border transition group-hover:inset-ring-switch-off-border-hover peer-checked:bg-primary peer-checked:inset-ring-0 peer-focus-visible:ring-2 after:absolute after:top-0.75 after:left-0.75 after:size-3.5 after:rounded-full after:bg-foreground after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-switch-thumb"
      />
    </label>
  )
}
