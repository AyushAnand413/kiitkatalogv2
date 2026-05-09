import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const start = performance.now();
    
    // Connect to the database
    await dbConnect();
    
    // Perform an idempotent ping operation, equivalent to SELECT NOW() in Postgres
    const pingResult = await mongoose.connection.db?.admin().ping();
    
    const end = performance.now();

    return NextResponse.json({
      status: 'OK',
      database: pingResult?.ok === 1 ? 'Connected' : 'Error',
      latency: `${(end - start).toFixed(2)}ms`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 'ERROR',
        database: 'Disconnected',
        message: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
