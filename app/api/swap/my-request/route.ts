import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { SectionSwap } from '@/models';

// ============================================================
// GET /api/swap/my-request?email=xxx@kiit.ac.in
// Returns the active swap request for the given email
// ============================================================
export async function GET(request: NextRequest) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email query param required' },
        { status: 400 }
      );
    }

    await dbConnect();

    const swapRequest = await SectionSwap.findOne({
      email: email.toLowerCase().trim(),
      isActive: true,
    });

    return NextResponse.json({ success: true, data: swapRequest || null });
  } catch (error) {
    console.error('GET /api/swap/my-request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch swap request' },
      { status: 500 }
    );
  }
}
