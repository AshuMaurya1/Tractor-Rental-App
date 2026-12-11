import express from 'express';
import { protect, requireAdmin } from '../Middlewere/auth.js';
import {
  createPaymentOrder,
  verifyPaymentSignature,
  handleRazorpayWebhook,
  initiateRefund,
} from '../controllers/paymentController.js';

const paymentRouter = express.Router();

paymentRouter.post('/create-order', protect, createPaymentOrder);
paymentRouter.post('/verify', protect, verifyPaymentSignature);
paymentRouter.post('/webhook', handleRazorpayWebhook);
paymentRouter.post('/refund/:bookingId', protect, requireAdmin, initiateRefund);

export default paymentRouter;
