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

	category: "Queue",
	aliases: ["clearqueue", "clearq", "clearqu"],
	usage: "clear",

	description: "Clears the Queue",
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
				if (!validateDJ(client, message, member, newQueue.songs[0])) return;
				let amount = newQueue.songs.length - 2;
				newQueue.songs = [newQueue.songs[0]];
				message.reply({
					embeds: [actionEmbed(`**Cleared the Queue and deleted ${amount} Songs!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
