const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, validateQueue, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "addrelated",
	description: "Add a similar/related song to the current Song!",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, interaction) => {
		try {
			const { member, guildId } = interaction;
			const channel = validateVoiceChannel(client, interaction, { checkFull: true });
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				await interaction.reply({
					content: `Searching Related Song for... **${newQueue.songs[0].name}**`,
					ephemeral: true
				});
				await newQueue.addRelatedSong();
				await interaction.editReply({
					content: `Added: **${newQueue.songs[newQueue.songs.length - 1].name}**`,
					ephemeral: true
				});
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
