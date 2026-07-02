import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminAuth } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import { Paper, Subject } from '@/models'
import {
  invalidIdResponse,
  missingFieldsResponse,
  notFoundResponse,
  serverErrorResponse,
  isValidObjectId,
} from '@/lib/api-utils'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ paperId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { paperId } = await params
    if (!isValidObjectId(paperId)) {
      return invalidIdResponse('paperId')
    }

    await dbConnect()
    const paper = await Paper.findById(paperId)
      .populate('subject_id', 'admin_name display_name')
      .lean()

    if (!paper) {
      return notFoundResponse('Paper')
    }

    return NextResponse.json({ success: true, paper })
  } catch (error: any) {
    return serverErrorResponse('fetch paper', error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ paperId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { paperId } = await params
    if (!isValidObjectId(paperId)) {
      return invalidIdResponse('paperId')
    }

    const body = await request.json()
    const {
      subject_id,
      display_name,
      subject_name_on_paper,
      subject_code_on_paper,
      year,
      exam_type,
      parse_status,
      parse_error,
      is_active,
    } = body

    const updatePayload: Record<string, unknown> = {}

    await dbConnect()
    if (subject_id !== undefined) {
      if (!isValidObjectId(subject_id)) {
        return invalidIdResponse('subject_id')
      }
      const subject = await Subject.findById(subject_id).lean()
      if (!subject) {
        return notFoundResponse('Subject')
      }
      updatePayload.subject_id = subject_id
    }

    if (display_name !== undefined) {
      updatePayload.display_name = String(display_name).trim()
    }
    if (subject_name_on_paper !== undefined) {
      updatePayload.subject_name_on_paper = String(subject_name_on_paper).trim()
    }
    if (subject_code_on_paper !== undefined) {
      updatePayload.subject_code_on_paper = String(subject_code_on_paper).trim()
    }
    if (year !== undefined) {
      const parsedYear = Number(year)
      if (Number.isNaN(parsedYear)) {
        return NextResponse.json({ error: 'year must be a number' }, { status: 400 })
      }
      updatePayload.year = parsedYear
    }
    if (exam_type !== undefined) {
      updatePayload.exam_type = String(exam_type).trim()
    }
    if (parse_status !== undefined) {
      updatePayload.parse_status = String(parse_status).trim()
    }
    if (parse_error !== undefined) {
      updatePayload.parse_error = String(parse_error)
    }
    if (is_active !== undefined) {
      updatePayload.is_active = Boolean(is_active)
    }

    const paper = await Paper.findByIdAndUpdate(paperId, updatePayload, {
      new: true,
    })
      .populate('subject_id', 'admin_name display_name')
      .lean()

    if (!paper) {
      return notFoundResponse('Paper')
    }

    return NextResponse.json({ success: true, message: 'Paper updated', paper })
  } catch (error: any) {
    return serverErrorResponse('update paper', error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ paperId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { paperId } = await params
    if (!isValidObjectId(paperId)) {
      return invalidIdResponse('paperId')
    }

    await dbConnect()
    const paper = await Paper.findByIdAndUpdate(
      paperId,
      { is_active: false },
      { new: true }
    )
      .populate('subject_id', 'admin_name display_name')
      .lean()

    if (!paper) {
      return notFoundResponse('Paper')
    }

    return NextResponse.json({ success: true, message: 'Paper deactivated', paper })
  } catch (error: any) {
    return serverErrorResponse('deactivate paper', error)
  }
}
