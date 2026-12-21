import { useContext, useState } from 'react'
import { toast } from 'react-toastify'
import { AdminContext } from '../../context/AdminContext.jsx'
import Modal, { Field } from '../common/Modal.jsx'
import BsDateInput from '../common/BsDateInput.jsx'
import AmountInput from '../common/AmountInput.jsx'
import ModalFooter from '../common/ModalFooter.jsx'
import SegmentedControl from '../common/SegmentedControl.jsx'
import { inputClass } from '../common/formStyles.js'
import { adToBs, bsToAdIso, todayBs } from '../../utils/nepaliDate.js'
import { AMOUNT_PATTERN } from '../../utils/money.js'
import { makeKey } from '../../utils/idempotency.js'

const METHODS = ['Cash', 'Bank Transfer', 'Cheque', 'Other']
const NEW_CATEGORY = '__new__'

// categories = ready-made ones plus any custom ones used before (loaded by the Expenses page)
// expense = the record being edited; leave it out to add a new one
const ExpenseModal = ({ categories, expense, onClose, onSaved }) => {
  const { addExpense, updateExpense } = useContext(AdminContext)
  const isEdit = Boolean(expense)
  const [idempotencyKey] = useState(makeKey)
  const [form, setForm] = useState(() => ({
    category: expense?.category || categories[0] || NEW_CATEGORY,
    newCategory: '',
    amount: expense ? String(expense.amount) : '',
    expenseDate: expense ? adToBs(expense.expenseDate) || '' : todayBs(),
    method: expense?.method || 'Cash',
    // Older entries may have both a reference and a note: show them together
    note: [expense?.reference, expense?.note].filter(Boolean).join(' - '),
  }))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const isNew = form.category === NEW_CATEGORY
  // Make sure the current category is selectable even if the list has not loaded it yet
  const options = expense && !categories.includes(expense.category) ? [...categories, expense.category] : categories

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
    if (name === 'newCategory' && errors.category) setErrors((er) => ({ ...er, category: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    const found = {}
    const categoryText = isNew ? form.newCategory.replace(/\s+/g, ' ').trim() : form.category
    if (!categoryText) found.category = 'Select a category or type your own'
    else if (categoryText.length < 2) found.category = 'Category is too short (at least 2 characters)'
    else if (categoryText.length > 40) found.category = 'Category is too long (max 40 characters)'
    const amount = form.amount.trim()
    if (!AMOUNT_PATTERN.test(amount) || Number(amount) <= 0) found.amount = 'Enter a valid amount above 0 (up to 2 decimals)'
    const ad = bsToAdIso(form.expenseDate)
    if (!ad) found.expenseDate = 'Enter a valid Nepali date as YYYY-MM-DD'
    if (Object.keys(found).length) {
      setErrors(found)
      return
    }

    const body = {
      category: categoryText,
      amount,
      expenseDate: ad,
      method: form.method,
      reference: '',
      note: form.note.trim(),
    }

    setSaving(true)
    const res = isEdit ? await updateExpense(expense._id, body) : await addExpense({ ...body, idempotencyKey })
    setSaving(false)

    if (res.success) {
      toast.success(res.message || (isEdit ? 'Expense updated' : 'Expense recorded'))
      onSaved()
    } else {
      setErrors(res.errors || {})
      toast.error(res.message || 'Could not save the expense')
    }
  }

  return (
    <Modal title={isEdit ? 'Edit expense' : 'Add expense'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount (NPR)" htmlFor="ex-amount" error={errors.amount}>
            <AmountInput id="ex-amount" name="amount" value={form.amount} onChange={handleChange} placeholder="e.g. 25000" />
          </Field>
          <Field label="Date (B.S.)" htmlFor="ex-date" error={errors.expenseDate}>
            <BsDateInput
              id="ex-date"
              name="expenseDate"
              value={form.expenseDate}
              onChange={(v) => {
                setForm((f) => ({ ...f, expenseDate: v }))
                if (errors.expenseDate) setErrors((er) => ({ ...er, expenseDate: '' }))
              }}
              className={inputClass}
              showAd
            />
          </Field>
        </div>

        <Field label="Category" htmlFor="ex-category" error={errors.category}>
          <select id="ex-category" name="category" value={form.category} onChange={handleChange} className={inputClass}>
            {options.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value={NEW_CATEGORY}>+ Add new category…</option>
          </select>
          {isNew && (
            <input
              id="ex-new-category"
              name="newCategory"
              value={form.newCategory}
              onChange={handleChange}
              placeholder="Type your own category, e.g. Food"
              maxLength={40}
              autoFocus
              aria-label="New category name"
              className={`${inputClass} mt-2`}
            />
          )}
        </Field>

        <SegmentedControl name="method" label="Method" options={METHODS} value={form.method} onChange={handleChange} error={errors.method} />

        <Field label="Note (optional)" htmlFor="ex-note" error={errors.note}>
          <textarea id="ex-note" name="note" rows={2} maxLength={410} value={form.note} onChange={handleChange} className={inputClass} />
        </Field>

        <ModalFooter onCancel={onClose} saving={saving} submitLabel={isEdit ? 'Save changes' : 'Save expense'} />
      </form>
    </Modal>
  )
}

export default ExpenseModal