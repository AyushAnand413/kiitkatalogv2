// ============================================================
// NotesSet semester_id Removal Migration Script
// ============================================================
// Run with: node migration-files/remove-notesset-semester-id.mjs
//
// Prerequisites:
//   1. The NotesSet Mongoose schema must already have semester_id
//      removed (models/notes-set.model.ts) before running this —
//      this script only cleans up existing documents in MongoDB,
//      it does not touch the schema.
//   2. A running Next.js dev server on localhost:3000, OR direct
//      MongoDB credentials configured in .env.local.
//
// What it does:
//   - Runs $unset: { semester_id: 1 } across every document in the
//     'notes_sets' collection, since semester is now derived through
//     subject_id instead of being stored redundantly on NotesSet.
//
// After this migration:
//   1. Confirm no documents still carry semester_id (Step 2 count
//      should read 0 on a re-run).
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

// ── Main ────────────────────────────────────────────────────────────────────

async function migrate() {
  console.log('\n📦 NotesSet semester_id Removal Migration\n');

  // ── Connect ───────────────────────────────────────────────────────────────
  log.section('Step 1: Connecting to MongoDB');
  await mongoose.connect(MONGODB_URI);
  log.ok(`Connected to ${MONGODB_URI}`);

  const db = mongoose.connection.db;
  const notesSetsCollection = db.collection('notes_sets');

  // ── Count affected documents ─────────────────────────────────────────────
  log.section('Step 2: Finding NotesSet documents with semester_id');

  const affectedCount = await notesSetsCollection.countDocuments({
    semester_id: { $exists: true },
  });

  log.info(`${affectedCount} document(s) still have a semester_id field`);

  if (affectedCount === 0) {
    log.warn('Nothing to migrate.');
    await mongoose.disconnect();
    console.log('\n  ✅  Nothing to do. Exiting.\n');
    return;
  }

  // ── Unset semester_id ────────────────────────────────────────────────────
  log.section('Step 3: Removing semester_id from NotesSet documents');

  const result = await notesSetsCollection.updateMany(
    { semester_id: { $exists: true } },
    { $unset: { semester_id: 1 } }
  );

  log.ok(`Matched ${result.matchedCount}, modified ${result.modifiedCount}`);

  // ── Summary ───────────────────────────────────────────────────────────────
  log.section('Migration Complete');
  console.log(`  Documents matched     : ${result.matchedCount}`);
  console.log(`  Documents modified    : ${result.modifiedCount}`);
  console.log('');

  await mongoose.disconnect();
  console.log('\n  ✅  Migration script finished.\n');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
