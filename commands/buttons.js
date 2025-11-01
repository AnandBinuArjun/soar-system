const { SlashCommandBuilder } = require('discord.js');
const { 
  createModerationButtons, 
  createUserManagementButtons, 
  createServerManagementButtons,
  createVerificationButtons,
  createCFXButtons,
  createLockdownButtons
} = require('../utils/buttons');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('buttons')
    .setDescription('Display action buttons for various bot functions')
    .addSubcommand(subcommand =>
      subcommand
        .setName('moderation')
        .setDescription('Show moderation action buttons')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to moderate')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('user')
        .setDescription('Show user management buttons')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to manage')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('server')
        .setDescription('Show server management buttons'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('verification')
        .setDescription('Show verification buttons')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to verify')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('cfx')
        .setDescription('Show CFX monitoring buttons'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('lockdown')
        .setDescription('Show lockdown buttons')
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('The channel to manage')
            .setRequired(true))),
  async execute(interaction, client) {
    const subcommand = interaction.options.getSubcommand();
    
    switch (subcommand) {
      case 'moderation':
        const user = interaction.options.getUser('user');
        const modButtons = createModerationButtons(user.id, interaction.guild.id);
        
        await interaction.reply({ 
          content: `Select a moderation action for ${user.tag}:`,
          components: [modButtons],
          ephemeral: true
        });
        break;
        
      case 'user':
        const targetUser = interaction.options.getUser('user');
        const userButtons = createUserManagementButtons(targetUser.id, interaction.guild.id);
        
        await interaction.reply({ 
          content: `Select a user management action for ${targetUser.tag}:`,
          components: [userButtons],
          ephemeral: true
        });
        break;
        
      case 'server':
        const serverButtons = createServerManagementButtons(interaction.guild.id);
        
        await interaction.reply({ 
          content: 'Select a server management action:',
          components: [serverButtons],
          ephemeral: true
        });
        break;
        
      case 'verification':
        const verifyUser = interaction.options.getUser('user');
        const verifyButtons = createVerificationButtons(verifyUser.id, interaction.guild.id);
        
        await interaction.reply({ 
          content: `Select a verification action for ${verifyUser.tag}:`,
          components: [verifyButtons],
          ephemeral: true
        });
        break;
        
      case 'cfx':
        const cfxButtons = createCFXButtons(interaction.guild.id);
        
        await interaction.reply({ 
          content: 'Select a CFX monitoring action:',
          components: [cfxButtons],
          ephemeral: true
        });
        break;
        
      case 'lockdown':
        const channel = interaction.options.getChannel('channel');
        const lockdownButtons = createLockdownButtons(channel.id, interaction.guild.id);
        
        await interaction.reply({ 
          content: `Select a lockdown action for ${channel.toString()}:`,
          components: [lockdownButtons],
          ephemeral: true
        });
        break;
        
      default:
        await interaction.reply({ 
          content: '❌ Invalid subcommand.', 
          ephemeral: true 
        });
    }
  },
};