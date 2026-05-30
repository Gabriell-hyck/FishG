const { getPlayer, savePlayer } = require('../../data/database');
const { FISH } = require('../../data/fishData');
const { baseEmbed } = require('../../utils/embedBuilder');
const { sellFish, sellAllFish } = require('../../utils/fishingEngine');
const { findFishByName, findFishDataByName } = require('../../utils/helpers');

module.exports = {
  name: 'sell',
  aliases: ['jual'],
  description: 'Jual ikan ke pasar.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    if (!args[0]) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❓ Cara Penggunaan')
          .setDescription('`gaby!sell all` — Jual semua ikan\n`gaby!sell <nama_ikan>` — Jual ikan tertentu\n`gaby!sell <nama_ikan> <jumlah>` — Jual sejumlah ikan')
        ]
      });
    }

    if (args[0].toLowerCase() === 'all' || args[0].toLowerCase() === 'semua') {
      const fishCount = Object.keys(player.inventory.fish).length;
      if (fishCount === 0) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF6600)
            .setTitle('📦 Inventory Kosong')
            .setDescription('Kamu tidak memiliki ikan untuk dijual!\nGunakan `gaby!fish` untuk memancing.')
          ]
        });
      }

      const { totalEarned, totalSold, soldList } = sellAllFish(player);
      savePlayer(message.author.id, player);

      const topSold = soldList.sort((a, b) => b.earned - a.earned).slice(0, 8);
      const soldDesc = topSold.map(s => `🐟 **${s.name}** x${s.count} — **${s.earned.toLocaleString()}** 🪙`).join('\n');

      return message.channel.send({
        embeds: [baseEmbed(0x00CC44)
          .setTitle('💸 Semua Ikan Terjual!')
          .setDescription(`**${message.author.username}** menjual semua ikan!`)
          .addFields(
            { name: '📋 Yang Terjual', value: soldDesc || '-', inline: false },
            { name: '🐟 Total Ikan', value: `**${totalSold}** ekor`, inline: true },
            { name: '💰 Pendapatan', value: `**+${totalEarned.toLocaleString()}** 🪙`, inline: true },
            { name: '💳 Saldo Sekarang', value: `**${player.coins.toLocaleString()}** 🪙`, inline: true }
          )
        ]
      });
    }

    // Sell specific fish
    const fishNameQuery = args.slice(0, args.length - 1).join(' ') || args[0];
    const quantityArg = parseInt(args[args.length - 1]);
    const quantity = !isNaN(quantityArg) && args.length > 1 ? quantityArg : null;
    const actualName = quantity !== null ? args.slice(0, -1).join(' ') : args.join(' ');

    const found = findFishByName(actualName, player.inventory.fish);
    if (!found) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444)
          .setTitle('❌ Ikan Tidak Ditemukan')
          .setDescription(`Ikan \`${actualName}\` tidak ada di inventorymu.\nGunakan \`gaby!inventory\` untuk melihat daftar ikan.`)
        ]
      });
    }

    const [fishId, fishInv] = found;
    const fishData = FISH[fishId];

    if (quantity !== null && quantity <= 0) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444).setTitle('❌ Jumlah Tidak Valid').setDescription('Jumlah harus lebih dari 0.')]
      });
    }

    const sellQty = quantity !== null ? Math.min(quantity, fishInv.count) : fishInv.count;
    const earned = sellFish(player, fishId, sellQty);
    savePlayer(message.author.id, player);

    // Update daily sell progress
    if (player.daily && player.daily.quests) {
      if (!player.daily.progress) player.daily.progress = {};
      for (const quest of player.daily.quests) {
        if (player.daily.completed.includes(quest.id)) continue;
        if (quest.type === 'sell') {
          player.daily.progress[quest.id] = (player.daily.progress[quest.id] || 0) + sellQty;
          if (player.daily.progress[quest.id] >= quest.target) {
            player.daily.completed.push(quest.id);
            player.coins += quest.reward.coins;
            player.xp += quest.reward.xp;
          }
        } else if (quest.type === 'earn') {
          player.daily.progress[quest.id] = (player.daily.progress[quest.id] || 0) + earned;
          if (player.daily.progress[quest.id] >= quest.target) {
            player.daily.completed.push(quest.id);
            player.coins += quest.reward.coins;
            player.xp += quest.reward.xp;
          }
        }
      }
      savePlayer(message.author.id, player);
    }

    return message.channel.send({
      embeds: [baseEmbed(0x00CC44)
        .setTitle('💸 Ikan Terjual!')
        .addFields(
          { name: '🐟 Ikan', value: `${fishData.emoji} **${fishData.name}** x${sellQty}`, inline: true },
          { name: '💰 Pendapatan', value: `**+${earned.toLocaleString()}** 🪙`, inline: true },
          { name: '💳 Saldo', value: `**${player.coins.toLocaleString()}** 🪙`, inline: true }
        )
      ]
    });
  }
};
