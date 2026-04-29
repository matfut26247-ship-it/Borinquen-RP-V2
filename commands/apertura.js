const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const ROLE_STAFF = '1467948095214977168';
const META = 5;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('apertura')
    .setDescription('Iniciar votación de apertura'),

  async execute(interaction, client) {

    if (!interaction.member.roles.cache.has(ROLE_STAFF)) {
      return interaction.reply({ content: '❌ No eres staff.', flags: 64 });
    }

    if (!client.data.apertura) client.data.apertura = {};

    if (client.data.apertura.activa) {
      return interaction.reply({
        content: '❌ Ya hay una votación activa.',
        flags: 64
      });
    }

    client.data.apertura = {
      activa: true,
      votos: [],
      mensajeId: null
    };

    client.saveData();

    const embed = new EmbedBuilder()
      .setColor('Yellow')
      .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━

📢 **SE HA INICIADO UNA VOTACIÓN**

Participa para decidir la apertura del servidor.

━━━━━━━━━━━━━━━━━━━━━━

🗳️ **INSTRUCCIONES**
• Presiona el botón para votar  
• Puedes retirar tu voto presionando otra vez  
• Se necesitan **${META} votos**  

━━━━━━━━━━━━━━━━━━━━━━

📊 **ESTADO**
• Votos: **0/${META}**
• Tiempo: **20 minutos**

━━━━━━━━━━━━━━━━━━━━━━

👥 **VOTANTES**
Nadie aún

━━━━━━━━━━━━━━━━━━━━━━`
      );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('votar_apertura')
        .setLabel('Votar / Quitar voto')
        .setStyle(ButtonStyle.Success)
    );

    const msg =await interaction.reply({
  content: '@everyone',
  embeds: [embed],
  components: [row],
  fetchReply: true,
  allowedMentions: { parse: ['everyone'] } // 🔥 ESTO
});

    client.data.apertura.mensajeId = msg.id;
    client.saveData();

    // ⏱️ 20 MIN
    setTimeout(async () => {

      if (!client.data.apertura?.activa) return;

      client.data.apertura.activa = false;
      client.saveData();

      const embedCancel = new EmbedBuilder()
        .setColor('Red')
        .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━

❌ **APERTURA CANCELADA**

No se alcanzaron los votos necesarios.

━━━━━━━━━━━━━━━━━━━━━━`
        );

      await msg.edit({ embeds: [embedCancel], components: [] });

    }, 20 * 60 * 1000);
  }
};