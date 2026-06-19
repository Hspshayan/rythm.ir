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
	category: "Queue",
	aliases: ["pre"],
	usage: "previous",

	description: "Plays the previous Song!",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, message, args) => {
		try {
			const { member, guildId } = message;
			const channel = validateVoiceChannelStrict(client, message);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, message, guildId);
				if (!newQueue) return;
				if (!newQueue || !newQueue.previousSongs || newQueue.previousSongs.length == 0) return message.reply({
					embeds: [errorEmbed(client, "**There are no previous Songs!**")],
				})
				if (!validateDJ(client, message, member, newQueue.songs[0])) return;
				await newQueue.previous();
				message.reply({
					embeds: [actionEmbed(`**Now Playing the Previous Played Track!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
