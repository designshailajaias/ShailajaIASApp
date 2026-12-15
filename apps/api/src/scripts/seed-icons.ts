/**
 * Seed script: Sync all 58 Uniform Blue & Gold Line-Diagram SVGs into IconAsset collection.
 *
 * Run from project root:
 *   npx tsx apps/api/src/scripts/seed-icons.ts
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { IconAsset } from '../models/IconAsset.js';
import { UNIFORM_ICON_SEED } from '../data/uniformIcons.js';

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/shailaja-ias';

async function run() {
    await mongoose.connect(MONGO_URI);
    const result = await IconAsset.bulkWrite(
        UNIFORM_ICON_SEED.map((item) => ({
            updateOne: {
                filter: { key: item.key },
                update: { $set: { ...item, isActive: true } },
                upsert: true,
            },
        }))
    );
    console.log(`Synced ${UNIFORM_ICON_SEED.length} icons (upserted: ${result.upsertedCount}, modified: ${result.modifiedCount})`);
    await mongoose.disconnect();
}

run().catch((err) => {
    console.error('Icon seed failed:', err);
    process.exit(1);
});
