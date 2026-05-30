const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');
const { getPlayer } = require('../../data/database');
const { shopEmbed, baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'shop',
  aliases: ['toko', 'store'],
  description: 'Lihat toko pancing dan umpan.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    const category = args[0]?.toLowerCase() || 'rods';

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`shop_rods_${message.author.id}`)
        .setLabel('🎣 Pancing')
        .setStyle(category === 'rods' ? ButtonStyle.Primary : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`shop_baits_${message.author.id}`)
        .setLabel('🪱 Umpan')
        .setStyle(category === 'baits' ? ButtonStyle.Primary : ButtonStyle.Secondary)
    );

    const embed = shopEmbed(category);
    embed.addFields({
      name: '💡 Cara Beli',
      value: '`gaby!buy rod <nama>` — Beli pancing\n`gaby!buy bait <nama>` — Beli umpan\nContoh: `gaby!buy rod besi` atau `gaby!buy bait udang`',
      inline: false
    });
    embed.addFields({ name: '💰 Koin Kamu', value: `**${player.coins.toLocaleString()}** 🪙`, inline: true });

    const shopMsg = await message.channel.send({ embeds: [embed], components: [row] });

    const collector = shopMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      filter: i => i.user.id === message.author.id,
      time: 60000
    });

    collector.on('collect', async (interaction) => {
      const newCategory = interaction.customId.includes('rods') ? 'rods' : 'baits';
      const newEmbed = shopEmbed(newCategory);
      const freshPlayer = getPlayer(message.author.id);
      newEmbed.addFields({
        name: '💡 Cara Beli',
        value: '`gaby!buy rod <nama>` — Beli pancing\n`gaby!buy bait <nama>` — Beli umpan',
        inline: false
      });
      newEmbed.addFields({ name: '💰 Koin Kamu', value: `**${(freshPlayer?.coins || 0).toLocaleString()}** 🪙`, inline: true });

      const newRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`shop_rods_${message.author.id}`)
          .setLabel('🎣 Pancing')
          .setStyle(newCategory === 'rods' ? ButtonStyle.Primary : ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`shop_baits_${message.author.id}`)
          .setLabel('🪱 Umpan')
          .setStyle(newCategory === 'baits' ? ButtonStyle.Primary : ButtonStyle.Secondary)
      );

      await interaction.update({ embeds: [newEmbed], components: [newRow] });
    });

    collector.on('end', () => {
      shopMsg.edit({ components: [] }).catch(() => {});
    });
  }
};
