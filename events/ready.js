module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`[Gaby Fishing] Bot online sebagai ${client.user.tag}`);
    console.log(`[Gaby Fishing] Melayani ${client.guilds.cache.size} server`);

    const activities = [
      { name: 'gaby!fish | 🎣 Memancing', type: 0 },
      { name: 'gaby!help | Panduan Memancing', type: 0 },
      { name: 'Gaby Fishing RPG 🐟', type: 0 }
    ];

    let i = 0;
    client.user.setPresence({
      activities: [activities[0]],
      status: 'online'
    });

    setInterval(() => {
      i = (i + 1) % activities.length;
      client.user.setPresence({
        activities: [activities[i]],
        status: 'online'
      });
    }, 30000);
  }
};
