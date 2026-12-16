import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

type DialogProps = {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

/** Modal dialog that opens on mount. Closes on Escape, backdrop click or the close button. */
export function Dialog({ title, onClose, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="m-auto w-[min(480px,calc(100vw-32px))] rounded-xl bg-surface p-0 text-fg shadow-dialog backdrop:bg-[rgba(26,27,37,0.35)]"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div>
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[18px] font-bold text-fg-strong">{title}</h2>
          <button
            type="button"
            className="grid size-7 cursor-pointer place-items-center rounded-md text-fg-muted hover:bg-surface-hover"
            aria-label="Close"
            onClick={onClose}
          >
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="p-5">{children}</div>
        {footer && (
          <footer className="flex justify-end gap-2 border-t border-line px-5 py-3.5">{footer}</footer>
        )}
      </div>
    </dialog>
  )
}
