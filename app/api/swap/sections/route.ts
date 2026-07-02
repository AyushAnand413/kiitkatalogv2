import { NextRequest, NextResponse } from 'next/server';
import { connection } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { verifyUserAuth } from '@/lib/auth';
import { SwapSectionConfig } from '@/models';

// ============================================================
// GET /api/swap/sections?branch=CSE&semester=Semester+3
// Returns valid sections for a branch+semester combo
// Powers the section dropdowns on the register form
// Returns empty array if admin hasn't configured yet
// ============================================================
export async function GET(request: NextRequest) {
  const { error } = await verifyUserAuth();
  if (error) return error;

  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get('branch');
    const semester = searchParams.get('semester');

    if (!branch || !semester) {
      return NextResponse.json(
        { success: false, message: 'branch and semester query params required' },
        { status: 400 }
      );
    }

    await dbConnect();

    const config = await SwapSectionConfig.findOne({
      branch: branch.toUpperCase().trim(),
      semester: semester.trim(),
    });

    return NextResponse.json({
      success: true,
      data: {
        sections: config?.sections || [],
        configured: !!config,
      },
    });
  } catch (error) {
    console.error('GET /api/swap/sections error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch sections' },
      { status: 500 }
    );
  }
}
