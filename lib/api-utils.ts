import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export function isValidObjectId(id: string): boolean {
  return mongoose.isValidObjectId(id);
}

export function invalidIdResponse(fieldName: string) {
  return NextResponse.json(
    { error: `Invalid ${fieldName}` },
    { status: 400 }
  );
}

export function missingFieldsResponse(fields: string[]) {
  return NextResponse.json(
    { error: 'Missing required fields', required: fields },
    { status: 400 }
  );
}

export function notFoundResponse(resource: string) {
  return NextResponse.json(
    { error: `${resource} not found` },
    { status: 404 }
  );
}

export function conflictResponse(message: string) {
  return NextResponse.json(
    { error: message },
    { status: 409 }
  );
}

export function serverErrorResponse(action: string, error: any) {
  console.error(`Error ${action}:`, error);
  return NextResponse.json(
    { error: `Failed to ${action}` },
    { status: 500 }
  );
}
