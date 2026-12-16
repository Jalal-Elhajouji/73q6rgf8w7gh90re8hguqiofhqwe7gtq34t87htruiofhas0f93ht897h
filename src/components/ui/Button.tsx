import type { ComponentProps } from 'react'
import { cx } from '../../lib/cx'

const variants = {
  default: 'border-line-strong bg-surface text-fg-strong',
  primary: 'border-accent bg-accent text-white hover:brightness-95',
  danger: 'border-line-strong bg-surface text-danger-fg',
  dangerSolid: 'border-danger-solid bg-danger-solid text-white',
}

const sizes = {
  md: 'px-2.5',
  icon: 'w-8.25 justify-center',
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export function Button({
  variant = 'default',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border text-[15px] font-semibold shadow-control',
        'disabled:cursor-not-allowed disabled:border-line disabled:text-fg-disabled disabled:shadow-none',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  )
}
