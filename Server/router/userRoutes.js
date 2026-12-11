import express from "express";
import {
  loginUser,
  registerUser,
  getUserData,
  getAllTractors,
  getTractorById,
  updateUserProfile,
  refreshAccessToken,
  logoutUser,
  forgotPassword,
  resetPassword,
  setupMfa,
  verifyMfa,
  disableMfa,
  getFavourites,
  toggleFavourite,
  getUserPayments,
} from "../controllers/userController.js";
import { protect, authorizeRoles } from '../Middlewere/auth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/refresh-token', refreshAccessToken);
userRouter.post('/logout', logoutUser);
userRouter.post('/forgot-password', forgotPassword);
userRouter.post('/reset-password', resetPassword);
userRouter.get('/mfa/setup', protect, setupMfa);
userRouter.post('/mfa/verify', protect, verifyMfa);
userRouter.post('/mfa/disable', protect, disableMfa);
userRouter.get('/cars', getAllTractors);
userRouter.get('/data', protect, getUserData);
userRouter.put('/profile', protect, updateUserProfile);
userRouter.get('/favourites', protect, getFavourites);
userRouter.post('/favourites/:tractorId', protect, toggleFavourite);
userRouter.get('/payments', protect, getUserPayments);
userRouter.get('/tractors', getAllTractors);
userRouter.get('/tractor/:id', getTractorById);
userRouter.get('/farmer/dashboard', protect, authorizeRoles('farmer'), (req, res) => res.json({ success: true, message: 'Farmer access confirmed.' }));
userRouter.get('/owner/dashboard', protect, authorizeRoles('owner'), (req, res) => res.json({ success: true, message: 'Owner access confirmed.' }));

export default userRouter;
