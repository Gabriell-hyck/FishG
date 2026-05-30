const { getPlayer, savePlayer } = require('../../data/database');
const { RODS, BAITS } = require('../../data/fishData');
const { baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'buy',
  aliases: ['beli'],
  description: 'Beli item dari toko.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    if (!args[0] || !args[1]) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❓ Cara Penggunaan')
          .setDescription('`gaby!buy rod <nama_pancing>`\n`gaby!buy bait <nama_umpan>`\n\nContoh:\n`gaby!buy rod besi`\n`gaby!buy bait udang`')
        ]
      });
    }

    const type = args[0].toLowerCase();
    const itemName = args.slice(1).join('_').toLowerCase().replace(/ /g, '_');

    if (type === 'rod' || type === 'pancing') {
      // Find rod by id or partial name
      let rod = RODS[itemName];
      if (!rod) {
        rod = Object.values(RODS).find(r =>
          r.name.toLowerCase().includes(args.slice(1).join(' ').toLowerCase())
        );
      }

      if (!rod) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Pancing Tidak Ditemukan')
            .setDescription(`Pancing \`${args.slice(1).join(' ')}\` tidak ditemukan di toko.\nGunakan \`gaby!shop\` untuk melihat daftar.`)
          ]
        });
      }

      if (rod.price === 0) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF6600)
            .setTitle('⚠️ Pancing Gratis')
            .setDescription(`${rod.emoji} **${rod.name}** sudah kamu miliki dari awal!\nGunakan \`gaby!equip rod ${rod.id}\` untuk menggunakannya.`)
          ]
        });
      }

      if (player.level < rod.minLevel) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Level Kurang')
            .setDescription(`${rod.emoji} **${rod.name}** membutuhkan **Level ${rod.minLevel}**!\nLevel kamu: **Level ${player.level}**`)
          ]
        });
      }

      if (player.coins < rod.price) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Koin Tidak Cukup')
            .setDescription(`${rod.emoji} **${rod.name}** seharga **${rod.price.toLocaleString()} 🪙**\nKoin kamu: **${player.coins.toLocaleString()} 🪙**`)
          ]
        });
      }

      player.coins -= rod.price;
      player.currentRod = rod.id;
      savePlayer(message.author.id, player);

      return message.channel.send({
        embeds: [baseEmbed(0x00CC44)
          .setTitle('✅ Pancing Dibeli!')
          .setDescription(`${rod.emoji} **${rod.name}** telah dibeli dan dipasang!\n\n💰 Sisa koin: **${player.coins.toLocaleString()} 🪙**`)
          .addFields({ name: '📝 Deskripsi', value: rod.description, inline: false })
        ]
      });

    } else if (type === 'bait' || type === 'umpan') {
      let bait = BAITS[itemName];
      if (!bait) {
        bait = Object.values(BAITS).find(b =>
          b.name.toLowerCase().includes(args.slice(1).join(' ').toLowerCase())
        );
      }

      if (!bait) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Umpan Tidak Ditemukan')
            .setDescription(`Umpan \`${args.slice(1).join(' ')}\` tidak ditemukan.\nGunakan \`gaby!shop bait\` untuk melihat daftar.`)
          ]
        });
      }

      const quantity = 10; // Buy 10 at a time
      const totalCost = bait.price * quantity;

      if (player.coins < bait.price) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Koin Tidak Cukup')
            .setDescription(`${bait.emoji} **${bait.name}** seharga **${bait.price} 🪙/buah**\nKoin kamu: **${player.coins.toLocaleString()} 🪙**`)
          ]
        });
      }

      // Buy up to as many as player can afford
      const canBuy = Math.min(quantity, Math.floor(player.coins / bait.price));
      const cost = bait.price * canBuy;

      player.coins -= cost;
      if (!player.inventory.bait) player.inventory.bait = {};
      if (!player.inventory.bait[bait.id]) {
        player.inventory.bait[bait.id] = { ...bait, count: 0 };
      }
      player.inventory.bait[bait.id].count += canBuy;
      player.currentBait = bait.id;
      savePlayer(message.author.id, player);

      return message.channel.send({
        embeds: [baseEmbed(0x00CC44)
          .setTitle('✅ Umpan Dibeli!')
          .setDescription(`${bait.emoji} **${bait.name}** x**${canBuy}** dibeli!\nUmpan aktif diset ke ${bait.name}.\n\n💰 Sisa koin: **${player.coins.toLocaleString()} 🪙**`)
        ]
      });
    } else {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❓ Kategori Tidak Valid')
          .setDescription('Gunakan `gaby!buy rod <nama>` atau `gaby!buy bait <nama>`')
        ]
      });
    }
  }
};
