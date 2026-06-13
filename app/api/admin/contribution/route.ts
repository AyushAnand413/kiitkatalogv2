import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import { Contribution } from '@/models'

export async function GET() {
  try {
    await dbConnect()

    const contributions = await Contribution.find()
      .populate('submitted_by', 'name email')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()

    return NextResponse.json({ success: true, data: contributions })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch contributions' },
      { status: 500 }
    )
  }
}