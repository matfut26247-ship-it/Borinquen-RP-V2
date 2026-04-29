const {
  SlashCommandBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dni')
    .setDescription('Crear DNI'),

  async execute(interaction) {

    const modal = new ModalBuilder()
      .setCustomId('dni_form')
      .setTitle('DNI');

    const campos = ['nombre', 'apellido', 'nacionalidad', 'fecha'];

    modal.addComponents(
      ...campos.map(c =>
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId(c)
            .setLabel(c.toUpperCase())
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
        )
      )
    );

    return interaction.showModal(modal);
  }
};