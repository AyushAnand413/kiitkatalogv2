'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export interface PaperFormValues {
  display_name: string
  subject_id: string
  subject_name_on_paper: string
  subject_code_on_paper: string
  year: number
  exam_type: string
  parse_status: string
  parse_error: string
  is_active: boolean
}

interface SubjectOption {
  _id: string
  admin_name: string
  display_name: string
  is_active: boolean
}

interface PaperFormProps {
  initialValues: PaperFormValues
  onSubmit: (values: PaperFormValues) => void
  onCancel: () => void
  submitting: boolean
  error?: string
  subjects: SubjectOption[]
}

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-75 focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50'

const EXAM_TYPES = [
  { value: 'midsem', label: 'Mid Semester' },
  { value: 'makeup-midsem', label: 'Makeup Midsem' },
  { value: 'endsem', label: 'End Semester' },
  { value: 'supplementary', label: 'Supplementary' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'other', label: 'Other' },
]

const PARSE_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'done', label: 'Done' },
  { value: 'failed', label: 'Failed' },
  { value: 'needs_review', label: 'Needs review' },
]

export default function PaperForm({ initialValues, onSubmit, onCancel, submitting, error, subjects }: PaperFormProps) {
  const [values, setValues] = useState<PaperFormValues>(initialValues)
  const [fieldErrors, setFieldErrors] = useState<{ display_name?: string; subject_id?: string; year?: string }>({})

  const handleChange = (field: keyof PaperFormValues, value: string | boolean | number) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (field === 'display_name' || field === 'subject_id' || field === 'year') {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextFieldErrors: typeof fieldErrors = {}

    if (!values.display_name.trim()) {
      nextFieldErrors.display_name = 'Display name is required.'
    }
    if (!values.subject_id.trim()) {
      nextFieldErrors.subject_id = 'Please select a subject.'
    }
    if (!values.year || Number.isNaN(values.year)) {
      nextFieldErrors.year = 'Valid year is required.'
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    onSubmit({
      ...values,
      display_name: values.display_name.trim(),
      subject_id: values.subject_id.trim(),
      subject_name_on_paper: values.subject_name_on_paper.trim(),
      subject_code_on_paper: values.subject_code_on_paper.trim(),
      parse_error: values.parse_error.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="display_name" className="mb-2 block text-xs font-medium text-foreground">
            Display name
          </label>
          <Input
            id="display_name"
            value={values.display_name}
            onChange={(event) => handleChange('display_name', event.target.value)}
            className={inputClass}
            disabled={submitting}
          />
          {fieldErrors.display_name && <p className="mt-1 text-xs text-destructive">{fieldErrors.display_name}</p>}
        </div>

        <div>
          <label htmlFor="subject_id" className="mb-2 block text-xs font-medium text-foreground">
            Subject
          </label>
          <select
            id="subject_id"
            value={values.subject_id}
            onChange={(event) => handleChange('subject_id', event.target.value)}
            className={inputClass}
            disabled={submitting}
          >
            <option value="">Select a subject</option>
            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {`${subject.display_name} (${subject.admin_name})`}
              </option>
            ))}
          </select>
          {fieldErrors.subject_id && <p className="mt-1 text-xs text-destructive">{fieldErrors.subject_id}</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="subject_name_on_paper" className="mb-2 block text-xs font-medium text-foreground">
            Subject name on paper
          </label>
          <textarea
            id="subject_name_on_paper"
            value={values.subject_name_on_paper}
            onChange={(event) => handleChange('subject_name_on_paper', event.target.value)}
            className={inputClass + ' min-h-[120px] resize-none'}
            disabled={submitting}
          />
        </div>
        <div>
          <label htmlFor="subject_code_on_paper" className="mb-2 block text-xs font-medium text-foreground">
            Subject code on paper
          </label>
          <Input
            id="subject_code_on_paper"
            value={values.subject_code_on_paper}
            onChange={(event) => handleChange('subject_code_on_paper', event.target.value)}
            className={inputClass}
            disabled={submitting}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="year" className="mb-2 block text-xs font-medium text-foreground">
            Year
          </label>
          <Input
            id="year"
            type="number"
            value={values.year}
            onChange={(event) => handleChange('year', Number(event.target.value))}
            className={inputClass}
            min={2000}
            max={2100}
            disabled={submitting}
          />
          {fieldErrors.year && <p className="mt-1 text-xs text-destructive">{fieldErrors.year}</p>}
        </div>

        <div>
          <label htmlFor="exam_type" className="mb-2 block text-xs font-medium text-foreground">
            Exam type
          </label>
          <select
            id="exam_type"
            value={values.exam_type}
            onChange={(event) => handleChange('exam_type', event.target.value)}
            className={inputClass}
            disabled={submitting}
          >
            {EXAM_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="parse_status" className="mb-2 block text-xs font-medium text-foreground">
            Parse status
          </label>
          <select
            id="parse_status"
            value={values.parse_status}
            onChange={(event) => handleChange('parse_status', event.target.value)}
            className={inputClass}
            disabled={submitting}
          >
            {PARSE_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="parse_error" className="mb-2 block text-xs font-medium text-foreground">
          Parse error
        </label>
        <textarea
          id="parse_error"
          value={values.parse_error}
          onChange={(event) => handleChange('parse_error', event.target.value)}
          className={inputClass + ' min-h-[120px] resize-none'}
          disabled={submitting}
        />
      </div>

      <div className="flex items-center gap-3">
        <label className="inline-flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={values.is_active}
            onChange={(event) => handleChange('is_active', event.target.checked)}
            disabled={submitting}
            className="h-4 w-4 rounded border-border bg-background text-primary focus-visible:ring-ring"
          />
          Active
        </label>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel} disabled={submitting} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button type="submit" size="sm" className="w-full sm:w-auto" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
