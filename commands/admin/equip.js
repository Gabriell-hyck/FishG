const { getPlayer, savePlayer } = require('../../data/database');
const { RODS, BAITS } = require('../../data/fishData');
const { baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'equip',
  aliases: ['pasang', 'use'],
  description: 'Pasang pancing atau umpan.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    if (!args[0] || !args[1]) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❓ Cara Penggunaan')
          .setDescription('`gaby!equip rod <nama>` — Pasang pancing\n`gaby!equip bait <nama>` — Aktifkan umpan\n`gaby!equip bait off` — Matikan umpan')
        ]
      });
    }

    const type = args[0].toLowerCase();
    const name = args.slice(1).join('_').toLowerCase();

    if (type === 'rod' || type === 'pancing') {
      const rod = RODS[name] || Object.values(RODS).find(r => r.name.toLowerCase().includes(args.slice(1).join(' ').toLowerCase()));
      if (!rod) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444).setTitle('❌ Pancing Tidak Ditemukan').setDescription(`Pancing \`${args.slice(1).join(' ')}\` tidak ada.`)]
        });
      }

      // Check if owned (kayu is always available, others need to be bought)
      if (rod.id !== 'kayu' && player.currentRod !== rod.id) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444).setTitle('❌ Belum Dibeli').setDescription(`Kamu belum membeli ${rod.emoji} **${rod.name}**.\nGunakan \`gaby!buy rod ${rod.id}\` terlebih dahulu.`)]
        });
      }

      player.currentRod = rod.id;
      savePlayer(message.author.id, player);

      return message.channel.send({
        embeds: [baseEmbed(0x00CC44)
          .setTitle('✅ Pancing Dipasang!')
          .setDescription(`${rod.emoji} **${rod.name}** sekarang aktif!`)
        ]
      });
    }

    if (type === 'bait' || type === 'umpan') {
      if (name === 'off' || name === 'none' || name === 'tidak') {
        player.currentBait = null;
        savePlayer(message.author.id, player);
        return message.channel.send({
          embeds: [baseEmbed(0x00CC44).setTitle('✅ Umpan Dinonaktifkan').setDescription('Kamu sekarang memancing tanpa umpan.')]
        });
      }

      const bait = player.inventory.bait?.[name] ||
        Object.entries(player.inventory.bait || {}).find(([, b]) => b.name.toLowerCase().includes(args.slice(1).join(' ').toLowerCase()))?.[1];

      if (!bait || bait.count <= 0) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444).setTitle('❌ Umpan Tidak Ada').setDescription(`Kamu tidak memiliki umpan \`${args.slice(1).join(' ')}\`.\nGunakan \`gaby!buy bait <nama>\` untuk membeli.`)]
        });
      }

      player.currentBait = bait.id;
      savePlayer(message.author.id, player);

      return message.channel.send({
        embeds: [baseEmbed(0x00CC44)
          .setTitle('✅ Umpan Diaktifkan!')
          .setDescription(`${bait.emoji} **${bait.name}** sekarang aktif! (Sisa: ${bait.count})`)
        ]
      });
    }
  }
};
