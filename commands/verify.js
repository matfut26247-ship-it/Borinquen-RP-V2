const {
  SlashCommandBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Verificación'),

  async execute(interaction) {

    const modal = new ModalBuilder()
      .setCustomId('verify_form')
      .setTitle('Verificación');

    const preguntas = [
      '¿Por qué entraste?',
      '¿Cómo conociste?',
      '¿Qué es MG y PG?',
      '¿Qué es Roleplay?',
      'Link Roblox'
    ];

    const rows = preguntas.map((p, i) =>
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId(`p${i+1}`)
          .setLabel(p)
          .setStyle(i === 4 ? TextInputStyle.Short : TextInputStyle.Paragraph)
          .setRequired(true)
      )
    );

    modal.addComponents(...rows);

    return interaction.showModal(modal);
  }
};