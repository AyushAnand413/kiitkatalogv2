import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = await params;
  return NextResponse.json({ message: `List papers for subject ${subjectId}` });
}
