import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['farmer', 'owner', 'admin', 'superadmin'], default: 'farmer' },
    profileImage: { type: String, default: '' },
    image: { type: String, default: '' },
    address: { type: String, default: '' },
    district: { type: String, default: '' },
    state: { type: String, default: '' },
    favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tractor' }],
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    accountStatus: { type: String, enum: ['Active', 'Suspended'], default: 'Active' },
    isSuspended: { type: Boolean, default: false },
    suspensionReason: { type: String, default: '' },
    suspendedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    suspendedAt: { type: Date, default: null },
    kycStatus: { type: String, enum: ['not_submitted', 'pending', 'verified', 'rejected'], default: 'not_submitted' },
    tokenVersion: { type: Number, default: 0 },
    refreshTokenHash: { type: String, default: '' },
    passwordResetToken: { type: String, default: '', select: false },
    passwordResetExpires: { type: Date, default: null },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String, default: '' },
    backupCodes: { type: [String], default: [] },
    lastLoginAt: { type: Date, default: null },
}, { timestamps: true });

userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    delete user.refreshTokenHash;
    delete user.mfaSecret;
    delete user.backupCodes;
    delete user.passwordResetToken;
    return user;
};

const User = mongoose.model("User", userSchema);

export default User;
