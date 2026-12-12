import { useContext, useState } from 'react'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { AdminContext } from '../../context/AdminContext.jsx'
import { primaryBtn, secondaryBtn } from '../common/formStyles.js'
import { adToBs } from '../../utils/nepaliDate.js'
import { formatNpr } from '../../utils/money.js'

// Letters, numbers, dashes and slashes (same rule as the backend)
const BILL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 /-]*$/
const BILL_MESSAGE = 'Bill number can only contain letters, numbers, dashes and slashes (max 40 characters)'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 sm:text-sm'

// Only the bill number can be changed here. The amount, date and method of a payment never change.
const BillNumberModal = ({ payment, onClose, onSaved }) => {
  const { updatePaymentBillNumber } = useContext(AdminContext)
  const [value, setValue] = useState(payment.billNumber || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    const bill = value.trim()
    if (bill && (bill.length > 40 || !BILL_PATTERN.test(bill))) {
      setError(BILL_MESSAGE)
      return
    }

    setSaving(true)
    const res = await updatePaymentBillNumber(payment._id, { billNumber: bill })
    setSaving(false)

    if (res.success) {
      toast.success(res.message || 'Bill number saved')
      onSaved()
    } else {
      setError(res.errors?.billNumber || res.message || 'Could not save the bill number')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">{payment.billNumber ? 'Edit bill number' : 'Add bill number'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-sm text-slate-600">
            {payment.patient?.patientName || 'Patient'} · {formatNpr(payment.amount)} · {adToBs(payment.paymentDate) || '-'}
          </p>

          <div>
            <label htmlFor="bill-number" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Bill no.
            </label>
            <input
              id="bill-number"
              value={value}
              maxLength={40}
              autoFocus
              onChange={(e) => {
                setValue(e.target.value)
                setError('')
              }}
              placeholder="Type the bill number"
              className={inputClass}
            />
            {error ? (
              <p className="mt-1 text-xs text-red-600">{error}</p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">Leave it blank to remove the bill number. A bill number can be used on only one payment.</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={saving} className={`${secondaryBtn} min-h-[44px] sm:min-h-0`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${primaryBtn} min-h-[44px] sm:min-h-0`}>
              {saving ? 'Saving...' : 'Save bill number'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BillNumberModal