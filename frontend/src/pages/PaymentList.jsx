import { useContext, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Inbox, Wallet } from 'lucide-react'
import { AdminContext } from '../context/AdminContext.jsx'
import Spinner from '../components/common/Spinner.jsx'
import PaymentFilters from '../components/payments/PaymentFilters.jsx'
import PaymentTable from '../components/payments/PaymentTable.jsx'
import PaymentPagination from '../components/payments/PaymentPagination.jsx'
import BillNumberModal from '../components/payments/BillNumberModal.jsx'
import { primaryBtn, secondaryBtn } from '../components/common/formStyles.js'
import { bsToAdIso } from '../utils/nepaliDate.js'
import { formatNpr } from '../utils/money.js'

const PAGE_SIZE = 100

const SummaryCard = ({ label, value, hint }) => (
  <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <p className="text-sm text-slate-500">{label}</p>
    <p className="mt-1 break-words text-xl font-semibold tabular-nums text-slate-900 sm:mt-2 sm:text-2xl">{value}</p>
    {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
  </div>
)

const PaymentList = () => {
  const { getPaymentList, getPatientById } = useContext(AdminContext)

  // /payments?patient=<id> shows only the payments of that patient
  const [searchParams, setSearchParams] = useSearchParams()
  const patientId = searchParams.get('patient') || ''

  const [payments, setPayments] = useState([])
  const [summary, setSummary] = useState(null)
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: PAGE_SIZE, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState(null) // the payment whose bill number is being changed
  const [patientInfo, setPatientInfo] = useState(null)

  // Going to another patient (or back to all payments) always starts on page 1
  const [pageOwner, setPageOwner] = useState(patientId)
  if (pageOwner !== patientId) {
    setPageOwner(patientId)
    setPage(1)
  }

  // Wait 400ms after the admin stops typing before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  // The Nepali (B.S.) date typed becomes an English (AD) date for the backend
  const dateParam = dateInput ? bsToAdIso(dateInput) || '' : ''

  // Details of the patient being shown (for the banner)
  useEffect(() => {
    if (!patientId) return
    let ignore = false
    const loadPatient = async () => {
      const res = await getPatientById(patientId)
      if (!ignore && res.success) setPatientInfo(res.patient)
    }
    loadPatient()
    return () => {
      ignore = true
    }
  }, [patientId, getPatientById])

  // Search, filters, sorting and pagination all happen on the server, across every payment
  useEffect(() => {
    let ignore = false
    const load = async () => {
      setLoading(true)
      setError('')
      const params = { page, limit: PAGE_SIZE }
      if (search) params.search = search
      if (patientId) params.patientId = patientId
      if (dateParam) params.date = dateParam

      const res = await getPaymentList(params)
      if (ignore) return
      if (res.success) {
        setPayments(res.payments)
        setSummary(res.summary)
        setPagination(res.pagination)
        // The server moves to the last page if the requested page no longer exists
        if (res.pagination.page !== page) setPage(res.pagination.page)
      } else {
        setPayments([])
        setSummary(null)
        setError(res.message || 'Could not load payments.')
      }
      setLoading(false)
    }
    load()
    return () => {
      ignore = true
    }
  }, [getPaymentList, search, patientId, dateParam, page, reloadKey])

  const handleDateChange = (value) => {
    setDateInput(value)
    setPage(1)
  }

  const handleClear = () => {
    setSearchInput('')
    setSearch('')
    setDateInput('')
    setPage(1)
    setSearchParams({})
  }

  const hasActiveFilters = Boolean(searchInput || search || patientId || dateInput)

  const scopedPatient = patientId && patientInfo?._id === patientId ? patientInfo : null

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
          <Wallet className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Patient Payment List</h1>
          <p className="mt-0.5 text-sm text-slate-500">Every payment received from patients, one row for each payment.</p>
        </div>
      </div>

      {/* Showing one patient only */}
      {patientId && (
        <div className="flex flex-col gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium text-teal-700">Showing payments of one patient</p>
            <p className="truncate text-base font-semibold text-slate-900">
              {scopedPatient?.patientName || 'Selected patient'}
              {scopedPatient?.registrationNumber && (
                <span className="ml-2 font-mono text-sm font-medium text-slate-600">{scopedPatient.registrationNumber}</span>
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Link to={`/patients/${patientId}`} className={`${secondaryBtn} min-h-[44px] bg-white sm:min-h-0`}>
              Patient profile
            </Link>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`${primaryBtn} min-h-[44px] sm:min-h-0`}
            >
              <ArrowLeft className="h-4 w-4" /> Show all payments
            </button>
          </div>
        </div>
      )}

      {/* Summary: the whole matching result, not just this page */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard label="Total Payments Collected" value={summary ? formatNpr(summary.totalAmount) : '—'} />
        <SummaryCard label="Total Cash Payments" value={summary ? formatNpr(summary.cashAmount) : '—'} />
        <SummaryCard label="Total Bank Payments" value={summary ? formatNpr(summary.bankAmount) : '—'} />
        <SummaryCard
          label="Total Payment Transactions"
          value={summary ? String(summary.transactionCount) : '—'}
          hint="Number of payments, not an amount"
        />
      </div>
      {summary && summary.reversedCount > 0 && (
        <p className="-mt-2 text-xs text-slate-500 sm:-mt-4">
          {summary.reversedCount} reversed {summary.reversedCount === 1 ? 'payment' : 'payments'} in this list{' '}
          {summary.reversedCount === 1 ? 'is' : 'are'} not counted in the totals above.
        </p>
      )}

      {/* Filters + list */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <PaymentFilters
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          dateInput={dateInput}
          onDateChange={handleDateChange}
          onClear={handleClear}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="border-t border-slate-200">
          {loading ? (
            <div className="flex items-center justify-center px-4 py-16">
              <Spinner label="Loading payments..." />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 px-4 py-14 text-center" role="alert">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 ring-1 ring-red-100">
                <AlertCircle className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">Could not load payments</p>
                <p className="mt-1 max-w-sm text-sm text-red-600">{error}</p>
              </div>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={`${secondaryBtn} min-h-[44px] sm:min-h-0`}>
                Try again
              </button>
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">No payments found</p>
                <p className="mt-1 text-sm text-slate-500">
                  {hasActiveFilters
                    ? 'No payment matches your search or filters. Change them or click “Clear filters”.'
                    : 'No payment has been recorded yet. Payments recorded from a patient’s profile appear here.'}
                </p>
              </div>
            </div>
          ) : (
            <PaymentTable payments={payments} onEditBill={setEditing} />
          )}
        </div>

        {!loading && !error && pagination.total > 0 && (
          <PaymentPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        )}
      </div>

      <p className="text-xs text-slate-500">
        All amounts are in NPR. Bank means every payment that is not Cash (bank transfer, cheque or other). Reversed payments stay in the history but are not counted in the totals.
      </p>

      {editing && (
        <BillNumberModal
          payment={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            setReloadKey((k) => k + 1)
          }}
        />
      )}
    </div>
  )
}

export default PaymentList