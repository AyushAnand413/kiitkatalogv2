import { Laptop, Zap } from 'lucide-react'

export interface ISchoolMeta {
  school:      string
  displayName: string
  shortName:   string
  description: string
  icon:        React.ComponentType<{ className?: string }>
}

export interface IBranchMeta {
  branch:      string
  displayName: string
  duration:    string
}

export const SCHOOL_META: Record<string, ISchoolMeta> = {
  SCE: { school: 'SCE', displayName: 'School of Computer Science & Engineering', shortName: 'SCE', description: 'CSE, CSCE, CSSE, IT', icon: Laptop },
  SEE: { school: 'SEE', displayName: 'School of Electrical Engineering',         shortName: 'SEE', description: 'ECSE, EEE, ETC',      icon: Zap   },
}

export const BRANCH_META: Record<string, IBranchMeta> = {
  'CSE':  { branch: 'CSE',  displayName: 'Computer Science & Engineering',              duration: '4 years' },
  'CSCE': { branch: 'CSCE', displayName: 'Computer Science & Communication Engineering', duration: '4 years' },
  'CSSE': { branch: 'CSSE', displayName: 'Computer Science & Systems Engineering',      duration: '4 years' },
  'ECSE': { branch: 'ECSE', displayName: 'Electrical & Computer Science Engineering',   duration: '4 years' },
  'EEE':  { branch: 'EEE',  displayName: 'Electrical & Electronics Engineering',        duration: '4 years' },
  'ETC':  { branch: 'ETC',  displayName: 'Electronics & Telecommunication Engineering', duration: '4 years' },
  'IT':   { branch: 'IT',   displayName: 'Information Technology',                      duration: '4 years' },
}

export function getSchoolMeta(school: string): ISchoolMeta | undefined {
  return SCHOOL_META[school]
}

export function getBranchMeta(branch: string): IBranchMeta | undefined {
  return BRANCH_META[branch]
}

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
