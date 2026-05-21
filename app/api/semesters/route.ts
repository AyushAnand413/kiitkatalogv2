import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';

import { Semester } from '@/models';

export async function GET() {
  try {
    await dbConnect();

    const semesters = await Semester.find({
      is_active: true,
    }).sort({
      semester_number: 1,
    });

    return NextResponse.json({
      success: true,
      data: semesters,
    });

  } catch (error) {
    console.error('GET /api/semesters error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch semesters',
      },
      {
        status: 500,
      }
    );
  }
}