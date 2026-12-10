import mongoose from 'mongoose';
import { withLocalFallback } from '../lib/modelProxy.js';

const galleryItemSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'general',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    dateAdded: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
    order: {
      type: Number,
      default: 0,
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
  'galleryitems',
  mongoose.model('GalleryItem', galleryItemSchema)
);
