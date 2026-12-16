import { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Icon } from '../../components/ui/Icon'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { formatAmount, formatDate } from '../../lib/format'
import { PayoutsTable } from '../transactions/PayoutsTable'
import { createPayout, deletePayout, updatePayout, usePayouts } from '../transactions/payoutsDb'
import type { Payout } from '../transactions/types'
import { PayoutFormDialog } from './PayoutFormDialog'
import { cx } from '../../lib/cx'

type Modal =
  | { kind: 'create' }
  | { kind: 'view'; payout: Payout }
  | { kind: 'edit'; payout: Payout }
  | { kind: 'delete'; payout: Payout }

const rowAction =
  'grid size-7.5 cursor-pointer place-items-center rounded-md text-fg-muted hover:bg-surface-muted'

export function HomePage() {
  const payouts = usePayouts()
  const [modal, setModal] = useState<Modal | null>(null)
  const close = () => setModal(null)

  return (
    <>
      <PageHeader
        title="Payouts"
        actions={
          <Button variant="primary" onClick={() => setModal({ kind: 'create' })}>
            <Icon name="plus" size={14} />
            New payout
          </Button>
        }
      />

      <div className="mt-7">
        <PayoutsTable
          payouts={payouts}
          onSelect={(payout) => setModal({ kind: 'view', payout })}
          renderActions={(payout) => (
            <div className="inline-flex gap-1" onClick={(event) => event.stopPropagation()}>
              <button
                type="button"
                className={cx(rowAction, 'hover:text-fg-strong')}
                aria-label="Edit payout"
                onClick={() => setModal({ kind: 'edit', payout })}
              >
                <Icon name="edit" size={15} />
              </button>
              <button
                type="button"
                className={cx(rowAction, 'hover:text-danger-fg')}
                aria-label="Delete payout"
                onClick={() => setModal({ kind: 'delete', payout })}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          )}
        />
      </div>

      {modal?.kind === 'create' && (
        <PayoutFormDialog
          onClose={close}
          onSubmit={(input) => {
            createPayout(input)
            close()
          }}
        />
      )}

      {modal?.kind === 'edit' && (
        <PayoutFormDialog
          payout={modal.payout}
          onClose={close}
          onSubmit={(input) => {
            updatePayout(modal.payout.id, input)
            close()
          }}
        />
      )}

      {modal?.kind === 'view' && (
        <Dialog
          title="Payout details"
          onClose={close}
          footer={
            <>
              <Button
                variant="danger"
                onClick={() => setModal({ kind: 'delete', payout: modal.payout })}
              >
                Delete
              </Button>
              <Button
                variant="primary"
                onClick={() => setModal({ kind: 'edit', payout: modal.payout })}
              >
                Edit
              </Button>
            </>
          }
        >
          <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-3 text-[14px] *:[dd]:text-fg-strong *:[dt]:text-fg-muted">
            <dt>Amount</dt>
            <dd>
              {formatAmount(modal.payout.amount)} {modal.payout.currency}
            </dd>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={modal.payout.status} />
            </dd>
            <dt>Arrive by</dt>
            <dd>{formatDate(modal.payout.arrivalDate)}</dd>
            <dt>Destination</dt>
            <dd>Bank account •••• {modal.payout.destination.bankLast4}</dd>
            <dt>ID</dt>
            <dd className="font-mono text-[13px]">{modal.payout.id}</dd>
          </dl>
        </Dialog>
      )}

      {modal?.kind === 'delete' && (
        <Dialog
          title="Delete payout"
          onClose={close}
          footer={
            <>
              <Button onClick={close}>Cancel</Button>
              <Button
                variant="dangerSolid"
                onClick={() => {
                  deletePayout(modal.payout.id)
                  close()
                }}
              >
                Delete payout
              </Button>
            </>
          }
        >
          <p className="text-[14px] leading-normal text-fg-strong">
            Delete the {formatAmount(modal.payout.amount)} {modal.payout.currency} payout
            arriving {formatDate(modal.payout.arrivalDate)}? This can't be undone.
          </p>
        </Dialog>
      )}
    </>
  )
}
