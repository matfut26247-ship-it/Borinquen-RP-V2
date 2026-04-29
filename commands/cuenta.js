const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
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
    .setName('cuenta')
    .setDescription('Ver cuenta bancaria'),

  async execute(interaction) {

    const db = getDB();
    const userId = interaction.user.id;

    if (!db.users[userId]) {
      db.users[userId] = { dinero: 0, ultimoCobro: 0 };
      saveDB(db);
    }

    const dinero = db.users[userId].dinero;

    const embed = new EmbedBuilder()
      .setTitle('💳 Cuenta Bancaria')
      .setDescription(`👤 <@${userId}>\n💰 Dinero: **$${dinero}**`)
      .setColor('Green');

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eco_pagar').setLabel('Transferir').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('eco_depositar').setLabel('Depositar').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('eco_retirar').setLabel('Retirar').setStyle(ButtonStyle.Danger)
    );

    return interaction.reply({
      embeds: [embed],
      components: [row] // 👈 ya NO es ephemeral
    });
  }
};