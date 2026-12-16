import { useState } from 'react'
import { usePayouts } from '../features/transactions/payoutsDb'
import { payoutStatusLabels } from '../features/transactions/statusLabels'
import type { PayoutStatus } from '../features/transactions/types'
import { cx } from '../lib/cx'
import { formatAmount, formatDate } from '../lib/format'

const tabs = ['Payments', 'Payouts', 'Standalone 3DS', 'All activity'] as const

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
  plus: 'M6 .75v10.5M.75 6h10.5',
  filter: 'M1.25 3.25h13.5M3.75 8h8.5M6.25 12.75h3.5',
  columns: 'M7.5 4.75h6.25M2.25 11.25h6.25',
  chevronLeft: 'm15 6-6 6 6 6',
  chevronRight: 'm9 6 6 6-6 6',
}

// Filled 12×12 glyphs for the header buttons, one or more paths each.
const headerIcons = {
  export: [
    'M10.75 7.25a.75.75 0 0 1 .75.75v2.75a.75.75 0 0 1-.75.75h-9.5a.75.75 0 0 1-.75-.75V8A.75.75 0 0 1 2 8v2h8V8a.75.75 0 0 1 .75-.75Z',
    'M6.47.219a.752.752 0 0 1 1.061 0l3 3.007a.752.752 0 0 1 0 1.06l-3 2.995A.751.751 0 0 1 6.47 6.22l1.716-1.713H5.5a.75.75 0 0 0-.75.75V8a.75.75 0 0 1-1.5 0V5.256a2.25 2.25 0 0 1 2.25-2.25h2.691L6.47 1.28a.751.751 0 0 1 0-1.061Z',
  ],
  chart: [
    'M1.25.25A.75.75 0 0 1 2 1v8.75c0 .138.112.25.25.25H11a.75.75 0 0 1 0 1.5H2.25A1.75 1.75 0 0 1 .5 9.75V1a.75.75 0 0 1 .75-.75Z',
    'M4 4.25a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 4 4.25Zm3-2a.75.75 0 0 1 .75.75v5a.75.75 0 0 1-1.5 0V3A.75.75 0 0 1 7 2.25Zm3-2a.75.75 0 0 1 .75.75v7a.75.75 0 0 1-1.5 0V1A.75.75 0 0 1 10 .25Z',
  ],
}

// The same filled cog as the top bar's settings button, on a 16×16 grid.
const settingsPaths = [
  'M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 1.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
  'M7.41 14.5h1.18l.053-.832a1.753 1.753 0 0 1 1.08-1.509 1.752 1.752 0 0 1 1.83.303l.625.552.836-.835-.552-.626a1.752 1.752 0 0 1-.303-1.83 1.753 1.753 0 0 1 1.509-1.08l.832-.052V7.409l-.832-.052a1.753 1.753 0 0 1-1.509-1.08 1.752 1.752 0 0 1 .303-1.83l.552-.625-.836-.836-.625.552a1.752 1.752 0 0 1-1.83.303 1.753 1.753 0 0 1-1.08-1.509L8.59 1.5H7.409l-.052.832a1.753 1.753 0 0 1-1.08 1.509 1.752 1.752 0 0 1-1.83-.303l-.625-.552-.836.836.552.625a1.753 1.753 0 0 1-1.205 2.91L1.5 7.41v1.182l.832.052a1.753 1.753 0 0 1 1.509 1.08 1.752 1.752 0 0 1-.303 1.83l-.552.625.836.836.625-.552a1.752 1.752 0 0 1 1.83-.303 1.753 1.753 0 0 1 1.08 1.509l.052.832Zm-2.896-.122c.064-.04.125-.085.183-.136l.742-.655a.252.252 0 0 1 .264-.042.25.25 0 0 1 .157.216l.062.989a1.34 1.34 0 0 0 .07.35c.18.526.679.9 1.26.9h1.495a1.334 1.334 0 0 0 1.331-1.25l.062-.989a.253.253 0 0 1 .157-.216.252.252 0 0 1 .263.042l.743.655a1.338 1.338 0 0 0 .297.199c.5.244 1.117.156 1.528-.256l1.057-1.057a1.334 1.334 0 0 0 .057-1.825l-.655-.742a.252.252 0 0 1-.042-.264.253.253 0 0 1 .216-.157l.989-.062a1.341 1.341 0 0 0 .35-.07c.526-.18.9-.679.9-1.26V7.252a1.334 1.334 0 0 0-1.25-1.331l-.989-.062a.253.253 0 0 1-.216-.157.252.252 0 0 1 .042-.264l.655-.742a1.34 1.34 0 0 0 .199-.297c.244-.5.156-1.117-.256-1.528l-1.057-1.057a1.334 1.334 0 0 0-1.825-.057l-.742.655a.252.252 0 0 1-.264.042.253.253 0 0 1-.157-.216l-.062-.989a1.34 1.34 0 0 0-.07-.35A1.33 1.33 0 0 0 8.749 0H7.252a1.334 1.334 0 0 0-1.331 1.25l-.062.989a.253.253 0 0 1-.157.216.252.252 0 0 1-.264-.042l-.742-.655a1.34 1.34 0 0 0-.297-.199 1.334 1.334 0 0 0-1.528.256L1.815 2.872a1.334 1.334 0 0 0-.057 1.825l.655.743c.064.072.08.174.042.263a.253.253 0 0 1-.216.157l-.989.062a1.34 1.34 0 0 0-.35.07c-.526.18-.9.679-.9 1.26v1.495a1.334 1.334 0 0 0 1.25 1.331l.989.062c.096.006.18.068.216.157a.252.252 0 0 1-.042.264l-.655.742a1.344 1.344 0 0 0-.199.297c-.244.5-.156 1.117.256 1.528l1.057 1.057a1.334 1.334 0 0 0 1.642.193Z',
]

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
            <svg width={12} height={12} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              {headerIcons.export.map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Reports">
            <svg width={12} height={12} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              {headerIcons.chart.map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
          </button>
          <button type="button" className={headerIconButton} aria-label="Settings">
            <svg
              width={12}
              height={12}
              viewBox="0 0 16 16"
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
              aria-hidden="true"
            >
              {settingsPaths.map((d) => (
                <path key={d} d={d} />
              ))}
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
            className="-mb-px cursor-pointer border-b-3 border-transparent pb-2 text-[14px] font-semibold whitespace-nowrap text-fg aria-selected:border-fg-strong aria-selected:text-fg-strong"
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
        <label className="flex h-10 min-w-0 flex-1 items-center gap-3 rounded-lg border border-line px-3.75 text-fg">
          <svg
            width={12}
            height={12}
            viewBox="0 0 12 12"
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
            aria-hidden="true"
          >
            <path d="M7.883 9.085a5 5 0 1 1 1.202-1.202l2.666 2.666a.847.847 0 0 1 0 1.202.847.847 0 0 1-1.202 0L7.883 9.085ZM8.3 5a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0Z" />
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
                  <strong className="font-semibold tracking-wide">{formatAmount(payout.amount)}</strong>{' '}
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
                  <span className="flex items-center gap-2">
                    <span className="grid size-4 place-items-center rounded-[3px] bg-surface-strong text-[#474e5a]">
                      <svg width={16} height={16} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M15.592 5.093a.938.938 0 0 1 .816 0l8.885 4.29c.433.209.707.646.707 1.126V12.5c0 .69-.56 1.25-1.25 1.25h-1.875v5.983l2.434 1.217c.424.212.691.645.691 1.118v1.682c0 .69-.56 1.25-1.25 1.25H7.25C6.56 25 6 24.44 6 23.75v-1.68c0-.476.27-.91.696-1.122l2.462-1.216-.028-5.982H7.25c-.69 0-1.25-.56-1.25-1.25v-1.991c0-.48.275-.917.707-1.126l8.885-4.29ZM21 20.313V13.75h-1.875v6.563a.937.937 0 1 1-1.875 0V13.75h-2.5v6.563a.937.937 0 1 1-1.875 0V13.75h-1.87l.031 6.558a.937.937 0 0 1-.522.845l-2.639 1.304v.668h16.25v-.67l-2.607-1.304a.937.937 0 0 1-.518-.838Zm3.125-8.438v-.974L16 6.979 7.875 10.9v.974h16.25Z"
                        />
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
