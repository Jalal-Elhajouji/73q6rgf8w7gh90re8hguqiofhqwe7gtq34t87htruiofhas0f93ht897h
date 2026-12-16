import { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { cx } from '../../lib/cx'
import { PayoutsTable } from './PayoutsTable'
import { usePayouts } from './payoutsDb'
import type { PayoutStatus } from './types'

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

function chipClass({ active = false, icon = false } = {}) {
  return cx(
    'inline-flex h-10.5 cursor-pointer items-center gap-2 rounded-lg bg-surface text-[16px] font-semibold whitespace-nowrap hover:bg-surface-subtle',
    active ? 'border-2 border-fg-strong px-3.25' : 'border border-line',
    icon ? 'w-10.5 justify-center text-fg' : 'text-fg-strong',
    !icon && !active && 'px-3.5',
  )
}

export function TransactionsPage() {
  const payouts = usePayouts()
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Payouts')
  const [activeFilter, setActiveFilter] = useState(statusFilters[0])

  const visible = activeFilter.statuses
    ? payouts.filter((p) => activeFilter.statuses!.includes(p.status))
    : payouts

  return (
    <>
      <PageHeader
        title="Transactions"
        actions={
          <>
            <Button size="icon" aria-label="Export">
              <Icon name="export" size={14} />
            </Button>
            <Button size="icon" aria-label="Reports">
              <Icon name="chart" size={14} />
            </Button>
            <Button size="icon" aria-label="Settings">
              <Icon name="settings" size={14} />
            </Button>
            <Button className="max-[900px]:hidden" disabled>
              <Icon name="plus" size={14} />
              New payout
              <kbd className="ml-1.5 font-sans text-[12px] font-normal text-fg-disabled">N</kbd>
            </Button>
          </>
        }
      />

      <div
        className="mt-6 flex gap-6.75 overflow-x-auto border-b border-line"
        role="tablist"
      >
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
            <Icon name="more" size={18} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2.25">
          <button type="button" className={chipClass()}>
            <Icon name="filter" size={16} />
            Filter
          </button>
          <button type="button" className={chipClass({ icon: true })} aria-label="Edit columns">
            <Icon name="sliders" size={18} />
          </button>
        </div>
      </div>

      <PayoutsTable payouts={visible} />

      <div className="mt-3.5 flex items-center gap-2 text-[13px] text-fg">
        <button type="button" className="grid size-6 cursor-pointer place-items-center text-fg-muted disabled:cursor-default" aria-label="Previous page" disabled>
          <Icon name="chevronLeft" size={14} />
        </button>
        <button type="button" className="grid size-6 cursor-pointer place-items-center text-fg-muted disabled:cursor-default" aria-label="Next page" disabled>
          <Icon name="chevronRight" size={14} />
        </button>
        <span className="ml-2">
          {visible.length ? `1–${visible.length}` : '0'} of {visible.length} results
        </span>
      </div>
    </>
  )
}
