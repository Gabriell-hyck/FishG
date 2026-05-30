const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'db');
const PLAYERS_FILE = path.join(DB_DIR, 'players.json');
const BOSS_FILE = path.join(DB_DIR, 'boss.json');
const GUILD_FILE = path.join(DB_DIR, 'guilds.json');

// Ensure database directory and files exist
function initDatabase() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(PLAYERS_FILE)) fs.writeFileSync(PLAYERS_FILE, JSON.stringify({}, null, 2));
  if (!fs.existsSync(BOSS_FILE)) fs.writeFileSync(BOSS_FILE, JSON.stringify({ activeBoss: null, lastSpawn: null }, null, 2));
  if (!fs.existsSync(GUILD_FILE)) fs.writeFileSync(GUILD_FILE, JSON.stringify({}, null, 2));
}

function readJSON(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// ===== PLAYER FUNCTIONS =====
function getAllPlayers() {
  return readJSON(PLAYERS_FILE);
}

function getPlayer(userId) {
  const players = readJSON(PLAYERS_FILE);
  return players[userId] || null;
}

function createPlayer(userId, username) {
  const players = readJSON(PLAYERS_FILE);
  if (players[userId]) return players[userId];

  const newPlayer = {
    userId,
    username,
    coins: 100,
    xp: 0,
    level: 1,
    currentArea: 'sungai',
    currentRod: 'kayu',
    inventory: {
      fish: {},
      items: {},
      bait: {}
    },
    stats: {
      totalFishCaught: 0,
      totalFishSold: 0,
      totalEarned: 0,
      fishByRarity: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 }
    },
    cooldowns: {
      fish: 0,
      daily: 0,
      boss: 0
    },
    unlockedAreas: ['sungai'],
    daily: {
      lastReset: null,
      quests: [],
      completed: []
    },
    createdAt: Date.now()
  };

  players[userId] = newPlayer;
  writeJSON(PLAYERS_FILE, players);
  return newPlayer;
}

function savePlayer(userId, data) {
  const players = readJSON(PLAYERS_FILE);
  players[userId] = { ...players[userId], ...data };
  writeJSON(PLAYERS_FILE, players);
  return players[userId];
}

function updatePlayer(userId, updater) {
  const players = readJSON(PLAYERS_FILE);
  if (!players[userId]) return null;
  players[userId] = updater(players[userId]);
  writeJSON(PLAYERS_FILE, players);
  return players[userId];
}

// ===== BOSS FUNCTIONS =====
function getBossData() {
  return readJSON(BOSS_FILE);
}

function saveBossData(data) {
  writeJSON(BOSS_FILE, data);
}

// ===== GUILD FUNCTIONS =====
function getGuildData(guildId) {
  const guilds = readJSON(GUILD_FILE);
  return guilds[guildId] || { bossChannel: null, logChannel: null };
}

function saveGuildData(guildId, data) {
  const guilds = readJSON(GUILD_FILE);
  guilds[guildId] = { ...(guilds[guildId] || {}), ...data };
  writeJSON(GUILD_FILE, guilds);
}

// ===== LEADERBOARD =====
function getLeaderboard(type = 'coins', limit = 10) {
  const players = readJSON(PLAYERS_FILE);
  const arr = Object.values(players);

  let sorted;
  if (type === 'coins') {
    sorted = arr.sort((a, b) => b.coins - a.coins);
  } else if (type === 'level') {
    sorted = arr.sort((a, b) => b.level !== a.level ? b.level - a.level : b.xp - a.xp);
  } else if (type === 'fish') {
    sorted = arr.sort((a, b) => b.stats.totalFishCaught - a.stats.totalFishCaught);
  }

  return sorted.slice(0, limit);
}

initDatabase();

module.exports = {
  getAllPlayers,
  getPlayer,
  createPlayer,
  savePlayer,
  updatePlayer,
  getBossData,
  saveBossData,
  getGuildData,
  saveGuildData,
  getLeaderboard
};
