const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

// 🔧 CONFIGURA ESTO
const STAFF_ROLES = ['1467948095214977168']; // puedes poner varios
const CANAL_ALERTAS = '1467948593901076510';

module.exports = {
    data: new SlashCommandBuilder()
        .setName('alertas')
        .setDescription('Sistema oficial de alertas (Staff)')
        .addStringOption(option =>
            option.setName('nivel')
                .setDescription('Nivel de alerta')
                .setRequired(true)
                .addChoices(
                    { name: '🟢 Verde', value: 'verde' },
                    { name: '🟡 Amarilla', value: 'amarilla' },
                    { name: '🔴 Roja', value: 'roja' },
                    { name: '⚫ Negra (Máxima)', value: 'negra' }
                )
        )
        .addStringOption(option =>
            option.setName('imagen')
                .setDescription('URL de imagen (opcional)')
                .setRequired(false)
        ),

    async execute(interaction) {

        // 🔒 VALIDACIÓN STAFF
        if (!interaction.member.roles.cache.some(r => STAFF_ROLES.includes(r.id))) {
            return interaction.reply({
                content: '❌ No tienes permisos para usar este comando.',
                ephemeral: true
            });
        }

        const nivel = interaction.options.getString('nivel');
        const imagen = interaction.options.getString('imagen');

        const canal = interaction.guild.channels.cache.get(CANAL_ALERTAS);

        if (!canal) {
            return interaction.reply({
                content: '❌ Canal de alertas no configurado.',
                ephemeral: true
            });
        }

        let color, titulo, descripcion, situacion, protocolos;

        switch (nivel) {

            case 'verde':
                color = '#2ecc71';
                titulo = '🟢 | ALERTA VERDE';
                descripcion = 'Condiciones estables, sin amenazas relevantes.';
                situacion = 'Operatividad normal en toda la zona.';
                protocolos = '• Patrullaje preventivo\n• Monitoreo básico';
            break;

            case 'amarilla':
                color = '#f1c40f';
                titulo = '🟡 | ALERTA AMARILLA';
                descripcion = 'Aumento moderado de incidentes.';
                situacion = 'Se detecta actividad sospechosa.';
                protocolos = '• Refuerzo de unidades\n• Controles frecuentes';
            break;

            case 'roja':
                color = '#e74c3c';
                titulo = '🔴 | ALERTA ROJA';
                descripcion = 'Alta actividad delictiva.';
                situacion = 'Riesgo elevado para la población.';
                protocolos = '• Operativos activos\n• Intervención inmediata';
            break;

            case 'negra':
                color = '#000000';
                titulo = '⚫ | ALERTA NEGRA (MÁXIMA)';
                descripcion = 'Amenaza crítica en curso.';
                situacion = 'Control total requerido.';
                protocolos = '• Despliegue completo\n• Uso de fuerza autorizado\n• Cierre de zona';
            break;
        }

        const embed = new EmbedBuilder()
            .setColor(color)
            .setTitle(titulo)
            .setDescription(
                `📢 Emitida por: ${interaction.user}\n🕒 <t:${Math.floor(Date.now()/1000)}:F>`
            )
            .addFields(
                { name: '📝 Descripción', value: descripcion },
                { name: '📍 Situación', value: situacion },
                { name: '👮 Protocolos', value: protocolos }
            )
            .setFooter({ text: 'Sistema Oficial de Alertas RP' });

        // 🖼️ IMAGEN OPCIONAL
        if (imagen) embed.setImage(imagen);

        // 📢 ENVÍO AL CANAL
        await canal.send({ embeds: [embed] });

        // ✅ RESPUESTA PRIVADA
        await interaction.reply({
            content: '✅ Alerta enviada correctamente.',
            ephemeral: true
        });
    }
};