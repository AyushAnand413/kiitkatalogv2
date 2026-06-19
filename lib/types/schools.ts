// ── Schools types ─────────────────────────────────────────────────────────────
// Types for schools and branches metadata display.
// Used by school selector components and branch management functionality.

import type { ComponentType } from 'react'

export interface ISchoolMeta {
  school:       string   // matches Semester.school — 'SCSE', 'ENTC', …
  displayName:  string   // full official name
  shortName:    string   // same as school string, shown as the eyebrow label
  description:  string   // shown on the school card
  icon:         ComponentType<{ className?: string }>
}

export interface IBranchMeta {
  branch:      string   // matches Semester.branch — 'CSE', 'ECE', …
  displayName: string   // full degree name
  duration:    string   // '4 years', '5 years', …
}