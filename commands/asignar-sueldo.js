const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const fs = require('fs');

const DB = './economia.json';
const ROL_FUNDACION = '1467948071571947550'; // ⚠️ CAMBIA ESTO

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
    .setName('asignarsueldo')
    .setDescription('Asignar sueldo a un rol')
    .addRoleOption(o =>
      o.setName('rol')
        .setDescription('Rol')
        .setRequired(true))
    .addIntegerOption(o =>
      o.setName('monto')
        .setDescription('Cantidad')
        .setRequired(true))
    .addIntegerOption(o =>
      o.setName('dias')
        .setDescription('Cada cuántos días paga')
        .setRequired(true)),

  async execute(interaction) {

    if (!interaction.member.roles.cache.has(ROL_FUNDACION)) {
      return interaction.reply({ content: '❌ No tienes permiso', ephemeral: true });
    }

    const rol = interaction.options.getRole('rol');
    const monto = interaction.options.getInteger('monto');
    const dias = interaction.options.getInteger('dias');

    const db = getDB();

    db.roles[rol.id] = {
      monto,
      dias
    };

    saveDB(db);

    return interaction.reply({
      content: `💼 Sueldo asignado\nRol: ${rol.name}\nMonto: $${monto}\nCada: ${dias} día(s)`
    });
  }
};