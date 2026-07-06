/**
 * scripts/init-swap-collection.ts
 *
 * One-off script — run once to materialise the SwapCycles collection in
 * MongoDB and build its Multikey unique index on `participantEmails`.
 *
 * Usage:
 *   npx tsx scripts/init-swap-collection.ts
 */

import mongoose from 'mongoose';
import { config } from 'dotenv';
import path from 'path';

// Load .env.local (Next.js convention)
config({ path: path.resolve(process.cwd(), '.env.local') });

// Import AFTER env is loaded so MONGODB_URI is available
import { SwapCycle } from '../models/SwapCycle';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set in .env.local');

  console.log('Connecting to MongoDB…');
  await mongoose.connect(uri, { bufferCommands: false });

  console.log('Creating SwapCycles collection…');
  await SwapCycle.createCollection();

  console.log('Syncing indexes (Multikey unique index on participantEmails)…');
  await SwapCycle.syncIndexes();

  console.log('✅  Done — SwapCycles collection and indexes are ready.');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌  Script failed:', err);
  process.exit(1);
});
