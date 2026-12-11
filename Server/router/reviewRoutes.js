import express from 'express';
import { protect, authorizeRoles, requireAdmin } from '../Middlewere/auth.js';
import { createReview, getTractorReviews, getAdminReviews, moderateReview } from '../controllers/reviewController.js';

const reviewRouter = express.Router();

reviewRouter.get('/tractor/:tractorId', getTractorReviews);
reviewRouter.post('/', protect, authorizeRoles('farmer'), createReview);
reviewRouter.get('/admin', protect, requireAdmin, getAdminReviews);
reviewRouter.patch('/:id/moderate', protect, requireAdmin, moderateReview);

export default reviewRouter;
