import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminAuth } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import { Paper, Subject, Contribution } from '@/models'

export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    await dbConnect()

    const [totalPapers, totalSubjects, pendingContributions] = await Promise.all([
      Paper.countDocuments({ is_active: true }),
      Subject.countDocuments({ is_active: true }),
      Contribution.countDocuments({ status: 'pending' }),
    ])

    return NextResponse.json({
      success: true,
      data: [
        { label: 'Total papers',   value: String(totalPapers),         delta: '',  positive: true  },
        { label: 'Subjects',       value: String(totalSubjects),        delta: '',  positive: true  },
        { label: 'Pending review', value: String(pendingContributions), delta: '',  positive: false },
      ],
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
