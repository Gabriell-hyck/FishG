const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { getPlayer, savePlayer, getBossData, saveBossData } = require('../../data/database');
const { BOSSES } = require('../../data/fishData');
const { bossEmbed, baseEmbed } = require('../../utils/embedBuilder');
const { addXp } = require('../../utils/fishingEngine');
const { randomInt, formatCooldown, getRemainingCooldown } = require('../../utils/helpers');

module.exports = {
  name: 'boss',
  aliases: ['raid'],
  description: 'Lawan boss laut bersama pemancing lain!',

  async execute(message, args, client) {
    const userId = message.author.id;
    const player = getPlayer(userId);
    if (!player) return;

    const subcommand = args[0]?.toLowerCase();

    // Show boss status
    if (!subcommand || subcommand === 'status') {
      const bossData = getBossData();

      if (!bossData.activeBoss) {
        return message.channel.send({
          embeds: [baseEmbed(0x888888)
            .setTitle('😴 Tidak Ada Boss Aktif')
            .setDescription('Saat ini tidak ada boss yang muncul.\n\nGunakan `gaby!boss spawn` untuk memunculkan boss!\n*(Butuh biaya 500 🪙)*')
          ]
        });
      }

      const bossInfo = BOSSES[bossData.activeBoss.id];
      const embed = bossEmbed(bossData.activeBoss, bossInfo);
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`boss_attack_${userId}`)
          .setLabel('⚔️ Serang!')
          .setStyle(ButtonStyle.Danger)
      );

      return message.channel.send({ embeds: [embed], components: [row] });
    }

    // Spawn boss
    if (subcommand === 'spawn') {
      const bossData = getBossData();

      if (bossData.activeBoss) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF6600)
            .setTitle('⚠️ Boss Sudah Aktif')
            .setDescription('Sudah ada boss yang sedang aktif! Kalahkan dulu sebelum memanggil boss baru.')
          ]
        });
      }

      const spawnCost = 500;
      if (player.coins < spawnCost) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Koin Tidak Cukup')
            .setDescription(`Memunculkan boss membutuhkan **${spawnCost} 🪙**\nKoin kamu: **${player.coins.toLocaleString()} 🪙**`)
          ]
        });
      }

      // Pick a random boss based on player level
      const availableBosses = Object.values(BOSSES).filter(b => player.level >= b.minLevel);
      if (availableBosses.length === 0) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Level Terlalu Rendah')
            .setDescription(`Kamu butuh minimal **Level ${BOSSES.kraken.minLevel}** untuk memanggil boss!\nLevel kamu: **Level ${player.level}**`)
          ]
        });
      }

      const selectedBoss = availableBosses[Math.floor(Math.random() * availableBosses.length)];
      player.coins -= spawnCost;
      savePlayer(userId, player);

      const newBossData = {
        activeBoss: {
          id: selectedBoss.id,
          hp: selectedBoss.maxHp,
          maxHp: selectedBoss.maxHp,
          participants: {},
          spawnedBy: userId,
          spawnedAt: Date.now()
        },
        lastSpawn: Date.now()
      };

      saveBossData(newBossData);

      const embed = bossEmbed(newBossData.activeBoss, selectedBoss);
      embed.setDescription(`⚠️ **${message.author.username}** memanggil **${selectedBoss.name}**!\n\nSemua pemancing dapat ikut membantu melawannya!\nGunakan \`gaby!boss attack\` untuk menyerang!`);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`boss_attack_${userId}`)
          .setLabel('⚔️ Serang!')
          .setStyle(ButtonStyle.Danger)
      );

      return message.channel.send({ embeds: [embed], components: [row] });
    }

    // Attack boss
    if (subcommand === 'attack' || subcommand === 'serang') {
      const bossData = getBossData();

      if (!bossData.activeBoss) {
        return message.channel.send({
          embeds: [baseEmbed(0x888888)
            .setTitle('😴 Tidak Ada Boss')
            .setDescription('Tidak ada boss yang aktif saat ini!\nGunakan `gaby!boss spawn` untuk memanggil boss.')
          ]
        });
      }

      // Check attack cooldown (per player)
      const attackCooldown = 30000; // 30 seconds between attacks
      const lastAttack = bossData.activeBoss.participants?.[userId]?.lastAttack || 0;
      const remaining = getRemainingCooldown(lastAttack, attackCooldown);

      if (remaining > 0) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('⏰ Cooldown Serang')
            .setDescription(`Kamu baru saja menyerang! Tunggu **${formatCooldown(remaining)}** lagi.`)
          ]
        });
      }

      const bossInfo = BOSSES[bossData.activeBoss.id];

      // Calculate damage based on player level and rod
      const rodMultiplier = { kayu: 1, besi: 1.3, baja: 1.7, emas: 2.2, diamond: 3.0, mythic: 5.0 };
      const baseDamage = player.level * 15;
      const rodBonus = rodMultiplier[player.currentRod] || 1;
      const damage = Math.floor(baseDamage * rodBonus * (0.8 + Math.random() * 0.4));

      // Apply damage
      if (!bossData.activeBoss.participants) bossData.activeBoss.participants = {};
      if (!bossData.activeBoss.participants[userId]) {
        bossData.activeBoss.participants[userId] = { username: message.author.username, totalDamage: 0, lastAttack: 0 };
      }

      bossData.activeBoss.participants[userId].totalDamage += damage;
      bossData.activeBoss.participants[userId].lastAttack = Date.now();
      bossData.activeBoss.participants[userId].username = message.author.username;
      bossData.activeBoss.hp = Math.max(0, bossData.activeBoss.hp - damage);

      // Check if boss is defeated
      if (bossData.activeBoss.hp <= 0) {
        const participants = bossData.activeBoss.participants;
        const totalDmgAll = Object.values(participants).reduce((s, p) => s + p.totalDamage, 0);

        saveBossData({ activeBoss: null, lastSpawn: bossData.lastSpawn });

        // Calculate rewards for all participants
        let rewardText = '';
        for (const [pid, pData] of Object.entries(participants)) {
          const contribution = pData.totalDamage / totalDmgAll;
          const coinReward = Math.floor(bossInfo.bonusReward.coins * contribution) + Math.floor(pData.totalDamage * bossInfo.rewardPerDmg);
          const xpReward = Math.floor(bossInfo.bonusReward.xp * contribution);

          const pPlayer = getPlayer(pid);
          if (pPlayer) {
            pPlayer.coins += coinReward;
            addXp(pPlayer, xpReward);
            savePlayer(pid, pPlayer);
          }
          rewardText += `👤 **${pData.username}** — ${(contribution * 100).toFixed(1)}% — **+${coinReward.toLocaleString()} 🪙** +**${xpReward} XP**\n`;
        }

        return message.channel.send({
          embeds: [baseEmbed(0xFFD700)
            .setTitle(`🏆 ${bossInfo.emoji} ${bossInfo.name} Dikalahkan!`)
            .setDescription(`Para pemancing berhasil mengalahkan **${bossInfo.name}**!\n\n**Distribusi Reward:**\n${rewardText}`)
          ]
        });
      }

      saveBossData(bossData);

      const embed = bossEmbed(bossData.activeBoss, bossInfo);
      embed.addFields({
        name: `⚔️ ${message.author.username} Menyerang!`,
        value: `Damage: **${damage.toLocaleString()}** 💥\nTotal damage kamu: **${bossData.activeBoss.participants[userId].totalDamage.toLocaleString()}**`,
        inline: false
      });

      return message.channel.send({ embeds: [embed] });
    }

    // Help
    return message.channel.send({
      embeds: [baseEmbed(0x00BFFF)
        .setTitle('⚔️ Sistem Boss')
        .setDescription('Lawan monster laut raksasa bersama pemancing lain!')
        .addFields(
          { name: '📋 Perintah', value: '`gaby!boss` — Status boss aktif\n`gaby!boss spawn` — Panggil boss (500 🪙)\n`gaby!boss attack` — Serang boss aktif', inline: false },
          { name: '🐉 Boss Tersedia', value: Object.values(BOSSES).map(b => `${b.emoji} **${b.name}** — Level ${b.minLevel}+`).join('\n'), inline: false }
        )
      ]
    });
  }
};
