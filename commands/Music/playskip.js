const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, validateDJ, errorEmbedWithFooter, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "playskip",

	category: "Music",
	aliases: ["ps"],
	usage: "playskip <Search/link>",

	description: "Plays a Song/Playlist and skips!",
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
							`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}playskip <Search/Link>\``)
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
					skip: true
				}
				if (!queue) options.textChannel = guild.channels.cache.get(channelId)
				if (queue) {
					if (!validateDJ(client, message, member, queue.songs[0])) return;
				}
				await client.distube.playVoiceChannel(channel, Text, options)
				newmsg.edit({
					content: `${queue?.songs?.length > 0 ? "Skipping to" : "Now Playing"}: \`\`\`css\n${Text}\n\`\`\``,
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
