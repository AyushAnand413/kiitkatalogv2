// ── Schools & Branches mock data ──────────────────────────────────────────────
// Placeholder until GET /api/schools and GET /api/schools/:id/branches are wired.
// Reflects KIIT's actual school/branch structure.

import { MOCK_SUBJECTS_BY_SEMESTER } from './subjects'
import type { ISubjectCard } from './subjects'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface IBranch {
  id:       string
  schoolId: string
  name:     string
  code:     string      // e.g. "CSE", "ECE"
  duration: string      // e.g. "4 years"
}

export interface ISchool {
  id:          string
  name:        string
  shortName:   string
  description: string
  icon:        string   // lucide icon name
  branches:    IBranch[]
}

// ── Schools ───────────────────────────────────────────────────────────────────

export const MOCK_SCHOOLS: ISchool[] = [
  {
    id:          'kscs',
    name:        'School of Computer Science',
    shortName:   'KSCS',
    description: 'CSE, AI/ML, Data Science, Cyber Security, IT',
    icon:        'Laptop',
    branches: [
      { id: 'cse',        schoolId: 'kscs', name: 'Computer Science & Engineering',           code: 'CSE',      duration: '4 years' },
      { id: 'cse-aiml',   schoolId: 'kscs', name: 'CSE (Artificial Intelligence & ML)',        code: 'CSE-AIML', duration: '4 years' },
      { id: 'cse-ds',     schoolId: 'kscs', name: 'CSE (Data Science)',                        code: 'CSE-DS',   duration: '4 years' },
      { id: 'cse-cs',     schoolId: 'kscs', name: 'CSE (Cyber Security)',                      code: 'CSE-CS',   duration: '4 years' },
      { id: 'it',         schoolId: 'kscs', name: 'Information Technology',                    code: 'IT',       duration: '4 years' },
    ],
  },
  {
    id:          'ksee',
    name:        'School of Electronics Engineering',
    shortName:   'KSEE',
    description: 'ECE, EEE, Electronics & Instrumentation',
    icon:        'Cpu',
    branches: [
      { id: 'ece',  schoolId: 'ksee', name: 'Electronics & Communication Engineering', code: 'ECE',  duration: '4 years' },
      { id: 'eee',  schoolId: 'ksee', name: 'Electrical & Electronics Engineering',    code: 'EEE',  duration: '4 years' },
      { id: 'ei',   schoolId: 'ksee', name: 'Electronics & Instrumentation',           code: 'EI',   duration: '4 years' },
    ],
  },
  {
    id:          'ksme',
    name:        'School of Mechanical Engineering',
    shortName:   'KSME',
    description: 'Mechanical Engineering, Mechanical (Automotive)',
    icon:        'Settings',
    branches: [
      { id: 'me',      schoolId: 'ksme', name: 'Mechanical Engineering',              code: 'ME',    duration: '4 years' },
      { id: 'me-auto', schoolId: 'ksme', name: 'Mechanical Engineering (Automotive)', code: 'ME-AT', duration: '4 years' },
    ],
  },
  {
    id:          'ksce',
    name:        'School of Civil Engineering',
    shortName:   'KSCE',
    description: 'Civil Engineering, Civil (Environmental)',
    icon:        'Building2',
    branches: [
      { id: 'ce',     schoolId: 'ksce', name: 'Civil Engineering',              code: 'CE',    duration: '4 years' },
      { id: 'ce-env', schoolId: 'ksce', name: 'Civil Engineering (Environmental)',code: 'CE-EV',duration: '4 years' },
    ],
  },
  {
    id:          'ksoee',
    name:        'School of Electrical Engineering',
    shortName:   'KSOEE',
    description: 'Electrical Engineering',
    icon:        'Zap',
    branches: [
      { id: 'ee', schoolId: 'ksoee', name: 'Electrical Engineering', code: 'EE', duration: '4 years' },
    ],
  },
]

// ── Lookup helpers ────────────────────────────────────────────────────────────

export function getSchool(schoolId: string): ISchool | undefined {
  return MOCK_SCHOOLS.find((s) => s.id === schoolId)
}

export function getBranch(schoolId: string, branchId: string): IBranch | undefined {
  return getSchool(schoolId)?.branches.find((b) => b.id === branchId)
}

// ── Subjects by school + branch ───────────────────────────────────────────────
// Semesters 1–2 are foundation subjects common to all branches.
// Semesters 3–8 are branch-specific — currently only KSCS has data.

const FOUNDATION_S1: ISubjectCard[] = [
  { id: 'f-s1-1', code: 'MA10001', name: 'Mathematics I',                papers: 28, years: '2019–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s1-2', code: 'PH10001', name: 'Engineering Physics',          papers: 24, years: '2020–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s1-3', code: 'CH10001', name: 'Engineering Chemistry',        papers: 22, years: '2019–2024', examTypes: ['END']        },
  { id: 'f-s1-4', code: 'CS10001', name: 'Programming in C',             papers: 31, years: '2019–2024', examTypes: ['MID', 'END'], trending: true },
  { id: 'f-s1-5', code: 'ME10001', name: 'Engineering Mechanics',        papers: 20, years: '2020–2024', examTypes: ['END']        },
  { id: 'f-s1-6', code: 'EE10001', name: 'Basic Electrical Engineering', papers: 25, years: '2019–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s1-7', code: 'CE10001', name: 'Engineering Drawing',          papers: 18, years: '2020–2024', examTypes: ['END']        },
  { id: 'f-s1-8', code: 'HU10001', name: 'Professional Communication',   papers: 18, years: '2021–2024', examTypes: ['MID', 'END'] },
]

const FOUNDATION_S2: ISubjectCard[] = [
  { id: 'f-s2-1', code: 'MA10002', name: 'Mathematics II',          papers: 26, years: '2019–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s2-2', code: 'CS10002', name: 'Data Structures',         papers: 34, years: '2019–2024', examTypes: ['MID', 'END'], trending: true },
  { id: 'f-s2-3', code: 'CS10003', name: 'Digital Electronics',     papers: 22, years: '2020–2024', examTypes: ['END']        },
  { id: 'f-s2-4', code: 'CS10004', name: 'Discrete Mathematics',    papers: 30, years: '2019–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s2-5', code: 'EE10002', name: 'Electronic Circuits',     papers: 24, years: '2019–2024', examTypes: ['MID', 'END'] },
  { id: 'f-s2-6', code: 'ME10002', name: 'Thermodynamics',          papers: 20, years: '2020–2024', examTypes: ['END']        },
  { id: 'f-s2-7', code: 'HU10002', name: 'Economics for Engineers', papers: 16, years: '2021–2024', examTypes: ['MID', 'END'] },
]

export function getSubjectsBySemester(
  schoolId: string,
  branchId: string,
  semester: number
): ISubjectCard[] {
  // S1 and S2 are foundation — same for all branches
  if (semester === 1) return FOUNDATION_S1
  if (semester === 2) return FOUNDATION_S2

  // S3+ — KSCS branches use full CS subject set
  const isCSBranch = ['kscs'].includes(schoolId)
  if (isCSBranch) return MOCK_SUBJECTS_BY_SEMESTER[semester] ?? []

  // All other schools: no data beyond S2 yet
  return []
}
