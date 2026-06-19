// ── Semester-related types ──────────────────────────────────────────────

// ISemesterDoc — matches MongoDB Semester schema exactly
export interface ISemesterDoc {
  _id:             string    // mock ObjectId (production: real MongoDB ObjectId)
  semester_number: number    // 1–10, what students call '4th sem'
  branch:          string    // 'CSE', 'IT', 'ECE', 'MECH' … always uppercase
  school:          string    // 'SCSE', 'ENTC', 'MECH', 'CIVIL', 'EE' … always uppercase
  is_active:       boolean   // soft delete — inactive semesters are never shown

  // ── UI helper fields — computed server-side in production ─────────────────
  // (derived from subject_ids[].length and Paper aggregate in real API response)
  label:        string   // e.g. 'S4' — derived from semester_number for display
  subjectCount: number   // subject_ids[].length
  paperCount:   number   // aggregated from Paper collection
}