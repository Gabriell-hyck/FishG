const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { getPlayer, savePlayer } = require('../../data/database');
const { RARITIES } = require('../../data/fishData');
const {
  performFish,
  addXp,
  addFishToInventory,
  useBait,
  getMiniGameCorrectAction,
  generateEventReward
} = require('../../utils/fishingEngine');
const { fishingEmbed, baseEmbed, RARITY_COLORS } = require('../../utils/embedBuilder');
const { formatCooldown, getRemainingCooldown } = require('../../utils/helpers');
const config = require('../../config.json');

// In-memory active fishing sessions (per user)
const activeSessions = new Set();

module.exports = {
  name: 'fish',
  aliases: ['f', 'mancing'],
  description: 'Pergi memancing!',
  cooldown: config.fishCooldown,

  async execute(message, args, client) {
    const userId = message.author.id;
    const username = message.author.username;

    // Check if already fishing
    if (activeSessions.has(userId)) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('⚠️ Sedang Memancing')
          .setDescription('Kamu sudah sedang memancing! Selesaikan sesi sekarang terlebih dahulu.')
        ]
      });
    }

    const player = getPlayer(userId);
    if (!player) return;

    // Check cooldown
    const remaining = getRemainingCooldown(player.cooldowns.fish || 0, config.fishCooldown);
    if (remaining > 0) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444)
          .setTitle('⏰ Cooldown Aktif')
          .setDescription(`Kamu butuh istirahat sebentar!\n\n⏳ Sisa waktu: **${formatCooldown(remaining)}**`)
        ]
      });
    }

    activeSessions.add(userId);

    try {
      // Stage 1: Casting embed
      const castEmbed = fishingEmbed('casting', null, null, username);
      const castMsg = await message.channel.send({ embeds: [castEmbed] });

      // Wait 2-3 seconds before bite
      await sleep(randomBetween(2000, 3500));

      // Stage 2: Fish bite - show buttons
      const correctAction = getMiniGameCorrectAction();
      const biteEmbed = fishingEmbed('bite', null, null, username);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`fish_pull_${userId}`)
          .setLabel('🎣 Tarik!')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`fish_wait_${userId}`)
          .setLabel('⏸️ Tunggu')
          .setStyle(ButtonStyle.Secondary)
      );

      await castMsg.edit({ embeds: [biteEmbed], components: [row] });

      // Collect button response - 10 second timeout
      let userAction = null;
      const collector = castMsg.createMessageComponentCollector({
        componentType: ComponentType.Button,
        filter: i => i.user.id === userId && (i.customId === `fish_pull_${userId}` || i.customId === `fish_wait_${userId}`),
        time: 10000,
        max: 1
      });

      await new Promise((resolve) => {
        collector.on('collect', async (interaction) => {
          userAction = interaction.customId.includes('pull') ? 'pull' : 'wait';
          await interaction.deferUpdate();
          resolve();
        });
        collector.on('end', () => resolve());
      });

      // Disable buttons
      const disabledRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`fish_pull_${userId}`).setLabel('🎣 Tarik!').setStyle(ButtonStyle.Primary).setDisabled(true),
        new ButtonBuilder().setCustomId(`fish_wait_${userId}`).setLabel('⏸️ Tunggu').setStyle(ButtonStyle.Secondary).setDisabled(true)
      );
      await castMsg.edit({ components: [disabledRow] }).catch(() => {});

      // Timeout
      if (!userAction) {
        await castMsg.edit({
          embeds: [fishingEmbed('timeout', null, null, username)],
          components: []
        });

        // Still update cooldown even on timeout
        const freshPlayer = getPlayer(userId);
        freshPlayer.cooldowns.fish = Date.now();
        savePlayer(userId, freshPlayer);
        return;
      }

      // Check if correct
      const isCorrect = userAction === correctAction;

      if (!isCorrect) {
        await castMsg.edit({
          embeds: [fishingEmbed('escaped', null, null, username)],
          components: []
        });

        const freshPlayer = getPlayer(userId);
        freshPlayer.cooldowns.fish = Date.now();
        savePlayer(userId, freshPlayer);
        return;
      }

      // ✅ Correct! Fish caught!
      const freshPlayer = getPlayer(userId);
      const { fish, rarity, event, area } = performFish(freshPlayer);

      // Use bait if active
      if (freshPlayer.currentBait) {
        useBait(freshPlayer, freshPlayer.currentBait);
      }

      // Add fish to inventory
      addFishToInventory(freshPlayer, fish);

      // Add XP
      const { leveledUp, newLevel, currentXp, xpForNext } = addXp(freshPlayer, fish.xp);

      // Update daily quest progress
      updateDailyProgress(freshPlayer, fish);

      // Update cooldown
      freshPlayer.cooldowns.fish = Date.now();

      // Build result embed
      const rarityData = RARITIES[rarity];
      const catchEmbed = fishingEmbed('caught', fish, null, username);

      // Add level up field if applicable
      if (leveledUp) {
        catchEmbed.addFields({
          name: '🎉 LEVEL UP!',
          value: `Selamat! Kamu naik ke **Level ${newLevel}**!`,
          inline: false
        });
      }

      await castMsg.edit({ embeds: [catchEmbed], components: [] });

      // Handle random event
      if (event) {
        await sleep(1000);
        const reward = generateEventReward(event);
        freshPlayer.coins += reward.coins;
        addXp(freshPlayer, reward.xp);

        const eventEmbed = baseEmbed(0xFFD700)
          .setTitle(`${event.emoji} ${event.name}`)
          .setDescription(`Luar biasa! Kamu mendapatkan kejadian langka!\n\n💰 +**${reward.coins.toLocaleString()}** 🪙\n⭐ +**${reward.xp}** XP`);

        await message.channel.send({ embeds: [eventEmbed] });
      }

      savePlayer(userId, freshPlayer);

    } finally {
      activeSessions.delete(userId);
    }
  }
};

function updateDailyProgress(player, fish) {
  if (!player.daily || !player.daily.quests) return;
  if (!player.daily.progress) player.daily.progress = {};

  for (const quest of player.daily.quests) {
    if (player.daily.completed.includes(quest.id)) continue;

    let progress = player.daily.progress[quest.id] || 0;

    if (quest.type === 'catch') {
      progress++;
    } else if (quest.type === 'catch_rare') {
      const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
      if (rarityOrder.indexOf(fish.rarity) >= rarityOrder.indexOf('rare')) progress++;
    } else if (quest.type === 'catch_epic') {
      const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
      if (rarityOrder.indexOf(fish.rarity) >= rarityOrder.indexOf('epic')) progress++;
    } else if (quest.type === 'catch_legendary') {
      const rarityOrder = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
      if (rarityOrder.indexOf(fish.rarity) >= rarityOrder.indexOf('legendary')) progress++;
    }

    player.daily.progress[quest.id] = progress;

    if (progress >= quest.target && !player.daily.completed.includes(quest.id)) {
      player.daily.completed.push(quest.id);
      player.coins += quest.reward.coins;
      player.xp += quest.reward.xp;
    }
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
