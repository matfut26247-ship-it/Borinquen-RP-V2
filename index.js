require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

// =========================
// DATA JSON
// =========================
const dataPath = './base de datos/data.json';

if (!fs.existsSync('./base de datos')) {
  fs.mkdirSync('./base de datos');
}

if (!fs.existsSync(dataPath)) {
  fs.writeFileSync(dataPath, '{}');
}

client.data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

client.saveData = () => {
  fs.writeFileSync(dataPath, JSON.stringify(client.data, null, 2));
};

// =========================
// COMMANDS
// =========================
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');

const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  client.commands.set(command.data.name, command);
}

// =========================
// EVENTS
// =========================
const interactionEvent = require('./events/interactionCreate');

client.on('interactionCreate', (interaction) => {
  interactionEvent.execute(interaction, client);
});

// =========================
// READY
// =========================
client.once('ready', () => {
  console.log(`✅ ${client.user.tag} listo`);
});

client.login(process.env.TOKEN);