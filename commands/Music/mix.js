const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, handleCommandError, MIX_LINKS, resolveMixLink } = require("../../handlers/shared");
module.exports = {
	name: "mix",

	category: "Music",
	aliases: ["musicmix", "playmix", "playlist", "playmusicmix"],
	usage: "mix [MIXNAME]",

	description: "Plays a defined Mix",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],

	run: async (client, message, args) => {
		try {
			const { member, channelId, guildId } = message;
			const { guild } = member;
			const channel = validateVoiceChannel(client, message, { checkFull: true });
			if (!channel) return;
			let link = resolveMixLink(args[0], MIX_LINKS);
			let newMsg = await message.reply({
				content: `${client.allEmojis.loading} Loading the **'${args[0] ? args[0] : "Default"}' Music Mix**`,
			});
			try {
				let queue = client.distube.getQueue(guildId)
				let options = {
					member: member,
				}
				if (!queue) options.textChannel = guild.channels.cache.get(channelId)
				await client.distube.playVoiceChannel(channel, link, options)
				newMsg.edit({
					content: `${queue?.songs?.length > 0 ? "Loaded" : "Now Playing"}: the **'${args[0] ? args[0] : "Default"}'**`,
				});
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
