import express from "express";
import {
  checkTractorAvailability,
  createBooking,
  getOwnerBookings,
  getUserBookings,
  updateBookingStatus,
  releaseEscrow,
  requestSosBreakdown,
  getTractorBookedDates,
  getBookingPriceQuote,
  submitInspection,
  submitUserComplaint,
  getMyComplaints,
} from "../controllers/bookingController.js";
import protect, { authorizeRoles } from "../Middlewere/auth.js";

const bookingRouter = express.Router();

bookingRouter.post('/check-availability', checkTractorAvailability);
bookingRouter.get('/tractor/:tractorId/booked-dates', getTractorBookedDates);
bookingRouter.post('/price-quote', getBookingPriceQuote);
bookingRouter.post('/create', protect, authorizeRoles('farmer'), createBooking);
bookingRouter.get('/user', protect, authorizeRoles('farmer'), getUserBookings);
bookingRouter.get('/owner', protect, authorizeRoles('owner'), getOwnerBookings);
bookingRouter.post('/change-status', protect, authorizeRoles('farmer', 'owner'), updateBookingStatus);
bookingRouter.post('/inspection', protect, authorizeRoles('farmer', 'owner'), submitInspection);
bookingRouter.post('/release-escrow', protect, authorizeRoles('farmer', 'admin', 'superadmin'), releaseEscrow);
bookingRouter.post('/sos-breakdown', protect, authorizeRoles('farmer'), requestSosBreakdown);
bookingRouter.post('/complaints', protect, submitUserComplaint);
bookingRouter.get('/complaints/mine', protect, getMyComplaints);

export default bookingRouter;
