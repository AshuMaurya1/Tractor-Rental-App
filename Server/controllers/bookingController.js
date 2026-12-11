import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Tractor from '../models/tractor.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import PlatformSettings from '../models/PlatformSettings.js';
import {
  calculateBookingBreakdown,
  calculateCancellationRefund,
  getRentalDayCount,
} from '../utils/bookingRules.js';
import { createNotification } from '../utils/notifications.js';

const VALID_BOOKING_STATUS = ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

const expandDateRange = (startDate, endDate) => {
  const dates = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return dates;

  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const limit = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  let safety = 0;
  while (cursor <= limit && safety < 365) {
    const yyyy = cursor.getFullYear();
    const mm = String(cursor.getMonth() + 1).padStart(2, '0');
    const dd = String(cursor.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
    cursor.setDate(cursor.getDate() + 1);
    safety += 1;
  }
  return dates;
};

const hasUnavailableOwnerDate = (tractor, startDate, endDate) => {
  const blocked = Array.isArray(tractor?.unavailableDates) ? tractor.unavailableDates : [];
  if (!blocked.length) return false;
  const requested = expandDateRange(startDate, endDate);
  return requested.some((d) => blocked.includes(d));
};

const checkAvailability = async (tractorId, startDate, endDate, excludeBookingId = null, session = null) => {
  const query = {
    tractor: tractorId,
    status: { $in: ['pending', 'confirmed'] },
    startDate: { $lt: new Date(endDate) },
    endDate: { $gt: new Date(startDate) },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const q = Booking.find(query);
  if (session) q.session(session);
  const bookings = await q;
  return bookings.length === 0;
};

// Public booked dates for AvailabilityCalendar (no PII exposed)
export const getTractorBookedDates = async (req, res) => {
  try {
    const { tractorId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(tractorId)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const tractor = await Tractor.findById(tractorId).select('unavailableDates isAvailable');
    if (!tractor) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    const activeBookings = await Booking.find({
      tractor: tractorId,
      status: { $in: ['pending', 'confirmed'] },
      endDate: { $gte: new Date() },
    }).select('startDate endDate status');

    const dateSet = new Set(Array.isArray(tractor.unavailableDates) ? tractor.unavailableDates : []);
    activeBookings.forEach((b) => {
      expandDateRange(b.startDate, b.endDate).forEach((d) => dateSet.add(d));
    });

    return res.json({
      success: true,
      bookedDates: Array.from(dateSet).sort(),
      isAvailable: tractor.isAvailable,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Server-side authoritative quote preview
export const getBookingPriceQuote = async (req, res) => {
  try {
    const {
      tractorId,
      startDate,
      endDate,
      billingModel = 'daily',
      acreageCount = 1,
      engineHours = 8,
      includeDriver = false,
      implements: selectedImplements = [],
      insuranceIncluded = false,
      comboDiscountPercent = 0,
      deliveryOption = 'self_pickup',
    } = req.body;

    if (!tractorId || !mongoose.Types.ObjectId.isValid(String(tractorId))) {
      return res.status(400).json({ success: false, message: 'Valid equipment ID is required.' });
    }

    const tractor = await Tractor.findById(tractorId);
    if (!tractor) {
      return res.status(404).json({ success: false, message: 'Equipment not found.' });
    }

    const settings = await PlatformSettings.findOne({});
    const days = startDate && endDate ? Math.max(1, getRentalDayCount(startDate, endDate)) : 1;

    const breakdown = calculateBookingBreakdown(tractor, days, Boolean(includeDriver), selectedImplements, {
      billingModel,
      acreage: Number(acreageCount) || 1,
      hours: Number(engineHours) || 1,
      insurance: Boolean(insuranceIncluded),
      comboDiscountPercent: Number(comboDiscountPercent) || 0,
      deliveryOption,
      commissionRate: settings?.commissionRate || 0,
      taxRate: settings?.taxRate || 0,
    });

    return res.json({ success: true, breakdown });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// API to check Availability of Tractor for given dates and Location
export const checkTractorAvailability = async (req, res) => {
  try {
    const { location, startDate, endDate } = req.body;

    const activeOwners = await User.find({
      role: 'owner',
      $and: [
        { isSuspended: { $ne: true } },
        { accountStatus: { $ne: 'Suspended' } },
        { isActive: { $ne: false } },
      ],
    }).select('_id kycStatus');
    const activeOwnerIds = activeOwners.map((owner) => owner._id);

    const query = { isAvailable: true, status: 'approved', owner: { $in: activeOwnerIds } };
    if (location && location.trim() !== '') {
      const locRegex = new RegExp(location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { location: locRegex },
        { stateName: locRegex },
        { districtName: locRegex },
        { blockName: locRegex },
        { villageName: locRegex },
      ];
    }

    const tractors = await Tractor.find(query).populate('owner', 'name email phone image kycStatus accountStatus isSuspended');

    if (!startDate || !endDate) {
      return res.json({ success: true, availableTractors: tractors });
    }

    const availableTractorsPromises = tractors.map(async (tractor) => {
      if (hasUnavailableOwnerDate(tractor, startDate, endDate)) {
        return { ...tractor.toObject(), isAvailable: false };
      }
      const isAvailable = await checkAvailability(tractor._id, startDate, endDate);
      return { ...tractor.toObject(), isAvailable };
    });

    let availableTractors = await Promise.all(availableTractorsPromises);
    availableTractors = availableTractors.filter((t) => t.isAvailable === true);
    return res.json({ success: true, availableTractors });
  } catch (error) {
    console.error('checkTractorAvailability error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// API to Create Booking (Authoritative Pricing + Concurrency-safe conflict protection)
export const createBooking = async (req, res) => {
  let session = null;
  try {
    const { _id } = req.user;
    const {
      tractorId,
      startDate,
      endDate,
      includeDriver = false,
      implements: selectedImplements = [],
      bookingType = 'daily',
      billingModel = 'daily',
      acreageCount = 0,
      engineHours = 0,
      insuranceIncluded = false,
      deliveryOption = 'self_pickup',
      notes = '',
    } = req.body;

    if (!tractorId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Please provide equipment, start date, and end date.' });
    }

    if (!mongoose.Types.ObjectId.isValid(String(tractorId))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment selected. Please choose equipment from the live catalog.',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Please provide valid rental dates.' });
    }

    if (end <= start) {
      return res.status(400).json({ success: false, message: 'Return date must be after the pickup date.' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({ success: false, message: 'Past dates cannot be booked.' });
    }

    if (req.user.isSuspended || req.user.accountStatus === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account is suspended. You cannot create bookings.' });
    }

    const settings = await PlatformSettings.findOne({});
    if (settings?.maintenanceMode) {
      return res.status(503).json({
        success: false,
        message: 'Platform is temporarily in maintenance mode. New bookings are paused.',
      });
    }

    const tractorData = await Tractor.findById(tractorId);
    if (!tractorData) {
      return res.status(404).json({ success: false, message: 'Equipment not found.' });
    }

    if (tractorData.owner.toString() === _id.toString()) {
      return res.status(400).json({ success: false, message: 'Owners cannot book their own equipment.' });
    }

    const tractorOwner = await User.findById(tractorData.owner);
    if (!tractorOwner || tractorOwner.isSuspended || tractorOwner.accountStatus === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'This equipment is currently unavailable as the owner account is inactive.',
      });
    }

    if (tractorData.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'This equipment is pending admin verification.' });
    }

    if (!tractorData.isAvailable) {
      return res.status(400).json({ success: false, message: 'This equipment is currently marked unavailable.' });
    }

    if (hasUnavailableOwnerDate(tractorData, start, end)) {
      return res.status(409).json({
        success: false,
        message: 'The owner has marked one or more of the selected dates as unavailable.',
      });
    }

    const diffDays = getRentalDayCount(start, end);
    if (['daily', 'weekly', 'monthly'].includes(billingModel)) {
      if (tractorData.minRentalDays && diffDays < tractorData.minRentalDays) {
        return res.status(400).json({
          success: false,
          message: `Minimum rental duration for this equipment is ${tractorData.minRentalDays} day(s).`,
        });
      }
      if (tractorData.maxRentalDays && diffDays > tractorData.maxRentalDays) {
        return res.status(400).json({
          success: false,
          message: `Maximum rental duration for this equipment is ${tractorData.maxRentalDays} day(s).`,
        });
      }
    }

    // Prevent duplicate identical booking submission within 30 seconds
    const recentDuplicate = await Booking.findOne({
      tractor: tractorData._id,
      user: _id,
      startDate: start,
      endDate: end,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (recentDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active booking request for this equipment and date range.',
      });
    }

    // Authoritative server-side pricing calculation
    const safeImplements = Array.isArray(selectedImplements) ? selectedImplements.slice(0, 10) : [];
    const comboDiscountPercent = safeImplements.length >= 2 ? 15 : 0;

    const breakdown = calculateBookingBreakdown(
      tractorData,
      diffDays,
      Boolean(includeDriver),
      safeImplements,
      {
        billingModel,
        acreage: Number(acreageCount) || 1,
        hours: Number(engineHours) || 1,
        insurance: Boolean(insuranceIncluded),
        comboDiscountPercent,
        deliveryOption,
        commissionRate: settings?.commissionRate || 0,
        taxRate: settings?.taxRate || 0,
      }
    );

    // Concurrency-safe creation (atomic conflict check)
    let createdBooking = null;
    try {
      session = await mongoose.startSession();
      session.startTransaction();

      const isAvailable = await checkAvailability(tractorData._id, start, end, null, session);
      if (!isAvailable) {
        await session.abortTransaction();
        return res.status(409).json({ success: false, message: 'Equipment is already reserved for the selected dates.' });
      }

      const [doc] = await Booking.create(
        [
          {
            tractor: tractorData._id,
            owner: tractorData.owner,
            user: _id,
            startDate: start,
            endDate: end,
            bookingType,
            billingModel,
            acreageCount: Number(acreageCount) || 0,
            engineHours: Number(engineHours) || 0,
            insuranceIncluded: Boolean(insuranceIncluded),
            insuranceAmount: breakdown.insuranceAmount,
            escrowStatus: 'held',
            isChcCertified: Boolean(tractorData.isChcCertified),
            deliveryOption,
            notes: String(notes || '').trim().slice(0, 500),
            price: breakdown.totalAmount,
            pricingBreakdown: breakdown,
            includeDriver: Boolean(includeDriver),
            implements: safeImplements.map((i) => (typeof i === 'string' ? i : i.id || i.name || 'implement')),
            paymentStatus: 'pending',
            status: 'pending',
            invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
          },
        ],
        { session }
      );
      createdBooking = doc;
      await session.commitTransaction();
    } catch (txErr) {
      if (session) {
        try {
          await session.abortTransaction();
        } catch {}
      }
      // Fallback for standalone MongoDB instances without replica sets
      const isTxUnsupported =
        txErr?.message?.includes('Transaction numbers are only allowed on a replica set') ||
        txErr?.codeName === 'IllegalOperation';
      if (!isTxUnsupported) {
        throw txErr;
      }

      const isAvailable = await checkAvailability(tractorData._id, start, end);
      if (!isAvailable) {
        return res.status(409).json({ success: false, message: 'Equipment is already reserved for the selected dates.' });
      }

      createdBooking = await Booking.create({
        tractor: tractorData._id,
        owner: tractorData.owner,
        user: _id,
        startDate: start,
        endDate: end,
        bookingType,
        billingModel,
        acreageCount: Number(acreageCount) || 0,
        engineHours: Number(engineHours) || 0,
        insuranceIncluded: Boolean(insuranceIncluded),
        insuranceAmount: breakdown.insuranceAmount,
        escrowStatus: 'held',
        isChcCertified: Boolean(tractorData.isChcCertified),
        deliveryOption,
        notes: String(notes || '').trim().slice(0, 500),
        price: breakdown.totalAmount,
        pricingBreakdown: breakdown,
        includeDriver: Boolean(includeDriver),
        implements: safeImplements.map((i) => (typeof i === 'string' ? i : i.id || i.name || 'implement')),
        paymentStatus: 'pending',
        status: 'pending',
        invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      });

      // Post-insert overlap guard for standalone MongoDB race protection
      const conflicts = await Booking.find({
        _id: { $ne: createdBooking._id },
        tractor: tractorData._id,
        status: { $in: ['pending', 'confirmed'] },
        startDate: { $lt: end },
        endDate: { $gt: start },
        createdAt: { $lte: createdBooking.createdAt },
      });
      if (conflicts.length > 0) {
        await Booking.findByIdAndDelete(createdBooking._id);
        return res.status(409).json({ success: false, message: 'Equipment was just reserved by another farmer. Please choose different dates.' });
      }
    }

    await createNotification({
      userId: tractorData.owner,
      role: 'owner',
      type: 'booking',
      title: 'New Booking Request',
      message: `A farmer has requested to rent ${tractorData.brand || 'your equipment'} ${tractorData.model || ''} from ${start.toDateString()} to ${end.toDateString()}.`,
      metadata: { bookingId: createdBooking._id.toString() },
    });

    return res.status(201).json({
      success: true,
      message: 'Booking request created successfully and is pending owner approval.',
      booking: createdBooking,
    });
  } catch (error) {
    console.error('createBooking error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    if (session) {
      session.endSession();
    }
  }
};

// API to List User Bookings
export const getUserBookings = async (req, res) => {
  try {
    const { _id } = req.user;
    const bookings = await Booking.find({ user: _id })
      .populate('tractor')
      .populate({ path: 'owner', select: 'name email phone image kycStatus' })
      .sort({ createdAt: -1 });
    return res.json({ success: true, bookings });
  } catch (error) {
    console.error('getUserBookings error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// API To Get Owner Bookings
export const getOwnerBookings = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied. Owner account required.' });
    }
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('tractor')
      .populate({ path: 'user', select: '-password' })
      .sort({ createdAt: -1 });
    return res.json({ success: true, bookings });
  } catch (error) {
    console.error('getOwnerBookings error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Update Booking Status
export const updateBookingStatus = async (req, res) => {
  try {
    const { _id } = req.user;
    const { bookingId, status } = req.body;

    if (!bookingId || !status) {
      return res.status(400).json({ success: false, message: 'Booking ID and new status are required' });
    }

    const normalizedStatus = String(status).toLowerCase();
    if (!VALID_BOOKING_STATUS.includes(normalizedStatus)) {
      return res.status(400).json({ success: false, message: 'Unsupported booking status' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isOwner = booking.owner.toString() === _id.toString();
    const isRenter = booking.user.toString() === _id.toString();

    if (!isOwner && !isRenter) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (isRenter && normalizedStatus !== 'cancelled') {
      return res.status(403).json({ success: false, message: 'Renters can only cancel bookings.' });
    }

    if (isRenter && !['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'This booking can no longer be cancelled.' });
    }

    if (isOwner && booking.status !== 'pending' && !(['completed', 'cancelled'].includes(normalizedStatus) && booking.status === 'confirmed')) {
      return res.status(400).json({ success: false, message: 'This booking cannot be changed in its current state.' });
    }

    if (isOwner && booking.status === 'pending' && !['confirmed', 'rejected', 'cancelled'].includes(normalizedStatus)) {
      return res.status(400).json({ success: false, message: 'Pending requests can only be confirmed, rejected, or cancelled.' });
    }

    if (isOwner && normalizedStatus === 'cancelled' && !['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'This booking cannot be cancelled in its current state.' });
    }

    if (isOwner && normalizedStatus === 'confirmed') {
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: booking._id },
        tractor: booking.tractor,
        status: 'confirmed',
        startDate: { $lt: booking.endDate },
        endDate: { $gt: booking.startDate },
      });
      if (conflictingBooking) {
        return res.status(409).json({ success: false, message: 'This equipment has another confirmed booking during those dates.' });
      }
    }

    if (normalizedStatus === 'cancelled') {
      booking.cancellationReason = String(req.body.reason || 'Cancelled by user request').trim();
      const paidAmount = Number(booking.paymentDetails?.amountPaid || 0);
      const refundableBase = booking.paymentStatus === 'paid' || paidAmount > 0 ? (paidAmount || booking.price) : 0;
      const refund = calculateCancellationRefund({
        totalAmount: refundableBase,
        cancelledAt: new Date(),
        startDate: booking.startDate,
      });
      booking.refundInfo = {
        refundAmount: refund.refundAmount,
        refundRate: refund.refundRate,
        status: refund.status,
        daysRemaining: refund.daysRemaining,
      };
      booking.paymentStatus = refund.refundAmount > 0 ? 'refund_initiated' : 'not_required';
      booking.escrowStatus = refund.refundAmount > 0 ? 'refunded' : booking.escrowStatus;
    }

    if (normalizedStatus === 'confirmed') {
      booking.paymentStatus = booking.paymentStatus === 'paid' ? 'paid' : 'pending';
    }

    booking.status = normalizedStatus;
    await booking.save();

    if (normalizedStatus === 'cancelled') {
      await createNotification({
        userId: booking.user,
        role: 'farmer',
        type: 'cancellation',
        title: 'Booking Cancelled',
        message: `Your booking has been cancelled. ${booking.refundInfo?.refundAmount ? `Refund initiated: ₹${booking.refundInfo.refundAmount}.` : ''}`,
        metadata: { bookingId: booking._id.toString() },
      });
      await createNotification({
        userId: booking.owner,
        role: 'owner',
        type: 'cancellation',
        title: 'Booking Cancelled',
        message: `Booking #${booking._id.toString().slice(-6).toUpperCase()} has been cancelled.`,
        metadata: { bookingId: booking._id.toString() },
      });
    } else if (['confirmed', 'rejected', 'completed'].includes(normalizedStatus)) {
      await createNotification({
        userId: booking.user,
        role: 'farmer',
        type: 'booking',
        title: `Booking ${normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}`,
        message: `Your equipment booking #${booking._id.toString().slice(-6).toUpperCase()} has been marked as ${normalizedStatus}.`,
        metadata: { bookingId: booking._id.toString() },
      });
    }

    return res.json({ success: true, message: `Booking marked as ${normalizedStatus}`, booking });
  } catch (error) {
    console.error('updateBookingStatus error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Pre-rental & Post-rental inspection log
export const submitInspection = async (req, res) => {
  try {
    const { bookingId, stage, conditionOk, notes = '' } = req.body;
    if (!bookingId || !['pre', 'post'].includes(stage)) {
      return res.status(400).json({ success: false, message: 'Booking ID and valid stage (pre/post) are required.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isParticipant =
      booking.user.toString() === req.user._id.toString() ||
      booking.owner.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const record = {
      conditionOk: Boolean(conditionOk),
      notes: String(notes || '').trim().slice(0, 500),
      inspectedAt: new Date(),
    };

    if (stage === 'pre') booking.preRentalInspection = record;
    else booking.postRentalInspection = record;

    await booking.save();
    return res.json({ success: true, message: `${stage === 'pre' ? 'Pre-rental' : 'Post-rental'} inspection recorded.`, booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Release Escrow funds upon farmer field completion confirmation
export const releaseEscrow = async (req, res) => {
  try {
    const { _id } = req.user;
    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required' });
    }

    const booking = await Booking.findById(bookingId).populate('owner');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== _id.toString() && !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only the renting farmer can verify work completion and release escrow.' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: `Escrow can only be released for confirmed bookings (current status: ${booking.status}).`,
      });
    }

    booking.escrowStatus = 'released';
    booking.status = 'completed';
    booking.paymentStatus = booking.paymentStatus === 'paid' ? 'escrow_released' : booking.paymentStatus;
    await booking.save();

    await createNotification({
      userId: booking.owner?._id || booking.owner,
      role: 'owner',
      type: 'booking',
      title: 'Rental Completed & Escrow Released',
      message: `Farmer confirmed field completion for #${booking._id.toString().slice(-6).toUpperCase()}.`,
      metadata: { bookingId: booking._id.toString() },
    });

    return res.json({ success: true, message: 'Work completion confirmed and escrow released!', booking });
  } catch (error) {
    console.error('releaseEscrow error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Emergency SOS Breakdown & Mechanic Dispatch
export const requestSosBreakdown = async (req, res) => {
  try {
    const { _id } = req.user;
    const { bookingId, tractorId, issueType, description, fieldLocation, contactPhone } = req.body;

    let validTractorId = null;
    if (tractorId && mongoose.Types.ObjectId.isValid(String(tractorId))) {
      validTractorId = tractorId;
    }

    const complaint = await Complaint.create({
      user: _id,
      tractor: validTractorId,
      subject: `FIELD SOS: ${issueType || 'Machinery Breakdown'}`,
      description: `${description || 'Urgent assistance requested'}\nField Location: ${fieldLocation || 'Current field'}\nContact: ${contactPhone || req.user.phone || 'Phone not provided'}${bookingId ? `\nBooking ID: ${bookingId}` : ''}`,
      type: 'breakdown_sos',
      priority: 'High',
      status: 'Open',
      notes: 'Breakdown SOS logged for dispatch coordination.',
    });

    return res.status(201).json({
      success: true,
      message: 'Breakdown SOS ticket logged. Support team has been alerted.',
      sosTicket: {
        id: complaint._id,
        status: complaint.status,
        issueType: issueType || 'Breakdown',
        dispatchHub: fieldLocation || 'Regional Support Center',
        supportPhone: '1800-889-3276',
      },
    });
  } catch (error) {
    console.error('requestSosBreakdown error:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// User Support / Complaints
export const submitUserComplaint = async (req, res) => {
  try {
    const { subject, description, type = 'customer', tractorId = null } = req.body;
    if (!subject || !description) {
      return res.status(400).json({ success: false, message: 'Subject and description are required.' });
    }

    const validTractorId =
      tractorId && mongoose.Types.ObjectId.isValid(String(tractorId)) ? tractorId : null;

    const complaint = await Complaint.create({
      user: req.user._id,
      tractor: validTractorId,
      subject: String(subject).trim().slice(0, 200),
      description: String(description).trim().slice(0, 2000),
      type: ['customer', 'owner', 'tractor', 'breakdown_sos'].includes(type) ? type : 'customer',
      priority: type === 'breakdown_sos' ? 'High' : 'Medium',
      status: 'Open',
    });

    return res.status(201).json({ success: true, message: 'Support ticket submitted.', complaint });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('tractor', 'brand model')
      .sort({ createdAt: -1 });
    return res.json({ success: true, complaints });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
