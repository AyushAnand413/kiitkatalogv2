import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Semester } from '@/models';
import {
  isValidObjectId,
  invalidIdResponse,
  notFoundResponse,
  serverErrorResponse,
} from '@/lib/api-utils';
import mongoose from 'mongoose';


export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ semesterId: string; subjectId: string }> }
) {
  try {

    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const { semesterId, subjectId } = await params;


    if (!isValidObjectId(semesterId)) {
      return invalidIdResponse('semesterId');
    }
    if (!isValidObjectId(subjectId)) {
      return invalidIdResponse('subjectId');
    }


    const semester = await Semester.findById(semesterId);
    if (!semester) {
      return notFoundResponse('Semester');
    }


    const isLinked = semester.subject_ids.some(
      (id: mongoose.Types.ObjectId) => id.toString() === subjectId
    );
    if (!isLinked) {
      return NextResponse.json(
        { error: 'Subject is not linked to this semester' },
        { status: 404 }
      );
    }


    const updated = await Semester.findByIdAndUpdate(
      semesterId,
      { $pull: { subject_ids: subjectId } },
      { new: true }
    ).populate('subject_ids', 'admin_name display_name');

    revalidateTag(`semester-${semesterId}`, 'max');
    revalidateTag('semesters', 'max');

    return NextResponse.json({
      success: true,
      message: 'Subject unlinked from semester',
      semester: updated,
    });
  } catch (error: any) {
    return serverErrorResponse('unlink subject from semester', error);
  }
}
