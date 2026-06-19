import { NextRequest, NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2Client } from '@/lib/r2';
import { verifyAdminAuth } from '@/lib/auth';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    // const { session, error } = await verifyAdminAuth(request);
    // if (error) {
    //   return error;
    // }

    const body = await request.json().catch(() => ({}));
    const keyname_prefix = body.keyname_prefix;
    const prefixStr = keyname_prefix ? `${keyname_prefix}` : '';

    // Generate unique key for the PDF file
    const fileId = randomUUID();
    const timestamp = Date.now();
    const s3Key = `papers/${prefixStr}-${timestamp}-${fileId}.pdf`;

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
