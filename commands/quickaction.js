const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quickaction')
    .setDescription('Quick moderation actions with confirmation')
    .addSubcommand(subcommand =>
      subcommand
        .setName('warn')
        .setDescription('Quickly warn a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to warn')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('The reason for the warning')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('mute')
        .setDescription('Quickly mute a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to mute')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('duration')
            .setDescription('The duration of the mute (e.g., 10m, 1h, 1d)')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('The reason for the mute')
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('kick')
        .setDescription('Quickly kick a user')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to kick')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('reason')
            .setDescription('The reason for the kick')
            .setRequired(false)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    
    // Check if user is in the guild
    const member = interaction.guild.members.cache.get(user.id);
    if (!member) {
      return await interaction.reply({ content: 'User not found in this server!', ephemeral: true });
    }
    
    switch (subcommand) {
      case 'warn':
        // Confirm action
        await interaction.reply({ 
          content: `⚠️ Are you sure you want to warn ${user.tag} for: ${reason}?`, 
          components: [
            {
              type: 1,
              components: [
                {
                  type: 2,
                  style: 3,
                  label: 'Confirm',
                  custom_id: `confirm_warn_${user.id}`
                },
                {
                  type: 2,
                  style: 4,
                  label: 'Cancel',
                  custom_id: `cancel_warn_${user.id}`
                }
              ]
            }
          ],
          ephemeral: true
        });
        break;
        
      case 'mute':
        const duration = interaction.options.getString('duration') || '10m';
        // Confirm action
        await interaction.reply({ 
          content: `🔇 Are you sure you want to mute ${user.tag} for ${duration} for: ${reason}?`, 
          components: [
            {
              type: 1,
              components: [
                {
                  type: 2,
                  style: 3,
                  label: 'Confirm',
                  custom_id: `confirm_mute_${user.id}_${duration}`
                },
                {
                  type: 2,
                  style: 4,
                  label: 'Cancel',
                  custom_id: `cancel_mute_${user.id}`
                }
              ]
            }
          ],
          ephemeral: true
        });
        break;
        
      case 'kick':
        // Confirm action
        await interaction.reply({ 
          content: `👢 Are you sure you want to kick ${user.tag} for: ${reason}?`, 
          components: [
            {
              type: 1,
              components: [
                {
                  type: 2,
                  style: 3,
                  label: 'Confirm',
                  custom_id: `confirm_kick_${user.id}`
                },
                {
                  type: 2,
                  style: 4,
                  label: 'Cancel',
                  custom_id: `cancel_kick_${user.id}`
                }
              ]
            }
          ],
          ephemeral: true
        });
        break;
    }
  },
};