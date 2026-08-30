import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Paper } from '@/models';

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

    const papers = await Paper.find({
      subject_id: subjectId,
      is_active: true,
    }).sort({
      year: -1,
    });

    return NextResponse.json({
      success: true,
      data: papers,
    }, {
      headers: {
        'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400',
      }
    });

  } catch (error) {
    console.error(
      'GET /api/subjects/[subjectId]/papers error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch papers',
      },
      {
        status: 500,
      }
    );
  }
}
