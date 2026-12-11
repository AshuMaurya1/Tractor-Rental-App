import express from 'express';
import { kycUpload } from '../Middlewere/multer.js';
import { protect, requireAdmin, authorizeRoles } from '../Middlewere/auth.js';
import {
  submitOwnerKyc,
  getOwnerKyc,
  listPendingKyc,
  reviewKyc,
  getKycDocument,
} from '../controllers/kycController.js';

const kycRouter = express.Router();

kycRouter.post('/submit', protect, authorizeRoles('owner'), kycUpload.array('documents', 5), submitOwnerKyc);
kycRouter.get('/mine', protect, authorizeRoles('owner'), getOwnerKyc);
kycRouter.get('/pending', protect, requireAdmin, listPendingKyc);
kycRouter.get('/:id/document/:docIndex', protect, getKycDocument);
kycRouter.patch('/:id/review', protect, requireAdmin, reviewKyc);

export default kycRouter;
