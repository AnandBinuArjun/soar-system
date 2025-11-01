const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setVerificationSettings, getVerificationSettings } = require('../utils/verification');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verification')
    .setDescription('Configure member verification system')
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Set up verification system')
        .addBooleanOption(option =>
          option.setName('enabled')
            .setDescription('Enable or disable verification')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('The role to assign to verified members')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('method')
            .setDescription('Verification method')
            .addChoices(
              { name: 'Button Click', value: 'button' },
              { name: 'Captcha', value: 'captcha' },
              { name: 'Quiz', value: 'quiz' }
            )
            .setRequired(false)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('settings')
        .setDescription('View current verification settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'setup') {
      const enabled = interaction.options.getBoolean('enabled');
      const role = interaction.options.getRole('role');
      const method = interaction.options.getString('method') || 'button';
      
      // Validate role
      if (role.managed || role.id === interaction.guild.id) {
        return await interaction.reply({ 
          content: '❌ Invalid role. Please select a user role, not a managed role.', 
          ephemeral: true 
        });
      }
      
      // Set verification settings
      const settings = {
        enabled: enabled,
        roleId: role.id,
        method: method
      };
      
      await setVerificationSettings(interaction.guild.id, settings);
      
      await interaction.reply({ 
        content: `✅ Verification system ${enabled ? 'enabled' : 'disabled'} with role ${role.toString()} using ${method} method.`, 
        ephemeral: true 
      });
    } else if (subcommand === 'settings') {
      // Get current settings
      const settings = await getVerificationSettings(interaction.guild.id);
      
      if (!settings.enabled) {
        return await interaction.reply({ 
          content: '❌ Verification system is currently disabled.', 
          ephemeral: true 
        });
      }
      
      const role = interaction.guild.roles.cache.get(settings.roleId);
      const method = settings.method || 'button';
      
      await interaction.reply({ 
        content: `**Verification Settings:**\n` +
                `Enabled: ✅\n` +
                `Role: ${role ? role.toString() : 'None'}\n` +
                `Method: ${method}`, 
        ephemeral: true 
      });
    }
  },
};