import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { subjectId: string } }) {
  return NextResponse.json({ message: `List papers for subject ${params.subjectId}` });
}
