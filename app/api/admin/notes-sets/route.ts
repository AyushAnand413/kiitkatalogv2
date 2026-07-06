import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { NotesSet } from '@/models';
import { serverErrorResponse } from '@/lib/api-utils';

// ============================================================
// GET /api/admin/notes-sets
// Returns all NotesSets with subject name fields populated.
// Each entry: { id, subject_id, subject_admin_name,
//   subject_display_name, semester_id, display_name,
//   note_count, updatedAt }
// ============================================================

export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const sets = await NotesSet.find()
      .populate('subject_id', 'admin_name display_name')
      .populate('semester_id', 'semester_number branch school')
      .sort({ updatedAt: -1 })
      .lean();

    const result = sets.map((s) => ({
      id: s._id,
      subject_id: s.subject_id,
      subject_admin_name: (s.subject_id as any)?.admin_name ?? null,
      subject_display_name: (s.subject_id as any)?.display_name ?? null,
      semester_id: s.semester_id,
      semester_number: (s.semester_id as any)?.semester_number ?? null,
      branch: (s.semester_id as any)?.branch ?? null,
      display_name: s.display_name,
      note_count: s.notes?.length ?? 0,
      updatedAt: s.updatedAt,
    }));

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return serverErrorResponse('fetch notes sets', error);
  }
}