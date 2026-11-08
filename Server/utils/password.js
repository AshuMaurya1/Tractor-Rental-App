import bcrypt from 'bcrypt';
import argon2 from 'argon2';

export const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 2,
  hashLength: 32,
};

const COMMON_PASSWORDS = [
  'password', 'password123', 'admin123', 'welcome123', 'qwerty123', 'tractor123',
  'ashu1995', 'letmein', 'changeme', 'secret', 'abcd1234', 'iloveyou'
];

export const isArgon2Hash = (value) => typeof value === 'string' && value.startsWith('$argon2');
export const isLegacyBcryptHash = (value) => typeof value === 'string' && value.startsWith('$2');

export const validatePasswordPolicy = (password) => {
  const value = typeof password === 'string' ? password.trim() : '';

  const errors = [];

  if (!value) {
    errors.push('Password is required.');
    return { valid: false, errors, strength: 'weak' };
  }

  if (value.length < 12) {
    errors.push('Password must be at least 12 characters long.');
  }

  if (value.length > 128) {
    errors.push('Password must not exceed 128 characters.');
  }

  if (!/[a-z]/.test(value)) {
    errors.push('Password must include at least one lowercase letter.');
  }

  if (!/[A-Z]/.test(value)) {
    errors.push('Password must include at least one uppercase letter.');
  }

  if (!/\d/.test(value)) {
    errors.push('Password must include at least one number.');
  }

  if (!/[^A-Za-z0-9]/.test(value)) {
    errors.push('Password must include at least one special character.');
  }

  if (COMMON_PASSWORDS.some((common) => value.toLowerCase().includes(common))) {
    errors.push('Password is too common and not accepted.');
  }

  let strength = 'weak';
  if (errors.length === 0) {
    strength = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/.test(value) ? 'strong' : 'medium';
  }

  return { valid: errors.length === 0, errors, strength };
};

export const getPasswordStrength = (password) => validatePasswordPolicy(password).strength;

export const hashPassword = async (password) => {
  const value = typeof password === 'string' ? password : String(password ?? '');

  if (!value) {
    throw new Error('Password is required.');
  }

  return argon2.hash(value, ARGON2_OPTIONS);
};

export const verifyPassword = async (storedHash, password) => {
  if (!storedHash || !password) {
    return false;
  }

  try {
    if (isArgon2Hash(storedHash)) {
      return await argon2.verify(storedHash, password);
    }

    if (isLegacyBcryptHash(storedHash)) {
      return await bcrypt.compare(password, storedHash);
    }
  } catch (error) {
    return false;
  }

  return false;
};

export const migrateLegacyPassword = async (user, password) => {
  if (!user || !password) {
    return false;
  }

  if (isArgon2Hash(user.password)) {
    return false;
  }

  const isMatch = await verifyPassword(user.password, password);
  if (!isMatch) {
    return false;
  }

  user.password = await hashPassword(password);
  await user.save();
  return true;
};
