// ── Admin types ───────────────────────────────────────────────────────────────
// All interfaces mirror the MongoDB schema exactly.
// Used by admin dashboard components and API endpoints.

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
  displayName:    string
  subject:     string
  questions:   number
  processedAt: string
  status:      PipelineStatus
}