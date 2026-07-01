import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminAuth } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import { Contribution } from '@/models'

export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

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
