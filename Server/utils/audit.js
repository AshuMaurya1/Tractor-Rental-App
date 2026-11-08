import AuditLog from '../models/AuditLog.js';

export const logSecurityEvent = async ({ action, userId = null, email = '', success = false, details = {}, ipAddress = '', userAgent = '' }) => {
  try {
    await AuditLog.create({
      action,
      userId,
      email,
      success,
      details,
      ipAddress,
      userAgent,
    });
  } catch (error) {
    // never surface audit failures to clients; audit logging is safety instrumentation
  }
};
