const { SlashCommandBuilder } = require('discord.js');

const ROLE_STAFF = '1467948095214977168';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('borrar-dni')
    .setDescription('Borrar DNI de un usuario')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Usuario')
        .setRequired(true)
    ),

  async execute(interaction, client) {

    // 🔒 solo staff
    if (!interaction.member.roles.cache.has(ROLE_STAFF)) {
      return interaction.reply({
        content: '❌ No eres staff.',
        flags: 64
      });
    }

    const user = interaction.options.getUser('usuario');

    if (!client.data.dni?.[user.id]) {
      return interaction.reply({
        content: '❌ Ese usuario no tiene DNI.',
        flags: 64
      });
    }

    delete client.data.dni[user.id];
    client.saveData();

    return interaction.reply({
      content: `✔ DNI de ${user.tag} eliminado.`,
      flags: 64
    });
  }
};