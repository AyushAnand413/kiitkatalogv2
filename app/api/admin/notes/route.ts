import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { Note, Subject, Semester } from '@/models';
import { Types } from 'mongoose';

export async function GET(request: NextRequest) {
    try {
        const { error } = await verifyAdminAuth(request);
        if (error) return error;

        await dbConnect();

        const notes = await Note.find()
            .populate('subject_id', 'admin_name display_name')
            .populate('semester_id', 'semester_number branch school')
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({ success: true, data: notes });
    } catch (error) {
        return NextResponse.json(
            { success: false, message: 'Failed to fetch notes' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const { error } = await verifyAdminAuth(request);
        if (error) return error;

        await dbConnect();

        const body = await request.json();
        const { subjectId, semesterId, notes: noteFiles, content_type } = body;
        // noteFiles = array of { title, chapter, file_url, r2StorageKey, file_type }
        // Single upload: array of 1. Batch upload: array of N.

        if (!subjectId || !semesterId || !noteFiles?.length || !content_type) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields: subjectId, semesterId, notes, content_type' },
                { status: 400 }
            );
        }

        const subject = await Subject.findById(subjectId);
        if (!subject) {
            return NextResponse.json({ success: false, error: 'Subject not found' }, { status: 404 });
        }

        const semester = await Semester.findById(semesterId);
        if (!semester) {
            return NextResponse.json({ success: false, error: 'Semester not found' }, { status: 404 });
        }

        // Generate one collection_id for the whole batch
        // If single file, collection_id is still set — makes future grouping easier
        const collection_id = noteFiles.length > 1 ? new Types.ObjectId() : null;

        const docsToInsert = noteFiles.map((n: any) => ({
            subject_id: subjectId,
            semester_id: semesterId,
            collection_id,
            content_type,
            file_type: n.file_type,
            title: n.title,
            chapter: n.chapter ?? '',
            file_url: n.file_url ?? '',
            r2StorageKey: n.r2StorageKey,
            drive_file_id: '',
            drive_view_url: '',
            upvote_count: 0,
            uploaded_by: new Types.ObjectId('000000000000000000000001'), // replace with session user
            status: 'approved', // admin upload = auto approved
            is_active: true,
        }));

        const created = await Note.insertMany(docsToInsert);

        return NextResponse.json(
            { success: true, message: `${created.length} note(s) uploaded`, data: created },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Error creating notes:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create note records' },
            { status: 500 }
        );
    }
}

