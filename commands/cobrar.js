const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');

const DB = './economia.json';

function getDB() {
  if (!fs.existsSync(DB)) {
    fs.writeFileSync(DB, JSON.stringify({ roles: {}, users: {} }));
  }
  return JSON.parse(fs.readFileSync(DB));
}

function saveDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cobrar')
    .setDescription('Cobrar sueldo'),

  async execute(interaction) {

    const db = getDB();
    const userId = interaction.user.id;

    if (!db.users[userId]) {
      db.users[userId] = { dinero: 0, ultimoCobro: 0 };
    }

    let sueldo = null;

    for (const rol of interaction.member.roles.cache.values()) {
      if (db.roles[rol.id]) {
        sueldo = db.roles[rol.id];
        break;
      }
    }

    if (!sueldo) {
      return interaction.reply({ content: '❌ No tienes sueldo', ephemeral: true });
    }

    const ahora = Date.now();
    const ultimo = db.users[userId].ultimoCobro;

    const cooldown = sueldo.dias * 24 * 60 * 60 * 1000; // 🔥 DÍAS

    if (ahora - ultimo < cooldown) {
      const restante = Math.ceil((cooldown - (ahora - ultimo)) / (1000 * 60 * 60 * 24));
      return interaction.reply({ content: `⏳ Espera ${restante} día(s)`, ephemeral: true });
    }

    db.users[userId].dinero += sueldo.monto;
    db.users[userId].ultimoCobro = ahora;

    saveDB(db);

    return interaction.reply({
      content: `💰 <@${userId}> cobró $${sueldo.monto}`
    });
  }
};