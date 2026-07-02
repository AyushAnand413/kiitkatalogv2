import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Note } from '@/models';

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { error } = await verifyAdminAuth(request);
        if (error) return error;

        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const { title, chapter, content_type, file_type, status, is_active } = body;

        const note = await Note.findById(id);
        if (!note) {
            return NextResponse.json({ success: false, error: 'Note not found' }, { status: 404 });
        }

        if (title !== undefined) note.title = title;
        if (chapter !== undefined) note.chapter = chapter;
        if (content_type !== undefined) note.content_type = content_type;
        if (file_type !== undefined) note.file_type = file_type;
        if (status !== undefined) note.status = status;
        if (is_active !== undefined) note.is_active = is_active;

        await note.save();
        return NextResponse.json({ success: true, data: note });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to update note' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { error } = await verifyAdminAuth(request);
        if (error) return error;

        await dbConnect();
        const { id } = await params;

        const note = await Note.findById(id);
        if (!note) {
            return NextResponse.json({ success: false, error: 'Note not found' }, { status: 404 });
        }

        note.is_active = false;
        await note.save();
        return NextResponse.json({ success: true, message: 'Note deactivated' });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to deactivate note' }, { status: 500 });
    }
}
