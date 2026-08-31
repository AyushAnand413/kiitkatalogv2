'use cache';
import { cacheLife, cacheTag } from 'next/cache';
import dbConnect from '@/lib/mongodb';
import { Note, NotesSet } from '@/models';
import { Types } from 'mongoose';

export async function getNotesSetsForSubject(subjectId: string) {
  cacheLife('max');
  cacheTag(`subject-notes-sets-${subjectId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(subjectId)) {
    return [];
  }

  const sets = await NotesSet.find({ subject_id: subjectId })
    .sort({ createdAt: -1 })
    .lean();

  return sets.map((s: any) => ({
    ...s,
    _id: s._id.toString(),
    subject_id: s.subject_id.toString(),
    notes: s.notes ? s.notes.map((id: any) => id.toString()) : [],
    created_by: s.created_by ? s.created_by.toString() : undefined,
  }));
}

export async function getNotesForSet(setId: string) {
  cacheLife('max');
  cacheTag(`notes-set-${setId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(setId)) {
    return [];
  }

  const notes = await Note.find({ 
    notes_set_id: setId,
    is_active: true,
    status: 'approved'
  })
    .populate('uploaded_by', 'name')
    .sort({ upvote_count: -1 })
    .lean();

  return notes.map((n: any) => ({
    ...n,
    _id: n._id.toString(),
    subject_id: n.subject_id ? n.subject_id.toString() : undefined,
    notes_set_id: n.notes_set_id ? n.notes_set_id.toString() : undefined,
    uploaded_by: n.uploaded_by ? {
      ...n.uploaded_by,
      _id: n.uploaded_by._id.toString(),
    } : null,
  }));
}

export async function getNotesForSubject(subjectId: string) {
  cacheLife('max');
  cacheTag(`subject-notes-${subjectId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(subjectId)) {
    return [];
  }

  const materials = await Note.find({
    subject_id: subjectId,
    status: 'approved',
    is_active: true,
  })
    .sort({ upvote_count: -1 })
    .lean();

  return materials.map((n: any) => ({
    ...n,
    _id: n._id.toString(),
    subject_id: n.subject_id ? n.subject_id.toString() : undefined,
    notes_set_id: n.notes_set_id ? n.notes_set_id.toString() : undefined,
    uploaded_by: n.uploaded_by ? n.uploaded_by.toString() : null,
  }));
}

export async function getNote(noteId: string) {
  cacheLife('max');
  cacheTag(`note-${noteId}`);

  await dbConnect();

  if (!Types.ObjectId.isValid(noteId)) {
    return null;
  }

  const note = await Note.findById(noteId).populate('uploaded_by', 'name').lean();

  if (!note) {
    return null;
  }

  return {
    ...note,
    _id: note._id.toString(),
    notes_set_id: note.notes_set_id ? note.notes_set_id.toString() : undefined,
    uploaded_by: note.uploaded_by ? {
      ...note.uploaded_by,
      _id: note.uploaded_by._id.toString(),
    } : null,
  };
}
