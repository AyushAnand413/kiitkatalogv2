import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { verifyUserAuth } from '@/lib/auth';
import { SwapCycle } from '@/models/SwapCycle';

// ============================================================
// GET /api/swap/mycycle
// Returns the active SwapCycle the authenticated student is in,
// or null if they are not part of any cycle.
// Uses the Multikey Index on participantEmails — O(log N) lookup.
// ============================================================
export async function GET() {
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

    const cycle = await SwapCycle.findOne({
      participantEmails: studentEmail,
    }).lean();

    return NextResponse.json({ success: true, data: cycle ?? null });
  } catch (error: any) {
    console.error('GET /api/swap/mycycle error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch swap cycle' },
      { status: 500 }
    );
  }
}
