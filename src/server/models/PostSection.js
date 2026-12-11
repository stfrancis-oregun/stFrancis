import mongoose from 'mongoose';
import { withLocalFallback } from '../lib/modelProxy.js';

const donationSectionSchema = new mongoose.Schema({
  header: {
    type: String,
    required: true
  },
  paragraph: {
    type: String,
    required: true
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      default: "Donation image"
    },
    isActive: {
      type: Boolean,
      default: false
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp before saving
donationSectionSchema.pre('save', function () {
  this.updatedAt = Date.now();
});

export default withLocalFallback(
  'postsections',
  mongoose.model('DonationSection', donationSectionSchema)
);