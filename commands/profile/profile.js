const { getPlayer } = require('../../data/database');
const { profileEmbed, baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'profile',
  aliases: ['profil', 'me', 'stats'],
  description: 'Lihat profil pemancing.',

  async execute(message, args, client) {
    let target = message.mentions.users.first() || message.author;
    const player = getPlayer(target.id);

    if (!player) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❌ Profil Tidak Ditemukan')
          .setDescription(target.id === message.author.id
            ? 'Profil kamu belum dibuat. Coba gunakan command lain dulu!'
            : `**${target.username}** belum memiliki profil.`
          )
        ]
      });
    }

    const embed = profileEmbed(player, target.username);
    embed.setThumbnail(target.displayAvatarURL({ dynamic: true, size: 128 }));

    return message.channel.send({ embeds: [embed] });
  }
};
