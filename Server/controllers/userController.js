import crypto from 'crypto';
import User from '../models/User.js';
import Tractor from '../models/tractor.js';
import jwt from 'jsonwebtoken';
import { hashPassword, verifyPassword, validatePasswordPolicy, isArgon2Hash } from '../utils/password.js';
import { logSecurityEvent } from '../utils/audit.js';
import { createAccessToken, createRefreshToken, hashToken, setRefreshCookie, clearRefreshCookie } from '../utils/authTokens.js';
import { generateMfaSetup, verifyMfaToken, generateBackupCodes } from '../utils/mfa.js';

const normalizeRole = (role) => {
    const value = String(role || '').trim().toLowerCase();
    if (['user', 'customer'].includes(value)) return 'farmer';
    if (['admin', 'superadmin', 'super-admin'].includes(value)) return 'admin';
    if (['owner'].includes(value)) return 'owner';
    if (['farmer'].includes(value)) return 'farmer';
    return value || 'farmer';
};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const generateToken = (userId, role, tokenVersion = 0) =>
    jwt.sign({ userId, role: normalizeRole(role), tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });

const issueAuthResponse = async (res, user) => {
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    user.refreshTokenHash = hashToken(refreshToken);
    user.lastLoginAt = new Date();
    await user.save();
    setRefreshCookie(res, refreshToken);

    await logSecurityEvent({
        action: 'login_success',
        userId: user._id,
        email: user.email,
        success: true,
        details: { role: normalizeRole(user.role), mfaEnabled: Boolean(user.mfaEnabled) },
    });

    return res.json({
        success: true,
        token: accessToken,
        refreshToken,
        user: { ...user.toJSON(), role: normalizeRole(user.role) },
    });
};

export const registerUser = async (req, res) => {
    try {
        const { name, email, phone, password, confirmPassword, role } = req.body;
        const safeRole = normalizeRole(role);

        if (!name || !email || !password || !phone) {
            return res.status(400).json({ success: false, message: 'Please fill all required fields.' });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
        }

        const passwordValidation = validatePasswordPolicy(password);
        if (!passwordValidation.valid) {
            const errorMsg = passwordValidation.errors?.[0] || 'Password does not meet the security requirements.';
            return res.status(400).json({ success: false, message: errorMsg });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match.' });
        }

        if (!['farmer', 'owner'].includes(safeRole)) {
            return res.status(400).json({ success: false, message: 'Public registration is only allowed for farmer or owner accounts.' });
        }

        if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
            return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit phone number.' });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }

        const hashedPassword = await hashPassword(password);
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase(),
            phone: phone.trim(),
            password: hashedPassword,
            role: safeRole,
            isActive: true,
            accountStatus: 'Active',
            tokenVersion: 0,
            passwordChangedAt: new Date(),
        });

        await logSecurityEvent({
            action: 'user_register',
            userId: user._id,
            email: user.email,
            success: true,
            details: { role: safeRole, isAdmin: false },
        });

        const token = generateToken(user._id.toString(), user.role, user.tokenVersion || 0);
        return res.status(201).json({ success: true, token, user: { ...user.toJSON(), role: normalizeRole(user.role) } });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const loginUser = async (req, res) => {
    try {
        const { email, password, mfaCode, mfaBackupCode } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() }).select('+password +passwordResetToken');
        if (!user) {
            await logSecurityEvent({ action: 'login_failed', email: String(email || '').trim().toLowerCase(), success: false, details: { reason: 'user_not_found' } });
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const isMatch = await verifyPassword(user.password, password);
        if (!isMatch) {
            await logSecurityEvent({ action: 'login_failed', userId: user._id, email: user.email, success: false, details: { reason: 'bad_password' } });
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        if (!isArgon2Hash(user.password)) {
            user.password = await hashPassword(password);
            await user.save();
        }

        if (user.isSuspended || user.accountStatus === 'Suspended' || user.isActive === false) {
            const reasonMsg = user.suspensionReason ? `: ${user.suspensionReason}` : '. Please contact platform support.';
            return res.status(403).json({
                success: false,
                isSuspended: true,
                accountStatus: 'Suspended',
                suspensionReason: user.suspensionReason || '',
                message: `Your account has been suspended by the administrator${reasonMsg}`,
            });
        }

        if (user.mfaEnabled) {
            const validTotp = user.mfaSecret ? verifyMfaToken(user.mfaSecret, mfaCode) : false;
            const validBackup = user.backupCodes?.includes(String(mfaBackupCode || '').trim()) || false;

            if (!validTotp && !validBackup) {
                return res.status(401).json({ success: false, message: 'Multi-factor authentication code is required.' });
            }

            if (mfaBackupCode && validBackup) {
                user.backupCodes = user.backupCodes.filter((code) => code !== String(mfaBackupCode).trim());
                await user.save();
            }
        }

        return issueAuthResponse(res, user);
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ success: false, message: 'Unable to log in. Please try again.' });
    }
};

export const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken || req.headers['x-refresh-token'];
        if (!refreshToken) {
            return res.status(401).json({ success: false, message: 'Refresh token missing.' });
        }

        const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
        const user = await User.findById(payload.userId).select('+password +refreshTokenHash');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
        }

        if (hashToken(refreshToken) !== user.refreshTokenHash) {
            return res.status(401).json({ success: false, message: 'Refresh token expired or invalid.' });
        }

        if (user.isSuspended || user.accountStatus === 'Suspended' || user.isActive === false) {
            return res.status(403).json({ success: false, message: 'Account is suspended.' });
        }

        const nextRefreshToken = createRefreshToken(user);
        user.refreshTokenHash = hashToken(nextRefreshToken);
        await user.save();
        setRefreshCookie(res, nextRefreshToken);

        return res.json({
            success: true,
            token: createAccessToken(user),
            refreshToken: nextRefreshToken,
            user: { ...user.toJSON(), role: normalizeRole(user.role) },
        });
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
    }
};

export const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (refreshToken) {
            try {
                const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
                if (payload?.userId) {
                    await User.findByIdAndUpdate(payload.userId, { refreshTokenHash: '', passwordResetToken: '', passwordResetExpires: null });
                }
            } catch (error) {
                // ignore invalid cookie tokens on logout
            }
        }

        clearRefreshCookie(res);
        return res.json({ success: true, message: 'Logged out successfully.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body || {};
        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required.' });
        }

        const user = await User.findOne({ email: String(email).toLowerCase().trim() });
        if (!user) {
            return res.json({ success: true, message: 'If an account exists, reset instructions have been sent.' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.passwordResetToken = hashToken(resetToken);
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        return res.json({
            success: true,
            message: 'If an account exists, reset instructions have been sent.',
            ...(process.env.NODE_ENV !== 'production' ? { resetToken } : {}),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to process reset request.' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword, confirmPassword } = req.body || {};
        if (!token || !newPassword) {
            return res.status(400).json({ success: false, message: 'Reset token and new password are required.' });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match.' });
        }

        const passwordValidation = validatePasswordPolicy(newPassword);
        if (!passwordValidation.valid) {
            const errorMsg = passwordValidation.errors?.[0] || 'Password does not meet the security requirements.';
            return res.status(400).json({ success: false, message: errorMsg });
        }

        const users = await User.find({ passwordResetExpires: { $gt: Date.now() } }).select('+passwordResetToken');
        const user = users.find((item) => item.passwordResetToken && item.passwordResetToken === hashToken(token));

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
        }

        user.password = await hashPassword(newPassword);
        user.passwordResetToken = '';
        user.passwordResetExpires = null;
        user.refreshTokenHash = '';
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

        return res.json({ success: true, message: 'Password reset successfully. Please log in again.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to reset password.' });
    }
};

export const setupMfa = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const setup = await generateMfaSetup(user.email);
        user.mfaSecret = setup.secret;
        user.mfaEnabled = false;
        await user.save();

        return res.json({ success: true, ...setup });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to initialize MFA setup.' });
    }
};

export const verifyMfa = async (req, res) => {
    try {
        const { code } = req.body || {};
        const user = await User.findById(req.user._id);

        if (!user?.mfaSecret) {
            return res.status(400).json({ success: false, message: 'MFA setup has not been initialized.' });
        }

        if (!verifyMfaToken(user.mfaSecret, code)) {
            return res.status(401).json({ success: false, message: 'Invalid MFA code.' });
        }

        const backupCodes = generateBackupCodes(6);
        user.backupCodes = backupCodes;
        user.mfaEnabled = true;
        await user.save();

        return res.json({ success: true, message: 'MFA enabled successfully.', backupCodes });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to verify MFA.' });
    }
};

export const disableMfa = async (req, res) => {
    try {
        const { code } = req.body || {};
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        const validTotp = user.mfaSecret ? verifyMfaToken(user.mfaSecret, code) : false;
        const validBackup = user.backupCodes?.includes(String(code || '').trim()) || false;

        if (!validTotp && !validBackup) {
            return res.status(401).json({ success: false, message: 'Invalid MFA code.' });
        }

        user.mfaEnabled = false;
        user.mfaSecret = '';
        user.backupCodes = [];
        await user.save();

        return res.json({ success: true, message: 'MFA disabled successfully.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to disable MFA.' });
    }
};

export const getUserData = async (req, res) => {
    try {
        const { user } = req;
        res.json({ success: true, user: { ...user.toJSON(), role: normalizeRole(user.role) } });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

export const getAllTractors = async (req, res) => {
    try {
        const activeOwners = await User.find({
            isSuspended: { $ne: true },
            accountStatus: { $ne: 'Suspended' },
            isActive: { $ne: false }
        }).select('_id');
        const activeOwnerIds = activeOwners.map((u) => u._id);

        const filter = {
            isAvailable: true,
            status: 'approved',
            owner: { $in: activeOwnerIds }
        };

        const { state, district, block, location } = req.query;
        if (state && state.trim()) {
            const stateRegex = new RegExp(state.trim(), 'i');
            filter.$or = [{ state: stateRegex }, { stateName: stateRegex }];
        }
        if (district && district.trim()) {
            const distRegex = new RegExp(district.trim(), 'i');
            filter.$and = filter.$and || [];
            filter.$and.push({ $or: [{ district: distRegex }, { districtName: distRegex }] });
        }
        if (block && block.trim()) {
            const blkRegex = new RegExp(block.trim(), 'i');
            filter.$and = filter.$and || [];
            filter.$and.push({ $or: [{ block: blkRegex }, { blockName: blkRegex }] });
        }
        if (location && location.trim()) {
            const locRegex = new RegExp(location.trim(), 'i');
            filter.$and = filter.$and || [];
            filter.$and.push({
                $or: [
                    { location: locRegex },
                    { stateName: locRegex },
                    { districtName: locRegex },
                    { blockName: locRegex },
                    { villageName: locRegex }
                ]
            });
        }

        const tractors = await Tractor.find(filter)
            .populate('owner', 'name email phone image accountStatus isSuspended')
            .sort({ createdAt: -1 });
        return res.json({ success: true, tractors });
    } catch (error) {
        console.log(error.message);
        return res.json({ success: false, message: error.message });
    }
};

export const getTractors = async (req, res) => {
    return getAllTractors(req, res);
};

export const getTractorById = async (req, res) => {
    try {
        const { id } = req.params;
        const tractor = await Tractor.findById(id).populate('owner', 'name email phone image accountStatus isSuspended');
        if (!tractor) {
            return res.status(404).json({ success: false, message: 'Equipment not found' });
        }
        if (tractor.owner?.isSuspended || tractor.owner?.accountStatus === 'Suspended') {
            return res.status(403).json({ success: false, isSuspendedOwner: true, message: 'This equipment belongs to an inactive owner and is unavailable for booking.' });
        }
        return res.json({ success: true, tractor });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const updateUserProfile = async (req, res) => {
    try {
        const { _id } = req.user;
        const { name, phone } = req.body;
        const updateData = {};
        if (name && name.trim()) updateData.name = name.trim();
        if (phone && phone.trim()) updateData.phone = phone.trim();

        const updatedUser = await User.findByIdAndUpdate(_id, updateData, { new: true }).select('-password');
        return res.json({
            success: true,
            message: 'Profile updated successfully',
            user: { ...updatedUser.toJSON(), role: normalizeRole(updatedUser.role) },
        });
    } catch (error) {
        console.error('updateUserProfile error:', error.message);
        return res.status(500).json({ success: false, message: error.message });
    }
};
