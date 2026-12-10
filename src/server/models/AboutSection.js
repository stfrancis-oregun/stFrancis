import mongoose from 'mongoose';
import { withLocalFallback } from '../lib/modelProxy.js';

const aboutSectionSchema = new mongoose.Schema(
  {
    mainDescription: {
      type: String,
      required: true,
      default: 'St. Francis Catholic Church, Oregun, Ikeja Lagos.',
    },
    image: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

aboutSectionSchema.statics.getAboutSection = async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

export default withLocalFallback(
  'aboutsections',
  mongoose.model('AboutSection', aboutSectionSchema)
);
