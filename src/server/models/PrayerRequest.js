import mongoose from 'mongoose';
import { withLocalFallback } from '../lib/modelProxy.js';

const prayerRequestSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'Anonymous',
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
    },
    prayerRequest: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },
    response: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default withLocalFallback(
  'prayerrequests',
  mongoose.model('PrayerRequest', prayerRequestSchema)
);
