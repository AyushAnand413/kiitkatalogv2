// ============================================================
// Notes collection_id → NotesSet Migration Script
// ============================================================
// Run with: node migration-files/notes-collection-to-set.mjs
//
// Prerequisites:
//   1. This script reads collection_id values DIRECTLY from
//      the MongoDB 'notes' collection (bypassing Mongoose schema),
//      so it works whether or not the schema field has been removed.
//   2. The NotesSet model MUST already exist in the codebase
//      (deployed and compiled) before running this.
//   3. A running Next.js dev server on localhost:3000, OR direct
//      MongoDB credentials configured in .env.local.
//
// What it does:
//   - Groups Note documents by their raw collection_id value.
//   - For each group with a non-null collection_id, creates one
//     NotesSet document with subject_id/semester_id inferred from
//     the notes in that group (they should already share these).
//   - Notes with collection_id === null are left as-is, uncovered
//     by any NotesSet.
//
// After this migration:
//   1. The collection_id field can be safely removed from the
//      Mongoose schema (already handled if you've deployed the
//      updated notes.model.ts).
//   2. Consider dropping the collection_id index from the notes
//      collection in MongoDB: `db.notes.dropIndex({ collection_id: 1 })`
// ============================================================

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// ── Config ──────────────────────────────────────────────────────────────────

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://localhost:27017/kiitkatalog';

// ── Logging ─────────────────────────────────────────────────────────────────

const log = {
  info:    (msg) => console.log(`  ℹ  ${msg}`),
  ok:      (msg) => console.log(`  ✓  ${msg}`),
  warn:    (msg) => console.log(`  ⚠  ${msg}`),
  error:   (msg) => console.log(`  ✗  ${msg}`),
  section: (msg) => console.log(`\n${'─'.repeat(60)}\n  ${msg}\n${'─'.repeat(60)}`),
};

// ── Helpers ─────────────────────────────────────────────────────────────────

function normalizeId(val) {
  if (val == null) return null;
  if (typeof val === 'string') return val;
  if (val._bsontype === 'ObjectId') return val.toHexString();
  if (val.toString) return val.toString();
  return val;
}

// ── Main ────────────────────────────────────────────────────────────────────

async function migrate() {
  console.log('\n📦 Notes collection_id → NotesSet Migration\n');

  // ── Connect ───────────────────────────────────────────────────────────────
  log.section('Step 1: Connecting to MongoDB');
  await mongoose.connect(MONGODB_URI);
  log.ok(`Connected to ${MONGODB_URI}`);

  const db = mongoose.connection.db;

  // ── Fetch all notes with raw collection_id ────────────────────────────────
  log.section('Step 2: Fetching notes with collection_id (raw query)');

  const notesCollection = db.collection('notes');
  const allNotes = await notesCollection
    .find({})
    .project({
      _id: 1,
      subject_id: 1,
      semester_id: 1,
      collection_id: 1,
    })
    .toArray();

  log.info(`Found ${allNotes.length} total note(s)`);

  // ── Group by collection_id ────────────────────────────────────────────────
  log.section('Step 3: Grouping notes by collection_id');

  const groups = new Map(); // collection_id string → { notes: [], subject_id, semester_id }
  let nullCollectionCount = 0;

  for (const note of allNotes) {
    const cid = note.collection_id;

    if (cid == null) {
      nullCollectionCount++;
      continue;
    }

    const key = normalizeId(cid);

    if (!groups.has(key)) {
      groups.set(key, {
        notes: [],
        subject_id: normalizeId(note.subject_id),
        semester_id: normalizeId(note.semester_id),
      });
    }

    const group = groups.get(key);
    group.notes.push(note._id);

    // Verify consistency — all notes in a group should share the same subject/semester
    const subId = normalizeId(note.subject_id);
    const semId = normalizeId(note.semester_id);

    if (subId !== group.subject_id) {
      log.warn(`Group ${key}: subject_id mismatch — expected ${group.subject_id}, got ${subId}`);
    }
    if (semId !== group.semester_id) {
      log.warn(`Group ${key}: semester_id mismatch — expected ${group.semester_id}, got ${semId}`);
    }
  }

  log.info(`${groups.size} group(s) with collection_id`);
  log.info(`${nullCollectionCount} note(s) with null collection_id (will NOT be covered by any NotesSet)`);

  if (groups.size === 0) {
    log.warn('No groups found — nothing to migrate.');
    await mongoose.disconnect();
    console.log('\n  ✅  Nothing to do. Exiting.\n');
    return;
  }

  // ── Create NotesSet documents ─────────────────────────────────────────────
  log.section('Step 4: Creating NotesSet documents');

  const notesSetsCollection = db.collection('notes_sets');
  let createdCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const [collectionId, group] of groups) {
    const existing = await notesSetsCollection.findOne({ notes: { $in: group.notes } });

    if (existing) {
      log.warn(`Group "${collectionId}" (${group.notes.length} note(s)) already has a NotesSet — skipping`);
      skippedCount++;
      continue;
    }

    try {
      const doc = {
        subject_id: new mongoose.Types.ObjectId(group.subject_id),
        semester_id: new mongoose.Types.ObjectId(group.semester_id),
        notes: group.notes.map((id) => new mongoose.Types.ObjectId(normalizeId(id))),
        display_name: 'Untitled Set',
        created_by: new mongoose.Types.ObjectId('000000000000000000000001'), // placeholder admin
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await notesSetsCollection.insertOne(doc);
      log.ok(`Created NotesSet for group "${collectionId}" (${group.notes.length} note(s))`);
      createdCount++;
    } catch (err) {
      log.error(`Failed to create NotesSet for group "${collectionId}": ${err.message}`);
      errorCount++;
    }
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  log.section('Migration Complete');
  console.log(`  Notes examined        : ${allNotes.length}`);
  console.log(`  Groups found          : ${groups.size}`);
  console.log(`  NotesSets created     : ${createdCount}`);
  console.log(`  Skipped (already set) : ${skippedCount}`);
  console.log(`  Errors                : ${errorCount}`);
  console.log(`  Uncovered notes       : ${nullCollectionCount} (null collection_id)`);
  console.log('');

  if (nullCollectionCount > 0) {
    log.warn(
      `${nullCollectionCount} note(s) have collection_id = null. These are NOT covered by any NotesSet.`
    );
    log.info(
      'If you want them to be part of a set, you can manually create NotesSet documents for them,'
    );
    log.info(
      'or leave them as standalone notes visible through the notes table but not grouped.'
    );
  }

  if (errorCount > 0) {
    log.warn('Some NotesSets failed to create — check errors above.');
  }

  // ── Cleanup notes collection index ────────────────────────────────────────
  if (createdCount > 0) {
    log.section('Step 5: Index cleanup (recommended)');
    log.info('After confirming migration was successful, drop the collection_id index:');
    console.log('  db.notes.dropIndex("collection_id_1")');
    console.log('  (Run this in MongoDB shell or Compass)');
  }

  await mongoose.disconnect();
  console.log('\n  ✅  Migration script finished.\n');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});