import { payoutStatusLabels } from '../../features/transactions/statusLabels'
import type { PayoutStatus } from '../../features/transactions/types'
import { cx } from '../../lib/cx'

const tones: Record<PayoutStatus, string> = {
  paid: 'border-success-line bg-success-bg text-success-fg',
  pending: 'border-info-line bg-info-bg text-info-fg',
  in_transit: 'border-info-line bg-info-bg text-info-fg',
  failed: 'border-danger-line bg-danger-bg text-danger-fg',
  canceled: 'border-neutral-line bg-neutral-bg text-neutral-fg',
  withdrawn: 'border-neutral-line bg-neutral-bg text-neutral-fg',
}

export function StatusBadge({ status }: { status: PayoutStatus }) {
  return (
    <span
      className={cx(
        'inline-flex h-5 items-center rounded border px-1.5 text-[13px] leading-none',
        tones[status],
      )}
    >
      {payoutStatusLabels[status]}
    </span>
  )
}
