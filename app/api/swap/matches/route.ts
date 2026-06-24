import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { SectionSwap } from '@/models';

// ============================================================
// GET /api/swap/matches?email=xxx@kiit.ac.in
// Returns perfect + imperfect matches scoped by branch + semester
//
// Perfect  → other.currentSection == myPreferred
//            AND other.preferredSection == myCurrent
//
// Imperfect → other.currentSection == myPreferred
//             AND other.preferredSection != myCurrent
// ============================================================
export async function GET(request: NextRequest) {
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

    const myRequest = await SectionSwap.findOne({
      email: email.toLowerCase().trim(),
      isActive: true,
    });

    if (!myRequest) {
      return NextResponse.json(
        { success: false, message: 'No active swap request found for this email.' },
        { status: 404 }
      );
    }

    const { branch, semester, currentSection, preferredSection } = myRequest;

    // Scoped by branch + semester — CSE Sem3 only matches CSE Sem3
    const candidates = await SectionSwap.find({
      branch,
      semester,
      currentSection: preferredSection,
      isActive: true,
      email: { $ne: email.toLowerCase().trim() },
    }).lean();

    const perfect = [];
    const imperfect = [];

    for (const candidate of candidates) {
      if (candidate.preferredSection === currentSection) {
        perfect.push({ matchType: 'perfect', request: candidate });
      } else {
        imperfect.push({ matchType: 'imperfect', request: candidate });
      }
    }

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