const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "autoplay",
	description: "Toggles Autoplay",
	cooldown: 5,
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
				await newQueue.toggleAutoplay();
				interaction.reply({
					embeds: [actionEmbed(
						`**${newQueue.autoplay ? `${client.allEmojis.check_mark} Enabled` :`${client.allEmojis.x} Disabled`} Autoplay!**`,
						member
					)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
