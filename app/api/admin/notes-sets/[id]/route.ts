import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import { NotesSet, Note } from '@/models';
import {
  invalidIdResponse,
  notFoundResponse,
  serverErrorResponse,
  isValidObjectId,
} from '@/lib/api-utils';

// ============================================================
// GET /api/admin/notes-sets/:id
// Returns the full NotesSet with all `notes` populated.
// ============================================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return invalidIdResponse('notesSetId');
    }

    await dbConnect();

    const set = await NotesSet.findById(id)
      .populate('subject_id', 'admin_name display_name')
      .populate('semester_id', 'semester_number branch school')
      .populate({
        path: 'notes',
        select:
          'title chapter content_type file_type file_url r2StorageKey upvote_count status is_active createdAt updatedAt',
      })
      .lean();

    if (!set) {
      return notFoundResponse('NotesSet');
    }

    return NextResponse.json({ success: true, data: set });
  } catch (error: any) {
    return serverErrorResponse('fetch notes set', error);
  }
}

// ============================================================
// PATCH /api/admin/notes-sets/:id
//
// Accepts a body with either or both of:
//   - display_name: string        → updates the NotesSet's own display_name
//   - updates: [{ note_id, fields_to_update }]  → per-note updates
//
// The display_name field is independent of per-note updates. A request
// can include just display_name, just updates, or both in the same call.
// ============================================================

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await verifyAdminAuth(request);
    if (error) return error;

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return invalidIdResponse('notesSetId');
    }

    await dbConnect();

    // Verify the set exists
    const set = await NotesSet.findById(id).select('notes display_name').lean();
    if (!set) {
      return notFoundResponse('NotesSet');
    }

    const body = await request.json();
    const { updates, display_name }: {
      updates?: Array<{ note_id: string; fields_to_update: Record<string, any> }>;
      display_name?: string;
    } = body;

    // Track what happened
    let setNameUpdated = false;
    const results: Array<{ note_id: string; success: boolean; error?: string }> = [];
    const messages: string[] = [];

    // ── Update NotesSet display_name (if provided) ──────────────────────────
    if (typeof display_name === 'string') {
      const trimmed = display_name.trim();
      if (trimmed.length === 0) {
        // Silently ignore empty/whitespace-only — no error, just don't update
      } else if (trimmed !== set.display_name) {
        await NotesSet.findByIdAndUpdate(id, { display_name: trimmed });
        setNameUpdated = true;
        messages.push('set renamed');
      }
    }

    // ── Per-note updates (if provided) ──────────────────────────────────────
    if (Array.isArray(updates) && updates.length > 0) {
      const validNoteIds = new Set(set.notes.map((n: any) => n.toString()));

      const allowedFields = new Set([
        'title',
        'chapter',
        'content_type',
        'file_type',
        'file_url',
        'r2StorageKey',
        'status',
        'is_active',
        'drive_file_id',
        'drive_view_url',
      ]);

      for (const update of updates) {
        if (!update.note_id || !update.fields_to_update) {
          results.push({
            note_id: update.note_id || '(missing)',
            success: false,
            error: 'Missing note_id or fields_to_update',
          });
          continue;
        }

        if (!validNoteIds.has(update.note_id)) {
          results.push({
            note_id: update.note_id,
            success: false,
            error: 'Note does not belong to this set',
          });
          continue;
        }

        // Filter to only allow fields that should be editable
        const sanitized: Record<string, any> = {};
        for (const [key, value] of Object.entries(update.fields_to_update)) {
          if (allowedFields.has(key)) {
            sanitized[key] = value;
          }
        }

        if (Object.keys(sanitized).length === 0) {
          results.push({
            note_id: update.note_id,
            success: false,
            error: 'No valid fields to update',
          });
          continue;
        }

        await Note.findByIdAndUpdate(update.note_id, sanitized);

        results.push({
          note_id: update.note_id,
          success: true,
        });
      }

      const okCount = results.filter((r) => r.success).length;
      if (okCount > 0) messages.push(`${okCount} note(s) updated`);
      const failedCount = results.filter((r) => !r.success).length;
      if (failedCount > 0) messages.push(`${failedCount} failed`);
    }

    // If nothing was done, return success (no-op is still a valid request)
    if (messages.length === 0) {
      return NextResponse.json({ success: true, message: 'No changes applied' });
    }

    return NextResponse.json({
      success: true,
      message: messages.join('; '),
      ...(results.length > 0 ? { results } : {}),
    });
  } catch (error: any) {
    return serverErrorResponse('update notes in set', error);
  }
}
