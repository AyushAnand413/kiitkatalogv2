import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Subject } from '@/models';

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

    const subjects = await Subject.find({
      semester_ids: semesterId,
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