import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'List papers (Admin)' });
}

export async function POST(request: Request) {
  return NextResponse.json({ message: 'Create paper (Admin)' });
}
