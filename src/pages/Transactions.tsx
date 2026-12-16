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

// Stroked 24×24 glyphs; spread `svgProps` onto each <svg>.
const icons = {
  export: 'M12 15V4M8 8l4-4 4 4M5 14v5h14v-5',
  chart: 'M5 5v14h14M9 15v-4M13 15V8M17 15v-6',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
  plus: 'M12 5v14M5 12h14',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  filter: 'M4 7h16M7 12h10M10 17h4',
  sliders: 'M4 8h9M17 8h3M15 6v4M4 16h3M11 16h9M9 14v4',
  bank: 'M3 9 12 4l9 5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
}

const svgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

const headerButton =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface text-[15px] font-semibold text-fg-strong shadow-control'
const headerIconButton = cx(headerButton, 'w-8.25 justify-center')

function chipClass({ active = false, icon = false } = {}) {
  return cx(
    'inline-flex h-10.5 cursor-pointer items-center gap-2 rounded-lg bg-surface text-[16px] font-semibold whitespace-nowrap hover:bg-surface-subtle',
    active ? 'border-2 border-fg-strong px-3.25' : 'border border-line',
    icon ? 'w-10.5 justify-center text-fg' : 'text-fg-strong',
    !icon && !active && 'px-3.5',
  )
}

const badgeTones: Record<PayoutStatus, string> = {
  paid: 'border-success-line bg-success-bg text-success-fg',
  pending: 'border-info-line bg-info-bg text-info-fg',
  in_transit: 'border-info-line bg-info-bg text-info-fg',
  failed: 'border-danger-line bg-danger-bg text-danger-fg',
  canceled: 'border-neutral-line bg-neutral-bg text-neutral-fg',
  withdrawn: 'border-neutral-line bg-neutral-bg text-neutral-fg',
}

const th = 'h-10 border-b border-line px-4.5 text-[13px] font-semibold whitespace-nowrap'

// Rows are `group`s: cells highlight together on hover, with rounded outer corners,
// and the last row closes the table with a bottom border.
const td = cx(
  'h-12 px-4.5 whitespace-nowrap group-last:border-b group-last:border-line',
  'group-hover:bg-surface-subtle group-hover:first:rounded-l-lg group-hover:last:rounded-r-lg',
)

const pageButton =
  'grid size-6 cursor-pointer place-items-center text-fg-muted disabled:cursor-default'

export function Transactions() {
  const payouts = usePayouts()
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Payouts')
  const [activeFilter, setActiveFilter] = useState(statusFilters[0])

  const visible = activeFilter.statuses
    ? payouts.filter((p) => activeFilter.statuses!.includes(p.status))
    : payouts

  return (
    <>
      <div className="mt-4.5 flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-bold tracking-[-0.01em] text-fg-strong">Transactions</h1>
        <div className="flex gap-2">
          <button type="button" className={headerIconButton} aria-label="Export">
            <svg {...svgProps} width={14} height={14}>
              <path d={icons.export} />
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Reports">
            <svg {...svgProps} width={14} height={14}>
              <path d={icons.chart} />
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Settings">
            <svg {...svgProps} width={14} height={14}>
              <path d={icons.settings} />
            </svg>
          </button>
          <button
            type="button"
            className={cx(
              headerButton,
              'px-2.5 disabled:cursor-not-allowed disabled:border-line disabled:text-fg-disabled disabled:shadow-none max-[900px]:hidden',
            )}
            disabled
          >
            <svg {...svgProps} width={14} height={14}>
              <path d={icons.plus} />
            </svg>
            New payout
            <kbd className="ml-1.5 font-sans text-[12px] font-normal text-fg-disabled">N</kbd>
          </button>
        </div>
      </div>

      <div className="mt-6 flex gap-6.75 overflow-x-auto border-b border-line" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={tab === activeTab}
            className="-mb-px cursor-pointer border-b-2 border-transparent pb-2.5 text-[16px] font-semibold whitespace-nowrap text-fg aria-selected:border-fg-strong aria-selected:text-fg-strong"
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-4.5 mb-5.5 flex justify-between gap-3 max-[900px]:flex-col">
        <div className="flex flex-wrap gap-2.25">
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
            <svg {...svgProps} width={18} height={18}>
              <path d={icons.more} />
            </svg>
          </button>
        </div>
        <div className="flex flex-wrap gap-2.25">
          <button type="button" className={chipClass()}>
            <svg {...svgProps} width={16} height={16}>
              <path d={icons.filter} />
            </svg>
            Filter
          </button>
          <button type="button" className={chipClass({ icon: true })} aria-label="Edit columns">
            <svg {...svgProps} width={18} height={18}>
              <path d={icons.sliders} />
            </svg>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px] text-fg-strong">
          <thead>
            <tr>
              <th className={cx(th, 'w-40 text-right')}>Amount</th>
              <th className={cx(th, 'text-left')}>Status</th>
              <th className={cx(th, 'text-left')}>Arrive by</th>
              <th className={cx(th, 'text-left')}>Type</th>
              <th className={cx(th, 'w-2/5 text-left')}>Destination</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((payout) => (
              <tr key={payout.id} className="group cursor-pointer">
                <td className={cx(td, 'w-40 text-right')}>
                  <strong className="font-semibold">{formatAmount(payout.amount)}</strong>{' '}
                  <span className="font-medium text-fg">{payout.currency}</span>
                </td>
                <td className={td}>
                  <span
                    className={cx(
                      'inline-flex h-5 items-center rounded border px-1.5 text-[13px] leading-none',
                      badgeTones[payout.status],
                    )}
                  >
                    {payoutStatusLabels[payout.status]}
                  </span>
                </td>
                <td className={td}>{formatDate(payout.arrivalDate)}</td>
                <td className={td}>Payout to bank account</td>
                <td className={cx(td, 'w-2/5')}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="grid size-4.25 place-items-center rounded-[3px] bg-surface-muted text-fg">
                      <svg {...svgProps} width={12} height={12}>
                        <path d={icons.bank} />
                      </svg>
                    </span>
                    <span className="ml-1 tracking-[0.05em]">••••</span>
                    {payout.destination.bankLast4}
                  </span>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="h-12 border-b border-line px-4.5 text-center whitespace-nowrap text-fg-muted"
                >
                  No payouts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3.5 flex items-center gap-2 text-[13px] text-fg">
        <button type="button" className={pageButton} aria-label="Previous page" disabled>
          <svg {...svgProps} width={14} height={14}>
            <path d={icons.chevronLeft} />
          </svg>
        </button>
        <button type="button" className={pageButton} aria-label="Next page" disabled>
          <svg {...svgProps} width={14} height={14}>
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
