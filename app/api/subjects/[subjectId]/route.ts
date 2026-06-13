import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import { Subject } from '@/models'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    await dbConnect()
    const { subjectId } = await params
    const subject = await Subject.findById(subjectId).lean()

    if (!subject) {
      return NextResponse.json(
        { success: false, message: 'Subject not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: subject })
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch subject' },
      { status: 500 }
    )
  }
}