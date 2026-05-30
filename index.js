const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const config = require('./config.json');

// Initialize Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Message, Partials.Channel]
});

// Load commands and events
loadCommands(client);
loadEvents(client);

// Global error handling
process.on('unhandledRejection', (error) => {
  console.error('[UnhandledRejection]', error);
});

process.on('uncaughtException', (error) => {
  console.error('[UncaughtException]', error);
});

// Login
if (!config.token || config.token === 'YOUR_BOT_TOKEN_HERE') {
  console.error('[Error] Token belum dikonfigurasi! Edit config.json dan isi token bot kamu.');
  process.exit(1);
}

client.login(config.token).catch(err => {
  console.error('[Login Error]', err.message);
  process.exit(1);
});

module.exports = client;
