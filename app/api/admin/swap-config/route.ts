import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { SwapSectionConfig } from '@/models';
import { UpsertConfigPayload } from '@/lib/types/swap';

// ============================================================
// GET /api/admin/swap-config
// List all branch+semester configs
// ============================================================
export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const configs = await SwapSectionConfig.find({})
      .sort({ branch: 1, semester: 1 })
      .lean();

    return NextResponse.json({ success: true, data: configs });
  } catch (error) {
    console.error('GET /api/admin/swap-config error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch configs' },
      { status: 500 }
    );
  }
}

// ============================================================
// POST /api/admin/swap-config
// Create or update sections for a branch+semester (upsert)
//
// Two modes:
// 1. sectionCount: 48 → auto-generates ["CSE-1", ..., "CSE-48"]
// 2. sections: ["CSE-1", "CSE-2"] → use provided array directly
// ============================================================
export async function POST(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const body: UpsertConfigPayload = await request.json();
    const { branch, semester, sectionCount, sections } = body;

    if (!branch || !semester) {
      return NextResponse.json(
        { success: false, message: 'branch and semester are required' },
        { status: 400 }
      );
    }

    if (!sectionCount && (!sections || sections.length === 0)) {
      return NextResponse.json(
        { success: false, message: 'Provide either sectionCount or sections array' },
        { status: 400 }
      );
    }

    const validBranches = ['CSE', 'IT', 'CSSE', 'CSCE'];
    if (!validBranches.includes(branch.toUpperCase())) {
      return NextResponse.json(
        { success: false, message: 'Invalid branch' },
        { status: 400 }
      );
    }

    // Generate sections from count if provided
    let finalSections: string[] = [];
    if (sectionCount && sectionCount > 0) {
      finalSections = Array.from(
        { length: sectionCount },
        (_, i) => `${branch.toUpperCase()}-${i + 1}`
      );
    } else if (sections && sections.length > 0) {
      finalSections = sections.map(s => s.trim());
    }

    await dbConnect();

    const config = await SwapSectionConfig.findOneAndUpdate(
      {
        branch: branch.toUpperCase().trim(),
        semester: semester.trim(),
      },
      {
        $set: {
          branch: branch.toUpperCase().trim(),
          semester: semester.trim(),
          sections: finalSections,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({
      success: true,
      message: `Config saved — ${finalSections.length} sections for ${branch} ${semester}`,
      data: config,
    });
  } catch (error) {
    console.error('POST /api/admin/swap-config error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save config' },
      { status: 500 }
    );
  }
}
