// Game unlocks at this local date/time (month is 0-based: 11 = December).
export const RELEASE_DATE = new Date(2026, 11, 14, 0, 0, 0);
// Set to false while developing to skip the countdown.
export const ENABLE_DATE_LOCK = true;
export const isReleased = () => !ENABLE_DATE_LOCK || Date.now() >= RELEASE_DATE.getTime();
