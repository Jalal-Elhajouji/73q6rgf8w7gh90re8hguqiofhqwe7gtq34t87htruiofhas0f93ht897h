import type { ReactNode } from 'react'
import { Icon } from '../../components/ui/Icon'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { cx } from '../../lib/cx'
import { formatAmount, formatDate } from '../../lib/format'
import type { Payout } from './types'

const typeLabels: Record<Payout['type'], string> = {
  bank_account: 'Payout to bank account',
}

const th = 'h-10 border-b border-line px-4.5 text-[13px] font-semibold whitespace-nowrap'

// Rows are `group`s: cells highlight together on hover, with rounded outer corners,
// and the last row closes the table with a bottom border.
const td = cx(
  'h-12 px-4.5 whitespace-nowrap group-last:border-b group-last:border-line',
  'group-hover:bg-surface-subtle group-hover:first:rounded-l-lg group-hover:last:rounded-r-lg',
)

type PayoutsTableProps = {
  payouts: Payout[]
  onSelect?: (payout: Payout) => void
  /** Extra controls rendered in a trailing column for each row. */
  renderActions?: (payout: Payout) => ReactNode
}

export function PayoutsTable({ payouts, onSelect, renderActions }: PayoutsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 text-[15px] text-fg-strong">
        <thead>
          <tr>
            <th className={cx(th, 'w-40 text-right')}>Amount</th>
            <th className={cx(th, 'text-left')}>Status</th>
            <th className={cx(th, 'text-left')}>Arrive by</th>
            <th className={cx(th, 'text-left')}>Type</th>
            <th className={cx(th, 'w-2/5 text-left')}>Destination</th>
            {renderActions && (
              <th className={cx(th, 'w-[1%] text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {payouts.map((payout) => (
            <tr
              key={payout.id}
              className="group cursor-pointer"
              onClick={onSelect && (() => onSelect(payout))}
            >
              <td className={cx(td, 'w-40 text-right')}>
                <strong className="font-semibold">{formatAmount(payout.amount)}</strong>{' '}
                <span className="font-medium text-fg">{payout.currency}</span>
              </td>
              <td className={td}>
                <StatusBadge status={payout.status} />
              </td>
              <td className={td}>{formatDate(payout.arrivalDate)}</td>
              <td className={td}>{typeLabels[payout.type]}</td>
              <td className={cx(td, 'w-2/5')}>
                <span className="inline-flex items-center gap-1.5">
                  <span className="grid size-4.25 place-items-center rounded-[3px] bg-surface-muted text-fg">
                    <Icon name="bank" size={12} />
                  </span>
                  <span className="ml-1 tracking-[0.05em]">••••</span>
                  {payout.destination.bankLast4}
                </span>
              </td>
              {renderActions && (
                <td className={cx(td, 'w-[1%] text-right')}>{renderActions(payout)}</td>
              )}
            </tr>
          ))}
          {payouts.length === 0 && (
            <tr>
              <td
                colSpan={renderActions ? 6 : 5}
                className="h-12 border-b border-line px-4.5 text-center whitespace-nowrap text-fg-muted"
              >
                No payouts yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
