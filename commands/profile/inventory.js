const { getPlayer } = require('../../data/database');
const { inventoryEmbed, baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'inventory',
  aliases: ['inv', 'bag', 'tas'],
  description: 'Lihat inventory kamu.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    const embed = inventoryEmbed(player, message.author.username);
    return message.channel.send({ embeds: [embed] });
  }
};
