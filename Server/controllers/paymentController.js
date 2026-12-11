import crypto from 'crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import { createNotification } from '../utils/notifications.js';

const getRazorpayCreds = () => ({
  keyId: process.env.RAZORPAY_KEY_ID,
  keySecret: process.env.RAZORPAY_KEY_SECRET,
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET,
});

const buildRazorpayHeaders = (keyId, keySecret) => ({
  Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
  'Content-Type': 'application/json',
});

const safeTimingEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export const createPaymentOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const { keyId, keySecret } = getRazorpayCreds();

    if (!bookingId || !mongoose.Types.ObjectId.isValid(String(bookingId))) {
      return res.status(400).json({ success: false, message: 'Valid Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You are not authorized to pay for this booking.' });
    }

    if (['paid', 'escrow_released'].includes(booking.paymentStatus) || booking.paymentDetails?.paymentStatus === 'paid') {
      return res.status(409).json({ success: false, message: 'This booking has already been paid.' });
    }

    if (['cancelled', 'rejected'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot pay for a cancelled or rejected booking.' });
    }

    // Server-authoritative amount
    const finalAmount = Number(booking.price || 0);
    if (!finalAmount || finalAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Payment amount must be greater than zero.' });
    }

    if (!keyId || !keySecret) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.',
      });
    }

    const payload = {
      amount: Math.round(finalAmount * 100),
      currency: 'INR',
      receipt: `booking_${booking._id.toString()}`,
      notes: {
        bookingId: booking._id.toString(),
        userId: req.user._id.toString(),
      },
    };

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: buildRazorpayHeaders(keyId, keySecret),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(400).json({ success: false, message: data.error?.description || 'Payment order creation failed.' });
    }

    booking.paymentDetails = {
      ...(booking.paymentDetails || {}),
      gateway: 'razorpay',
      orderId: data.id,
      amountPaid: 0,
      paymentStatus: 'pending',
      currency: data.currency || 'INR',
    };
    await booking.save();

    return res.json({
      success: true,
      order: {
        id: data.id,
        amount: data.amount,
        currency: data.currency,
        key: keyId,
      },
      booking,
    });
  } catch (error) {
    console.error('createPaymentOrder error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyPaymentSignature = async (req, res) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const { keySecret } = getRazorpayCreds();

    if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification payload is incomplete.' });
    }

    if (!keySecret) {
      return res.status(503).json({ success: false, message: 'Razorpay is not configured on the server.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized payment verification attempt.' });
    }

    if (booking.paymentStatus === 'paid' && booking.paymentDetails?.paymentId === razorpay_payment_id) {
      return res.json({ success: true, message: 'Payment already verified.', booking });
    }

    if (booking.paymentDetails?.orderId && booking.paymentDetails.orderId !== razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'Order ID does not match booking.' });
    }

    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValid = safeTimingEqual(generatedSignature, razorpay_signature);

    booking.paymentDetails = {
      ...(booking.paymentDetails || {}),
      gateway: 'razorpay',
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      paymentStatus: isValid ? 'paid' : 'failed',
      amountPaid: isValid ? Number(booking.price || 0) : 0,
      paidAt: isValid ? new Date() : null,
    };

    if (isValid) {
      booking.paymentStatus = 'paid';
      booking.status = booking.status === 'pending' ? 'confirmed' : booking.status;
      await booking.save();

      await createNotification({
        userId: booking.user,
        role: 'farmer',
        type: 'payment',
        title: 'Payment Successful',
        message: `Your payment of ₹${booking.price} for booking #${booking._id.toString().slice(-6).toUpperCase()} has been verified.`,
        metadata: { bookingId: booking._id.toString() },
      });

      await createNotification({
        userId: booking.owner,
        role: 'owner',
        type: 'payment',
        title: 'Payment Received',
        message: `Farmer completed online payment of ₹${booking.price} for booking #${booking._id.toString().slice(-6).toUpperCase()}.`,
        metadata: { bookingId: booking._id.toString() },
      });

      return res.json({ success: true, message: 'Payment verified successfully.', booking });
    }

    booking.paymentStatus = 'failed';
    await booking.save();
    return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
  } catch (error) {
    console.error('verifyPaymentSignature error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleRazorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const { webhookSecret } = getRazorpayCreds();

    if (!webhookSecret || !signature) {
      return res.status(400).json({ success: false, message: 'Webhook secret or signature missing.' });
    }

    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    if (!safeTimingEqual(expected, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;

    if (eventType === 'payment.captured' && paymentEntity?.order_id) {
      const booking = await Booking.findOne({ 'paymentDetails.orderId': paymentEntity.order_id });
      if (booking && booking.paymentStatus !== 'paid') {
        booking.paymentStatus = 'paid';
        booking.status = booking.status === 'pending' ? 'confirmed' : booking.status;
        booking.paymentDetails = {
          ...(booking.paymentDetails || {}),
          paymentId: paymentEntity.id,
          paymentStatus: 'paid',
          amountPaid: Number(paymentEntity.amount || 0) / 100 || booking.price,
          paidAt: new Date(),
        };
        await booking.save();
      }
    }

    return res.json({ success: true, received: true });
  } catch (error) {
    console.error('handleRazorpayWebhook error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const initiateRefund = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { keyId, keySecret } = getRazorpayCreds();

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const refundAmount = Number(booking.refundInfo?.refundAmount || 0);
    if (refundAmount <= 0) {
      return res.status(400).json({ success: false, message: 'No refundable amount on this booking.' });
    }

    const paymentId = booking.paymentDetails?.paymentId;
    if (paymentId && keyId && keySecret) {
      const response = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}/refund`, {
        method: 'POST',
        headers: buildRazorpayHeaders(keyId, keySecret),
        body: JSON.stringify({ amount: Math.round(refundAmount * 100) }),
      });
      const data = await response.json();
      if (!response.ok) {
        return res.status(400).json({ success: false, message: data.error?.description || 'Razorpay refund failed.' });
      }
      booking.refundInfo.razorpayRefundId = data.id;
    }

    booking.paymentStatus = 'refunded';
    booking.refundInfo.status = 'refunded';
    booking.refundInfo.processedAt = new Date();
    await booking.save();

    return res.json({ success: true, message: 'Refund processed.', booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
