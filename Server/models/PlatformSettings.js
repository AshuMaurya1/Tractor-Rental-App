import mongoose from 'mongoose';

const platformSettingsSchema = new mongoose.Schema({
  commissionRate: { type: Number, default: 5, min: 0, max: 50 },
  platformFeeRate: { type: Number, default: 2, min: 0, max: 25 },
  serviceFeePercent: { type: Number, default: 5, min: 0, max: 50 },
  taxRate: { type: Number, default: 0, min: 0, max: 28 },
  platformCurrency: { type: String, default: 'INR' },
  maintenanceMode: { type: Boolean, default: false },
  featuredLimit: { type: Number, default: 8 },
  supportEmail: { type: String, default: 'support@tractorental.in' },
  supportPhone: { type: String, default: '1800-889-3276' },
  refundPolicyNote: {
    type: String,
    default: '100% refund for cancellations 7+ days ahead, 80% for 2-6 days, 50% for 1 day ahead.',
  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

const PlatformSettings = mongoose.models.PlatformSettings || mongoose.model('PlatformSettings', platformSettingsSchema);

export default PlatformSettings;
