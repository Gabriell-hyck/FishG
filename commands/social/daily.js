const { getPlayer, savePlayer } = require('../../data/database');
const { DAILY_QUESTS } = require('../../data/fishData');
const { questEmbed, baseEmbed } = require('../../utils/embedBuilder');
const { needsDailyReset } = require('../../utils/helpers');

function getRandomQuests(count = 3) {
  const shuffled = [...DAILY_QUESTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

module.exports = {
  name: 'daily',
  aliases: ['quest', 'quests', 'misi'],
  description: 'Lihat dan ambil quest harian.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    // Check if daily reset needed
    if (needsDailyReset(player.daily?.lastReset)) {
      const newQuests = getRandomQuests(3);
      player.daily = {
        lastReset: Date.now(),
        quests: newQuests,
        completed: [],
        progress: {}
      };
      savePlayer(message.author.id, player);

      const embed = baseEmbed(0xFF8C00)
        .setTitle('📋 Quest Harian Baru!')
        .setDescription('Quest harianmu telah direset! Berikut quest hari ini:');

      newQuests.forEach((q, i) => {
        embed.addFields({
          name: `${i + 1}. ${q.description}`,
          value: `Target: **${q.target}** | Reward: **${q.reward.coins} 🪙** + **${q.reward.xp} XP**`,
          inline: false
        });
      });

      embed.addFields({
        name: '⏰ Reset Berikutnya',
        value: 'Quest akan reset setiap hari pada tengah malam.',
        inline: false
      });

      return message.channel.send({ embeds: [embed] });
    }

    // Show current quests
    const embed = questEmbed(player);

    // Calculate time until reset
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 0);
    const msUntilReset = tomorrow - now;
    const hoursLeft = Math.floor(msUntilReset / 3600000);
    const minsLeft = Math.floor((msUntilReset % 3600000) / 60000);

    embed.addFields({
      name: '⏰ Reset Dalam',
      value: `${hoursLeft} jam ${minsLeft} menit`,
      inline: true
    });

    const completedCount = player.daily.completed.length;
    const totalQuests = player.daily.quests.length;
    embed.addFields({
      name: '✅ Progress',
      value: `${completedCount}/${totalQuests} quest selesai`,
      inline: true
    });

    return message.channel.send({ embeds: [embed] });
  }
};
