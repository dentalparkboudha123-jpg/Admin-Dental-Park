import { useContext, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { AlertCircle, ArrowLeft, Loader2, Save, UserPlus } from 'lucide-react'
import { AdminContext } from '../context/AdminContext.jsx'
import { CATEGORIES } from '../components/patients/PatientFilters.jsx'
import BsDateInput from '../components/common/BsDateInput.jsx'
import { bsToAdIso, isValidBs, todayBs } from '../utils/nepaliDate.js'

// Keep in sync with PATIENT_GENDERS in the backend patient model.
const GENDERS = ['Male', 'Female']
const NOTE_MAX = 500

// registrationDate in this form is a NEPALI (B.S.) date like 2083-08-15.
// It is converted to an English (AD) date just before it is sent to the backend.
const emptyForm = () => ({
  registrationDate: todayBs(),
  patientName: '',
  address: '',
  contactNumber: '',
  registrationNumber: '',
  patientCategory: '',
  age: '',
  gender: '',
  note: '',
})

// Nothing is required. Anything that IS typed must still be valid.
const validate = (f) => {
  const e = {}
  if (f.registrationDate && !isValidBs(f.registrationDate)) e.registrationDate = 'Enter a valid Nepali date as YYYY-MM-DD (e.g. 2083-08-15)'
  if (f.contactNumber.trim() && !/^\+?[0-9\s-]{7,15}$/.test(f.contactNumber.trim())) e.contactNumber = 'Enter a valid contact number (7-15 digits)'
  if (String(f.age).trim() !== '' && (!/^\d{1,3}$/.test(String(f.age).trim()) || Number(f.age) > 150)) e.age = 'Enter a valid age (0-150)'
  return e
}

const AddPatient = () => {
  const { addPatient } = useContext(AdminContext)
  const [form, setForm] = useState(emptyForm())
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const nameRef = useRef(null)

  const clearError = (name) => {
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    clearError(name)
  }

  const handleDateChange = (value) => {
    setForm((f) => ({ ...f, registrationDate: value }))
    clearError('registrationDate')
  }

  // Clicking the selected gender again clears it (gender is optional).
  const handleGender = (g) => {
    setForm((f) => ({ ...f, gender: f.gender === g ? '' : g }))
    clearError('gender')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    const res = await addPatient({
      ...form,
      // Nepali date -> English date. A blank date makes the backend use today's date.
      registrationDate: form.registrationDate ? bsToAdIso(form.registrationDate) : '',
      patientName: form.patientName.trim(),
      address: form.address.trim(),
      contactNumber: form.contactNumber.trim(),
      registrationNumber: form.registrationNumber.trim(),
      // Empty age is sent as null (matches the schema default); otherwise a number.
      age: String(form.age).trim() === '' ? null : Number(form.age),
      note: form.note.trim(),
    })
    setSaving(false)

    if (res.success) {
      toast.success(res.message || 'Patient added successfully')
      setForm(emptyForm())
      setErrors({})
      // Ready for the next patient.
      nameRef.current?.focus()
    } else {
      setErrors(res.errors || {})
      setFormError(res.message || 'Could not save the patient.')
    }
  }

  // text-base on phones stops iOS from zooming into the field; text-sm from sm up.
  const input = (name) =>
    `block w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-base text-slate-800 shadow-sm placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 sm:text-sm ${
      errors[name]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
        : 'border-slate-300 focus:border-teal-500 focus:ring-teal-500/30'
    }`
  // Single-line controls get one fixed height so every row lines up.
  const field = (name) => `${input(name)} h-11 sm:h-10`
  const label = 'mb-1 block text-sm font-medium text-slate-700'
  const err = (name) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 flex items-start gap-1 text-xs text-red-600">
        <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
        <span>{errors[name]}</span>
      </p>
    )
  const aria = (name) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3 sm:mb-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 ring-1 ring-teal-100">
          <UserPlus className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">Add Patient</h1>
          <p className="truncate text-sm text-slate-500">Register a new patient at Dental Park.</p>
        </div>
        <Link
          to="/patients"
          aria-label="Patient List"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:w-auto sm:px-3"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Patient List</span>
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        {formError && (
          <div
            className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* 2 columns on phones, 12 columns from sm up. Four compact rows on desktop. */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-12 sm:gap-x-4 sm:gap-y-4">
          {/* Row 1: registration + category */}
          <div className="col-span-2 min-w-0 sm:col-span-4">
            <label htmlFor="registrationDate" className={label}>Registration Date (B.S.)</label>
            <BsDateInput
              id="registrationDate"
              name="registrationDate"
              value={form.registrationDate}
              onChange={handleDateChange}
              className={field('registrationDate')}
              showAd
            />
            {err('registrationDate')}
          </div>

          <div className="col-span-1 min-w-0 sm:col-span-4">
            <label htmlFor="registrationNumber" className={label}>Registration No.</label>
            <input
              id="registrationNumber"
              name="registrationNumber"
              type="text"
              value={form.registrationNumber}
              onChange={handleChange}
              placeholder="e.g. DP-0001"
              className={field('registrationNumber')}
              {...aria('registrationNumber')}
            />
            {err('registrationNumber')}
          </div>

          <div className="col-span-1 min-w-0 sm:col-span-4">
            <label htmlFor="patientCategory" className={label}>Category</label>
            <select
              id="patientCategory"
              name="patientCategory"
              value={form.patientCategory}
              onChange={handleChange}
              className={field('patientCategory')}
              {...aria('patientCategory')}
            >
              <option value="">Select</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {err('patientCategory')}
          </div>

          {/* Row 2: name, age, gender */}
          <div className="col-span-2 min-w-0 sm:col-span-6">
            <label htmlFor="patientName" className={label}>Patient Name</label>
            <input
              id="patientName"
              name="patientName"
              ref={nameRef}
              type="text"
              value={form.patientName}
              onChange={handleChange}
              placeholder="Full name"
              autoComplete="off"
              className={field('patientName')}
              {...aria('patientName')}
            />
            {err('patientName')}
          </div>

          <div className="col-span-1 min-w-0 sm:col-span-2">
            <label htmlFor="age" className={label}>Age</label>
            <input
              id="age"
              name="age"
              type="number"
              inputMode="numeric"
              min={0}
              max={150}
              value={form.age}
              onChange={handleChange}
              placeholder="e.g. 28"
              className={field('age')}
              {...aria('age')}
            />
            {err('age')}
          </div>

          <div className="col-span-1 min-w-0 sm:col-span-4">
            <span id="gender-label" className={label}>Gender</span>
            <div
              role="radiogroup"
              aria-labelledby="gender-label"
              className="grid h-11 grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:h-10"
            >
              {GENDERS.map((g) => {
                const active = form.gender === g
                return (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleGender(g)}
                    className={`flex h-full items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                      active
                        ? 'bg-white text-teal-700 shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g}
                  </button>
                )
              })}
            </div>
            {err('gender')}
          </div>

          {/* Row 3: contact + address */}
          <div className="col-span-2 min-w-0 sm:col-span-4">
            <label htmlFor="contactNumber" className={label}>Contact Number</label>
            <input
              id="contactNumber"
              name="contactNumber"
              type="tel"
              value={form.contactNumber}
              onChange={handleChange}
              placeholder="e.g. 9812345678"
              className={field('contactNumber')}
              {...aria('contactNumber')}
            />
            {err('contactNumber')}
          </div>

          <div className="col-span-2 min-w-0 sm:col-span-8">
            <label htmlFor="address" className={label}>Address</label>
            <input
              id="address"
              name="address"
              type="text"
              value={form.address}
              onChange={handleChange}
              placeholder="Street, city"
              className={field('address')}
              {...aria('address')}
            />
            {err('address')}
          </div>

          {/* Row 4: note */}
          <div className="col-span-2 min-w-0 sm:col-span-12">
            <div className="mb-1 flex items-baseline justify-between">
              <label htmlFor="note" className="text-sm font-medium text-slate-700">Note (optional)</label>
              <span className="text-xs text-slate-400">{form.note.length}/{NOTE_MAX}</span>
            </div>
            <textarea
              id="note"
              name="note"
              rows={2}
              maxLength={NOTE_MAX}
              value={form.note}
              onChange={handleChange}
              className={`${input('note')} resize-none`}
              {...aria('note')}
            />
            {err('note')}
          </div>
        </div>

        {/* Actions: sticky bottom bar on phones, right-aligned row on larger screens */}
        <div className="sticky bottom-0 -mx-4 -mb-4 mt-4 flex items-center gap-3 rounded-b-2xl border-t border-slate-200 bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:mb-0 sm:mt-5 sm:justify-between sm:rounded-none sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-4 sm:backdrop-blur-none">
          <p className="hidden text-xs text-slate-500 sm:block">All fields are optional.</p>
          <div className="flex flex-1 items-center gap-3 sm:flex-none">
            <Link
              to="/patients"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 sm:h-10"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:h-10 sm:flex-none"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save Patient'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default AddPatient