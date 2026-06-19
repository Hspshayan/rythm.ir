const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const FiltersSettings = require("../../botconfig/filters.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "customspeed",
	description: "Changes the Speed of the Song!",
	cooldown: 5,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"StringChoices": {
			name: "speed_amount",
			description: "What Speed amount should it have?",
			required: true,
			choices: [
				["0.25", "0.25"],
				["0.50", "0.5"],
				["0.75", "0.75"],
				["1", "1"],
				["1.25", "1.25"],
				["1.50", "1.5"],
				["1.75", "1.75"],
				["2", "2"],
			]
		}
	}],
	run: async (client, interaction) => {
		try {
			const { member, guildId, options } = interaction;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				let speed_amount = options.getString("speed_amount")
				FiltersSettings.customspeed = `atempo=${speed_amount}`;
				client.distube.filters = FiltersSettings;
				if (newQueue.filters.includes("customspeed")) {
					await newQueue.setFilter(["customspeed"]);
				}
				await newQueue.setFilter(["customspeed"]);
				interaction.reply({
					embeds: [actionEmbed(`**Set the Speed to ${speed_amount}!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
