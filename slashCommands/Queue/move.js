const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "move",
	description: "Moves one Song to another Place",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	options: [
		{
			"Integer": {
				name: "what_song",
				description: "What Song Index do you want to remove?",
				required: true
			}
		},
		{
			"Integer": {
				name: "to_where",
				description: "To where should I move the Song? (1 == after current, -1 == Top)",
				required: true
			}
		},
	],
	run: async (client, interaction) => {
		try {
			const { member, guildId, options } = interaction;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				let songIndex = options.getInteger("what_song");
				let position = options.getInteger("to_where");
				if (position >= newQueue.songs.length || position < 0) position = -1;
				if (songIndex > newQueue.songs.length - 1) return interaction.reply({
					embeds: [
						errorEmbed(client, "**This Song does not exist!**")
						.setDescription(`**The last Song in the Queue has the Index: \`${newQueue.songs.length}\`**`)
					],
					ephemeral: true
				})
				if (position == 0) return interaction.reply({
					embeds: [errorEmbed(client, "**Cannot move Song before Playing Song!**")],
					ephemeral: true
				})
				let song = newQueue.songs[songIndex];
				newQueue.songs.splice(songIndex);
				newQueue.addToQueue(song, position)
				interaction.reply({
					embeds: [actionEmbed(`Moved **${song.name}** to the **\`${position}th\`** Place right after **_${newQueue.songs[position - 1].name}_!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
