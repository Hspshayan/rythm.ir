const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "shuffle",

	category: "Queue",
	aliases: ["mix"],
	usage: "shuffle",

	description: "Shuffles (Mixes) The Queue",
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
				await newQueue.shuffle();
				message.reply({
					embeds: [actionEmbed(`**Suffled ${newQueue.songs.length} Songs!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
