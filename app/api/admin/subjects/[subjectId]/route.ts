import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { verifyAdminAuth } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import { Subject } from '@/models'
import {
  invalidIdResponse,
  missingFieldsResponse,
  notFoundResponse,
  conflictResponse,
  serverErrorResponse,
  isValidObjectId,
} from '@/lib/api-utils'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { subjectId } = await params
    if (!isValidObjectId(subjectId)) {
      return invalidIdResponse('subjectId')
    }

    await dbConnect()
    const subject = await Subject.findById(subjectId).lean()

    if (!subject) {
      return notFoundResponse('Subject')
    }

    return NextResponse.json({ success: true, subject })
  } catch (error: any) {
    return serverErrorResponse('fetch subject', error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { subjectId } = await params
    if (!isValidObjectId(subjectId)) {
      return invalidIdResponse('subjectId')
    }

    const body = await request.json()
    const { admin_name, display_name, aliases, description, is_active } = body

    if (!admin_name || !display_name) {
      return missingFieldsResponse(['admin_name', 'display_name'])
    }

    await dbConnect()

    const parsedAliases = Array.isArray(aliases)
      ? aliases.filter((alias) => typeof alias === 'string').map((alias) => alias.trim()).filter(Boolean)
      : []

    const updatePayload: Record<string, unknown> = {
      admin_name: admin_name.trim(),
      display_name: display_name.trim(),
      aliases: parsedAliases,
      description: typeof description === 'string' ? description.trim() : '',
    }

    if (typeof is_active === 'boolean') {
      updatePayload.is_active = is_active
    }

    const subject = await Subject.findByIdAndUpdate(subjectId, updatePayload, {
      new: true,
    }).lean()

    if (!subject) {
      return notFoundResponse('Subject')
    }

    revalidateTag(`subject-${subjectId}`, 'max')

    return NextResponse.json({ success: true, message: 'Subject updated', subject })
  } catch (error: any) {
    if (error?.code === 11000) {
      return conflictResponse('A subject with this admin_name already exists')
    }
    return serverErrorResponse('update subject', error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request)
    if (error) return error

    const { subjectId } = await params
    if (!isValidObjectId(subjectId)) {
      return invalidIdResponse('subjectId')
    }

    await dbConnect()
    const subject = await Subject.findByIdAndUpdate(
      subjectId,
      { is_active: false },
      { new: true }
    ).lean()

    if (!subject) {
      return notFoundResponse('Subject')
    }

    revalidateTag(`subject-${subjectId}`, 'max')
    revalidateTag('semesters', 'max')

    return NextResponse.json({ success: true, message: 'Subject deactivated', subject })
  } catch (error: any) {
    return serverErrorResponse('deactivate subject', error)
  }
}
