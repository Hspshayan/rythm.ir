const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, errorEmbedWithFooter, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "volume",

	category: "Queue",
	aliases: ["vol","v"],
	usage: "volume <newVolume>",

	description: "Adjusts the Volume of the Music",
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
				if (!args[0]) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a Volume!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}volume <Percentage>\``)
						],
					});
				}
				let volume = Number(args[0])
				if (volume > 150 || volume < 0) return message.reply({
					embeds: [errorEmbed(client, "**The Volume must be between `0` and `150`!**")],
				})
				await newQueue.setVolume(volume);
				message.reply({
					embeds: [actionEmbed(`**Changed the Volume to \`${volume}\`!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
