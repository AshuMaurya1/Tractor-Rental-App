import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import Tractor from '../models/tractor.js';

const recalculateTractorRating = async (tractorId) => {
  const stats = await Review.aggregate([
    { $match: { tractor: new mongoose.Types.ObjectId(tractorId), isHidden: { $ne: true } } },
    { $group: { _id: '$tractor', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const averageRating = stats.length ? Number(stats[0].avg.toFixed(1)) : 0;
  const reviewCount = stats.length ? stats[0].count : 0;
  await Tractor.findByIdAndUpdate(tractorId, { averageRating, reviewCount });
};

export const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment = '' } = req.body;
    const userId = req.user._id;

    if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: 'Valid booking ID is required.' });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: 'You can only review your own completed bookings.' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Reviews can only be submitted after booking completion.' });
    }

    const existing = await Review.findOne({ booking: booking._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already reviewed this booking.' });
    }

    const review = await Review.create({
      tractor: booking.tractor,
      booking: booking._id,
      user: userId,
      owner: booking.owner,
      rating: numericRating,
      comment: String(comment || '').trim().slice(0, 1000),
    });

    await recalculateTractorRating(booking.tractor);

    const populated = await Review.findById(review._id).populate('user', 'name');
    return res.status(201).json({ success: true, message: 'Thank you for your review!', review: populated });
  } catch (error) {
    console.error('createReview error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getTractorReviews = async (req, res) => {
  try {
    const { tractorId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(tractorId)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID.' });
    }

    const reviews = await Review.find({ tractor: tractorId, isHidden: { $ne: true } })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json({ success: true, reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminReviews = async (_req, res) => {
  try {
    const reviews = await Review.find({})
      .populate('user', 'name email')
      .populate('tractor', 'brand model')
      .sort({ createdAt: -1 })
      .limit(200);
    return res.json({ success: true, reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const moderateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { isHidden, moderationNote = '' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid review ID.' });
    }

    const review = await Review.findById(id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    review.isHidden = Boolean(isHidden);
    review.moderatedBy = req.user._id;
    review.moderationNote = String(moderationNote || '').trim();
    await review.save();

    await recalculateTractorRating(review.tractor);

    return res.json({ success: true, message: `Review ${review.isHidden ? 'hidden' : 'restored'}.`, review });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
