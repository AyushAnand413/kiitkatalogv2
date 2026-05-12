import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import Paper from '@/models/Paper';
import Subject from '@/models/Subject';

export async function GET() {
  return NextResponse.json({ message: 'List papers (Admin)' });
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const { session, error } = await verifyAdminAuth(request);
    if (error) {
      return error;
    }

    // Connect to database
    await dbConnect();

    const body = await request.json();
    const { subjectId, year, type, r2StorageKey } = body;

    // Validate required fields
    if (!subjectId || !year || !type || !r2StorageKey) {
      return NextResponse.json(
        {
          error: 'Missing required fields: subjectId, year, type, r2StorageKey',
        },
        { status: 400 }
      );
    }

    // Verify that the subject exists
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return NextResponse.json(
        { error: 'Subject not found' },
        { status: 404 }
      );
    }

    // Create new paper record
    const paper = new Paper({
      subjectId,
      year,
      type,
      r2StorageKey,
      aiProcessingStatus: 'PENDING', // Will be processed asynchronously
      questions: [],
    });

    await paper.save();

    // TODO: Trigger async OCR/AI processing job here
    // This would typically queue the job in a background task runner
    // Example: await queuePaperProcessingJob(paper._id, r2StorageKey);

    return NextResponse.json(
      {
        success: true,
        message: 'Paper uploaded successfully',
        paper: {
          _id: paper._id,
          subjectId: paper.subjectId,
          year: paper.year,
          type: paper.type,
          r2StorageKey: paper.r2StorageKey,
          aiProcessingStatus: paper.aiProcessingStatus,
          createdAt: paper.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating paper:', error);
    return NextResponse.json(
      { error: 'Failed to create paper record' },
      { status: 500 }
    );
  }
}
