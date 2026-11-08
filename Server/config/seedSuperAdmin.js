import User from '../models/User.js';
import { hashPassword, isArgon2Hash, verifyPassword } from '../utils/password.js';

export const ensureAdminExists = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.log('Admin seed skipped: ADMIN_EMAIL and ADMIN_PASSWORD are not configured.');
      return;
    }

    const existing = await User.findOne({ email }).select('+password');

    if (existing) {
      const storedRole = String(existing.role || '').trim().toLowerCase();
      const needsUpgrade = !['admin', 'superadmin', 'super-admin'].includes(storedRole);
      const needsSuspensionReset = existing.accountStatus === 'Suspended';
      const needsPasswordHash = !isArgon2Hash(existing.password) || (await verifyPassword(existing.password, password) && existing.password === password);

      if (needsUpgrade || storedRole === 'superadmin' || storedRole === 'super-admin' || needsSuspensionReset || needsPasswordHash) {
        existing.role = 'admin';
        existing.accountStatus = 'Active';
        existing.isActive = true;
        existing.isSuspended = false;
        existing.suspendedBy = null;
        existing.suspendedAt = null;

        if (needsPasswordHash || !isArgon2Hash(existing.password)) {
          existing.password = await hashPassword(password);
        }

        await existing.save();
        console.log('Existing matching user normalized, upgraded, and password hashed for admin access.');
      }
      return;
    }

    const hashedPassword = await hashPassword(password);
    await User.create({
      name: 'System Administrator',
      email,
      password: hashedPassword,
      role: 'admin',
      accountStatus: 'Active',
      isActive: true,
      isSuspended: false,
      image: '',
    });

    console.log('Admin account created successfully.');
  } catch (error) {
    console.error('Admin seed failed:', error.message);
  }
};
