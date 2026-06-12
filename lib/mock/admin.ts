// ── Admin mock data ────────────────────────────────────────────────────────────
// Placeholder until real API endpoints are wired.
// All interfaces mirror the MongoDB schema exactly.
// Replace with API calls once GET /api/admin/stats, GET /api/admin/contributions
// and GET /api/admin/pipeline are available.

// ── Types — match DB schema ────────────────────────────────────────────────────

export type ContributionStatus = 'pending' | 'approved' | 'rejected'
export type ContentType        = 'pyq' | 'note' | 'ppt'
export type PipelineStatus     = 'COMPLETED' | 'PROCESSING' | 'FAILED' | 'PENDING'

export interface IContribution {
  _id:                      string
  submitted_by:             { name: string; email: string }
  content_type:             ContentType
  file_name:                string
  file_url:                 string
  suggested_subject_name:   string
  suggested_semester_number:number
  suggested_branch:         string
  suggested_year?:          number
  suggested_exam_type?:     string
  status:                   ContributionStatus
  reviewed_by?:             string
  reviewed_at?:             string | null
  rejection_reason?:        string
  // display helper — derived from createdAt in production
  uploaded_at:              string
}

export interface IAdminStat {
  label:    string
  value:    string
  delta:    string
  positive: boolean
}

export interface IPipelineItem {
  paperId:     string
  fileName:    string
  subject:     string
  questions:   number
  processedAt: string
  status:      PipelineStatus
}

// ── Mock stats — replace with GET /api/admin/stats ────────────────────────────

export const MOCK_ADMIN_STATS: IAdminStat[] = [
  { label: 'Total papers',   value: '1,289', delta: '+24 this week',  positive: true  },
  { label: 'Subjects',       value: '58',    delta: '+2 this month',  positive: true  },
  { label: 'Pending review', value: '7',     delta: '3 urgent',       positive: false },
  { label: 'Contributors',   value: '143',   delta: '+11 this month', positive: true  },
]

// ── Mock contributions — replace with GET /api/admin/contributions ────────────

export const MOCK_CONTRIBUTIONS: IContribution[] = [
  {
    _id: 'c1',
    submitted_by:              { name: 'Aryan Sharma',  email: '22053001@kiit.ac.in' },
    content_type:              'pyq',
    file_name:                 'CS21001_OOP_MID_2024.pdf',
    file_url:                  '#',
    suggested_subject_name:    'Object Oriented Programming',
    suggested_semester_number: 3,
    suggested_branch:          'CSE',
    suggested_year:            2024,
    suggested_exam_type:       'midsem',
    status:                    'pending',
    uploaded_at:               '2h ago',
  },
  {
    _id: 'c2',
    submitted_by:              { name: 'Priya Singh',   email: '22053142@kiit.ac.in' },
    content_type:              'pyq',
    file_name:                 'CS21004_DBMS_END_2024.pdf',
    file_url:                  '#',
    suggested_subject_name:    'Database Management Systems',
    suggested_semester_number: 3,
    suggested_branch:          'CSE',
    suggested_year:            2024,
    suggested_exam_type:       'endsem',
    status:                    'pending',
    uploaded_at:               '5h ago',
  },
  {
    _id: 'c3',
    submitted_by:              { name: 'Rahul Patra',   email: '22053098@kiit.ac.in' },
    content_type:              'note',
    file_name:                 'CS10002_DS_Notes_Unit3.pptx',
    file_url:                  '#',
    suggested_subject_name:    'Data Structures',
    suggested_semester_number: 2,
    suggested_branch:          'CSE',
    status:                    'pending',
    uploaded_at:               '1d ago',
  },
  {
    _id: 'c4',
    submitted_by:              { name: 'Sneha Das',     email: '21053217@kiit.ac.in' },
    content_type:              'pyq',
    file_name:                 'MA21001_NM_END_2023.pdf',
    file_url:                  '#',
    suggested_subject_name:    'Numerical Methods',
    suggested_semester_number: 3,
    suggested_branch:          'CSE',
    suggested_year:            2023,
    suggested_exam_type:       'endsem',
    status:                    'approved',
    reviewed_by:               'admin',
    reviewed_at:               '2024-01-10',
    uploaded_at:               '1d ago',
  },
  {
    _id: 'c5',
    submitted_by:              { name: 'Kunal Verma',   email: '22053306@kiit.ac.in' },
    content_type:              'pyq',
    file_name:                 'CS21007_DAA_MID_2024.pdf',
    file_url:                  '#',
    suggested_subject_name:    'Design & Analysis of Algorithms',
    suggested_semester_number: 4,
    suggested_branch:          'CSE',
    suggested_year:            2024,
    suggested_exam_type:       'midsem',
    status:                    'approved',
    reviewed_by:               'admin',
    reviewed_at:               '2024-01-09',
    uploaded_at:               '2d ago',
  },
  {
    _id: 'c6',
    submitted_by:              { name: 'Unknown User',  email: '22099999@kiit.ac.in' },
    content_type:              'pyq',
    file_name:                 'random_file_no_relevance.docx',
    file_url:                  '#',
    suggested_subject_name:    'Computer Networks',
    suggested_semester_number: 3,
    suggested_branch:          'CSE',
    status:                    'rejected',
    rejection_reason:          'File format not supported and content unrelated to the subject.',
    uploaded_at:               '3d ago',
  },
  {
    _id: 'c7',
    submitted_by:              { name: 'Anisha Roy',    email: '22053411@kiit.ac.in' },
    content_type:              'note',
    file_name:                 'CS21003_OS_Handwritten_Unit2.jpg',
    file_url:                  '#',
    suggested_subject_name:    'Operating Systems',
    suggested_semester_number: 3,
    suggested_branch:          'CSE',
    status:                    'pending',
    uploaded_at:               '4h ago',
  },
]

// ── Mock pipeline activity — replace with GET /api/admin/pipeline ─────────────

export const MOCK_PIPELINE: IPipelineItem[] = [
  { paperId: 'p_a1', fileName: 'CS21001_OOP_END_2024.pdf',  subject: 'OOP',             questions: 12, processedAt: 'Just now', status: 'COMPLETED'  },
  { paperId: 'p_a2', fileName: 'CS21004_DBMS_MID_2024.pdf', subject: 'DBMS',            questions: 8,  processedAt: '1h ago',   status: 'COMPLETED'  },
  { paperId: 'p_a3', fileName: 'CS10002_DS_END_2023.pdf',   subject: 'Data Structures', questions: 0,  processedAt: '3h ago',   status: 'PROCESSING' },
  { paperId: 'p_a4', fileName: 'MA21001_NM_MID_2023.pdf',   subject: 'Num. Methods',    questions: 6,  processedAt: '6h ago',   status: 'COMPLETED'  },
]
