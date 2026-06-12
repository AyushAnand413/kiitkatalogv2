// ── Notes mock data ───────────────────────────────────────────────────────────
// Placeholder until GET /api/subjects/:id/materials is wired to MongoDB.
// Sorted by upvote_count descending — matches the real API contract.

export type NoteFileType = 'PDF' | 'PPT' | 'HANDWRITTEN'

export interface INote {
  id: string
  title: string
  description: string
  fileType: NoteFileType
  fileUrl: string           // Cloudflare R2 public URL (mock)
  subjectId: string
  uploader: string
  uploaderEmail: string
  uploadedAt: string
  upvotes: number
  isChapterWise: boolean
  unit?: number
  tags: string[]
}

// ── Notes keyed by subject id ─────────────────────────────────────────────────

export const MOCK_NOTES: Record<string, INote[]> = {
  's3-1': [
    {
      id: 'n1',
      title: 'Complete OOP Notes — All Units',
      description: 'Covers all 5 units: Classes & Objects, Inheritance, Polymorphism, Exception Handling, Templates & STL. Handwritten with diagrams.',
      fileType: 'HANDWRITTEN',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Aryan Sharma',
      uploaderEmail: '22053001@kiit.ac.in',
      uploadedAt: '2d ago',
      upvotes: 214,
      isChapterWise: false,
      tags: ['All units', 'Handwritten', 'Diagrams'],
    },
    {
      id: 'n2',
      title: 'OOP in C++ — Faculty Slides (Unit 1–3)',
      description: 'Official faculty PPT slides for Units 1 to 3. Includes class diagrams, code examples, and exam-relevant definitions.',
      fileType: 'PPT',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Priya Singh',
      uploaderEmail: '22053142@kiit.ac.in',
      uploadedAt: '1w ago',
      upvotes: 187,
      isChapterWise: true,
      unit: 1,
      tags: ['Unit 1', 'Unit 2', 'Unit 3', 'Faculty slides'],
    },
    {
      id: 'n3',
      title: 'Polymorphism & Inheritance — Short Notes',
      description: 'Concise 8-page PDF covering virtual functions, abstract classes, and all types of inheritance with memory diagrams.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Rahul Patra',
      uploaderEmail: '22053098@kiit.ac.in',
      uploadedAt: '3d ago',
      upvotes: 143,
      isChapterWise: true,
      unit: 3,
      tags: ['Virtual functions', 'Inheritance', 'Short notes'],
    },
    {
      id: 'n4',
      title: 'Exception Handling & File I/O — Unit 4',
      description: 'Detailed notes on try-catch-finally, custom exceptions, file streams, and serialisation in C++ and Java.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Sneha Das',
      uploaderEmail: '21053217@kiit.ac.in',
      uploadedAt: '5d ago',
      upvotes: 98,
      isChapterWise: true,
      unit: 4,
      tags: ['Unit 4', 'Exception handling', 'File I/O'],
    },
    {
      id: 'n5',
      title: 'Templates, STL & Generic Programming — Unit 5',
      description: 'Covers function templates, class templates, STL containers (vector, map, set), and iterators.',
      fileType: 'PPT',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Kunal Verma',
      uploaderEmail: '22053306@kiit.ac.in',
      uploadedAt: '1w ago',
      upvotes: 76,
      isChapterWise: true,
      unit: 5,
      tags: ['Unit 5', 'STL', 'Templates'],
    },
    {
      id: 'n6',
      title: 'OOP Design Patterns — Quick Reference',
      description: 'Singleton, Factory, Observer, Strategy — each pattern with a UML diagram and C++ code example. Great for viva prep.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Anisha Roy',
      uploaderEmail: '22053411@kiit.ac.in',
      uploadedAt: '2w ago',
      upvotes: 61,
      isChapterWise: false,
      tags: ['Design patterns', 'UML', 'Viva prep'],
    },
    {
      id: 'n7',
      title: 'Last Minute Revision Sheet — OOP',
      description: 'One-page cheat sheet: key definitions, common questions, and most-asked topics from 5 years of papers.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-1',
      uploader: 'Ravi Kumar',
      uploaderEmail: '21053089@kiit.ac.in',
      uploadedAt: '3w ago',
      upvotes: 312,
      isChapterWise: false,
      tags: ['Cheat sheet', 'Revision', 'High yield'],
    },
  ],
  's3-5': [
    {
      id: 'n8',
      title: 'DBMS Complete Notes — All Units',
      description: 'ER diagrams, relational algebra, SQL, normalisation (1NF–BCNF), transactions, and indexing — all in one PDF.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-5',
      uploader: 'Meena Iyer',
      uploaderEmail: '22053501@kiit.ac.in',
      uploadedAt: '1w ago',
      upvotes: 278,
      isChapterWise: false,
      tags: ['All units', 'SQL', 'Normalisation'],
    },
    {
      id: 'n9',
      title: 'SQL Query Practice Sheet',
      description: '50 SQL queries from easy to advanced — JOINs, subqueries, aggregate functions, window functions with answers.',
      fileType: 'PDF',
      fileUrl: '#',
      subjectId: 's3-5',
      uploader: 'Arjun Nair',
      uploaderEmail: '22053602@kiit.ac.in',
      uploadedAt: '4d ago',
      upvotes: 195,
      isChapterWise: false,
      tags: ['SQL', 'Practice', 'Queries'],
    },
  ],
  's2-2': [
    {
      id: 'n10',
      title: 'Data Structures — Handwritten Notes (Complete)',
      description: 'Arrays, Linked Lists, Stacks, Queues, Trees, Graphs, Hashing — handwritten with complexity analysis tables.',
      fileType: 'HANDWRITTEN',
      fileUrl: '#',
      subjectId: 's2-2',
      uploader: 'Divya Menon',
      uploaderEmail: '22053701@kiit.ac.in',
      uploadedAt: '3d ago',
      upvotes: 341,
      isChapterWise: false,
      tags: ['All units', 'Handwritten', 'Complexity'],
    },
  ],
}

// ── Fallback for subjects with no notes yet ────────────────────────────────────

export function getMockNotes(subjectId: string): INote[] {
  return MOCK_NOTES[subjectId] ?? []
}
