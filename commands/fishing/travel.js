const { getPlayer, savePlayer } = require('../../data/database');
const { AREAS } = require('../../data/fishData');
const { baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'travel',
  aliases: ['go', 'pergi'],
  description: 'Pindah ke area memancing lain.',

  async execute(message, args, client) {
    const player = getPlayer(message.author.id);
    if (!player) return;

    if (!args[0]) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('❓ Cara Penggunaan')
          .setDescription('`gaby!travel <nama_area>`\n\n**Area tersedia:**\n' +
            Object.values(AREAS).map(a => `${a.emoji} \`${a.id}\` — ${a.name}`).join('\n')
          )
        ]
      });
    }

    const targetId = args[0].toLowerCase().replace(/ /g, '_');
    const area = AREAS[targetId];

    if (!area) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444)
          .setTitle('❌ Area Tidak Ditemukan')
          .setDescription(`Area \`${targetId}\` tidak ada.\n\nGunakan \`gaby!area\` untuk melihat daftar area.`)
        ]
      });
    }

    if (player.currentArea === area.id) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF6600)
          .setTitle('⚠️ Sudah di Area Ini')
          .setDescription(`Kamu sudah berada di **${area.emoji} ${area.name}**!`)
        ]
      });
    }

    // Check level requirement
    if (player.level < area.minLevel) {
      return message.channel.send({
        embeds: [baseEmbed(0xFF4444)
          .setTitle('❌ Level Kurang')
          .setDescription(`Area **${area.emoji} ${area.name}** membutuhkan **Level ${area.minLevel}**!\nLevel kamu saat ini: **Level ${player.level}**`)
        ]
      });
    }

    // Check if area is already unlocked
    if (!player.unlockedAreas.includes(area.id)) {
      // Check unlock cost
      if (player.coins < area.unlockCost) {
        return message.channel.send({
          embeds: [baseEmbed(0xFF4444)
            .setTitle('❌ Koin Tidak Cukup')
            .setDescription(`Membuka **${area.emoji} ${area.name}** membutuhkan **${area.unlockCost.toLocaleString()} 🪙**!\nKoin kamu: **${player.coins.toLocaleString()} 🪙**`)
          ]
        });
      }

      // Unlock area
      player.coins -= area.unlockCost;
      player.unlockedAreas.push(area.id);
    }

    player.currentArea = area.id;
    savePlayer(message.author.id, player);

    return message.channel.send({
      embeds: [baseEmbed(0x00CC44)
        .setTitle(`${area.emoji} Berpindah ke ${area.name}!`)
        .setDescription(`**${message.author.username}** kini memancing di **${area.name}**!\n\n${area.description}`)
        .addFields(
          { name: '🐟 Ikan di Area Ini', value: area.fish.slice(0, 6).map(id => {
            const { FISH } = require('../../data/fishData');
            const f = FISH[id];
            return f ? `${f.emoji} ${f.name}` : id;
          }).join(', '), inline: false },
          { name: '⭐ Bonus Rarity', value: Object.entries(area.rarityBonus)
            .filter(([, v]) => v > 1)
            .map(([r, v]) => `${r}: x${v}`)
            .join(', ') || 'Tidak ada bonus', inline: false }
        )
      ]
    });
  }
};
