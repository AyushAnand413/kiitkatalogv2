// ============================================================
// SECTION SWAP TYPES
// ============================================================

export type SwapBranch = 'CSE' | 'IT' | 'CSSE' | 'CSCE';

export const SWAP_BRANCHES: SwapBranch[] = ['CSE', 'IT', 'CSSE', 'CSCE'];

export const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export interface SwapRequest {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  branch: SwapBranch;
  semester: string;
  currentSection: string;
  preferredSection: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// MATCH TYPES
// ============================================================
export type MatchType = 'perfect' | 'imperfect';

export interface SwapMatch {
  matchType: MatchType;
  request: SwapRequest;
}

// ============================================================
// API PAYLOADS
// ============================================================
export interface RegisterSwapPayload {
  name: string;
  email: string;
  phone?: string;
  branch: SwapBranch;
  semester: string;
  currentSection: string;
  preferredSection: string;
}

// ============================================================
// ADMIN CONFIG TYPES
// ============================================================
export interface SwapSectionConfig {
  _id: string;
  branch: SwapBranch;
  semester: string;
  sections: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UpsertConfigPayload {
  branch: SwapBranch;
  semester: string;
  // Either provide count (generates branch-1 to branch-N)
  // or provide sections array directly
  sectionCount?: number;
  sections?: string[];
}