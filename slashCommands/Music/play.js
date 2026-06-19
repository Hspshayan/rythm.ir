const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, errorEmbedWithFooter, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "play",
	description: "Plays a Song/Playlist in your VoiceChannel",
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
				}
				if (!queue) opts.textChannel = guild.channels.cache.get(channelId)
				await client.distube.playVoiceChannel(channel, Text, opts)
				interaction.editReply({
					content: `${queue?.songs?.length > 0 ? "Added" : "Now Playing"}: \`\`\`css\n${Text}\n\`\`\``,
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
