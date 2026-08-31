import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Semester, Subject } from '@/models';
import {
  isValidObjectId,
  invalidIdResponse,
  notFoundResponse,
  conflictResponse,
  serverErrorResponse,
} from '@/lib/api-utils';
import mongoose from 'mongoose';


export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ semesterId: string }> }
) {
  try {

    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const { semesterId } = await params;
    const body = await request.json();
    const { subject_id } = body;


    if (!isValidObjectId(semesterId)) {
      return invalidIdResponse('semesterId');
    }
    if (!subject_id || !isValidObjectId(subject_id)) {
      return invalidIdResponse('subject_id');
    }


    const semester = await Semester.findById(semesterId);
    if (!semester) {
      return notFoundResponse('Semester');
    }


    const subject = await Subject.findById(subject_id);
    if (!subject) {
      return notFoundResponse('Subject');
    }


    const alreadyLinked = semester.subject_ids.some(
      (id: mongoose.Types.ObjectId) => id.toString() === subject_id
    );
    if (alreadyLinked) {
      return conflictResponse('Subject is already linked to this semester');
    }


    const updated = await Semester.findByIdAndUpdate(
      semesterId,
      { $addToSet: { subject_ids: subject_id } },
      { new: true }
    ).populate('subject_ids', 'admin_name display_name');

    revalidateTag(`semester-${semesterId}`, 'max');
    revalidateTag('semesters', 'max');

    return NextResponse.json({
      success: true,
      message: 'Subject linked to semester',
      semester: updated,
    });
  } catch (error: any) {
    return serverErrorResponse('link subject to semester', error);
  }
}
