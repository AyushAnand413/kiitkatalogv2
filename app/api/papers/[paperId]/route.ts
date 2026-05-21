import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Paper } from '@/models';

export async function GET(
  request: Request,
  { params }: {
    params: Promise<{
      paperId: string;
    }>;
  }
) {
  try {
    await dbConnect();

    const { paperId } = await params;

    const paper = await Paper.findById(
      paperId
    )
      .populate('subject_id')
      .populate('question_ids');

    return NextResponse.json({
      success: true,
      data: paper,
    });

  } catch (error) {
    console.error(
      'GET /api/papers/[paperId] error:',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch paper',
      },
      {
        status: 500,
      }
    );
  }
}