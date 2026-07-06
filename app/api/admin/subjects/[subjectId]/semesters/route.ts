import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Semester } from '@/models';
import {
  invalidIdResponse,
  serverErrorResponse,
  isValidObjectId,
} from '@/lib/api-utils';

// ============================================================
// GET /api/admin/subjects/:subjectId/semesters
// Returns all active semesters that contain this subject in
// their subject_ids array. Used by the notes upload flow to
// resolve which semester(s) a subject belongs to.
// ============================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const { subjectId } = await params;
    if (!isValidObjectId(subjectId)) {
      return invalidIdResponse('subjectId');
    }

    await dbConnect();

    const semesters = await Semester.find({
      subject_ids: subjectId,
      is_active: true,
    })
      .select('semester_number branch school')
      .sort({ semester_number: 1, branch: 1 })
      .lean();

    return NextResponse.json({ success: true, semesters });
  } catch (error: any) {
    return serverErrorResponse('fetch subject semesters', error);
  }
}