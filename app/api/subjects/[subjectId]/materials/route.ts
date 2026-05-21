import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Note } from '@/models';

export async function GET(
  request: Request,
  { params }: {
    params: Promise<{
      subjectId: string;
    }>;
  }
) {
  try {
    await dbConnect();

    const { subjectId } = await params;

    const materials = await Note.find({
      subject_id: subjectId,

      status: 'approved',

      is_active: true,
    }).sort({
      upvote_count: -1,
    });

    return NextResponse.json({
      success: true,
      data: materials,
    });

  } catch (error) {
    console.error(
      'GET /api/subjects/[subjectId]/materials error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch materials',
      },
      {
        status: 500,
      }
    );
  }
}