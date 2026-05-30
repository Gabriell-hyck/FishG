module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // Button interactions are handled inline in commands via collectors
    // This handler catches any unhandled interactions
    if (!interaction.isButton()) return;

    // If not already handled by a collector, ignore silently
    if (!interaction.replied && !interaction.deferred) {
      try {
        await interaction.deferUpdate();
      } catch {}
    }
  }
};
