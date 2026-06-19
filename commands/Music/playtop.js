const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, validateDJ, errorEmbedWithFooter, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "playtop",

	category: "Music",
	aliases: ["pt"],
	usage: "playtop <Search/link>",

	description: "Plays a Song/Playlist and adds it to the Top!",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],

	run: async (client, message, args) => {
		try {
			const { member, channelId, guildId } = message;
			const { guild } = member;
			const channel = validateVoiceChannel(client, message, { checkFull: true });
			if (!channel) return;
			if (!args[0]) {
				return message.reply({
					embeds: [
						errorEmbedWithFooter(client,
							"**Please add a Search Query!**",
							`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}playtop <Search/Link>\``)
					],
				});
			}
			const Text = args.join(" ");
			let newmsg = await message.reply({
				content: `Searching... \`\`\`${Text}\`\`\``,
			}).catch(e => {
				console.log(e)
			})
			try {
				let queue = client.distube.getQueue(guildId)
				let options = {
					member: member,
					unshift: true
				}
				if (!queue) options.textChannel = guild.channels.cache.get(channelId)
				if (queue) {
					if (!validateDJ(client, message, member, queue.songs[0])) return;
				}
				await client.distube.playVoiceChannel(channel, Text, options)
				newmsg.edit({
					content: `${queue?.songs?.length > 0 ? "Added to the Top of the Queue" : "Now Playing"}: \`\`\`css\n${Text}\n\`\`\``,
				}).catch(e => {
					console.log(e)
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
