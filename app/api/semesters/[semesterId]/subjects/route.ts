import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Subject, Semester } from '@/models';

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

    const semester = await Semester.findById(semesterId);
    
    if (!semester) {
      return NextResponse.json({ success: false, message: 'Semester not found' }, { status: 404 });
    }

    const subjects = await Subject.find({
      _id: { $in: semester.subject_ids },
      is_active: true,
    });

    return NextResponse.json({
      success: true,
      data: subjects,
    });

  } catch (error) {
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