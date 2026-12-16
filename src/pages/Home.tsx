import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  createPayout,
  deletePayout,
  updatePayout,
  usePayouts,
} from '../features/transactions/payoutsDb'
import { payoutStatusLabels } from '../features/transactions/statusLabels'
import type { Payout, PayoutStatus } from '../features/transactions/types'
import { cx } from '../lib/cx'
import { formatAmount, formatDate } from '../lib/format'

const currencies = ['AUD', 'USD', 'EUR', 'GBP', 'CAD']

// Stroked 24×24 glyphs; spread `svgProps` onto each <svg>.
const icons = {
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  bank: 'M3 9 12 4l9 5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18',
  close: 'M6 6l12 12M18 6 6 18',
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

const button =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-[15px] font-semibold shadow-control'
const buttonVariants = {
  default: 'border-line-strong bg-surface text-fg-strong',
  primary: 'border-accent bg-accent text-white hover:brightness-95',
  danger: 'border-line-strong bg-surface text-danger-fg',
  dangerSolid: 'border-danger-solid bg-danger-solid text-white',
}

const badge = 'inline-flex h-5 items-center rounded border px-1.5 text-[13px] leading-none'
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

const rowAction =
  'grid size-7.5 cursor-pointer place-items-center rounded-md text-fg-muted hover:bg-surface-muted'

const field = 'flex min-w-0 flex-col gap-1.5'
const fieldLabel = 'text-[13px] font-semibold text-fg-strong'
const fieldInput = cx(
  'h-8.5 rounded-md border border-line-strong bg-surface px-2.5 text-[14px] text-fg-strong shadow-control',
  'focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25',
)

type Modal =
  | { kind: 'create' }
  | { kind: 'view'; payout: Payout }
  | { kind: 'edit'; payout: Payout }
  | { kind: 'delete'; payout: Payout }

const modalTitles: Record<Modal['kind'], string> = {
  create: 'New payout',
  edit: 'Edit payout',
  view: 'Payout details',
  delete: 'Delete payout',
}

/** The payout form's fields, as the user types them. */
type FormValues = {
  amount: string
  currency: string
  status: PayoutStatus
  arrivalDate: string
  bankLast4: string
}

function formValuesFor(payout?: Payout): FormValues {
  return {
    amount: payout ? (payout.amount / 100).toFixed(2) : '',
    currency: payout?.currency ?? 'AUD',
    status: payout?.status ?? 'pending',
    arrivalDate: payout?.arrivalDate ?? new Date().toLocaleDateString('en-CA'),
    bankLast4: payout?.destination.bankLast4 ?? '',
  }
}

export function Home() {
  const payouts = usePayouts()
  const [modal, setModal] = useState<Modal | null>(null)
  const [form, setForm] = useState<FormValues>(formValuesFor)
  const [error, setError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  // The dialog renders whenever a modal is set; open it as a modal on mount.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [modal])

  const close = () => setModal(null)
  const update = (patch: Partial<FormValues>) => setForm((values) => ({ ...values, ...patch }))

  /** Opens the form: editing `payout`, or creating a new payout when omitted. */
  function openForm(payout?: Payout) {
    setForm(formValuesFor(payout))
    setError(null)
    setModal(payout ? { kind: 'edit', payout } : { kind: 'create' })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const minorUnits = Math.round(Number(form.amount) * 100)
    if (!form.amount.trim() || !Number.isFinite(minorUnits) || minorUnits === 0) {
      setError('Enter a non-zero amount. Use a negative amount for withdrawals.')
      return
    }
    if (!form.arrivalDate) {
      setError('Choose an arrival date.')
      return
    }
    if (!/^\d{4}$/.test(form.bankLast4)) {
      setError('Bank account must be the last 4 digits.')
      return
    }
    const input = {
      amount: minorUnits,
      currency: form.currency,
      status: form.status,
      arrivalDate: form.arrivalDate,
      type: 'bank_account' as const,
      destination: { bankLast4: form.bankLast4 },
    }
    if (modal?.kind === 'edit') updatePayout(modal.payout.id, input)
    else createPayout(input)
    close()
  }

  return (
    <>
      <div className="mt-4.5 flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-bold tracking-[-0.01em] text-fg-strong">Payouts</h1>
        <button
          type="button"
          className={cx(button, buttonVariants.primary)}
          onClick={() => openForm()}
        >
          <svg {...svgProps} width={14} height={14}>
            <path d={icons.plus} />
          </svg>
          New payout
        </button>
      </div>

      <div className="mt-7 overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-[15px] text-fg-strong">
          <thead>
            <tr>
              <th className={cx(th, 'w-40 text-right')}>Amount</th>
              <th className={cx(th, 'text-left')}>Status</th>
              <th className={cx(th, 'text-left')}>Arrive by</th>
              <th className={cx(th, 'text-left')}>Type</th>
              <th className={cx(th, 'w-2/5 text-left')}>Destination</th>
              <th className={cx(th, 'w-[1%] text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {payouts.map((payout) => (
              <tr
                key={payout.id}
                className="group cursor-pointer"
                onClick={() => setModal({ kind: 'view', payout })}
              >
                <td className={cx(td, 'w-40 text-right')}>
                  <strong className="font-semibold">{formatAmount(payout.amount)}</strong>{' '}
                  <span className="font-medium text-fg">{payout.currency}</span>
                </td>
                <td className={td}>
                  <span className={cx(badge, badgeTones[payout.status])}>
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
                <td className={cx(td, 'w-[1%] text-right')}>
                  <div className="inline-flex gap-1" onClick={(event) => event.stopPropagation()}>
                    <button
                      type="button"
                      className={cx(rowAction, 'hover:text-fg-strong')}
                      aria-label="Edit payout"
                      onClick={() => openForm(payout)}
                    >
                      <svg {...svgProps} width={15} height={15}>
                        <path d={icons.edit} />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className={cx(rowAction, 'hover:text-danger-fg')}
                      aria-label="Delete payout"
                      onClick={() => setModal({ kind: 'delete', payout })}
                    >
                      <svg {...svgProps} width={15} height={15}>
                        <path d={icons.trash} />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {payouts.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="h-12 border-b border-line px-4.5 text-center whitespace-nowrap text-fg-muted"
                >
                  No payouts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <dialog
          ref={dialogRef}
          className="m-auto w-[min(480px,calc(100vw-32px))] rounded-xl bg-surface p-0 text-fg shadow-dialog backdrop:bg-[rgba(26,27,37,0.35)]"
          aria-label={modalTitles[modal.kind]}
          onCancel={(event) => {
            event.preventDefault()
            close()
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) close()
          }}
        >
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-[18px] font-bold text-fg-strong">{modalTitles[modal.kind]}</h2>
            <button
              type="button"
              className="grid size-7 cursor-pointer place-items-center rounded-md text-fg-muted hover:bg-surface-hover"
              aria-label="Close"
              onClick={close}
            >
              <svg {...svgProps} width={16} height={16}>
                <path d={icons.close} />
              </svg>
            </button>
          </header>

          <div className="p-5">
            {(modal.kind === 'create' || modal.kind === 'edit') && (
              <form
                id="payout-form"
                className="flex flex-col gap-4"
                onSubmit={handleSubmit}
                noValidate
              >
                <div className="flex gap-3">
                  <label className={cx(field, 'flex-1')}>
                    <span className={fieldLabel}>Amount</span>
                    <input
                      className={fieldInput}
                      inputMode="decimal"
                      placeholder="0.00"
                      value={form.amount}
                      onChange={(event) => update({ amount: event.target.value })}
                      autoFocus
                    />
                  </label>
                  <label className={cx(field, 'w-27.5 flex-none')}>
                    <span className={fieldLabel}>Currency</span>
                    <select
                      className={fieldInput}
                      value={form.currency}
                      onChange={(event) => update({ currency: event.target.value })}
                    >
                      {currencies.map((code) => (
                        <option key={code}>{code}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className={cx(field, 'flex-1')}>
                  <span className={fieldLabel}>Status</span>
                  <select
                    className={fieldInput}
                    value={form.status}
                    onChange={(event) => update({ status: event.target.value as PayoutStatus })}
                  >
                    {Object.entries(payoutStatusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex gap-3">
                  <label className={cx(field, 'flex-1')}>
                    <span className={fieldLabel}>Arrive by</span>
                    <input
                      className={fieldInput}
                      type="date"
                      required
                      value={form.arrivalDate}
                      onChange={(event) => update({ arrivalDate: event.target.value })}
                    />
                  </label>
                  <label className={cx(field, 'flex-1')}>
                    <span className={fieldLabel}>Bank account (last 4)</span>
                    <input
                      className={fieldInput}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="1234"
                      value={form.bankLast4}
                      onChange={(event) =>
                        update({ bankLast4: event.target.value.replace(/\D/g, '') })
                      }
                    />
                  </label>
                </div>

                {error && (
                  <p className="text-[13px] text-danger-fg" role="alert">
                    {error}
                  </p>
                )}
              </form>
            )}

            {modal.kind === 'view' && (
              <dl className="grid grid-cols-[120px_1fr] gap-x-4 gap-y-3 text-[14px] *:[dd]:text-fg-strong *:[dt]:text-fg-muted">
                <dt>Amount</dt>
                <dd>
                  {formatAmount(modal.payout.amount)} {modal.payout.currency}
                </dd>
                <dt>Status</dt>
                <dd>
                  <span className={cx(badge, badgeTones[modal.payout.status])}>
                    {payoutStatusLabels[modal.payout.status]}
                  </span>
                </dd>
                <dt>Arrive by</dt>
                <dd>{formatDate(modal.payout.arrivalDate)}</dd>
                <dt>Destination</dt>
                <dd>Bank account •••• {modal.payout.destination.bankLast4}</dd>
                <dt>ID</dt>
                <dd className="font-mono text-[13px]">{modal.payout.id}</dd>
              </dl>
            )}

            {modal.kind === 'delete' && (
              <p className="text-[14px] leading-normal text-fg-strong">
                Delete the {formatAmount(modal.payout.amount)} {modal.payout.currency} payout
                arriving {formatDate(modal.payout.arrivalDate)}? This can't be undone.
              </p>
            )}
          </div>

          <footer className="flex justify-end gap-2 border-t border-line px-5 py-3.5">
            {(modal.kind === 'create' || modal.kind === 'edit') && (
              <>
                <button
                  type="button"
                  className={cx(button, buttonVariants.default)}
                  onClick={close}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="payout-form"
                  className={cx(button, buttonVariants.primary)}
                >
                  {modal.kind === 'edit' ? 'Save changes' : 'Create payout'}
                </button>
              </>
            )}

            {modal.kind === 'view' && (
              <>
                <button
                  type="button"
                  className={cx(button, buttonVariants.danger)}
                  onClick={() => setModal({ kind: 'delete', payout: modal.payout })}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className={cx(button, buttonVariants.primary)}
                  onClick={() => openForm(modal.payout)}
                >
                  Edit
                </button>
              </>
            )}

            {modal.kind === 'delete' && (
              <>
                <button
                  type="button"
                  className={cx(button, buttonVariants.default)}
                  onClick={close}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={cx(button, buttonVariants.dangerSolid)}
                  onClick={() => {
                    deletePayout(modal.payout.id)
                    close()
                  }}
                >
                  Delete payout
                </button>
              </>
            )}
          </footer>
        </dialog>
      )}
    </>
  )
}
