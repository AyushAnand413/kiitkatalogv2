import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Semester } from '@/models';
import {
  isValidObjectId,
  missingFieldsResponse,
  invalidIdResponse,
  serverErrorResponse,
  conflictResponse,
} from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const semesters = await Semester.find()
      .populate('subject_ids', 'admin_name display_name is_active')
      .sort({ school: 1, branch: 1, semester_number: 1 })
      .lean();

    return NextResponse.json({ success: true, semesters });
  } catch (error: any) {
    return serverErrorResponse('fetch semesters', error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const body = await request.json();
    const { semester_number, branch, school, subject_ids } = body;

    if (semester_number === undefined || !branch || !school) {
      return missingFieldsResponse(['semester_number', 'branch', 'school']);
    }

    if (typeof semester_number !== 'number' || semester_number < 1 || semester_number > 8) {
      return NextResponse.json(
        { error: 'semester_number must be a number between 1 and 8' },
        { status: 400 }
      );
    }

    if (subject_ids !== undefined && !Array.isArray(subject_ids)) {
      return NextResponse.json(
        { error: 'subject_ids must be an array of subject IDs' },
        { status: 400 }
      );
    }

    if (
      subject_ids !== undefined &&
      subject_ids.some((id: unknown) => typeof id !== 'string' || !isValidObjectId(id))
    ) {
      return invalidIdResponse('subject_ids');
    }

    const semester = await Semester.create({
      semester_number,
      branch: branch.trim().toUpperCase(),
      school: school.trim().toUpperCase(),
      subject_ids: subject_ids || [],
    });

    revalidateTag('semesters', 'max');

    return NextResponse.json(
      { success: true, message: 'Semester created', semester },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === 11000) {
      return conflictResponse('A semester with this number, branch, and school already exists');
    }
    return serverErrorResponse('create semester', error);
  }
}
