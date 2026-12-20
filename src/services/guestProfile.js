// Guest Profile Service
// Stores guest identity in localStorage with a 7-day expiry.
// No login required — guests are identified by a random UUID.

const PROFILE_KEY = 'xmas_guest_profile';
const DEVICE_ID_KEY = 'name_draw_device_id';
const EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

/**
 * Returns the persistent per-device ID (one device = one guest account).
 */
export const getOrCreateDeviceId = () => {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
};

/**
 * Returns the current guest profile if it exists and hasn't expired.
 * Returns null if no profile or if it's expired.
 */
export const getGuestProfile = () => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;

    const profile = JSON.parse(raw);
    if (Date.now() > profile.expiresAt) {
      localStorage.removeItem(PROFILE_KEY);
      return null;
    }

    return profile;
  } catch {
    return null;
  }
};

/**
 * Creates and saves a new guest profile.
 * Generates a random UUID as the guest's permanent ID.
 */
export const saveGuestProfile = (name, avatarId) => {
  const existing = getGuestProfile();
  const profile = {
    id: existing?.id || getOrCreateDeviceId(),
    name: name.trim(),
    avatarId,
    createdAt: Date.now(),
    expiresAt: Date.now() + EXPIRY_MS,
  };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  return profile;
};

/**
 * Updates an existing guest profile (keeps same ID and expiry).
 */
export const updateGuestProfile = (name, avatarId) => {
  const existing = getGuestProfile();
  if (!existing) return saveGuestProfile(name, avatarId);

  const updated = { ...existing, name: name.trim(), avatarId };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
  return updated;
};

/**
 * Clears the guest profile from localStorage.
 */
export const clearGuestProfile = () => {
  localStorage.removeItem(PROFILE_KEY);
};

/**
 * Returns how many days remain before the profile expires.
 */
export const getProfileDaysLeft = () => {
  const profile = getGuestProfile();
  if (!profile) return 0;
  const msLeft = profile.expiresAt - Date.now();
  return Math.ceil(msLeft / (24 * 60 * 60 * 1000));
};

/**
 * Detects common in-app WebViews (Facebook Messenger, Instagram, etc.)
 * whose localStorage is isolated from the user's main browser.
 */
export const isInAppBrowser = () => {
  if (typeof navigator === 'undefined') return false;
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|TikTok/i.test(navigator.userAgent || '');
};
