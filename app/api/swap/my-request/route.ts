import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { verifyUserAuth } from '@/lib/auth';
import { SectionSwap } from '@/models';

// ============================================================
// GET /api/swap/my-request?email=xxx@kiit.ac.in
// Returns the active swap request for the given email
// ============================================================
export async function GET(request: NextRequest) {
  const { session, error } = await verifyUserAuth();
  if (error) return error;

  await connection();

  try {
    const studentEmail = session.user.email?.toLowerCase().trim();

    if (!studentEmail) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await dbConnect();

    const swapRequest = await SectionSwap.findOne({
      email: studentEmail,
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
