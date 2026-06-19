const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, validateDJ, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "playtop",
	description: "Plays a Song/Playlist and adds it to the Top!",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"String": {
			name: "song",
			description: "What Song/Link do you want to play?",
			required: true
		}
	}],
	run: async (client, interaction) => {
		try {
			const { member, channelId, guildId, options } = interaction;
			const { guild } = member;
			const channel = validateVoiceChannel(client, interaction, { checkFull: true });
			if (!channel) return;
			const Text = options.getString("song");
			await interaction.reply({
				content: `Searching... \`\`\`${Text}\`\`\``,
				ephemeral: true
			});
			try {
				let queue = client.distube.getQueue(guildId)
				let opts = {
					member: member,
					unshift: true
				}
				if (!queue) opts.textChannel = guild.channels.cache.get(channelId)
				if (queue) {
					if (!validateDJ(client, interaction, member, queue.songs[0])) return;
				}
				await client.distube.playVoiceChannel(channel, Text, opts)
				interaction.editReply({
					content: `${queue?.songs?.length > 0 ? "Added to the Top of the Queue" : "Now Playing"}: \`\`\`css\n${Text}\n\`\`\``,
					ephemeral: true
				});
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
