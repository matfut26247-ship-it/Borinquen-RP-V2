const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const ROLE_STAFF = '1467948095214977168';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cerrar')
    .setDescription('Cerrar el servidor'),

  async execute(interaction, client) {

    // 🔒 SOLO STAFF
    if (!interaction.member.roles.cache.has(ROLE_STAFF)) {
      return interaction.reply({
        content: '❌ No eres staff.',
        flags: 64
      });
    }

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setTitle('Cierre Oficial del Servidor')
      .setDescription(
        `━━━━━━━━━━━━━━━━━━━━━━

📢 **ATENCIÓN A TODOS LOS USUARIOS**

Se informa que el servidor ha sido **cerrado oficialmente** por el equipo administrativo.

━━━━━━━━━━━━━━━━━━━━━━

🕒 **MOTIVO DEL CIERRE**
El cierre se realiza debido a la finalización de la jornada activa y/o decisiones internas del staff para garantizar el correcto funcionamiento del servidor.

━━━━━━━━━━━━━━━━━━━━━━

📌 **INFORMACIÓN IMPORTANTE**
• No se permitirá el ingreso al servidor durante este periodo  
• Se recomienda mantenerse atento a futuros anuncios  
• El servidor será reabierto mediante el sistema correspondiente  

━━━━━━━━━━━━━━━━━━━━━━`
      );

    await interaction.reply({
      content: '@everyone',
      embeds: [embed],
      allowedMentions: { parse: ['everyone'] } // 🔥 IMPORTANTE
    });

  }
};