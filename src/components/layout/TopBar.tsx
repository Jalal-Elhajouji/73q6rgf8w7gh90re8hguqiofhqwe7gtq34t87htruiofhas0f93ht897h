import { cx } from '../../lib/cx'
import { Icon } from '../ui/Icon'
import { BellIcon, HelpIcon, PlusIcon, SettingsIcon } from './TopBarIcons'

const iconButton =
  'relative grid size-8.5 cursor-pointer place-items-center rounded-md text-fg hover:bg-surface-hover'

// Unread indicator in the top-right corner of an icon button.
const dot =
  'after:absolute after:top-2 after:right-2.25 after:size-2.25 after:rounded-full after:border-[1.5px] after:border-surface after:bg-accent'

export function TopBar() {
  return (
    <header className="flex h-17 items-center justify-between gap-4">
      <label className="flex h-10 w-100 max-w-full items-center gap-2.5 rounded-lg bg-surface-subtle px-3.5 text-fg-strong">
        <Icon name="search" size={16} />
        <input
          type="search"
          placeholder="Search"
          aria-label="Search"
          className="min-w-0 flex-1 px-0.5 text-[15px] text-fg-strong outline-none placeholder:text-fg"
        />
      </label>

      <div className="flex items-center gap-2.5">
        <button type="button" className={iconButton} aria-label="Help">
          <HelpIcon />
        </button>
        <button type="button" className={cx(iconButton, dot)} aria-label="Notifications">
          <BellIcon />
        </button>
        <button type="button" className={iconButton} aria-label="Settings">
          <SettingsIcon />
        </button>
        <button
          type="button"
          className="ml-1 grid size-5.75 cursor-pointer place-items-center rounded-full bg-accent text-white"
          aria-label="Create"
        >
          <PlusIcon />
        </button>
      </div>
    </header>
  )
}
