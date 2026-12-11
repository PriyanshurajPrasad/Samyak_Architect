import Admin from '../models/Admin.js';

const ALLOWED_BOOTSTRAP_ROLES = new Set(['admin', 'super_admin']);

/**
 * Safely and idempotently ensure the configured initial administrator account exists.
 * Never overwrites an existing password or creates duplicate accounts.
 * Never logs credentials or sensitive hashes.
 */
export const ensureInitialAdmin = async ({
  name = process.env.ADMIN_NAME || 'SAMYAK Administrator',
  email = process.env.ADMIN_EMAIL,
  password = process.env.ADMIN_PASSWORD,
  role = process.env.ADMIN_ROLE || 'admin',
  logger = console,
} = {}) => {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const trimmedName = typeof name === 'string' && name.trim() ? name.trim() : 'SAMYAK Administrator';
  const resolvedRole = ALLOWED_BOOTSTRAP_ROLES.has(role) ? role : 'admin';

  if (!normalizedEmail || !password) {
    return {
      skipped: true,
      created: false,
      reason: 'Initial admin environment variables are not configured.',
    };
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const existing = await Admin.findOne({ email: normalizedEmail });
  if (existing) {
    logger?.info?.(
      `[BOOTSTRAP] Administrator account verified (${existing.email}, role: ${existing.role}, active: ${existing.isActive}).`
    );
    return {
      skipped: false,
      created: false,
      adminId: existing._id,
      email: existing.email,
      role: existing.role,
    };
  }

  const passwordHash = await Admin.hashPassword(password);
  const created = await Admin.create({
    name: trimmedName,
    email: normalizedEmail,
    passwordHash,
    role: resolvedRole,
    status: 'active',
    isActive: true,
    isVerified: true,
  });

  logger?.info?.(
    `[BOOTSTRAP] Initial administrator created (${created.email}, role: ${created.role}).`
  );

  return {
    skipped: false,
    created: true,
    adminId: created._id,
    email: created.email,
    role: created.role,
  };
};

export default ensureInitialAdmin;
