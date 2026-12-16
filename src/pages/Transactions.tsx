import { useState } from 'react'
import { usePayouts } from '../features/transactions/payoutsDb'
import { payoutStatusLabels } from '../features/transactions/statusLabels'
import type { PayoutStatus } from '../features/transactions/types'
import { cx } from '../lib/cx'
import { formatAmount, formatDate } from '../lib/format'

const tabs = ['Payments', 'Payouts', 'All activity'] as const

type StatusFilter = {
  label: string
  statuses: PayoutStatus[] | null
}

const statusFilters: StatusFilter[] = [
  { label: 'All', statuses: null },
  { label: 'Paid', statuses: ['paid'] },
  { label: 'Pending or in transit', statuses: ['pending', 'in_transit'] },
  { label: 'Failed', statuses: ['failed'] },
  { label: 'Canceled', statuses: ['canceled'] },
]

// Stroked 16×16 glyphs; spread `svgProps` onto each <svg>.
const icons = {
  export: 'M2.75 9v3.25a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-1.5M5.5 10.5c0-3 2-4.75 5-4.75h3M11.25 3.25l2.5 2.5-2.5 2.5',
  chart: 'M2.75 2.75v9.5a1 1 0 0 0 1 1h9.5M6.25 8.5v2M9 6.25v4.25M11.75 4v6.25',
  plus: 'M6 .75v10.5M.75 6h10.5',
  filter: 'M1.25 3.25h13.5M3.75 8h8.5M6.25 12.75h3.5',
  columns: 'M7.5 4.75h6.25M2.25 11.25h6.25',
  search: 'm14.25 14.25-3.5-3.5M6.75 12a5.25 5.25 0 1 0 0-10.5 5.25 5.25 0 0 0 0 10.5Z',
  bank: 'M3 9 12 4l9 5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
}

// The settings cog is drawn on a 24×24 grid.
const settingsPath =
  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z'

const svgProps = {
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

const headerIconButton =
  'grid size-7.5 cursor-pointer place-items-center rounded-md border border-line-strong bg-surface text-fg'

function chipClass({ active = false, icon = false } = {}) {
  return cx(
    'inline-flex h-9.5 cursor-pointer items-center rounded-lg bg-surface text-[14px] font-semibold whitespace-nowrap hover:bg-surface-subtle',
    active ? 'border-2 border-fg-strong px-2.75' : 'border border-line',
    icon ? 'w-9.5 justify-center text-fg' : cx('text-fg-strong', !active && 'px-3'),
  )
}

const toolButton =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line bg-surface text-[14px] font-semibold hover:bg-surface-subtle'

const badgeTones: Record<PayoutStatus, string> = {
  paid: 'border-success-line bg-success-bg text-success-fg',
  pending: 'border-info-line bg-info-bg text-info-fg',
  in_transit: 'border-info-line bg-info-bg text-info-fg',
  failed: 'border-danger-line bg-danger-bg text-danger-fg',
  canceled: 'border-neutral-line bg-neutral-bg text-neutral-fg',
  withdrawn: 'border-neutral-line bg-neutral-bg text-neutral-fg',
}

const th = 'h-10 border-b border-line px-4 text-[12px] font-semibold whitespace-nowrap text-fg'
const td = 'h-11 border-b border-line px-4 whitespace-nowrap group-hover:bg-surface-subtle'

const pageButton = 'grid size-6 cursor-pointer place-items-center text-fg-disabled disabled:cursor-default'

export function Transactions() {
  const payouts = usePayouts()
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Payouts')
  const [activeFilter, setActiveFilter] = useState(statusFilters[0])
  const [query, setQuery] = useState('')

  const search = query.trim().toLowerCase()
  const visible = payouts.filter(
    (p) =>
      (!activeFilter.statuses || activeFilter.statuses.includes(p.status)) &&
      (!search ||
        p.id.toLowerCase().includes(search) ||
        p.destination.bankLast4.includes(search)),
  )

  return (
    <>
      <div className="mt-4.25 flex items-center justify-between gap-4">
        <h1 className="relative top-px text-[28px] font-bold text-fg-strong">Transactions</h1>
        <div className="flex gap-1.5">
          <button type="button" className={headerIconButton} aria-label="Export">
            <svg {...svgProps} width={16} height={16}>
              <path d={icons.export} />
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Reports">
            <svg {...svgProps} width={16} height={16}>
              <path d={icons.chart} />
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Settings">
            <svg {...svgProps} viewBox="0 0 24 24" strokeWidth={1.8} width={16} height={16}>
              <path d={settingsPath} />
            </svg>
          </button>
          <button
            type="button"
            className="inline-flex h-7.5 cursor-not-allowed items-center gap-1.5 rounded-md border border-line pr-3 pl-2 text-[14px] font-semibold text-fg-disabled max-[900px]:hidden"
            disabled
          >
            <svg {...svgProps} viewBox="0 0 12 12" strokeWidth={1.25} width={12} height={12}>
              <path d={icons.plus} />
            </svg>
            New payout
            <kbd className="ml-1 font-sans text-[11px] font-normal">N</kbd>
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-6 overflow-x-auto border-b border-line-strong" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={tab === activeTab}
            className="-mb-px cursor-pointer border-b-2 border-transparent pb-2 text-[14px] font-semibold whitespace-nowrap text-fg aria-selected:border-fg-strong aria-selected:text-fg-strong"
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {statusFilters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            className={chipClass({ active: filter === activeFilter })}
            onClick={() => setActiveFilter(filter)}
          >
            {filter.label}
          </button>
        ))}
        <button type="button" className={chipClass({ icon: true })} aria-label="More filters">
          <svg viewBox="0 0 16 16" width={16} height={16} fill="currentColor" aria-hidden="true">
            <circle cx="3.5" cy="8" r="1" />
            <circle cx="8" cy="8" r="1" />
            <circle cx="12.5" cy="8" r="1" />
          </svg>
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2.75 rounded-lg border border-line px-3.5 text-fg">
          <svg {...svgProps} width={13.5} height={13.5}>
            <path d={icons.search} />
          </svg>
          <input
            type="search"
            placeholder="Search by payout ID or last 4 digits of destination"
            aria-label="Search payouts"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 text-[14px] text-fg-strong outline-none placeholder:text-fg-muted"
          />
        </label>
        <button type="button" className={cx(toolButton, 'px-3.5 text-fg-strong')}>
          <svg {...svgProps} width={16} height={16} className="text-fg">
            <path d={icons.filter} />
          </svg>
          Filter
        </button>
        <button type="button" className={cx(toolButton, 'w-10 text-fg')} aria-label="Edit columns">
          <svg {...svgProps} width={16} height={16}>
            <path d={icons.columns} />
            <circle cx="4.75" cy="4.75" r="2.25" />
            <circle cx="11.25" cy="11.25" r="2.25" />
          </svg>
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[14px] text-fg-strong">
          <thead>
            <tr>
              <th className={cx(th, 'w-41 text-right')}>Amount</th>
              <th className={cx(th, 'w-28 text-left')}>Status</th>
              <th className={cx(th, 'w-31.75 text-left')}>Arrive by</th>
              <th className={cx(th, 'w-49 text-left')}>Type</th>
              <th className={cx(th, 'text-left')}>Destination</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((payout) => (
              <tr key={payout.id} className="group cursor-pointer">
                <td className={cx(td, 'text-right')}>
                  <strong className="font-semibold">{formatAmount(payout.amount)}</strong>{' '}
                  <span className="ml-1 text-fg">{payout.currency}</span>
                </td>
                <td className={td}>
                  <span
                    className={cx(
                      'inline-flex h-5 items-center rounded border px-1.5 text-[12px] leading-none font-medium',
                      badgeTones[payout.status],
                    )}
                  >
                    {payoutStatusLabels[payout.status]}
                  </span>
                </td>
                <td className={td}>{formatDate(payout.arrivalDate)}</td>
                <td className={td}>Payout to bank account</td>
                <td className={td}>
                  <span className="inline-flex items-center gap-2">
                    <span className="relative top-px grid size-4 place-items-center rounded-[3px] bg-surface-strong text-[#474e5a]">
                      <svg {...svgProps} viewBox="0 0 24 24" strokeWidth={1.8} width={12} height={12}>
                        <path d={icons.bank} />
                      </svg>
                    </span>
                    <span>•••• {payout.destination.bankLast4}</span>
                  </span>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={5} className="h-11 border-b border-line px-4 text-center text-fg-muted">
                  No payouts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-2.5 flex items-center gap-1 text-[12px] text-fg">
        <button type="button" className={pageButton} aria-label="Previous page" disabled>
          <svg {...svgProps} viewBox="0 0 24 24" strokeWidth={2} width={12} height={12}>
            <path d={icons.chevronLeft} />
          </svg>
        </button>
        <button type="button" className={pageButton} aria-label="Next page" disabled>
          <svg {...svgProps} viewBox="0 0 24 24" strokeWidth={2} width={12} height={12}>
            <path d={icons.chevronRight} />
          </svg>
        </button>
        <span className="ml-2">
          {visible.length ? `1–${visible.length}` : '0'} of {visible.length} results
        </span>
      </div>
    </>
  )
}
