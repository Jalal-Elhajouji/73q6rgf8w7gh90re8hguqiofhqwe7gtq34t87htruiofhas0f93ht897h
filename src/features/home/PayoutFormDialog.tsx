import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { cx } from '../../lib/cx'
import { payoutStatusLabels } from '../transactions/statusLabels'
import type { Payout, PayoutInput, PayoutStatus } from '../transactions/types'

const currencies = ['AUD', 'USD', 'EUR', 'GBP', 'NZD']

const field = 'flex min-w-0 flex-col gap-1.5'
const fieldLabel = 'text-[13px] font-semibold text-fg-strong'
const fieldInput = cx(
  'h-8.5 rounded-md border border-line-strong bg-surface px-2.5 text-[14px] text-fg-strong shadow-control',
  'focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25',
)

type PayoutFormDialogProps = {
  /** Payout to edit; omit to create a new one. */
  payout?: Payout
  onSubmit: (input: PayoutInput) => void
  onClose: () => void
}

export function PayoutFormDialog({ payout, onSubmit, onClose }: PayoutFormDialogProps) {
  const [amount, setAmount] = useState(payout ? (payout.amount / 100).toFixed(2) : '')
  const [currency, setCurrency] = useState(payout?.currency ?? 'AUD')
  const [status, setStatus] = useState<PayoutStatus>(payout?.status ?? 'pending')
  const [arrivalDate, setArrivalDate] = useState(payout?.arrivalDate ?? today())
  const [bankLast4, setBankLast4] = useState(payout?.destination.bankLast4 ?? '')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const minorUnits = Math.round(Number(amount) * 100)
    if (!amount.trim() || !Number.isFinite(minorUnits) || minorUnits === 0) {
      setError('Enter a non-zero amount. Use a negative amount for withdrawals.')
      return
    }
    if (!arrivalDate) {
      setError('Choose an arrival date.')
      return
    }
    if (!/^\d{4}$/.test(bankLast4)) {
      setError('Bank account must be the last 4 digits.')
      return
    }
    onSubmit({
      amount: minorUnits,
      currency,
      status,
      arrivalDate,
      type: 'bank_account',
      destination: { bankLast4 },
    })
  }

  return (
    <Dialog
      title={payout ? 'Edit payout' : 'New payout'}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="payout-form" variant="primary">
            {payout ? 'Save changes' : 'Create payout'}
          </Button>
        </>
      }
    >
      <form id="payout-form" className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <div className="flex gap-3">
          <label className={cx(field, 'flex-1')}>
            <span className={fieldLabel}>Amount</span>
            <input
              className={fieldInput}
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              autoFocus
            />
          </label>
          <label className={cx(field, 'w-27.5 flex-none')}>
            <span className={fieldLabel}>Currency</span>
            <select
              className={fieldInput}
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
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
            value={status}
            onChange={(event) => setStatus(event.target.value as PayoutStatus)}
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
              value={arrivalDate}
              onChange={(event) => setArrivalDate(event.target.value)}
            />
          </label>
          <label className={cx(field, 'flex-1')}>
            <span className={fieldLabel}>Bank account (last 4)</span>
            <input
              className={fieldInput}
              inputMode="numeric"
              maxLength={4}
              placeholder="1234"
              value={bankLast4}
              onChange={(event) => setBankLast4(event.target.value.replace(/\D/g, ''))}
            />
          </label>
        </div>

        {error && (
          <p className="text-[13px] text-danger-fg" role="alert">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  )
}

function today() {
  return new Date().toLocaleDateString('en-CA')
}
