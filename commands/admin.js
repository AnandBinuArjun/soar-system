const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getSetting, setSetting } = require('../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('admin')
    .setDescription('Manage bot administrators')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add a user as bot administrator')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to add as administrator')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Remove a user from bot administrators')
        .addUserOption(option =>
          option.setName('user')
            .setDescription('The user to remove from administrators')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('List all bot administrators')),
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const admins = await getSetting('admins', []);
    
    switch (subcommand) {
      case 'add':
        const userToAdd = interaction.options.getUser('user');
        
        // Check if user is already an admin
        if (admins.includes(userToAdd.id)) {
          return await interaction.reply({ content: `${userToAdd.tag} is already a bot administrator.`, flags: 64 });
        }
        
        // Add user to admins
        admins.push(userToAdd.id);
        await setSetting('admins', admins);
        
        await interaction.reply({ content: `✅ ${userToAdd.tag} has been added as a bot administrator.`, flags: 64 });
        break;
        
      case 'remove':
        const userToRemove = interaction.options.getUser('user');
        
        // Check if user is an admin
        if (!admins.includes(userToRemove.id)) {
          return await interaction.reply({ content: `${userToRemove.tag} is not a bot administrator.`, flags: 64 });
        }
        
        // Remove user from admins
        const index = admins.indexOf(userToRemove.id);
        admins.splice(index, 1);
        await setSetting('admins', admins);
        
        await interaction.reply({ content: `✅ ${userToRemove.tag} has been removed from bot administrators.`, flags: 64 });
        break;
        
      case 'list':
        if (admins.length === 0) {
          return await interaction.reply({ content: 'There are no bot administrators.', flags: 64 });
        }
        
        let adminList = '**Bot Administrators:**\n';
        for (const adminId of admins) {
          try {
            const user = await interaction.client.users.fetch(adminId);
            adminList += `- ${user.tag} (${adminId})\n`;
          } catch (error) {
            adminList += `- Unknown User (${adminId})\n`;
          }
        }
        
        await interaction.reply({ content: adminList, flags: 64 });
        break;
    }
  },
};