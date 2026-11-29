export type SoftphoneSubject = {
  role?: string | null;
  impersonatedBy?: string | null;
  impersonatorRole?: string | null;
} | null | undefined;

/**
 * Admin softphone, including an admin who is impersonating a business.
 * A stale impersonatedBy value in localStorage is not permission.
 * Auth must be finished so a cached profile cannot start telephony.
 */
export function adminSoftphoneAllowed(
  user: SoftphoneSubject,
  initialized: boolean
) {
  if (!initialized || !user) return false;
  if (user.role === "admin") return true;
  return Boolean(user.impersonatedBy) && user.impersonatorRole === "admin";
}

/** Staff softphone is a separate role from a business account. */
export function staffSoftphoneAllowed(
  user: SoftphoneSubject,
  initialized: boolean
) {
  if (!initialized || !user) return false;
  return user.role === "worker" || user.role === "manager";
}
