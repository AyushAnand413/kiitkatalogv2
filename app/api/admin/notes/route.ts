import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Note, Subject, Semester, NotesSet } from '@/models';
import { Types } from 'mongoose';

// ── Interfaces ────────────────────────────────────────────────────────────

interface NoteFileInput {
  title: string;
  chapter?: string;
  file_url?: string;
  r2StorageKey: string;
  file_type: 'pdf' | 'ppt' | 'pptx';
}

interface UploadBody {
  subjectId: string;
  semesterId?: string;
  notes: NoteFileInput[];
  content_type: 'teacher-material' | 'student-handwritten' | 'student-typed';
  notes_set_id?: string; // optional — if provided, push notes into existing set
  display_name?: string; // required when creating a new set (no notes_set_id)
}

// ── Helpers ───────────────────────────────────────────────────────────────

/**
 * Resolve the semester(s) for a subject. Returns the resolved
 * semesterId or throws with an appropriate status code + message.
 *
 * Resolution logic:
 * - 0 semesters  → throw 400 (subject not assigned to any active semester)
 * - 1 semester   → auto-use it (even if client provided a different one)
 * - 2+ semesters → validate client-provided semesterId is in the resolved list
 */
async function resolveSemester(
  subjectId: string,
  clientSemesterId?: string
): Promise<string> {
  const semesters = await Semester.find({
    subject_ids: subjectId,
    is_active: true,
  })
    .select('_id')
    .lean();

  if (semesters.length === 0) {
    const err: any = new Error(
      'This subject is not assigned to any active semester. Please add it to a semester first.'
    );
    err.statusCode = 400;
    throw err;
  }

  if (semesters.length === 1) {
    return semesters[0]._id.toString();
  }

  // 2+ semesters — client MUST provide a valid semesterId
  if (!clientSemesterId) {
    const err: any = new Error(
      'This subject belongs to multiple semesters. Please select one.'
    );
    err.statusCode = 400;
    throw err;
  }

  const validIds = new Set(semesters.map((s) => s._id.toString()));
  if (!validIds.has(clientSemesterId)) {
    const err: any = new Error(
      'The provided semester does not contain this subject.'
    );
    err.statusCode = 400;
    throw err;
  }

  return clientSemesterId;
}

// ── GET ───────────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const notes = await Note.find()
      .populate('subject_id', 'admin_name display_name')
      .populate('semester_id', 'semester_number branch school')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: notes });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch notes' },
      { status: 500 }
    );
  }
}

// ── POST ──────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const body: UploadBody = await request.json();
    const { subjectId, semesterId, notes: noteFiles, content_type, notes_set_id, display_name } = body;

    // ── Validate required fields ────────────────────────────────────────────
    if (!subjectId || !noteFiles?.length || !content_type) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: subjectId, notes, content_type',
        },
        { status: 400 }
      );
    }

    if (!notes_set_id && !display_name) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required field: display_name is required when creating a new notes set',
        },
        { status: 400 }
      );
    }

    // ── Validate subject exists ─────────────────────────────────────────────
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      );
    }

    // ── Resolve semester ────────────────────────────────────────────────────
    let resolvedSemesterId: string;
    try {
      resolvedSemesterId = await resolveSemester(subjectId, semesterId);
    } catch (err: any) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.statusCode || 400 }
      );
    }

    // ── Create Note documents ───────────────────────────────────────────────
    const userId = new Types.ObjectId('000000000000000000000001'); // fallback; the auth lib doesn't expose user.id directly

    const docsToInsert = noteFiles.map((n) => ({
      subject_id: new Types.ObjectId(subjectId),
      semester_id: new Types.ObjectId(resolvedSemesterId),
      content_type,
      file_type: n.file_type,
      title: n.title,
      chapter: n.chapter ?? '',
      file_url: n.file_url ?? '',
      r2StorageKey: n.r2StorageKey,
      drive_file_id: '',
      drive_view_url: '',
      upvote_count: 0,
      uploaded_by: userId,
      status: 'approved' as const, // admin upload = auto approved
      is_active: true,
    }));

    const created = await Note.insertMany(docsToInsert);
    const createdIds = created.map((n) => n._id);

    // ── Handle NotesSet ─────────────────────────────────────────────────────
    if (notes_set_id) {
      // Push into existing set
      const existingSet = await NotesSet.findByIdAndUpdate(
        notes_set_id,
        { $push: { notes: { $each: createdIds } } },
        { new: true }
      );

      if (!existingSet) {
        // Notes were saved but set doesn't exist — still return success
        // but note the orphaned notes in the response
        return NextResponse.json(
          {
            success: true,
            message: `${created.length} note(s) uploaded, but notes_set_id not found — notes not grouped`,
            data: created,
          },
          { status: 201 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: `${created.length} note(s) added to set`,
          data: created,
          notes_set: existingSet,
        },
        { status: 201 }
      );
    }

    // Create new NotesSet
    const notesSet = await NotesSet.create({
      subject_id: new Types.ObjectId(subjectId),
      semester_id: new Types.ObjectId(resolvedSemesterId),
      notes: createdIds,
      display_name: display_name!.trim(),
      created_by: userId,
    });

    return NextResponse.json(
      {
        success: true,
        message: `${created.length} note(s) uploaded in new set "${display_name}"`,
        data: created,
        notes_set: notesSet,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating notes:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create note records' },
      { status: 500 }
    );
  }
}