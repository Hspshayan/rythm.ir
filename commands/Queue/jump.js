const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, errorEmbedWithFooter, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "jump",

	category: "Queue",
	aliases: ["jump", "skipto"],
	usage: "jump <SongPosition>",

	description: "Jumps to a specific Song in the Queue",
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
								"**Please add a Position to jump to!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}jump <position>\``)
						],
					});
				}
				let Position = Number(args[0])
				if (Position > newQueue.songs.length - 1 || Position < 0) return message.reply({
					embeds: [errorEmbed(client, `**The Position must be between \`0\` and \`${newQueue.songs.length - 1}\`!**`)],
				})
				await newQueue.jump(Position);
				message.reply({
					embeds: [actionEmbed(`**Jumped to the \`${Position}th\` Song in the Queue!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
