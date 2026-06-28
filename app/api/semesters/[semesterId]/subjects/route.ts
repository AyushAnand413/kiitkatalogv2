import { NextResponse } from 'next/server';
import { Types } from 'mongoose';

import dbConnect from '@/lib/mongodb';

import { Semester } from '@/models';

export async function GET(
  request: Request,
  { params }: {
    params: Promise<{
      semesterId: string;
    }>;
  }
) {
  try {
    await dbConnect();

    const { semesterId } = await params;

    if (!Types.ObjectId.isValid(semesterId)) {
      return NextResponse.json(
        { success: false, message: 'Invalid semester ID' },
        { status: 400 }
      );
    }

    // ── Single aggregation: $match semester → $lookup active subjects ──
    const result = await Semester.aggregate([
      { $match: { _id: new Types.ObjectId(semesterId) } },
      {
        $lookup: {
          from: 'subjects',
          localField: 'subject_ids',
          foreignField: '_id',
          as: 'subjects',
          pipeline: [
            { $match: { is_active: true } },
          ],
        },
      },
      { $project: { subjects: 1 } },
    ]);

    if (!result.length) {
      return NextResponse.json(
        { success: false, message: 'Semester not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result[0].subjects,
    });

  } catch (error: any) {
    console.error(
      'GET /api/semesters/[semesterId]/subjects error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch semester subjects',
      },
      {
        status: 500,
      }
    );
  }
}