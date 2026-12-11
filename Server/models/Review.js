import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const reviewSchema = new mongoose.Schema({
  tractor: { type: ObjectId, ref: 'Tractor', required: true, index: true },
  booking: { type: ObjectId, ref: 'Booking', required: true, unique: true },
  user: { type: ObjectId, ref: 'User', required: true, index: true },
  owner: { type: ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 1000, default: '' },
  isHidden: { type: Boolean, default: false },
  moderatedBy: { type: ObjectId, ref: 'User', default: null },
  moderationNote: { type: String, default: '' },
}, { timestamps: true });

reviewSchema.index({ tractor: 1, isHidden: 1, createdAt: -1 });

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export default Review;
