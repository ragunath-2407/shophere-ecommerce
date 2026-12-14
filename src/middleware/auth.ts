import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { profiles } from '../db/schema.ts';

export interface ProfileRecord {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  role: string;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profile?: ProfileRecord;
}

const DEFAULT_ADMIN_EMAILS = ['ragunathmlx@gmail.com'];

export function isBootstrapAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envAdmin = process.env['ADMIN_EMAIL']?.trim().toLowerCase();
  if (envAdmin && normalized === envAdmin) return true;
  return DEFAULT_ADMIN_EMAILS.includes(normalized);
}

export async function syncProfileForToken(decoded: DecodedIdToken): Promise<ProfileRecord> {
  const email = decoded.email ?? '';
  const displayName = typeof decoded.name === 'string' ? decoded.name : '';
  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.uid, decoded.uid))
    .limit(1);

  if (existing[0]) {
    const shouldUpgradeAdmin =
      isBootstrapAdminEmail(email) && existing[0].role !== 'admin';
    if (shouldUpgradeAdmin || (email && existing[0].email !== email)) {
      const updated = await db
        .update(profiles)
        .set({
          email: email || existing[0].email,
          role: shouldUpgradeAdmin ? 'admin' : existing[0].role,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, existing[0].id))
        .returning();
      return updated[0];
    }
    return existing[0];
  }

  const initialRole = isBootstrapAdminEmail(email) ? 'admin' : 'customer';
  const inserted = await db
    .insert(profiles)
    .values({
      uid: decoded.uid,
      email: email || `${decoded.uid}@user.local`,
      fullName: displayName,
      role: initialRole,
    })
    .onConflictDoUpdate({
      target: profiles.uid,
      set: {
        email: email || `${decoded.uid}@user.local`,
        updatedAt: new Date(),
      },
    })
    .returning();

  return inserted[0];
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Sign in required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const profile = await syncProfileForToken(decoded);
    if (!profile.isActive) {
      res.status(403).json({ error: 'Account has been deactivated. Contact support.' });
      return;
    }
    req.user = decoded;
    req.profile = profile;
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.profile || req.profile.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required.' });
      return;
    }
    next();
  });
};
