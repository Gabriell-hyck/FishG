const { RARITIES, FISH, AREAS, RODS, BAITS, EVENTS } = require('../data/fishData');

/**
 * Calculate weighted rarity based on area, rod, and bait bonuses
 */
function calculateRarityWeights(area, rod, bait) {
  const areaData = AREAS[area];
  const rodData = RODS[rod];
  const baitData = bait ? BAITS[bait] : null;

  const weights = {};
  for (const [rarity, data] of Object.entries(RARITIES)) {
    let weight = data.weight;
    // Apply area bonus (multiplier)
    weight *= (areaData.rarityBonus[rarity] || 1);
    // Apply rod bonus (additive percentage)
    if (rodData && rodData.rarityBonus[rarity]) {
      weight += rodData.rarityBonus[rarity];
    }
    // Apply bait bonus (additive percentage)
    if (baitData && baitData.rarityBonus[rarity]) {
      weight += baitData.rarityBonus[rarity];
    }
    weights[rarity] = Math.max(0.01, weight);
  }
  return weights;
}

/**
 * Roll for a rarity based on weights
 */
function rollRarity(weights) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let rand = Math.random() * total;
  for (const [rarity, weight] of Object.entries(weights)) {
    rand -= weight;
    if (rand <= 0) return rarity;
  }
  return 'common';
}

/**
 * Get a random fish from area matching the rolled rarity
 */
function getRandomFish(area, rarity, playerLevel) {
  const areaData = AREAS[area];
  const eligibleFish = areaData.fish
    .map(id => FISH[id])
    .filter(f => f && f.rarity === rarity && f.minLevel <= playerLevel);

  if (eligibleFish.length === 0) {
    // Fallback: get any fish from area that player can catch
    const fallback = areaData.fish
      .map(id => FISH[id])
      .filter(f => f && f.minLevel <= playerLevel);
    if (fallback.length === 0) return FISH['ikan_mas'];
    return fallback[Math.floor(Math.random() * fallback.length)];
  }

  return eligibleFish[Math.floor(Math.random() * eligibleFish.length)];
}

/**
 * Check if a random event triggers
 */
function checkRandomEvent() {
  const roll = Math.random() * 100;
  let cumulative = 0;
  for (const event of EVENTS) {
    cumulative += event.chance;
    if (roll < cumulative) return event;
  }
  return null;
}

/**
 * Calculate XP needed for next level
 */
function xpForNextLevel(level) {
  return 100 * level;
}

/**
 * Calculate level from total XP
 */
function calculateLevel(xp) {
  let level = 1;
  let totalXpUsed = 0;
  while (true) {
    const needed = xpForNextLevel(level);
    if (totalXpUsed + needed > xp) break;
    totalXpUsed += needed;
    level++;
  }
  return { level, currentXp: xp - totalXpUsed, xpForNext: xpForNextLevel(level) };
}

/**
 * Add XP to player and handle level up
 */
function addXp(player, amount) {
  player.xp += amount;
  const { level, currentXp, xpForNext } = calculateLevel(player.xp);
  const leveledUp = level > player.level;
  player.level = level;
  return { leveledUp, newLevel: level, currentXp, xpForNext };
}

/**
 * Add fish to inventory
 */
function addFishToInventory(player, fish) {
  if (!player.inventory.fish[fish.id]) {
    player.inventory.fish[fish.id] = { ...fish, count: 0 };
  }
  player.inventory.fish[fish.id].count++;
  player.stats.totalFishCaught++;
  player.stats.fishByRarity[fish.rarity]++;
  return player;
}

/**
 * Remove bait from inventory (use one charge)
 */
function useBait(player, baitId) {
  if (!player.inventory.bait[baitId]) return false;
  player.inventory.bait[baitId].count--;
  if (player.inventory.bait[baitId].count <= 0) {
    delete player.inventory.bait[baitId];
    player.currentBait = null;
  }
  return true;
}

/**
 * Sell fish and return coins earned
 */
function sellFish(player, fishId, quantity = null) {
  if (!player.inventory.fish[fishId]) return 0;
  const fishInv = player.inventory.fish[fishId];
  const fishData = FISH[fishId];
  if (!fishData) return 0;

  const qty = quantity === null ? fishInv.count : Math.min(quantity, fishInv.count);
  const earned = fishData.price * qty;

  player.inventory.fish[fishId].count -= qty;
  if (player.inventory.fish[fishId].count <= 0) {
    delete player.inventory.fish[fishId];
  }

  player.coins += earned;
  player.stats.totalFishSold += qty;
  player.stats.totalEarned += earned;

  return earned;
}

/**
 * Sell ALL fish in inventory
 */
function sellAllFish(player) {
  let totalEarned = 0;
  let totalSold = 0;
  const soldList = [];

  for (const [fishId, fishInv] of Object.entries(player.inventory.fish)) {
    const fishData = FISH[fishId];
    if (!fishData) continue;
    const earned = fishData.price * fishInv.count;
    soldList.push({ name: fishData.name, count: fishInv.count, earned });
    totalEarned += earned;
    totalSold += fishInv.count;
  }

  player.inventory.fish = {};
  player.coins += totalEarned;
  player.stats.totalFishSold += totalSold;
  player.stats.totalEarned += totalEarned;

  return { totalEarned, totalSold, soldList };
}

/**
 * Perform fishing action - returns result object
 */
function performFish(player) {
  const area = player.currentArea || 'sungai';
  const rod = player.currentRod || 'kayu';
  const bait = player.currentBait || null;

  const weights = calculateRarityWeights(area, rod, bait);
  const rarity = rollRarity(weights);
  const fish = getRandomFish(area, rarity, player.level);
  const event = checkRandomEvent();

  return { fish, rarity, event, area, rod, bait };
}

/**
 * Determine correct button action for mini-game
 */
function getMiniGameCorrectAction() {
  // 60% chance pulling is correct, 40% waiting is correct
  return Math.random() < 0.6 ? 'pull' : 'wait';
}

/**
 * Generate random event reward
 */
function generateEventReward(event) {
  const { coins, xp } = event.reward;
  return {
    coins: Math.floor(Math.random() * (coins[1] - coins[0] + 1)) + coins[0],
    xp: Math.floor(Math.random() * (xp[1] - xp[0] + 1)) + xp[0]
  };
}

module.exports = {
  calculateRarityWeights,
  rollRarity,
  getRandomFish,
  checkRandomEvent,
  xpForNextLevel,
  calculateLevel,
  addXp,
  addFishToInventory,
  useBait,
  sellFish,
  sellAllFish,
  performFish,
  getMiniGameCorrectAction,
  generateEventReward
};
