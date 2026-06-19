const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "loop",
	description: "Enable/Disable the Song- / Queue-Loop",
	cooldown: 5,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"StringChoices": {
			name: "what_loop",
			description: "What Loop do you want to set?",
			required: true,
			choices: [
				["Disable", "0"],
				["Song Loop", "1"],
				["Queue Loop", "2"]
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
				let loop = Number(options.getString("what_loop"))
				await newQueue.setRepeatMode(loop);
				if (newQueue.repeatMode == 0) {
					interaction.reply({
						embeds: [actionEmbed(`${client.allEmojis.x} **Disabled the Loop Mode!**`, member)]
					})
				} else if (newQueue.repeatMode == 1) {
					interaction.reply({
						embeds: [actionEmbed(`**Enabled the __Song__-Loop** ||(Disabled the **Queue-Loop**)||`, member)]
					})
				} else {
					interaction.reply({
						embeds: [actionEmbed(`**Enabled the __Queue__-Loop!** ||(Disabled the **Song-Loop**)||`, member)]
					})
				}
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
