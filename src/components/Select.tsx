import type { JSX } from 'preact'
import './Select.css'

type SelectProps = JSX.IntrinsicElements['select']

export default function Select({ class: className = '', ...props }: SelectProps) {
  const classes = `ui-select min-h-8 gap-2 rounded-lg border border-border/75 bg-surface-raised/70 px-3 py-1 text-sm scheme-dark ring-focus outline-hidden transition-colors focus-visible:ring-2 enabled:cursor-pointer enabled:hover:border-border-hover enabled:hover:bg-surface-raised disabled:opacity-50 ${className}`

  return <select {...props} class={classes} />
}
