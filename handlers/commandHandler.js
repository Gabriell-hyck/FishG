const fs = require('fs');
const path = require('path');

function loadCommands(client) {
  client.commands = new Map();
  const commandsPath = path.join(__dirname, '..', 'commands');
  const folders = fs.readdirSync(commandsPath);

  let loaded = 0;
  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));
    for (const file of files) {
      try {
        const command = require(path.join(folderPath, file));
        if (command.name) {
          client.commands.set(command.name, command);
          if (command.aliases) {
            for (const alias of command.aliases) {
              client.commands.set(alias, command);
            }
          }
          loaded++;
        }
      } catch (err) {
        console.error(`[CommandHandler] Error loading ${file}:`, err.message);
      }
    }
  }

  console.log(`[CommandHandler] Loaded ${loaded} commands.`);
}

module.exports = { loadCommands };
