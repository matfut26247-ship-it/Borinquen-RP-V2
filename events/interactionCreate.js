const {
  PermissionsBitField,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const axios = require('axios');

// 🔥 CONFIG
const CANAL_STAFF = '1482747661525188690';
const ROLE_NO_VERIFICADO = '1467948185019224314';
const ROLE_VERIFICADO = '1467948186156011672';
const ROLE_CIVIL = '1467948183526179062';
const STAFF_ROLE_ID = '1467948095214977168'; 

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    try {

// ================= ECONOMIA BOTONES =================
if (interaction.isButton()) {

  // PAGAR
  if (interaction.customId === 'eco_pagar') {

    const modal = new ModalBuilder()
      .setCustomId('eco_pay_modal')
      .setTitle('Transferir dinero');

    const user = new TextInputBuilder()
      .setCustomId('user')
      .setLabel('ID del usuario')
      .setStyle(TextInputStyle.Short);

    const amount = new TextInputBuilder()
      .setCustomId('amount')
      .setLabel('Cantidad')
      .setStyle(TextInputStyle.Short);

    modal.addComponents(
      new ActionRowBuilder().addComponents(user),
      new ActionRowBuilder().addComponents(amount)
    );

    return interaction.showModal(modal);
  }

  // DEPOSITAR
  if (interaction.customId === 'eco_depositar') {

    const modal = new ModalBuilder()
      .setCustomId('eco_dep_modal')
      .setTitle('Depositar');

    const amount = new TextInputBuilder()
      .setCustomId('amount')
      .setLabel('Cantidad')
      .setStyle(TextInputStyle.Short);

    modal.addComponents(new ActionRowBuilder().addComponents(amount));

    return interaction.showModal(modal);
  }

  // RETIRAR
  if (interaction.customId === 'eco_retirar') {

    const modal = new ModalBuilder()
      .setCustomId('eco_ret_modal')
      .setTitle('Retirar');

    const amount = new TextInputBuilder()
      .setCustomId('amount')
      .setLabel('Cantidad')
      .setStyle(TextInputStyle.Short);

    modal.addComponents(new ActionRowBuilder().addComponents(amount));

    return interaction.showModal(modal);
  }
}
      // =========================
      // SLASH COMMANDS
      // =========================
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        return command.execute(interaction, client);
      }

      // =========================
      // 🌍 CANCELAR ENTORNO (BOTÓN)
      // =========================
      if (interaction.isButton() && interaction.customId.startsWith('cancelar_')) {

        if (!interaction.member.roles.cache.has(STAFF_ROLE_ID)) {
          return interaction.reply({
            content: '❌ No eres staff.',
            flags: 64
          });
        }

        const [_, id, autorID] = interaction.customId.split('_');

        const modal = new ModalBuilder()
          .setCustomId(`modal_cancelar_${id}_${autorID}`)
          .setTitle('Cancelar Entorno');

        const motivo = new TextInputBuilder()
          .setCustomId('motivo')
          .setLabel('Motivo de cancelación')
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(true);

        modal.addComponents(
          new ActionRowBuilder().addComponents(motivo)
        );

        return interaction.showModal(modal);
      }

      // =========================
      // 🌍 MODAL CANCELAR ENTORNO
      // =========================
      if (interaction.isModalSubmit() && interaction.customId.startsWith('modal_cancelar_')) {

        const [_, __, id, autorID] = interaction.customId.split('_');
        const motivo = interaction.fields.getTextInputValue('motivo');

        const message = interaction.message;

        if (!message) {
          return interaction.reply({
            content: '❌ No se pudo encontrar el mensaje.',
            flags: 64
          });
        }

        const embedOriginal = EmbedBuilder.from(message.embeds[0])
          .setColor('Red')
          .setFooter({ text: `Cancelado por ${interaction.user.tag}` });

        await message.edit({
          embeds: [embedOriginal],
          components: []
        });

        // DM al usuario
        try {
          const user = await interaction.client.users.fetch(autorID);

          const dm = new EmbedBuilder()
            .setColor('Red')
            .setTitle('❌ Entorno Cancelado')
            .addFields(
              { name: '📌 Entorno', value: id },
              { name: '👮 Staff', value: interaction.user.tag },
              { name: '📄 Motivo', value: motivo }
            );

            
          await user.send({ embeds: [dm] });
          
        } catch {}

        return interaction.reply({
          content: `✔ Entorno ${id} cancelado.`,
          flags: 64
        });
      }

      // =========================
      // 🔴 VOTAR APERTURA
      // =========================
      if (interaction.isButton() && interaction.customId === 'votar_apertura') {

        const META = 5;
        const userId = interaction.user.id;

        if (!client.data.apertura?.activa) {
          return interaction.reply({
            content: '❌ No hay votación activa.',
            flags: 64
          });
        }

        let votos = client.data.apertura.votos;

        // TOGGLE
        if (votos.includes(userId)) {
          votos = votos.filter(id => id !== userId);
        } else {
          votos.push(userId);
        }

        client.data.apertura.votos = votos;
        client.saveData();

        const total = votos.length;

        let lista = 'Nadie aún';
        if (votos.length > 0) {
          lista = votos.map(id => `<@${id}>`).join('\n');
        }

        const canal = interaction.channel;
        const msg = await canal.messages.fetch(client.data.apertura.mensajeId);

        const embed = new EmbedBuilder()
          .setColor('Yellow')
          .setDescription(
`━━━━━━━━━━━━━━━━━━━━━━

📢 **SE HA INICIADO UNA VOTACIÓN**

━━━━━━━━━━━━━━━━━━━━━━

📊 **ESTADO**
• Votos: **${total}/${META}**

━━━━━━━━━━━━━━━━━━━━━━

👥 **VOTANTES**
${lista}

━━━━━━━━━━━━━━━━━━━━━━`
          );

        if (total >= META) {
          client.data.apertura.activa = false;
          client.saveData();

          const embedFinal = new EmbedBuilder()
            .setColor('Green')
            .setDescription(`🟢 SERVIDOR ABIERTO`);

          await msg.edit({ embeds: [embedFinal], components: [] });

          return interaction.reply({
            content: '✔ Votación completada.',
            flags: 64
          });
        }

        await msg.edit({ embeds: [embed] });

        return interaction.reply({
          content: votos.includes(userId) ? '✔ Votaste.' : '❌ Quitaste tu voto.',
          flags: 64
        });
      }

      // =========================
      // VERIFY MODAL
      // =========================
      if (interaction.isModalSubmit() && interaction.customId === 'verify_form') {

        const p1 = interaction.fields.getTextInputValue('p1');
        const p2 = interaction.fields.getTextInputValue('p2');
        const p3 = interaction.fields.getTextInputValue('p3');
        const p4 = interaction.fields.getTextInputValue('p4');
        const p5 = interaction.fields.getTextInputValue('p5');

        const userId = interaction.user.id;

        if (!client.data.users) client.data.users = {};

        client.data.users[userId] = {
          p1, p2, p3, p4, p5,
          estado: 'pendiente'
        };

        client.saveData();

        const embed = new EmbedBuilder()
          .setTitle('📋 Nueva Verificación')
          .addFields(
            { name: 'Usuario', value: `<@${userId}>` },
            { name: '1', value: p1 },
            { name: '2', value: p2 },
            { name: '3', value: p3 },
            { name: '4', value: p4 },
            { name: 'Roblox', value: p5 }
          );

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId(`aceptar_${userId}`).setLabel('Aceptar').setStyle(ButtonStyle.Success),
          new ButtonBuilder().setCustomId(`rechazar_${userId}`).setLabel('Rechazar').setStyle(ButtonStyle.Danger)
        );

        const canal = interaction.guild.channels.cache.get(CANAL_STAFF);
        if (canal) {
          await canal.send({ embeds: [embed], components: [row] });
        }

        return interaction.reply({
          content: '✔ Enviado al staff',
          flags: 64
        });
      }

      // =========================
      // ACEPTAR VERIFY
      // =========================
      if (interaction.isButton() && interaction.customId.startsWith('aceptar_')) {

        await interaction.deferUpdate();

        const userId = interaction.customId.split('_')[1];
        const data = client.data.users[userId];

        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        if (!member) return;

        try {
          const match = data.p5.match(/users\/(\d+)/);
          if (match) {
            const robloxId = match[1];
            const res = await axios.get(`https://users.roblox.com/v1/users/${robloxId}`);
            await member.setNickname(res.data.name).catch(() => {});
          }
        } catch {}

        await member.roles.remove(ROLE_NO_VERIFICADO).catch(() => {});
        await member.roles.add(ROLE_VERIFICADO).catch(() => {});

        client.data.users[userId].estado = 'aprobado';
        client.saveData();

        return interaction.editReply({
          content: `✔ <@${userId}> verificado`,
          components: []
        });
      }

      // =========================
      // RECHAZAR VERIFY
      // =========================
      if (interaction.isButton() && interaction.customId.startsWith('rechazar_')) {

        const userId = interaction.customId.split('_')[1];

        client.data.users[userId].estado = 'rechazado';
        client.saveData();

        return interaction.update({
          content: '❌ Rechazado',
          components: []
        });
      }

      // =========================
      // DNI MODAL
      // =========================
      if (interaction.isModalSubmit() && interaction.customId === 'dni_form') {

        const nombre = interaction.fields.getTextInputValue('nombre');
        const apellido = interaction.fields.getTextInputValue('apellido');
        const nacionalidad = interaction.fields.getTextInputValue('nacionalidad');
        const fecha = interaction.fields.getTextInputValue('fecha');

        const userId = interaction.user.id;

        if (!client.data.dni) client.data.dni = {};

        if (client.data.dni[userId]) {
          return interaction.reply({
            content: '❌ Ya tienes DNI.',
            flags: 64
          });
        }

        const nuip = Math.floor(100000000 + Math.random() * 900000000).toString();
        const fechaExp = new Date().toLocaleDateString('es-CO');

        client.data.dni[userId] = {
          nombre,
          apellido,
          nacionalidad,
          fecha,
          nuip,
          fechaExp
        };

        client.saveData();

        const member = await interaction.guild.members.fetch(userId);

        await member.roles.add(ROLE_CIVIL).catch(() => {});

        return interaction.reply({
          content: '✔ DNI creado y roles asignados',
          flags: 64
        });
      }

    } catch (err) {
      console.log('❌ Error interaction:', err);
    }
  }
};