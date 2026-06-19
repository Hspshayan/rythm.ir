const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, exceptionEmbed, RADIO_LINKS, resolveMixLink } = require("../../handlers/shared");
module.exports = {
	name: "radio",

	category: "Music",
	aliases: ["r"],
	usage: "radio [radioNAME]",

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
			let link = args[0] ? resolveMixLink(args[0], RADIO_LINKS) : undefined;
			let newMsg = await message.reply({
				content: `${client.allEmojis.loading} Loading the **'${args[0] ? args[0] : "Default"}' Persian radio**`,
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
				message.reply({
					content: `<:flag_ir:896658059244474368> radio list`,
					embeds: [
						new MessageEmbed().setColor(ee.wrongcolor)
            .setFooter("Type +radio <1-3>", ee.footericon)
						.setDescription(`Radio faaz:1 Radio javan:2
            avang music:3`)
					],
				})
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
