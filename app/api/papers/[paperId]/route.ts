import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Paper } from '@/models';
import {
  isValidObjectId,
  invalidIdResponse,
  notFoundResponse,
  serverErrorResponse,
} from '@/lib/api-utils';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ paperId: string }> }
) {
  try {
    const { paperId } = await params;

    if (!isValidObjectId(paperId)) {
      return invalidIdResponse('paperId');
    }

    await dbConnect();

    const paper = await Paper.findOne({ _id: paperId, is_active: true })
      .lean();

    if (!paper) {
      return notFoundResponse('Paper');
    }

    return NextResponse.json({ success: true, data: paper }, {
      headers: {
        'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400',
      }
    });
  } catch (error: any) {
    return serverErrorResponse('fetch paper', error);
  }
}