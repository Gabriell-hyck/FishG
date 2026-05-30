const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { getLeaderboard } = require('../../data/database');
const { leaderboardEmbed, baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'leaderboard',
  aliases: ['lb', 'top', 'ranking'],
  description: 'Lihat papan peringkat.',

  async execute(message, args, client) {
    const typeMap = { coins: 'coins', koin: 'coins', money: 'coins', level: 'level', fish: 'fish', ikan: 'fish' };
    let type = typeMap[args[0]?.toLowerCase()] || 'coins';

    const players = getLeaderboard(type, 10);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`lb_coins_${message.author.id}`).setLabel('💰 Koin').setStyle(type === 'coins' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`lb_level_${message.author.id}`).setLabel('⭐ Level').setStyle(type === 'level' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`lb_fish_${message.author.id}`).setLabel('🐟 Ikan').setStyle(type === 'fish' ? ButtonStyle.Primary : ButtonStyle.Secondary)
    );

    const lbMsg = await message.channel.send({
      embeds: [leaderboardEmbed(players, type)],
      components: [row]
    });

    const collector = lbMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      filter: i => i.user.id === message.author.id,
      time: 60000
    });

    collector.on('collect', async (interaction) => {
      const newType = interaction.customId.split('_')[1];
      const newPlayers = getLeaderboard(newType, 10);

      const newRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`lb_coins_${message.author.id}`).setLabel('💰 Koin').setStyle(newType === 'coins' ? ButtonStyle.Primary : ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`lb_level_${message.author.id}`).setLabel('⭐ Level').setStyle(newType === 'level' ? ButtonStyle.Primary : ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`lb_fish_${message.author.id}`).setLabel('🐟 Ikan').setStyle(newType === 'fish' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      );

      await interaction.update({ embeds: [leaderboardEmbed(newPlayers, newType)], components: [newRow] });
    });

    collector.on('end', () => {
      lbMsg.edit({ components: [] }).catch(() => {});
    });
  }
};
