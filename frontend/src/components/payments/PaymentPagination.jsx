import { secondaryBtn } from '../common/formStyles.js'

// Page numbers to show, with a gap marker ("…") where pages are skipped. Example: 1 … 4 5 6 … 12
const buildPageItems = (page, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)

  const wanted = new Set([1, totalPages, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n))
  if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => wanted.add(n))

  const sorted = [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  const items = []
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) items.push(`gap-${n}`)
    items.push(n)
  })
  return items
}

const PaymentPagination = ({ page, totalPages, total, limit, onPageChange }) => {
  const first = total === 0 ? 0 : (page - 1) * limit + 1
  const last = Math.min(page * limit, total)
  const items = buildPageItems(page, totalPages)

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-center text-sm text-slate-500 sm:text-left">
        Showing {first}–{last} of {total} payments.
      </p>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={`${secondaryBtn} min-h-[44px] justify-center sm:min-h-0`}
        >
          Previous
        </button>

        {/* Phones: simple "Page x of y". Larger screens: numbered pages */}
        <span className="text-sm text-slate-500 sm:hidden">
          Page {page} of {totalPages}
        </span>
        <div className="hidden items-center gap-1 sm:flex">
          {items.map((item) =>
            typeof item === 'string' ? (
              <span key={item} className="px-1 text-slate-400" aria-hidden="true">…</span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                className={`min-w-[2.25rem] rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  item === page
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={`${secondaryBtn} min-h-[44px] justify-center sm:min-h-0`}
        >
          Next
        </button>
      </div>
    </div>
  )
}

export default PaymentPagination