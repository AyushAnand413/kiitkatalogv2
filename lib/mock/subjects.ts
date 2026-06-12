// ── Subject mock data ─────────────────────────────────────────────────────────
// Placeholder until GET /api/semesters/:id/subjects is wired to MongoDB.
//
// Real flow: user selects a semester → GET /api/semesters/:semesterId/subjects
// The :semesterId is the MongoDB _id of the Semester document.
// Replace getSubjectsForSemester() with that fetch when the API is wired.

export type ExamType = 'midsem' | 'makeup-midsem' | 'endsem' | 'supplementary' | 'quiz' | 'other'

export const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  midsem:        'midsem',
  'makeup-midsem': 'makeup',
  endsem:        'endsem',
  supplementary: 'SUPPLE',
  quiz:          'QUIZ',
  other:         'OTHER',
}

export const EXAM_TYPES: ExamType[] = ['midsem', 'makeup-midsem', 'endsem', 'supplementary', 'quiz', 'other']

export interface ISubjectCard {
  id: string
  code: string
  name: string
  papers: number
  years: string
  examTypes: ExamType[]
  trending?: boolean
}

export interface ISubjectMeta {
  code: string
  name: string
  semester: number
  totalPapers: number
  totalQuestions: number
  years: string
}

// ── Subject metadata (for subject detail page) ────────────────────────────────

export const MOCK_SUBJECT_META: Record<string, ISubjectMeta> = {
  's3-1': { code: 'CS21001', name: 'Object Oriented Programming',           semester: 3, totalPapers: 32, totalQuestions: 128, years: '2019–2024' },
  's3-2': { code: 'CS21002', name: 'Computer Organization & Architecture',  semester: 3, totalPapers: 26, totalQuestions: 98,  years: '2019–2024' },
  's3-3': { code: 'CS21003', name: 'Operating Systems',                     semester: 3, totalPapers: 29, totalQuestions: 112, years: '2019–2024' },
  's3-4': { code: 'MA21001', name: 'Numerical Methods',                     semester: 3, totalPapers: 24, totalQuestions: 88,  years: '2020–2024' },
  's3-5': { code: 'CS21004', name: 'Database Management Systems',           semester: 3, totalPapers: 35, totalQuestions: 140, years: '2019–2024' },
  's3-6': { code: 'CS21005', name: 'Computer Networks',                     semester: 3, totalPapers: 28, totalQuestions: 106, years: '2019–2024' },
  's2-2': { code: 'CS10002', name: 'Data Structures',                       semester: 2, totalPapers: 34, totalQuestions: 136, years: '2019–2024' },
  's4-1': { code: 'CS21007', name: 'Design & Analysis of Algorithms',       semester: 4, totalPapers: 33, totalQuestions: 132, years: '2019–2024' },
}

// ── Subjects by semester (for dashboard) ─────────────────────────────────────

export const MOCK_SUBJECTS_BY_SEMESTER: Record<number, ISubjectCard[]> = {
  1: [
    { id: 's1-1', code: 'MA10001', name: 'Mathematics I',                papers: 28, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's1-2', code: 'PH10001', name: 'Engineering Physics',          papers: 24, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's1-3', code: 'CH10001', name: 'Engineering Chemistry',        papers: 22, years: '2019–2024', examTypes: ['endsem'] },
    { id: 's1-4', code: 'CS10001', name: 'Programming in C',             papers: 31, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's1-5', code: 'ME10001', name: 'Engineering Mechanics',        papers: 20, years: '2020–2024', examTypes: ['endsem'] },
    { id: 's1-6', code: 'EE10001', name: 'Basic Electrical Engineering', papers: 25, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's1-7', code: 'CE10001', name: 'Engineering Drawing',          papers: 18, years: '2020–2024', examTypes: ['endsem'] },
    { id: 's1-8', code: 'HU10001', name: 'Professional Communication',   papers: 18, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
  ],
  2: [
    { id: 's2-1', code: 'MA10002', name: 'Mathematics II',          papers: 26, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's2-2', code: 'CS10002', name: 'Data Structures',         papers: 34, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's2-3', code: 'CS10003', name: 'Digital Electronics',     papers: 22, years: '2020–2024', examTypes: ['endsem'] },
    { id: 's2-4', code: 'CS10004', name: 'Discrete Mathematics',    papers: 30, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's2-5', code: 'EE10002', name: 'Electronic Circuits',     papers: 24, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's2-6', code: 'ME10002', name: 'Thermodynamics',          papers: 20, years: '2020–2024', examTypes: ['endsem'] },
    { id: 's2-7', code: 'HU10002', name: 'Economics for Engineers', papers: 16, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
  ],
  3: [
    { id: 's3-1', code: 'CS21001', name: 'Object Oriented Programming',           papers: 32, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's3-2', code: 'CS21002', name: 'Computer Organization & Architecture',  papers: 26, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's3-3', code: 'CS21003', name: 'Operating Systems',                     papers: 29, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's3-4', code: 'MA21001', name: 'Numerical Methods',                     papers: 24, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's3-5', code: 'CS21004', name: 'Database Management Systems',           papers: 35, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's3-6', code: 'CS21005', name: 'Computer Networks',                     papers: 28, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's3-7', code: 'CS21006', name: 'Software Engineering',                  papers: 22, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's3-8', code: 'HU21001', name: 'Technical Writing',                     papers: 14, years: '2021–2024', examTypes: ['endsem'] },
  ],
  4: [
    { id: 's4-1', code: 'CS21007', name: 'Design & Analysis of Algorithms', papers: 33, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's4-2', code: 'CS21008', name: 'Theory of Computation',           papers: 27, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's4-3', code: 'CS21009', name: 'Compiler Design',                 papers: 24, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's4-4', code: 'CS21010', name: 'Computer Graphics',               papers: 20, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's4-5', code: 'MA21002', name: 'Probability & Statistics',        papers: 26, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's4-6', code: 'CS21011', name: 'Microprocessors',                 papers: 22, years: '2020–2024', examTypes: ['endsem'] },
    { id: 's4-7', code: 'CS21012', name: 'Web Technology',                  papers: 22, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's4-8', code: 'HU21002', name: 'Environmental Science',           papers: 14, years: '2021–2024', examTypes: ['endsem'] },
  ],
  5: [
    { id: 's5-1', code: 'CS31001', name: 'Artificial Intelligence',           papers: 28, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's5-2', code: 'CS31002', name: 'Machine Learning',                  papers: 24, years: '2020–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's5-3', code: 'CS31003', name: 'Information Security',              papers: 22, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's5-4', code: 'CS31004', name: 'Distributed Systems',              papers: 20, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's5-5', code: 'CS31005', name: 'Cloud Computing',                  papers: 18, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's5-6', code: 'CS31006', name: 'Mobile Application Development',  papers: 20, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's5-7', code: 'HU31001', name: 'Management Science',               papers: 14, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
  ],
  6: [
    { id: 's6-1', code: 'CS31007', name: 'Natural Language Processing', papers: 20, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's6-2', code: 'CS31008', name: 'Deep Learning',               papers: 18, years: '2022–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's6-3', code: 'CS31009', name: 'Big Data Analytics',          papers: 16, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's6-4', code: 'CS31010', name: 'Internet of Things',          papers: 18, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's6-5', code: 'CS31011', name: 'Software Testing',            papers: 15, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's6-6', code: 'HU31002', name: 'Entrepreneurship',            papers: 12, years: '2022–2024', examTypes: ['endsem'] },
  ],
  7: [
    { id: 's7-1', code: 'CS41001', name: 'Blockchain Technology',   papers: 14, years: '2022–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's7-2', code: 'CS41002', name: 'DevOps & CI/CD',          papers: 12, years: '2022–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's7-3', code: 'CS41003', name: 'Quantum Computing',        papers: 10, years: '2023–2024', examTypes: ['endsem'] },
    { id: 's7-4', code: 'CS41004', name: 'Computer Vision',         papers: 16, years: '2022–2024', examTypes: ['midsem', 'endsem'], trending: true },
    { id: 's7-5', code: 'CS41005', name: 'Reinforcement Learning',  papers: 14, years: '2022–2024', examTypes: ['midsem', 'endsem'] },
  ],
  8: [
    { id: 's8-1', code: 'CS41006', name: 'Project Management',    papers: 12, years: '2022–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's8-2', code: 'CS41007', name: 'Ethics in AI',           papers: 10, years: '2023–2024', examTypes: ['endsem'] },
    { id: 's8-3', code: 'CS41008', name: 'Research Methodology',  papers: 14, years: '2022–2024', examTypes: ['midsem', 'endsem'] },
    { id: 's8-4', code: 'CS41009', name: 'Major Project',          papers: 8,  years: '2022–2024', examTypes: ['endsem'] },
  ],
}

// ── Foundation subjects (S1 & S2) — shared across all schools and branches ────
// In the real DB, these are just Subject documents referenced by multiple
// Semester documents (the M:N relationship via subject_ids[]).

export const FOUNDATION_S1: ISubjectCard[] = [
  { id: 'f-s1-1', code: 'MA10001', name: 'Mathematics I',                papers: 28, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s1-2', code: 'PH10001', name: 'Engineering Physics',          papers: 24, years: '2020–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s1-3', code: 'CH10001', name: 'Engineering Chemistry',        papers: 22, years: '2019–2024', examTypes: ['endsem']        },
  { id: 'f-s1-4', code: 'CS10001', name: 'Programming in C',             papers: 31, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
  { id: 'f-s1-5', code: 'ME10001', name: 'Engineering Mechanics',        papers: 20, years: '2020–2024', examTypes: ['endsem']        },
  { id: 'f-s1-6', code: 'EE10001', name: 'Basic Electrical Engineering', papers: 25, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s1-7', code: 'CE10001', name: 'Engineering Drawing',          papers: 18, years: '2020–2024', examTypes: ['endsem']        },
  { id: 'f-s1-8', code: 'HU10001', name: 'Professional Communication',   papers: 18, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
]

export const FOUNDATION_S2: ISubjectCard[] = [
  { id: 'f-s2-1', code: 'MA10002', name: 'Mathematics II',          papers: 26, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s2-2', code: 'CS10002', name: 'Data Structures',         papers: 34, years: '2019–2024', examTypes: ['midsem', 'endsem'], trending: true },
  { id: 'f-s2-3', code: 'CS10003', name: 'Digital Electronics',     papers: 22, years: '2020–2024', examTypes: ['endsem']        },
  { id: 'f-s2-4', code: 'CS10004', name: 'Discrete Mathematics',    papers: 30, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s2-5', code: 'EE10002', name: 'Electronic Circuits',     papers: 24, years: '2019–2024', examTypes: ['midsem', 'endsem'] },
  { id: 'f-s2-6', code: 'ME10002', name: 'Thermodynamics',          papers: 20, years: '2020–2024', examTypes: ['endsem']        },
  { id: 'f-s2-7', code: 'HU10002', name: 'Economics for Engineers', papers: 16, years: '2021–2024', examTypes: ['midsem', 'endsem'] },
]

// ── getSubjectsForSemester ────────────────────────────────────────────────────
// Mirrors: GET /api/semesters/:semesterId/subjects
// Receives the lightweight semester descriptor (no full ObjectId needed in mock)
// and returns the matching subject list.
//
// Logic:
//   S1          → foundation set (all schools share the same S1 subjects)
//   S2          → foundation set (all schools share the same S2 subjects)
//   S3–S8 SCSE  → CS-specific curriculum
//   anything else → no data yet (returns empty — shown as "no papers" state)

export function getSubjectsForSemester(sem: {
  semester_number: number
  school:          string
}): ISubjectCard[] {
  if (sem.semester_number === 1) return FOUNDATION_S1
  if (sem.semester_number === 2) return FOUNDATION_S2
  if (sem.school === 'SCSE')    return MOCK_SUBJECTS_BY_SEMESTER[sem.semester_number] ?? []
  return []
}
