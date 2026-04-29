const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ver-dni')
    .setDescription('Ver DNI'),

  async execute(interaction, client) {

    const data = client.data.dni?.[interaction.user.id];

    if (!data) {
      return interaction.reply({ content: '❌ No tienes DNI', flags: 64 });
    }

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle('🪪 DNI')
      .addFields(
        { name: 'Número', value: data.nuip },
        { name: 'Nombre', value: data.nombre, inline: true },
        { name: 'Apellido', value: data.apellido, inline: true },
        { name: 'Nacionalidad', value: data.nacionalidad, inline: true },
        { name: 'Nacimiento', value: data.fecha, inline: true },
        { name: 'Expedición', value: data.fechaExp, inline: true }
      );

    return interaction.reply({ embeds: [embed] });
  }
};