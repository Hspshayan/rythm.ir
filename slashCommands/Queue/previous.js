const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "previous",
	description: "Plays the previous Song!",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, interaction) => {
		try {
			const { member, guildId } = interaction;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				if (!newQueue || !newQueue.previousSongs || newQueue.previousSongs.length == 0) return interaction.reply({
					embeds: [errorEmbed(client, "**There are no previous Songs!**")],
					ephemeral: true
				})
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				await newQueue.previous();
				interaction.reply({
					embeds: [actionEmbed(`**Now Playing the Previous Played Track!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
