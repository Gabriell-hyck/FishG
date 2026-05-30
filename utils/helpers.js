/**
 * Format milliseconds into human-readable cooldown string
 */
function formatCooldown(ms) {
  const seconds = Math.ceil(ms / 1000);
  if (seconds < 60) return `${seconds} detik`;
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes < 60) return secs > 0 ? `${minutes} menit ${secs} detik` : `${minutes} menit`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours} jam ${mins} menit` : `${hours} jam`;
}

/**
 * Check if a cooldown has expired
 */
function isCooldownOver(timestamp, cooldownMs) {
  return Date.now() - timestamp >= cooldownMs;
}

/**
 * Get remaining cooldown in ms
 */
function getRemainingCooldown(timestamp, cooldownMs) {
  const remaining = cooldownMs - (Date.now() - timestamp);
  return Math.max(0, remaining);
}

/**
 * Get start of today (midnight) for daily quest reset
 */
function getTodayMidnight() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

/**
 * Check if daily quests need reset
 */
function needsDailyReset(lastReset) {
  if (!lastReset) return true;
  return lastReset < getTodayMidnight();
}

/**
 * Generate random integer between min and max (inclusive)
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Capitalize first letter of string
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Find fish by partial name (case insensitive)
 */
function findFishByName(name, fishInventory) {
  const lower = name.toLowerCase();
  const entries = Object.entries(fishInventory);
  const exact = entries.find(([, f]) => f.name.toLowerCase() === lower);
  if (exact) return exact;
  const partial = entries.find(([, f]) => f.name.toLowerCase().includes(lower));
  return partial || null;
}

/**
 * Find fish from all FISH data by name
 */
function findFishDataByName(name) {
  const { FISH } = require('../data/fishData');
  const lower = name.toLowerCase();
  const exact = Object.values(FISH).find(f => f.name.toLowerCase() === lower);
  if (exact) return exact;
  return Object.values(FISH).find(f => f.name.toLowerCase().includes(lower)) || null;
}

/**
 * Chunk array into pieces
 */
function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

module.exports = {
  formatCooldown,
  isCooldownOver,
  getRemainingCooldown,
  getTodayMidnight,
  needsDailyReset,
  randomInt,
  capitalize,
  findFishByName,
  findFishDataByName,
  chunkArray
};
