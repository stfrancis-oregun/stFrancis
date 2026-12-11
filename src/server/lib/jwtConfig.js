import crypto from 'crypto';

let runtimeFallbackSecret = null;

export const getJwtSecret = () => {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured) {
    return configured;
  }

  if (!runtimeFallbackSecret) {
    runtimeFallbackSecret = crypto.randomBytes(48).toString('hex');
    console.warn(
      'SECURITY WARNING: JWT_SECRET is not set. Using an ephemeral runtime secret; sessions will reset on restart. Set JWT_SECRET in production!'
    );
  }

  return runtimeFallbackSecret;
};
