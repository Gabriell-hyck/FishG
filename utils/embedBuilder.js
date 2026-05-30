const { EmbedBuilder } = require('discord.js');
const { RARITIES, AREAS, RODS } = require('../data/fishData');
const config = require('../config.json');

const RARITY_COLORS = {
  common: 0xAAAAAA,
  uncommon: 0x55FF55,
  rare: 0x5555FF,
  epic: 0xAA00AA,
  legendary: 0xFFAA00,
  mythic: 0xFF0000
};

function baseEmbed(color = config.embedColor) {
  return new EmbedBuilder()
    .setColor(color)
    .setTimestamp()
    .setFooter({ text: '🎣 Gaby Fishing' });
}

function profileEmbed(player, username) {
  const areaData = AREAS[player.currentArea] || AREAS.sungai;
  const rodData = RODS[player.currentRod] || RODS.kayu;
  const xpForNext = 100 * player.level;
  const { calculateLevel } = require('./fishingEngine');
  const lvlInfo = calculateLevel(player.xp);
  const progressBars = buildProgressBar(lvlInfo.currentXp, lvlInfo.xpForNext, 15);

  return baseEmbed(0x00BFFF)
    .setTitle(`🎣 Profil Pemancing — ${username}`)
    .setThumbnail(`https://cdn.discordapp.com/embed/avatars/0.png`)
    .addFields(
      { name: '📊 Level & XP', value: `Level **${player.level}**\n${progressBars} ${lvlInfo.currentXp}/${lvlInfo.xpForNext} XP`, inline: false },
      { name: '💰 Koin', value: `**${player.coins.toLocaleString()}** 🪙`, inline: true },
      { name: '🌍 Area', value: `${areaData.emoji} **${areaData.name}**`, inline: true },
      { name: '🎣 Pancing', value: `${rodData.emoji} **${rodData.name}**`, inline: true },
      { name: '📈 Statistik', value: [
        `🐟 Total Tangkapan: **${player.stats.totalFishCaught}**`,
        `💸 Total Terjual: **${player.stats.totalFishSold}**`,
        `💵 Total Pendapatan: **${player.stats.totalEarned.toLocaleString()}** 🪙`
      ].join('\n'), inline: false },
      { name: '🏆 Ikan by Rarity', value: Object.entries(player.stats.fishByRarity)
        .map(([r, c]) => `${RARITIES[r].emoji} ${RARITIES[r].name}: **${c}**`)
        .join(' | '), inline: false }
    );
}

function fishingEmbed(stage, fish = null, event = null, username = '') {
  if (stage === 'casting') {
    return baseEmbed(0x4169E1)
      .setTitle('🎣 Memancing...')
      .setDescription(`**${username}** melempar kail ke dalam air...\n\n🌊 *Menunggu ikan mendekat...*`)
      .addFields({ name: '⏳ Status', value: 'Kail sudah di dalam air...', inline: false });
  }

  if (stage === 'bite') {
    return baseEmbed(0xFF6600)
      .setTitle('❗ Ada Ikan Menyambar!')
      .setDescription(`**${username}** merasa ada tarikan kuat!\n\n⚡ **Pilih tindakanmu dalam 10 detik!**`)
      .addFields(
        { name: '🎮 Mini Game', value: '🔵 **Tarik** — Langsung tarik pancingmu!\n⏸️ **Tunggu** — Biarkan ikan lelah dulu!', inline: false }
      );
  }

  if (stage === 'caught' && fish) {
    const rarityData = RARITIES[fish.rarity];
    return new EmbedBuilder()
      .setColor(RARITY_COLORS[fish.rarity] || 0x00BFFF)
      .setTitle(`${fish.emoji} Ikan Tertangkap!`)
      .setDescription(`**${username}** berhasil menangkap ikan!\n\n${rarityData.emoji} **${rarityData.name.toUpperCase()}**`)
      .addFields(
        { name: '🐟 Nama Ikan', value: `**${fish.name}**`, inline: true },
        { name: '💰 Harga Jual', value: `**${fish.price}** 🪙`, inline: true },
        { name: '⭐ XP Didapat', value: `**+${fish.xp}** XP`, inline: true },
        { name: '📖 Deskripsi', value: fish.description, inline: false }
      )
      .setTimestamp()
      .setFooter({ text: '🎣 Gaby Fishing' });
  }

  if (stage === 'escaped') {
    return baseEmbed(0x888888)
      .setTitle('😢 Ikan Kabur!')
      .setDescription(`**${username}** terlambat bereaksi!\nIkan berhasil meloloskan diri...`)
      .addFields({ name: '💡 Tips', value: 'Perhatikan tombol dengan seksama! Waktu reaksimu penting!', inline: false });
  }

  if (stage === 'timeout') {
    return baseEmbed(0x888888)
      .setTitle('⏰ Waktu Habis!')
      .setDescription(`**${username}** tidak memberikan respons!\nIkan kabur begitu saja...`);
  }

  if (stage === 'event' && event) {
    return baseEmbed(0xFFD700)
      .setTitle(`${event.emoji} ${event.name}`)
      .setDescription(`Wow! Sebuah kejadian langka terjadi saat **${username}** memancing!`);
  }

  return baseEmbed();
}

function inventoryEmbed(player, username) {
  const fishEntries = Object.values(player.inventory.fish);
  const baitEntries = Object.entries(player.inventory.bait || {});

  let fishText = fishEntries.length === 0
    ? '*Tidak ada ikan*'
    : fishEntries.slice(0, 15).map(f => {
        const rarity = RARITIES[f.rarity];
        return `${rarity.emoji} **${f.name}** x${f.count} — ${f.price * f.count} 🪙`;
      }).join('\n');

  if (fishEntries.length > 15) fishText += `\n*...dan ${fishEntries.length - 15} jenis lainnya*`;

  let baitText = baitEntries.length === 0
    ? '*Tidak ada umpan*'
    : baitEntries.map(([id, b]) => `${b.emoji || '🪱'} **${b.name}** x${b.count}`).join('\n');

  const rodData = RODS[player.currentRod] || RODS.kayu;
  const totalFishValue = fishEntries.reduce((sum, f) => sum + (f.price * f.count), 0);

  return baseEmbed(0x00CC88)
    .setTitle(`🎒 Inventory — ${username}`)
    .addFields(
      { name: `🐟 Ikan (${fishEntries.length} jenis)`, value: fishText, inline: false },
      { name: '🪱 Umpan', value: baitText, inline: true },
      { name: '🎣 Pancing Aktif', value: `${rodData.emoji} **${rodData.name}**`, inline: true },
      { name: '💰 Nilai Total Ikan', value: `**${totalFishValue.toLocaleString()}** 🪙`, inline: true }
    );
}

function shopEmbed(category = 'rods') {
  const { RODS, BAITS } = require('../data/fishData');
  let embed = baseEmbed(0xFFD700).setTitle('🏪 Toko Pancing');

  if (category === 'rods') {
    embed.setDescription('**🎣 Daftar Pancing**\nGunakan `gaby!buy rod <nama>` untuk membeli.');
    embed.addFields(Object.values(RODS).filter(r => r.price > 0).map(r => ({
      name: `${r.emoji} ${r.name} — ${r.price.toLocaleString()} 🪙 (Lv.${r.minLevel}+)`,
      value: r.description,
      inline: false
    })));
  } else if (category === 'baits') {
    embed.setDescription('**🪱 Daftar Umpan**\nGunakan `gaby!buy bait <nama>` untuk membeli.');
    embed.addFields(Object.values(BAITS).map(b => ({
      name: `${b.emoji} ${b.name} — ${b.price} 🪙`,
      value: b.description,
      inline: false
    })));
  }

  return embed;
}

function areaEmbed(player) {
  const areas = Object.values(AREAS);
  const embed = baseEmbed(0x1E90FF).setTitle('🗺️ Daftar Area Memancing');

  let desc = '';
  for (const area of areas) {
    const isUnlocked = player.unlockedAreas.includes(area.id);
    const isCurrent = player.currentArea === area.id;
    const canAccess = player.level >= area.minLevel;
    const status = isCurrent ? '✅ **[CURRENT]**' : isUnlocked ? '🔓 Dibuka' : canAccess ? `🔒 Perlu ${area.unlockCost.toLocaleString()} 🪙` : `❌ Level ${area.minLevel}+`;
    desc += `${area.emoji} **${area.name}** ${status}\n${area.description}\n*Min Level: ${area.minLevel}*\n\n`;
  }

  embed.setDescription(desc);
  return embed;
}

function leaderboardEmbed(players, type) {
  const titles = { coins: '💰 Koin Terbanyak', level: '⭐ Level Tertinggi', fish: '🐟 Ikan Terbanyak' };
  const embed = baseEmbed(0xFFD700).setTitle(`🏆 Leaderboard — ${titles[type]}`);

  const medals = ['🥇', '🥈', '🥉'];
  let desc = '';

  players.forEach((p, i) => {
    const medal = medals[i] || `**${i + 1}.**`;
    let value = '';
    if (type === 'coins') value = `${p.coins.toLocaleString()} 🪙`;
    else if (type === 'level') value = `Level ${p.level} (${p.xp} XP)`;
    else if (type === 'fish') value = `${p.stats.totalFishCaught} ikan`;
    desc += `${medal} **${p.username}** — ${value}\n`;
  });

  embed.setDescription(desc || '*Belum ada data*');
  return embed;
}

function questEmbed(player) {
  const embed = baseEmbed(0xFF8C00).setTitle('📋 Quest Harian');

  if (!player.daily.quests || player.daily.quests.length === 0) {
    embed.setDescription('Belum ada quest. Gunakan `gaby!daily` untuk mengambil quest!');
    return embed;
  }

  let desc = '';
  player.daily.quests.forEach((q, i) => {
    const isDone = player.daily.completed.includes(q.id);
    const progress = player.daily.progress?.[q.id] || 0;
    const bar = buildProgressBar(progress, q.target, 10);
    const status = isDone ? '✅' : '⏳';
    desc += `${status} **${q.description}**\n${bar} ${progress}/${q.target}\n💰 ${q.reward.coins} 🪙 + ⭐ ${q.reward.xp} XP\n\n`;
  });

  embed.setDescription(desc);
  return embed;
}

function bossEmbed(bossData, bossInfo) {
  const hpPercent = (bossData.hp / bossInfo.maxHp) * 100;
  const hpBar = buildProgressBar(bossData.hp, bossInfo.maxHp, 20);

  return new EmbedBuilder()
    .setColor(0xFF0000)
    .setTitle(`⚔️ Boss: ${bossInfo.emoji} ${bossInfo.name}`)
    .setDescription(bossInfo.description)
    .addFields(
      { name: '❤️ HP Boss', value: `${hpBar} **${bossData.hp.toLocaleString()}/${bossInfo.maxHp.toLocaleString()}** (${hpPercent.toFixed(1)}%)`, inline: false },
      { name: '👥 Peserta', value: `**${Object.keys(bossData.participants || {}).length}** pemancing`, inline: true },
      { name: '🏆 Bonus Reward', value: `${bossInfo.bonusReward.coins.toLocaleString()} 🪙 + ${bossInfo.bonusReward.xp} XP`, inline: true }
    )
    .setTimestamp()
    .setFooter({ text: '🎣 Gaby Fishing • Gunakan gaby!boss attack untuk menyerang!' });
}

function buildProgressBar(current, max, length = 20) {
  const filled = Math.round((current / max) * length);
  const empty = length - filled;
  return '█'.repeat(Math.max(0, filled)) + '░'.repeat(Math.max(0, empty));
}

module.exports = {
  baseEmbed,
  profileEmbed,
  fishingEmbed,
  inventoryEmbed,
  shopEmbed,
  areaEmbed,
  leaderboardEmbed,
  questEmbed,
  bossEmbed,
  buildProgressBar,
  RARITY_COLORS
};
