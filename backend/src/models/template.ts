
import mongoose from 'mongoose';
const { Schema } = mongoose;

const TemplateSchema = new Schema({
  key: { type: String, unique: true },
  name: String,
  description: String,
  thumbnailUrl: String,
  isPremium: { type: Boolean, default: false },
  metadata: Object,
}, { timestamps: true });

export default mongoose.model('Template', TemplateSchema);
