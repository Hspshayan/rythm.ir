const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, errorEmbedWithFooter, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "remove",

	category: "Queue",
	aliases: ["delete", "del", "rem"],
	usage: "remove <What_song> [Amount]",

	description: "Removes one+ Song(s)",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, message, args) => {
		try {
			const { member, guildId } = message;
			const { guild } = member;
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
								"**Please add a Song-Position!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}remove <SongPosition> [Amount]\``)
						],
					});
				}
				let songIndex = Number(args[0]);
				if (!songIndex) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a Song-Position NUMBER!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}remove <SongPosition> [Amount]\``)
						],
					});
				}
				let amount = Number(args[1] ? args[1] : "1");
				if (!amount) amount = 1;
				if (songIndex > newQueue.songs.length - 1) return message.reply({
					embeds: [
						errorEmbed(client, "**This Song does not exist!**")
						.setDescription(`**The last Song in the Queue has the Index: \`${newQueue.songs.length}\`**`)
					],
				})
				if (songIndex <= 0) return message.reply({
					embeds: [
						errorEmbed(client, "**You can't remove the current Song (0)!**")
						.setDescription(`**Use the \`${client.settings.get(guild.id, "prefix")}skip\` (Slash)Command instead!**`)
					],
				})
				if (amount <= 0) return message.reply({
					embeds: [errorEmbed(client, "**You need to at least remove 1 Song!**")],
				})
				newQueue.songs.splice(songIndex, amount);
				message.reply({
					embeds: [actionEmbed(`**Removed ${amount} Song${amount > 1 ?"s": ""} out of the Queue!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
