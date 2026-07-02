import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { verifyUserAuth } from '@/lib/auth';
import { SectionSwap } from '@/models';

// ============================================================
// GET /api/swap/matches?email=xxx@kiit.ac.in
//
// Match logic with preferredSections array:
// For each of myPreferredSections (rank 1-4):
//   Find active students whose currentSection == thatPreferred
//   Perfect   → their preferredSections includes myCurrent
//   Imperfect → their preferredSections does NOT include myCurrent
//
// Results include matchedOnSection + matchedOnRank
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

    const myRequest = await SectionSwap.findOne({
      email: studentEmail,
      isActive: true,
    });

    if (!myRequest) {
      return NextResponse.json(
        { success: false, message: 'No active swap request found for this email.' },
        { status: 404 }
      );
    }

    const { branch, semester, currentSection, preferredSections } = myRequest;

    // Find all active students in same branch+semester
    // whose currentSection is one of my preferredSections
    const candidates = await SectionSwap.find({
      branch,
      semester,
      currentSection: { $in: preferredSections },
      isActive: true,
      email: { $ne: studentEmail },
    }).lean();

    const perfect = [];
    const imperfect = [];

    for (const candidate of candidates) {
      const matchedOnSection = candidate.currentSection;
      const matchedOnRank = preferredSections.indexOf(matchedOnSection) + 1;

      // Perfect → they want my current section
      if (candidate.preferredSections.includes(currentSection)) {
        perfect.push({ matchType: 'perfect', matchedOnSection, matchedOnRank, request: candidate });
      } else {
        imperfect.push({ matchType: 'imperfect', matchedOnSection, matchedOnRank, request: candidate });
      }
    }

    // Sort by rank (rank 1 = highest preference first)
    perfect.sort((a, b) => a.matchedOnRank - b.matchedOnRank);
    imperfect.sort((a, b) => a.matchedOnRank - b.matchedOnRank);

    return NextResponse.json({
      success: true,
      data: {
        myRequest,
        perfect,
        imperfect,
        totalMatches: perfect.length + imperfect.length,
      },
    });
  } catch (error) {
    console.error('GET /api/swap/matches error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch matches' },
      { status: 500 }
    );
  }
}
