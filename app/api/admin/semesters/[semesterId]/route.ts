import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Semester } from '@/models';
import {
  isValidObjectId,
  invalidIdResponse,
  missingFieldsResponse,
  notFoundResponse,
  serverErrorResponse,
} from '@/lib/api-utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ semesterId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const { semesterId } = await params;
    if (!isValidObjectId(semesterId)) {
      return invalidIdResponse('semesterId');
    }

    const semester = await Semester.findById(semesterId)
      .populate('subject_ids', 'admin_name display_name is_active')
      .lean();

    if (!semester) {
      return notFoundResponse('Semester');
    }

    return NextResponse.json({ success: true, semester });
  } catch (error: any) {
    return serverErrorResponse('fetch semester', error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ semesterId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const { semesterId } = await params;
    if (!isValidObjectId(semesterId)) {
      return invalidIdResponse('semesterId');
    }

    const body = await request.json();
    const { semester_number, branch, school, subject_ids, is_active } = body;

    const updates: Record<string, unknown> = {};

    if (semester_number !== undefined) {
      if (typeof semester_number !== 'number' || semester_number < 1 || semester_number > 8) {
        return NextResponse.json(
          { error: 'semester_number must be a number between 1 and 8' },
          { status: 400 }
        );
      }
      updates.semester_number = semester_number;
    }

    if (branch !== undefined) {
      if (typeof branch !== 'string' || !branch.trim()) {
        return invalidIdResponse('branch');
      }
      updates.branch = branch.trim().toUpperCase();
    }

    if (school !== undefined) {
      if (typeof school !== 'string' || !school.trim()) {
        return invalidIdResponse('school');
      }
      updates.school = school.trim().toUpperCase();
    }

    if (subject_ids !== undefined) {
      if (!Array.isArray(subject_ids)) {
        return NextResponse.json(
          { error: 'subject_ids must be an array of subject IDs' },
          { status: 400 }
        );
      }

      if (subject_ids.some((id: unknown) => typeof id !== 'string' || !isValidObjectId(id))) {
        return invalidIdResponse('subject_ids');
      }

      updates.subject_ids = subject_ids;
    }

    if (is_active !== undefined) {
      if (typeof is_active !== 'boolean') {
        return NextResponse.json(
          { error: 'is_active must be a boolean' },
          { status: 400 }
        );
      }
      updates.is_active = is_active;
    }

    if (Object.keys(updates).length === 0) {
      return missingFieldsResponse([
        'semester_number',
        'branch',
        'school',
        'subject_ids',
        'is_active',
      ]);
    }

    const semester = await Semester.findById(semesterId);
    if (!semester) {
      return notFoundResponse('Semester');
    }

    const updatedSemester = await Semester.findByIdAndUpdate(
      semesterId,
      { $set: updates },
      { new: true }
    )
      .populate('subject_ids', 'admin_name display_name is_active')
      .lean();

    revalidateTag('semesters', 'max');
    revalidateTag(`semester-${semesterId}`, 'max');

    return NextResponse.json({ success: true, semester: updatedSemester });
  } catch (error: any) {
    return serverErrorResponse('update semester', error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ semesterId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const { semesterId } = await params;
    if (!isValidObjectId(semesterId)) {
      return invalidIdResponse('semesterId');
    }

    const semester = await Semester.findById(semesterId);
    if (!semester) {
      return notFoundResponse('Semester');
    }

    const updatedSemester = await Semester.findByIdAndUpdate(
      semesterId,
      { $set: { is_active: false } },
      { new: true }
    )
      .populate('subject_ids', 'admin_name display_name is_active')
      .lean();

    revalidateTag('semesters', 'max');
    revalidateTag(`semester-${semesterId}`, 'max');

    return NextResponse.json({
      success: true,
      message: 'Semester deactivated',
      semester: updatedSemester,
    });
  } catch (error: any) {
    return serverErrorResponse('deactivate semester', error);
  }
}
