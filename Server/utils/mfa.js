import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

export const generateMfaSetup = async (email) => {
  const secret = speakeasy.generateSecret({
    name: `TractorRental:${email}`,
    issuer: 'TractorRental',
  });

  const qrCode = secret.otpauth_url ? await QRCode.toDataURL(secret.otpauth_url) : null;

  return {
    secret: secret.base32,
    otpauthUrl: secret.otpauth_url,
    qrCode,
  };
};

export const verifyMfaToken = (secret, token) => {
  if (!secret || !token) {
    return false;
  }

  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token: String(token).trim(),
    window: 1,
  });
};

export const generateBackupCodes = (count = 6) => {
  return Array.from({ length: count }, () => {
    const value = Math.floor(100000 + Math.random() * 900000);
    return String(value);
  });
};
