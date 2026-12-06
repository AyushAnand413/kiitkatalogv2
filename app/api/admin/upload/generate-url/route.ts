import { NextRequest, NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2Client } from '@/lib/r2';
import { verifyAdminAuth } from '@/lib/auth';
import { randomUUID } from 'crypto';

const ALLOWED_FOLDERS = ['papers', 'notes'] as const;

export async function POST(request: NextRequest) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const body = await request.json().catch(() => ({}));
    const keyname_prefix = body.keyname_prefix;
    const folder = body.folder ?? 'papers'; // 'notes' or 'papers'

    if (!ALLOWED_FOLDERS.includes(folder)) {
      return NextResponse.json({ error: 'Invalid folder' }, { status: 400 });
    }

    const prefixStr = keyname_prefix ? `${keyname_prefix}` : '';

    // Generate a unique file name using UUID and timestamp
    const fileId = randomUUID();
    const timestamp = Date.now();
    const s3Key = `${folder}/${prefixStr}-${timestamp}-${fileId}.pdf`;
    // console.log('Generated R2 key:', s3Key); // this was just for debugging purposes, you can uncomment it if you want to see the generated key in the server logs(terminal)

    // Create a signed URL that allows PUT operation
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME || 'papers',
      Key: s3Key,
      ContentType: 'application/pdf',
    });

    // Generate presigned URL (valid for 1 hour)
    const presignedUrl = await getSignedUrl(r2Client, command, {
      expiresIn: 3600, // 1 hour
    });

    return NextResponse.json(
      {
        success: true,
        presignedUrl,
        s3Key, // Return this key to be stored in DB after upload completes
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate presigned URL' },
      { status: 500 }
    );
  }
}
