import { NextRequest, NextResponse } from 'next/server';
import { generateR2ReadUrl } from '@/lib/r2';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const param = searchParams.get('r2StorageKey') || 'default';

    const presignedURL = await generateR2ReadUrl(param);
    return NextResponse.json(presignedURL);
}
