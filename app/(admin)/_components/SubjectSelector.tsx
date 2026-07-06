'use client'

import { cn } from '@/lib/utils'

interface SubjectOption {
  _id: string
  admin_name: string
  display_name: string
  is_active?: boolean
}

interface SubjectSelectorProps {
  subjects: SubjectOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
  id?: string
  name?: string
  className?: string
}

export default function SubjectSelector({
  subjects,
  value,
  onChange,
  placeholder = 'Select a subject',
  disabled = false,
  required = false,
  id,
  name,
  className,
}: SubjectSelectorProps) {
  const sortedSubjects = [...subjects].sort((left, right) => {
    const leftName = left.display_name?.trim().toLowerCase() ?? ''
    const rightName = right.display_name?.trim().toLowerCase() ?? ''
    const leftAdmin = left.admin_name?.trim().toLowerCase() ?? ''
    const rightAdmin = right.admin_name?.trim().toLowerCase() ?? ''

    const displayOrder = leftName.localeCompare(rightName)
    if (displayOrder !== 0) {
      return displayOrder
    }

    return leftAdmin.localeCompare(rightAdmin)
  })

  return (
    <select
      id={id}
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      required={required}
      className={cn(
        'w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors duration-75 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    >
      <option value="">{placeholder}</option>
      {sortedSubjects.map((subject) => (
        <option key={subject._id} value={subject._id}>
          {`${subject.admin_name} (${subject.display_name})`}
        </option>
      ))}
    </select>
  )
}
