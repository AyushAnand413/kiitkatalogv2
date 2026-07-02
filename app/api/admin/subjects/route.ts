import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Subject } from '@/models';
import { missingFieldsResponse, serverErrorResponse, conflictResponse } from '@/lib/api-utils';


export async function GET(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const subjects = await Subject.find()
      .sort({ admin_name: 1 })
      .lean();

    return NextResponse.json({ success: true, subjects });
  } catch (error: any) {
    return serverErrorResponse('fetch subjects', error);
  }
}


export async function POST(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    await dbConnect();

    const body = await request.json();
    const { admin_name, display_name, aliases, description, is_active } = body;

    if (!admin_name || !display_name) {
      return missingFieldsResponse(['admin_name', 'display_name']);
    }

    const parsedAliases = Array.isArray(aliases)
      ? aliases.filter((alias) => typeof alias === 'string').map((alias) => alias.trim()).filter(Boolean)
      : [];

    const subject = await Subject.create({
      admin_name: admin_name.trim(),
      display_name: display_name.trim(),
      aliases: parsedAliases,
      description: typeof description === 'string' ? description.trim() : '',
      is_active: typeof is_active === 'boolean' ? is_active : true,
    });

    return NextResponse.json(
      { success: true, message: 'Subject created', subject },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.code === 11000) {
      return conflictResponse('A subject with this admin_name already exists');
    }
    return serverErrorResponse('create subject', error);
  }
}
