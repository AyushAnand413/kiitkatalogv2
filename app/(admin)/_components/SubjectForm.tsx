'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export interface SubjectFormValues {
  admin_name: string
  display_name: string
  aliases: string
  description: string
  is_active: boolean
}

interface SubjectFormProps {
  initialValues?: SubjectFormValues
  onSubmit: (values: SubjectFormValues) => void
  onCancel: () => void
  submitting: boolean
  error?: string
  actionLabel: string
}

const inputClass =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-75 focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50'

export default function SubjectForm({
  initialValues,
  onSubmit,
  onCancel,
  submitting,
  error,
  actionLabel,
}: SubjectFormProps) {
  const [values, setValues] = useState<SubjectFormValues>(initialValues ?? {
    admin_name: '',
    display_name: '',
    aliases: '',
    description: '',
    is_active: true,
  })
  const [fieldErrors, setFieldErrors] = useState<{ admin_name?: string; display_name?: string }>({})

  const aliasHelperText = useMemo(
    () => 'Comma-separated aliases will be saved as separate entries.',
    []
  )

  const handleChange = (field: keyof SubjectFormValues, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (field === 'admin_name' || field === 'display_name') {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedAdminName = values.admin_name.trim()
    const trimmedDisplayName = values.display_name.trim()

    const nextFieldErrors: typeof fieldErrors = {}
    if (!trimmedAdminName) nextFieldErrors.admin_name = 'Admin name is required.'
    if (!trimmedDisplayName) nextFieldErrors.display_name = 'Display name is required.'

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    onSubmit({
      ...values,
      admin_name: trimmedAdminName,
      display_name: trimmedDisplayName,
      aliases: values.aliases,
      description: values.description.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="admin_name" className="mb-2 block text-xs font-medium text-foreground">
            Admin name <span className="text-destructive">*</span>
          </label>
          <Input
            id="admin_name"
            value={values.admin_name}
            onChange={(event) => handleChange('admin_name', event.target.value)}
            className={inputClass}
            placeholder="AI(CSE), OOPJ, Mathematics-IV"
            disabled={submitting}
          />
          {fieldErrors.admin_name && (
            <p className="mt-1 text-xs text-destructive">{fieldErrors.admin_name}</p>
          )}
        </div>
        <div>
          <label htmlFor="display_name" className="mb-2 block text-xs font-medium text-foreground">
            Display name <span className="text-destructive">*</span>
          </label>
          <Input
            id="display_name"
            value={values.display_name}
            onChange={(event) => handleChange('display_name', event.target.value)}
            className={inputClass}
            placeholder="Artificial Intelligence"
            disabled={submitting}
          />
          {fieldErrors.display_name && (
            <p className="mt-1 text-xs text-destructive">{fieldErrors.display_name}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="aliases" className="mb-2 block text-xs font-medium text-foreground">
          Aliases
        </label>
        <textarea
          id="aliases"
          value={values.aliases}
          onChange={(event) => handleChange('aliases', event.target.value)}
          className={inputClass + ' min-h-[120px] resize-none'}
          placeholder="AI, Artificial Intelligence & Machine Learning, AIML"
          disabled={submitting}
        />
        <p className="mt-1 text-[11px] text-muted-foreground">{aliasHelperText}</p>
      </div>

      <div>
        <label htmlFor="description" className="mb-2 block text-xs font-medium text-foreground">
          Description
        </label>
        <textarea
          id="description"
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          className={inputClass + ' min-h-[120px] resize-none'}
          placeholder="Short subject summary for admin interface"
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
          {submitting ? 'Saving...' : actionLabel}
        </Button>
      </div>
    </form>
  )
}
