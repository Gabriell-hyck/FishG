const { getPlayer, savePlayer, getAllPlayers } = require('../../data/database');
const { baseEmbed } = require('../../utils/embedBuilder');
const config = require('../../config.json');

module.exports = {
  name: 'admin',
  aliases: ['adm'],
  description: 'Perintah admin (owner only).',

  async execute(message, args, client) {
    if (message.author.id !== config.ownerId) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444).setTitle('❌ Akses Ditolak').setDescription('Hanya owner bot yang dapat menggunakan perintah ini.')]
      });
    }

    const subcommand = args[0]?.toLowerCase();

    if (!subcommand) {
      return message.channel.send({
        embeds: [baseEmbed(0x888888)
          .setTitle('⚙️ Admin Commands')
          .setDescription([
            '`gaby!admin addcoins @user <jumlah>` — Tambah koin',
            '`gaby!admin addxp @user <jumlah>` — Tambah XP',
            '`gaby!admin setlevel @user <level>` — Set level',
            '`gaby!admin reset @user` — Reset data pemain',
            '`gaby!admin info` — Info bot'
          ].join('\n'))
        ]
      });
    }

    const target = message.mentions.users.first();
    const amount = parseInt(args[2]);

    if (subcommand === 'addcoins') {
      if (!target || isNaN(amount)) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Usage: `gaby!admin addcoins @user <jumlah>`')] });
      const player = getPlayer(target.id);
      if (!player) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Player tidak ditemukan.')] });
      player.coins += amount;
      savePlayer(target.id, player);
      return message.channel.send({ embeds: [baseEmbed(0x00CC44).setDescription(`✅ Berhasil menambah **${amount.toLocaleString()} 🪙** ke **${target.username}**`)] });
    }

    if (subcommand === 'addxp') {
      if (!target || isNaN(amount)) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Usage: `gaby!admin addxp @user <jumlah>`')] });
      const player = getPlayer(target.id);
      if (!player) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Player tidak ditemukan.')] });
      player.xp += amount;
      const { calculateLevel } = require('../../utils/fishingEngine');
      const { level } = calculateLevel(player.xp);
      player.level = level;
      savePlayer(target.id, player);
      return message.channel.send({ embeds: [baseEmbed(0x00CC44).setDescription(`✅ Berhasil menambah **${amount} XP** ke **${target.username}** (Level: ${level})`)] });
    }

    if (subcommand === 'setlevel') {
      if (!target || isNaN(amount) || amount < 1) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Usage: `gaby!admin setlevel @user <level>`')] });
      const player = getPlayer(target.id);
      if (!player) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Player tidak ditemukan.')] });
      // Calculate XP for that level
      let totalXp = 0;
      for (let i = 1; i < amount; i++) totalXp += 100 * i;
      player.level = amount;
      player.xp = totalXp;
      savePlayer(target.id, player);
      return message.channel.send({ embeds: [baseEmbed(0x00CC44).setDescription(`✅ Level **${target.username}** diset ke **Level ${amount}**`)] });
    }

    if (subcommand === 'reset') {
      if (!target) return message.channel.send({ embeds: [baseEmbed(0xFF4444).setDescription('Usage: `gaby!admin reset @user`')] });
      const { createPlayer } = require('../../data/database');
      const newPlayer = {
        userId: target.id,
        username: target.username,
        coins: 100,
        xp: 0,
        level: 1,
        currentArea: 'sungai',
        currentRod: 'kayu',
        currentBait: null,
        inventory: { fish: {}, items: {}, bait: {} },
        stats: { totalFishCaught: 0, totalFishSold: 0, totalEarned: 0, fishByRarity: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, mythic: 0 } },
        cooldowns: { fish: 0, daily: 0, boss: 0 },
        unlockedAreas: ['sungai'],
        daily: { lastReset: null, quests: [], completed: [] },
        createdAt: Date.now()
      };
      savePlayer(target.id, newPlayer);
      return message.channel.send({ embeds: [baseEmbed(0x00CC44).setDescription(`✅ Data **${target.username}** telah direset.`)] });
    }

    if (subcommand === 'info') {
      const allPlayers = getAllPlayers();
      const playerCount = Object.keys(allPlayers).length;
      return message.channel.send({
        embeds: [baseEmbed(0x00BFFF)
          .setTitle('ℹ️ Info Bot')
          .addFields(
            { name: 'Bot', value: client.user?.tag || 'N/A', inline: true },
            { name: 'Total Players', value: `${playerCount}`, inline: true },
            { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
            { name: 'Version', value: config.version, inline: true },
            { name: 'Uptime', value: `${Math.floor(process.uptime() / 60)} menit`, inline: true }
          )
        ]
      });
    }
  }
};
