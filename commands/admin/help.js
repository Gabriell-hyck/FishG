const { baseEmbed } = require('../../utils/embedBuilder');

module.exports = {
  name: 'help',
  aliases: ['h', 'bantuan', 'commands'],
  description: 'Tampilkan semua perintah.',

  async execute(message, args, client) {
    const embed = baseEmbed(0x00BFFF)
      .setTitle('🎣 Gaby Fishing — Daftar Perintah')
      .setDescription('Selamat datang di **Gaby Fishing**! Berikut semua perintah yang tersedia:')
      .addFields(
        {
          name: '🎣 Memancing',
          value: [
            '`&fish` — Pergi memancing (cooldown 30 detik)',
            '`&area` — Lihat semua area memancing',
            '`&travel <area>` — Pindah ke area lain'
          ].join('\n'),
          inline: false
        },
        {
          name: '💰 Ekonomi',
          value: [
            '`&shop` — Lihat toko',
            '`&shop bait` — Lihat umpan',
            '`&buy rod <nama>` — Beli pancing',
            '`&buy bait <nama>` — Beli umpan',
            '`&sell all` — Jual semua ikan',
            '`&sell <ikan>` — Jual ikan tertentu'
          ].join('\n'),
          inline: false
        },
        {
          name: '📊 Profil & Inventory',
          value: [
            '`&profile` — Lihat profil kamu',
            '`&profile @user` — Lihat profil orang lain',
            '`&inventory` — Lihat inventory'
          ].join('\n'),
          inline: false
        },
        {
          name: '🏆 Sosial',
          value: [
            '`&leaderboard` — Papan peringkat koin',
            '`&leaderboard level` — Papan peringkat level',
            '`&leaderboard fish` — Papan peringkat ikan',
            '`&daily` — Quest harian'
          ].join('\n'),
          inline: false
        },
        {
          name: '⚔️ Boss',
          value: [
            '`&boss` — Status boss aktif',
            '`&boss spawn` — Panggil boss (500 🪙)',
            '`&boss attack` — Serang boss'
          ].join('\n'),
          inline: false
        },
        {
          name: '🌊 Area Memancing',
          value: [
            '🏞️ Sungai (Level 1) — Gratis',
            '🏔️ Danau (Level 5) — 500 🪙',
            '🌊 Laut (Level 10) — 2.000 🪙',
            '🌑 Laut Dalam (Level 20) — 10.000 🪙',
            '✨ Samudra Legendaris (Level 35) — 50.000 🪙'
          ].join('\n'),
          inline: false
        },
        {
          name: '💡 Tips',
          value: [
            'Beli pancing lebih bagus untuk ikan lebih langka!',
            'Gunakan umpan untuk meningkatkan peluang ikan rare!',
            'Level up untuk membuka area baru!',
            'Selesaikan quest harian untuk bonus koin & XP!'
          ].join('\n'),
          inline: false
        }
      )
      .setThumbnail(client.user?.displayAvatarURL());

    return message.channel.send({ embeds: [embed] });
  }
};
