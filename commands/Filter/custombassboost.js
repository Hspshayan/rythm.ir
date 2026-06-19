const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const FiltersSettings = require("../../botconfig/filters.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbedWithFooter, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "custombassboost",

	category: "Filter",
	usage: "custombassboost <Gain (0-20)>",
	aliases: ["bassboost", "bb", "bass", "custombass", "cbassboost", "cbass", "cbb", "custombb"],

	description: "Sets a custom Bassboost with Gain!",
	cooldown: 5,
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
				if (!args[0]) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client, "**Please add a Bassboost-Gain between 0 and 20!**")
						],
					})
				}
				let bass_gain = parseInt(args[0])
				if (bass_gain > 20 || bass_gain < 0) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client, "**The Bassboost Gain must be between 0 and 20!**")
						],
					})
				}
				FiltersSettings.custombassboost = `bass=g=${bass_gain},dynaudnorm=f=200`;
				client.distube.filters = FiltersSettings;
				if (newQueue.filters.includes("custombassboost")) {
					await newQueue.setFilter(["custombassboost"]);
				}
				await newQueue.setFilter(["custombassboost"]);
				message.reply({
					embeds: [actionEmbed(`**Set a Bassboost to ${bass_gain}!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
