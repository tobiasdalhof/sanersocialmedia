import type { JSX } from 'preact'

const variants = {
  default: 'bg-neutral hover:bg-neutral-hover active:bg-neutral-active',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active',
  critical:
    'bg-critical text-critical-foreground hover:bg-critical-hover active:bg-critical-active',
}

type ButtonProps = {
  variant?: keyof typeof variants
  size?: 'default' | 'icon'
} & (
  | (JSX.IntrinsicElements['button'] & { href?: never })
  | (JSX.IntrinsicElements['a'] & { href: string })
)

export default function Button({
  variant = 'default',
  size = 'default',
  class: className = '',
  ...props
}: ButtonProps) {
  const sizeClasses = size === 'icon' ? 'size-11' : 'px-3 py-2'
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm text-center text-sm leading-none font-semibold whitespace-nowrap ring-focus transition-colors outline-hidden focus-visible:ring-2 ${sizeClasses} ${variants[variant]} ${className}`

  if (props.href !== undefined) {
    return <a {...props} class={classes} />
  }

  return <button type="button" {...props} class={classes} />
}
