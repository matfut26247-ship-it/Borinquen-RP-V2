const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const { newID } = require('../utils/entornoDB');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('entorno')
    .setDescription('Crear entorno')
    .addStringOption(o => o.setName('ubicacion').setDescription('Ubicación').setRequired(true))
    .addStringOption(o => o.setName('situacion').setDescription('Situación').setRequired(true))
    .addStringOption(o => o.setName('sujetos').setDescription('Sujetos').setRequired(true)),

  async execute(interaction) {
    const id = newID();

    const embed = new EmbedBuilder()
      .setColor('Blue')
      .setTitle(`📍 Entorno ${id}`)
      .addFields(
        { name: '📍 Ubicación', value: interaction.options.getString('ubicacion') },
        { name: '🕒 Tiempo', value: `<t:${Math.floor(Date.now()/1000)}:R>` },
        { name: '📄 Situación', value: interaction.options.getString('situacion') },
        { name: '👤 Sujetos', value: interaction.options.getString('sujetos') }
      )
      .setFooter({ text: `Creado por ${interaction.user.tag}` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`cancelar_${id}_${interaction.user.id}`)
        .setLabel('Cancelar Entorno')
        .setStyle(ButtonStyle.Danger)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  }
};