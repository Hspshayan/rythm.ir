const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "volume",
	description: "Adjusts the Volume of the Music",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"Integer": {
			name: "volume",
			description: "What should be the Volume? It must be between 0 & 150",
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
				let volume = options.getInteger("volume")
				if (volume > 150 || volume < 0) return interaction.reply({
					embeds: [errorEmbed(client, "**The Volume must be between `0` and `150`!**")],
					ephemeral: true
				})
				await newQueue.setVolume(volume);
				interaction.reply({
					embeds: [actionEmbed(`**Changed the Volume to \`${volume}\`!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
