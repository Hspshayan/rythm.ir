const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, validateQueue, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "addrelated",
	category: "Music",
	usage: "addrelated",
	description: "Add a similar/related song to the current Song!",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, message, args) => {
		try {
			const { member, guildId } = message;
			const channel = validateVoiceChannel(client, message, { checkFull: true });
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, message, guildId);
				if (!newQueue) return;
				let thenewmsg = await message.reply({
					content: `Searching Related Song for... **${newQueue.songs[0].name}**`,
				}).catch(e => {
					console.log(e)
				})
				await newQueue.addRelatedSong();
				await thenewmsg.edit({
					content: `Added: **${newQueue.songs[newQueue.songs.length - 1].name}**`,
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
