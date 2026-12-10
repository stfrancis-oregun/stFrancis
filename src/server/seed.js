import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { setDbMode } from './lib/dbState.js';
import { ensureSeedData } from './data/seedData.js';

dotenv.config();

const run = async () => {
  const forceLocal = process.argv.includes('--local') || process.env.DB_MODE === 'local' || !process.env.MONGO_URI;

  if (forceLocal) {
    setDbMode('local', 'Seeded local JSON store');
    const results = await ensureSeedData();
    console.log('Local JSON store seeded:', results);
    process.exit(0);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    setDbMode('mongodb', null);
    const results = await ensureSeedData();
    console.log('MongoDB seeded:', results);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('MongoDB seed failed:', error.message);
    process.exit(1);
  }
};

run();
