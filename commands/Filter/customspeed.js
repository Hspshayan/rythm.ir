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
	name: "customspeed",

	category: "Filter",
	usage: "speed <speedamount (0 - 20)>",
	aliases: ["customspeed", "changespeed", "cspeed"],

	description: "Changes the Speed of the Song!",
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
							errorEmbedWithFooter(client, "**Please add a Speed Amount between 0+ and 2!**")
						],
					})
				}
				let speed_amount = parseInt(args[0])
				if (speed_amount <= 0 || speed_amount > 2) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client, "**Please add a Speed Amount between 0+ and 2!**")
						],
					})
				}
				FiltersSettings.customspeed = `atempo=${speed_amount}`;
				client.distube.filters = FiltersSettings;
				if (newQueue.filters.includes("customspeed")) {
					await newQueue.setFilter(["customspeed"]);
				}
				await newQueue.setFilter(["customspeed"]);
				message.reply({
					embeds: [actionEmbed(`**Set the Speed to ${speed_amount}!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
