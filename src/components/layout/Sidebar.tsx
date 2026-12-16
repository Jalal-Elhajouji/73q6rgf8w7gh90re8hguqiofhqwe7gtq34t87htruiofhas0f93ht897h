import { cx } from '../../lib/cx'
import { NavIcon, type NavIconName } from './NavIcon'

type NavItem = {
  label: string
  icon: NavIconName
  /** Route path; items without one are placeholders. */
  path?: string
  expandable?: boolean
}

const primaryNav: NavItem[] = [
  { label: 'Home', icon: 'home', path: '/' },
  { label: 'Balances', icon: 'balances' },
  { label: 'Transactions', icon: 'transactions', path: '/transactions' },
  { label: 'Customers', icon: 'customers' },
  { label: 'Product catalog', icon: 'catalog' },
]

const shortcuts: NavItem[] = [
  { label: 'Identity', icon: 'identity' },
  { label: 'Billing overview', icon: 'clock' },
]

const products: NavItem[] = [
  { label: 'Payments', icon: 'wallet', expandable: true },
  { label: 'Billing', icon: 'billing', expandable: true },
  { label: 'Reporting', icon: 'reporting', expandable: true },
  { label: 'Apps', icon: 'apps', expandable: true },
  { label: 'More', icon: 'more', expandable: true },
]

function NavList({ items, currentPath }: { items: NavItem[]; currentPath: string }) {
  return (
    <ul>
      {items.map((item) => {
        const active = item.path === currentPath
        return (
          <li key={item.label}>
            <a
              href={item.path ? `#${item.path}` : '#'}
              onClick={item.path ? undefined : (event) => event.preventDefault()}
              className={cx(
                'group flex h-7.5 items-center gap-3 pr-1.5 pl-1 text-sm hover:text-nav-active',
                active ? 'font-semibold text-nav-active' : 'text-nav',
              )}
              aria-current={active ? 'page' : undefined}
            >
              <NavIcon
                name={item.icon}
                className={cx(
                  'shrink-0 group-hover:text-nav-active',
                  active ? 'text-nav-active' : 'text-nav-icon',
                )}
              />
              <span className="relative -top-px flex-1 truncate">{item.label}</span>
              {item.expandable && (
                <NavIcon
                  name="chevronDown"
                  size={12}
                  className={cx(
                    'shrink-0 group-hover:text-nav-active',
                    active ? 'text-nav-active' : 'text-nav-icon',
                  )}
                />
              )}
            </a>
          </li>
        )
      })}
    </ul>
  )
}

const navHeading = 'relative -top-px mt-8.5 mb-1 text-xs font-normal text-nav-heading'

export function Sidebar({ currentPath }: { currentPath: string }) {
  return (
    <aside className="sticky top-0 h-screen w-60 shrink-0 overflow-y-auto border-r border-line bg-surface px-5 pt-3.75 pb-6 max-[900px]:hidden">
      <button
        type="button"
        className="mb-8.25 flex w-full cursor-pointer items-center gap-2 rounded-md pr-1.5 text-left text-nav-icon"
      >
        <span className="relative grid size-6 shrink-0 place-items-center rounded-[5px] bg-[#f5f6f8] text-[11px] font-semibold text-nav">
          I
          <span className="absolute -right-0.75 -bottom-0.75 grid size-3 place-items-center rounded-[3px] bg-white text-[4.5px] font-extrabold tracking-[-0.1px] text-fg-strong shadow-[0_0_0_1px_#fff] before:absolute before:top-px before:h-1 before:w-1.75 before:rounded-t-[1px] before:bg-[#fbc02d]">
            WIX
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col text-[13px] leading-4 text-nav">
          <span className="truncate font-semibold">idlvr.com.au</span>
          <span className="truncate">WIX.com</span>
        </span>
        <NavIcon name="chevronDown" size={12} />
      </button>

      <nav aria-label="Main">
        <NavList items={primaryNav} currentPath={currentPath} />

        <h2 className={navHeading}>Shortcuts</h2>
        <NavList items={shortcuts} currentPath={currentPath} />

        <h2 className={navHeading}>Products</h2>
        <NavList items={products} currentPath={currentPath} />
      </nav>
    </aside>
  )
}
