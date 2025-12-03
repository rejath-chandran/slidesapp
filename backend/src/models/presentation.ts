
import mongoose from 'mongoose';
const { Schema } = mongoose;

const PresentationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  title: String,
  slides: Array,
  templateKey: String,
  status: { type: String, default: 'draft' },
  usage: Object,
  files: Object,
}, { timestamps: true });

export default mongoose.model('Presentation', PresentationSchema);
