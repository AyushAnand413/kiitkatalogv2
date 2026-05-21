// ── School & Branch display metadata ──────────────────────────────────────────
// This is UI-layer data only — it is NOT in MongoDB.
// The actual list of schools and branches is derived at runtime from the
// Semester collection (MOCK_SEMESTERS / GET /api/semesters).
//
// This file maps the school/branch string keys stored in Semester documents
// to human-readable display names, icons, and descriptions for the UI.

import { Laptop, Cpu, Settings, Building2, Zap } from 'lucide-react'

// ── ISchoolMeta — UI display info for a school ────────────────────────────────
// Keys match Semester.school values exactly (uppercase strings).

export interface ISchoolMeta {
  school:       string   // matches Semester.school — 'SCSE', 'ENTC', …
  displayName:  string   // full official name
  shortName:    string   // same as school string, shown as the eyebrow label
  description:  string   // shown on the school card
  icon:         React.ComponentType<{ className?: string }>
}

// ── IBranchMeta — UI display info for a branch ───────────────────────────────
// Keys match Semester.branch values exactly (uppercase strings).

export interface IBranchMeta {
  branch:      string   // matches Semester.branch — 'CSE', 'ECE', …
  displayName: string   // full degree name
  duration:    string   // '4 years', '5 years', …
}

// ── School display metadata ───────────────────────────────────────────────────

export const SCHOOL_META: Record<string, ISchoolMeta> = {
  SCSE:  { school: 'SCSE',  displayName: 'School of Computer Science & Engineering', shortName: 'SCSE',  description: 'CSE, AI/ML, Data Science, Cyber Security, IT',           icon: Laptop   },
  ENTC:  { school: 'ENTC',  displayName: 'School of Electronics Engineering',        shortName: 'ENTC',  description: 'ECE, EEE, Electronics & Instrumentation',               icon: Cpu      },
  MECH:  { school: 'MECH',  displayName: 'School of Mechanical Engineering',         shortName: 'MECH',  description: 'Mechanical Engineering, Mechanical (Automotive)',        icon: Settings },
  CIVIL: { school: 'CIVIL', displayName: 'School of Civil Engineering',              shortName: 'CIVIL', description: 'Civil Engineering, Civil (Environmental)',               icon: Building2 },
  EE:    { school: 'EE',    displayName: 'School of Electrical Engineering',         shortName: 'EE',    description: 'Electrical Engineering',                                  icon: Zap      },
}

// ── Branch display metadata ───────────────────────────────────────────────────

export const BRANCH_META: Record<string, IBranchMeta> = {
  'CSE':      { branch: 'CSE',      displayName: 'Computer Science & Engineering',           duration: '4 years' },
  'CSE-AIML': { branch: 'CSE-AIML', displayName: 'CSE (Artificial Intelligence & ML)',        duration: '4 years' },
  'CSE-DS':   { branch: 'CSE-DS',   displayName: 'CSE (Data Science)',                        duration: '4 years' },
  'CSE-CS':   { branch: 'CSE-CS',   displayName: 'CSE (Cyber Security)',                      duration: '4 years' },
  'IT':       { branch: 'IT',       displayName: 'Information Technology',                    duration: '4 years' },
  'ECE':      { branch: 'ECE',      displayName: 'Electronics & Communication Engineering',   duration: '4 years' },
  'EEE':      { branch: 'EEE',      displayName: 'Electrical & Electronics Engineering',      duration: '4 years' },
  'EI':       { branch: 'EI',       displayName: 'Electronics & Instrumentation',             duration: '4 years' },
  'ME':       { branch: 'ME',       displayName: 'Mechanical Engineering',                    duration: '4 years' },
  'ME-AUTO':  { branch: 'ME-AUTO',  displayName: 'Mechanical Engineering (Automotive)',       duration: '4 years' },
  'CE':       { branch: 'CE',       displayName: 'Civil Engineering',                         duration: '4 years' },
  'CE-ENV':   { branch: 'CE-ENV',   displayName: 'Civil Engineering (Environmental)',         duration: '4 years' },
  'EE':       { branch: 'EE',       displayName: 'Electrical Engineering',                    duration: '4 years' },
}

// ── Lookup helpers ────────────────────────────────────────────────────────────

export function getSchoolMeta(school: string): ISchoolMeta | undefined {
  return SCHOOL_META[school]
}

export function getBranchMeta(branch: string): IBranchMeta | undefined {
  return BRANCH_META[branch]
}

// ── buildSchoolList / buildBranchList ─────────────────────────────────────────
// Given the unique school/branch strings derived from MOCK_SEMESTERS,
// attach their display metadata. Unknown keys are filtered out.
// In production these strings come from GET /api/semesters.
//
// branchCountBySchool is a map of { school → branch count } computed by the
// caller from the semester table so this file stays import-free from semesters.

export function buildSchoolList(
  uniqueSchools: string[],
  branchCountBySchool: Record<string, number>
): (ISchoolMeta & { branchCount: number })[] {
  return uniqueSchools
    .map((s) => SCHOOL_META[s])
    .filter((s): s is ISchoolMeta => Boolean(s))
    .map((s) => ({ ...s, branchCount: branchCountBySchool[s.school] ?? 0 }))
}

export function buildBranchList(uniqueBranches: string[]): IBranchMeta[] {
  return uniqueBranches
    .map((b) => BRANCH_META[b])
    .filter((b): b is IBranchMeta => Boolean(b))
}
