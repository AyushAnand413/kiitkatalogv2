import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'List subjects (Admin)' });
}

export async function POST(request: Request) {
  return NextResponse.json({ message: 'Create subject (Admin)' });
}
