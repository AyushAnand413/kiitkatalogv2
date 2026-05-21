// ── Semester mock data ────────────────────────────────────────────────────────
// Mirrors the real MongoDB Semester collection exactly.
// One document per (school × branch × semester_number) combination.
//
// Real flow (from diagram):
//   1. GET /api/semesters  → returns this entire table
//   2. Frontend builds navigation tree: school → branch → semester tabs
//   3. User picks a semester → GET /api/semesters/:_id/subjects
//
// Replace MOCK_SEMESTERS + helpers with the real API call when wired.

// ── ISemesterDoc — matches MongoDB Semester schema exactly ────────────────────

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

// ── MOCK_SEMESTERS — flat table of all semester documents ──────────────────────
// In production this comes from GET /api/semesters.
// The navigation tree (school → branch → tabs) is built client-side from this.

export const MOCK_SEMESTERS: ISemesterDoc[] = [
  // ── SCSE · CSE — full dataset S1–S8 ─────────────────────────────────────
  { _id: 'sem_scse_cse_1', semester_number: 1, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_scse_cse_2', semester_number: 2, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S2', subjectCount: 7, paperCount: 172 },
  { _id: 'sem_scse_cse_3', semester_number: 3, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S3', subjectCount: 8, paperCount: 224 },
  { _id: 'sem_scse_cse_4', semester_number: 4, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S4', subjectCount: 8, paperCount: 198 },
  { _id: 'sem_scse_cse_5', semester_number: 5, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S5', subjectCount: 7, paperCount: 165 },
  { _id: 'sem_scse_cse_6', semester_number: 6, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S6', subjectCount: 6, paperCount: 143 },
  { _id: 'sem_scse_cse_7', semester_number: 7, school: 'SCSE', branch: 'CSE', is_active: true,  label: 'S7', subjectCount: 5, paperCount: 112 },
  { _id: 'sem_scse_cse_8', semester_number: 8, school: 'SCSE', branch: 'CSE', is_active: false, label: 'S8', subjectCount: 4, paperCount: 89  },

  // ── SCSE · CSE-AIML — S1–S2 foundation; S3+ pending upload ─────────────
  { _id: 'sem_scse_cse_aiml_1', semester_number: 1, school: 'SCSE', branch: 'CSE-AIML', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_scse_cse_aiml_2', semester_number: 2, school: 'SCSE', branch: 'CSE-AIML', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── SCSE · CSE-DS ────────────────────────────────────────────────────────
  { _id: 'sem_scse_cse_ds_1', semester_number: 1, school: 'SCSE', branch: 'CSE-DS', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_scse_cse_ds_2', semester_number: 2, school: 'SCSE', branch: 'CSE-DS', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── SCSE · CSE-CS ────────────────────────────────────────────────────────
  { _id: 'sem_scse_cse_cs_1', semester_number: 1, school: 'SCSE', branch: 'CSE-CS', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_scse_cse_cs_2', semester_number: 2, school: 'SCSE', branch: 'CSE-CS', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── SCSE · IT ────────────────────────────────────────────────────────────
  { _id: 'sem_scse_it_1', semester_number: 1, school: 'SCSE', branch: 'IT', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_scse_it_2', semester_number: 2, school: 'SCSE', branch: 'IT', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── ENTC · ECE ───────────────────────────────────────────────────────────
  { _id: 'sem_entc_ece_1', semester_number: 1, school: 'ENTC', branch: 'ECE', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_entc_ece_2', semester_number: 2, school: 'ENTC', branch: 'ECE', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── ENTC · EEE ───────────────────────────────────────────────────────────
  { _id: 'sem_entc_eee_1', semester_number: 1, school: 'ENTC', branch: 'EEE', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_entc_eee_2', semester_number: 2, school: 'ENTC', branch: 'EEE', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── ENTC · EI ────────────────────────────────────────────────────────────
  { _id: 'sem_entc_ei_1', semester_number: 1, school: 'ENTC', branch: 'EI', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_entc_ei_2', semester_number: 2, school: 'ENTC', branch: 'EI', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── MECH · ME ────────────────────────────────────────────────────────────
  { _id: 'sem_mech_me_1', semester_number: 1, school: 'MECH', branch: 'ME', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_mech_me_2', semester_number: 2, school: 'MECH', branch: 'ME', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── MECH · ME-AUTO ───────────────────────────────────────────────────────
  { _id: 'sem_mech_me_auto_1', semester_number: 1, school: 'MECH', branch: 'ME-AUTO', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_mech_me_auto_2', semester_number: 2, school: 'MECH', branch: 'ME-AUTO', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── CIVIL · CE ───────────────────────────────────────────────────────────
  { _id: 'sem_civil_ce_1', semester_number: 1, school: 'CIVIL', branch: 'CE', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_civil_ce_2', semester_number: 2, school: 'CIVIL', branch: 'CE', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── CIVIL · CE-ENV ───────────────────────────────────────────────────────
  { _id: 'sem_civil_ce_env_1', semester_number: 1, school: 'CIVIL', branch: 'CE-ENV', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_civil_ce_env_2', semester_number: 2, school: 'CIVIL', branch: 'CE-ENV', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },

  // ── EE · EE ──────────────────────────────────────────────────────────────
  { _id: 'sem_ee_ee_1', semester_number: 1, school: 'EE', branch: 'EE', is_active: true, label: 'S1', subjectCount: 8, paperCount: 186 },
  { _id: 'sem_ee_ee_2', semester_number: 2, school: 'EE', branch: 'EE', is_active: true, label: 'S2', subjectCount: 7, paperCount: 172 },
]

// ── Navigation tree helpers ───────────────────────────────────────────────────
// In production these are derived from the GET /api/semesters response.

// Unique active schools from the semester table — drives Screen 1 (school picker).
export function getUniqueSchools(): string[] {
  return [...new Set(
    MOCK_SEMESTERS.filter((s) => s.is_active).map((s) => s.school)
  )]
}

// Unique active branches for a school — drives Screen 2 (branch picker).
export function getUniqueBranches(school: string): string[] {
  return [...new Set(
    MOCK_SEMESTERS
      .filter((s) => s.school === school && s.is_active)
      .map((s) => s.branch)
  )]
}

// Active semesters for a (school, branch) — drives the semester tab row.
// Sorted ascending by semester_number.
export function getSemestersForBranch(school: string, branch: string): ISemesterDoc[] {
  return MOCK_SEMESTERS
    .filter((s) => s.school === school && s.branch === branch && s.is_active)
    .sort((a, b) => a.semester_number - b.semester_number)
}

// Single semester lookup by _id — used after user selects a tab.
export function getSemesterById(id: string): ISemesterDoc | undefined {
  return MOCK_SEMESTERS.find((s) => s._id === id)
}
