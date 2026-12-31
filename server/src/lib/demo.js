// A demo account is a private copy of the site for one visitor. Its user, session,
// facilities, bookings and reviews all carry `demo_expires_at`, and MongoDB deletes
// them once that time has passed (see ensureIndexes). Real data never has the field.
export const DEMO_HOURS = 24;

/**
 * Hides demo data from everyone but the visitor it was made for. `demo_user` is that
 * visitor's email. Real data doesn't have the field, which MongoDB matches as null.
 */
export const visibleTo = (email = null) => ({ demo_user: { $in: [null, email] } });
