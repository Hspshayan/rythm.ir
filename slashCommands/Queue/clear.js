const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "clear",
	description: "Clears the Queue",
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
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				let amount = newQueue.songs.length - 2;
				newQueue.songs = [newQueue.songs[0]];
				interaction.reply({
					embeds: [actionEmbed(`**Cleared the Queue and deleted ${amount} Songs!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
