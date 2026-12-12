import { Link } from 'react-router-dom'
import { CalendarDays, Hash, Pencil } from 'lucide-react'
import { adToBs } from '../../utils/nepaliDate.js'
import { formatNpr } from '../../utils/money.js'

// Clicking a patient name shows only that patient's payments
const PatientLink = ({ patient }) =>
  patient ? (
    <Link to={`/payments?patient=${patient._id}`} title="Show only this patient's payments" className="hover:text-teal-700 hover:underline">
      {patient.patientName || '-'}
    </Link>
  ) : (
    <span>-</span>
  )

const EditBillButton = ({ payment, onEditBill }) => (
  <button
    type="button"
    onClick={() => onEditBill(payment)}
    title={payment.billNumber ? 'Edit bill number' : 'Add bill number'}
    aria-label={payment.billNumber ? 'Edit bill number' : 'Add bill number'}
    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 md:h-7 md:w-7"
  >
    <Pencil className="h-3.5 w-3.5" />
  </button>
)

// A reversed payment is only shown grey, with its amount crossed out.
const PaymentTable = ({ payments, onEditBill }) => (
  <>
    {/* Mobile: compact payment cards (below md) */}
    <ul className="divide-y divide-slate-100 md:hidden">
      {payments.map((p) => {
        const reversed = p.status === 'reversed'
        return (
          <li key={p._id} className={`px-4 py-3 ${reversed ? 'bg-slate-50 text-slate-400' : ''}`}>
            {/* Row 1: patient name left, amount right */}
            <div className="flex items-baseline justify-between gap-3">
              <p className={`min-w-0 flex-1 truncate text-base font-semibold ${reversed ? 'text-slate-400' : 'text-slate-900'}`}>
                <PatientLink patient={p.patient} />
              </p>
              <p className={`shrink-0 text-base font-semibold tabular-nums ${reversed ? 'line-through' : 'text-slate-900'}`}>
                {formatNpr(p.amount)}
              </p>
            </div>

            {/* Row 2: registration number, date and bill number */}
            <dl className={`mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm ${reversed ? '' : 'text-slate-600'}`}>
              <div className="flex items-center gap-1">
                <Hash className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="sr-only">Registration number</dt>
                <dd className="font-mono font-medium">{p.patient?.registrationNumber || '-'}</dd>
              </div>
              <div className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="sr-only">Date</dt>
                <dd className="font-mono">{adToBs(p.paymentDate) || '-'}</dd>
              </div>
              <div className="flex items-center gap-1">
                <dt className="text-xs text-slate-400">Bill no.</dt>
                <dd className="font-mono">{p.billNumber || '-'}</dd>
                {!reversed && <EditBillButton payment={p} onEditBill={onEditBill} />}
              </div>
            </dl>
          </li>
        )
      })}
    </ul>

    {/* Tablet and desktop: table (md and up) */}
    <div className="hidden overflow-x-auto md:block">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-semibold">Reg. No.</th>
            <th className="px-4 py-3 font-semibold">Bill No.</th>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Patient Name</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {payments.map((p) => {
            const reversed = p.status === 'reversed'
            return (
              <tr key={p._id} className={reversed ? 'bg-slate-50 text-slate-400' : 'transition-colors hover:bg-slate-50'}>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono">{p.patient?.registrationNumber || '-'}</td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono">
                  <span className="inline-flex items-center gap-1">
                    {p.billNumber || '-'}
                    {!reversed && <EditBillButton payment={p} onEditBill={onEditBill} />}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono">{adToBs(p.paymentDate) || '-'}</td>
                <td className={`px-4 py-3.5 font-medium ${reversed ? '' : 'text-slate-900'}`}>
                  <PatientLink patient={p.patient} />
                </td>
                <td className={`whitespace-nowrap px-4 py-3.5 font-medium tabular-nums ${reversed ? 'line-through' : 'text-slate-900'}`}>
                  {formatNpr(p.amount)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  </>
)

export default PaymentTable