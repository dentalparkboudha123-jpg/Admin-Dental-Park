import { Search, SlidersHorizontal, X } from 'lucide-react'
import BsDateInput from '../common/BsDateInput.jsx'
import { isValidBs } from '../../utils/nepaliDate.js'

// text-base on phones keeps iOS from zooming into inputs; text-sm from sm up
const field =
  'block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-800 shadow-sm placeholder:text-slate-400 transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 sm:py-2 sm:text-sm'
const label = 'mb-1 block text-xs font-medium text-slate-600'
const iconClass = 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400'

// dateInput is a Nepali (B.S.) date typed as YYYY-MM-DD
const PaymentFilters = ({ searchInput, onSearchChange, dateInput, onDateChange, onClear, hasActiveFilters }) => {
  const badDate = dateInput.length === 10 && !isValidBs(dateInput)

  return (
    <div className="space-y-4 bg-slate-50/60 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <SlidersHorizontal className="h-4 w-4" />
        Search &amp; filters
      </div>

      <div className="relative">
        <Search className={iconClass} />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by patient name, registration number or bill number"
          className={`${field} pl-9`}
          aria-label="Search payments by patient name, registration number or bill number"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className={label} htmlFor="pf-date">Specific date (B.S.)</label>
          <BsDateInput id="pf-date" value={dateInput} onChange={onDateChange} className={field} />
          {badDate && <p className="mt-1 text-xs text-red-600">Not a valid Nepali date</p>}
        </div>

        <div className="flex min-w-0 items-end">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
          >
            <X className="h-4 w-4" /> Clear filters
          </button>
        </div>
      </div>
    </div>
  )
}

export default PaymentFilters