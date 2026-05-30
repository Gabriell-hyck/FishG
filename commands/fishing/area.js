const { getPlayer, savePlayer } = require('../../data/database');
const { AREAS } = require('../../data/fishData');
const { areaEmbed, baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'area',
  aliases: ['areas', 'lokasi'],
  description: 'Lihat semua area memancing.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    const embed = areaEmbed(player);
    embed.addFields({
      name: '💡 Cara Pindah Area',
      value: '`gaby!travel <nama_area>` — Pindah ke area baru\nContoh: `gaby!travel danau`',
      inline: false
    });

    return message.channel.send({ embeds: [embed] });
  }
};
