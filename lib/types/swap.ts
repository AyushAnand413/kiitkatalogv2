export type SwapBranch = 'CSE' | 'IT' | 'CSSE' | 'CSCE';

export const SWAP_BRANCHES: SwapBranch[] = ['CSE', 'IT', 'CSSE', 'CSCE'];

export const SEMESTERS = [
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
];

export interface SwapRequest {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  branch: SwapBranch;
  semester: string;
  currentSection: string;
  preferredSections: string[]; // up to 4, ordered by preference
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MatchType = 'perfect' | 'imperfect';

export interface SwapMatch {
  matchType: MatchType;
  matchedOnSection: string; // which of myPreferredSections triggered this match
  matchedOnRank: number;    // 1-4, which preference rank
  request: SwapRequest;
}

export interface RegisterSwapPayload {
  name: string;
  email: string;
  phone?: string;
  branch: SwapBranch;
  semester: string;
  currentSection: string;
  preferredSections: string[]; // up to 4
}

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
  sectionCount?: number;
  sections?: string[];
}