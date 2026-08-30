import type { ISemesterDoc } from "@/lib/types/semesters";
import type { IPaperRecord } from "@/lib/types/papers";
import type { INote, NoteFileType, INotesSetClient } from "@/lib/types/notes";
import type { IQuestion } from "@/lib/types/questions";

export function asId(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "_id" in value) {
    return String((value as { _id: unknown })._id);
  }
  return String(value ?? "");
}

export function formatYearRange(minYear: number | null, maxYear: number | null): string {
  if (minYear === null || maxYear === null) return "—";
  return minYear === maxYear ? String(minYear) : `${minYear}–${maxYear}`;
}

export function uploadedAt(date?: string | Date): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function toSemester(semester: any): ISemesterDoc {
  return {
    _id: asId(semester._id),
    semester_number: semester.semester_number,
    branch: semester.branch,
    school: semester.school,
    is_active: semester.is_active,
    label: `S${semester.semester_number}`,
    subjectCount: semester.subject_ids?.length ?? 0,
    paperCount: 0,
  };
}

export function toPaperRecord(paper: any): IPaperRecord {
  return {
    id: asId(paper._id),
    subjectId: asId(paper.subject_id),
    year: paper.year,
    examType: paper.exam_type,
    r2StorageKey: paper.r2StorageKey,
    displayName: paper.display_name,
    fileUrl: paper.original_file_url || "#",
    fileSizeMb: 0,
    questionCount: paper.questionCount ?? 0,
    parseStatus: paper.parse_status,
    uploadedAt: uploadedAt(paper.createdAt),
  };
}

export function toQuestionRecord(question: any, paper: any): IQuestion {
  return {
    id: asId(question._id),
    number: question.question_number,
    body: question.body_md,
    topics: question.topics ?? [],
    marks: question.marks,
    year: paper?.year ?? 0,
    examType: paper?.exam_type ?? 'other',
    upvotes: 0,
    hasSolution: Boolean(question.solution_id),
  };
}

export function toNote(note: any): INote {
  const fileType: NoteFileType =
    note.content_type === "student-handwritten"
      ? "HANDWRITTEN"
      : note.file_type === "ppt" || note.file_type === "pptx"
      ? "PPT"
      : "PDF";

  return {
    id: asId(note._id),
    title: note.title,
    description: note.chapter || note.content_type,
    fileType,
    fileUrl: note.file_url || note.drive_view_url || "#",
    r2StorageKey: note.r2StorageKey || "",
    subjectId: asId(note.subject_id),
    uploader: note.uploaded_by ? (note.uploaded_by.name || asId(note.uploaded_by)) : "Contributor",
    uploaderEmail: "",
    uploadedAt: uploadedAt(note.createdAt),
    upvotes: note.upvote_count ?? 0,
    isChapterWise: Boolean(note.chapter),
    tags: [note.chapter, note.content_type].filter(Boolean) as string[],
  };
}

export function toNotesSet(set: any): INotesSetClient {
  return {
    id: asId(set._id),
    subjectId: asId(set.subject_id),
    displayName: set.display_name,
    contentTypes: set.content_types ?? [],
    noteCount: set.notes?.length ?? 0,
    createdAt: set.createdAt ? new Date(set.createdAt).toISOString() : "",
    updatedAt: set.updatedAt ? new Date(set.updatedAt).toISOString() : "",
  };
}
