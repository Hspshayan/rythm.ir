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
	description: "Sets a custom Bassboost with Gain!",
	cooldown: 5,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"Integer": {
			name: "bass_gain",
			description: "What Gain should the Bassboost have?",
			required: true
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
				let bass_gain = options.getInteger("bass_gain")
				if (bass_gain > 20 || bass_gain < 0) {
					return interaction.reply({
						embeds: [errorEmbedWithFooter(client, "**The Bassboost Gain must be between 0 and 20!**")],
					})
				}
				FiltersSettings.custombassboost = `bass=g=${bass_gain},dynaudnorm=f=200`;
				client.distube.filters = FiltersSettings;
				if (newQueue.filters.includes("custombassboost")) {
					await newQueue.setFilter(["custombassboost"]);
				}
				await newQueue.setFilter(["custombassboost"]);
				interaction.reply({
					embeds: [actionEmbed(`**Set a Bassboost to ${bass_gain}!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
