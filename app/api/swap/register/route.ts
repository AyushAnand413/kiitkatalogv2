import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { SectionSwap } from '@/models';
import { RegisterSwapPayload } from '@/lib/types/swap';

// ============================================================
// POST /api/swap/register
// ============================================================
export async function POST(request: NextRequest) {
  try {
    const body: RegisterSwapPayload = await request.json();
    const { name, email, phone, branch, semester, currentSection, preferredSections } = body;

    if (!name || !email || !branch || !semester || !currentSection || !preferredSections) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!Array.isArray(preferredSections) || preferredSections.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Select at least one preferred section' },
        { status: 400 }
      );
    }

    if (preferredSections.length > 4) {
      return NextResponse.json(
        { success: false, message: 'You can select at most 4 preferred sections' },
        { status: 400 }
      );
    }

    if (preferredSections.includes(currentSection)) {
      return NextResponse.json(
        { success: false, message: 'Preferred sections cannot include your current section' },
        { status: 400 }
      );
    }

    // Check for duplicates in preferredSections
    const unique = new Set(preferredSections);
    if (unique.size !== preferredSections.length) {
      return NextResponse.json(
        { success: false, message: 'Preferred sections must be unique' },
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

    await dbConnect();

    const swapRequest = await SectionSwap.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      {
        $set: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          phone: phone?.trim() || '',
          branch: branch.toUpperCase().trim(),
          semester: semester.trim(),
          currentSection: currentSection.trim(),
          preferredSections: preferredSections.map(s => s.trim()),
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Swap request registered successfully',
      data: swapRequest,
    });
  } catch (error) {
    console.error('POST /api/swap/register error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to register swap request' },
      { status: 500 }
    );
  }
}

// ============================================================
// DELETE /api/swap/register
// ============================================================
export async function DELETE(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    await dbConnect();

    const result = await SectionSwap.findOneAndUpdate(
      { email: email.toLowerCase().trim(), isActive: true },
      { $set: { isActive: false } },
      { new: true }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, message: 'No active swap request found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Swap request withdrawn successfully' });
  } catch (error) {
    console.error('DELETE /api/swap/register error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to withdraw swap request' },
      { status: 500 }
    );
  }
}