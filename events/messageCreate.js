const config = require('../config.json');
const { createPlayer, getPlayer } = require('../data/database');
const { baseEmbed } = require('../utils/embedBuilder');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.content.startsWith(config.prefix)) return;

    const args = message.content.slice(config.prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);
    if (!command) return;

    // Auto-create player if not exists
    let player = getPlayer(message.author.id);
    if (!player) {
      player = createPlayer(message.author.id, message.author.username);
      const welcomeEmbed = baseEmbed(0x00BFFF)
        .setTitle('🎣 Selamat Datang di Gaby Fishing!')
        .setDescription(`Hei **${message.author.username}**! Akun pemancingmu telah dibuat!\n\n🪙 Kamu mendapat **100 koin** awal\n🎣 Pancing kayu sudah disiapkan\n🏞️ Mulai dari **Sungai**\n\nGunakan **gaby!fish** untuk mulai memancing!`)
        .addFields(
          { name: '📚 Perintah Penting', value: '`gaby!fish` — Memancing\n`gaby!profile` — Lihat profil\n`gaby!shop` — Toko\n`gaby!help` — Semua perintah', inline: false }
        );
      message.channel.send({ embeds: [welcomeEmbed] });
    }

    try {
      await command.execute(message, args, client);
    } catch (error) {
      console.error(`[Command Error] ${commandName}:`, error);
      const errEmbed = baseEmbed(0xFF0000)
        .setTitle('❌ Terjadi Kesalahan')
        .setDescription('Ups! Ada error saat menjalankan perintah ini. Coba lagi nanti.');
      message.channel.send({ embeds: [errEmbed] }).catch(() => {});
    }
  }
};
