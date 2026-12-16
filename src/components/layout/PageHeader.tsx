import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  /** Buttons shown on the right of the title. */
  actions?: ReactNode
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <div className="mt-4.5 flex items-center justify-between gap-4">
      <h1 className="text-[32px] font-bold tracking-[-0.01em] text-fg-strong">{title}</h1>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}
