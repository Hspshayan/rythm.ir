const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "remove",
	description: "Removes one+ Song(s)",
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
				name: "how_many",
				description: "How many Songs from there do you want to remove? (Default: 1)",
				required: false
			}
		},
	],
	run: async (client, interaction) => {
		try {
			const { member, guildId, options } = interaction;
			const { guild } = member;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				let songIndex = options.getInteger("what_song");
				let amount = options.getInteger("how_many");
				if (!amount) amount = 1;
				if (songIndex > newQueue.songs.length - 1) return interaction.reply({
					embeds: [
						errorEmbed(client, "**This Song does not exist!**")
						.setDescription(`**The last Song in the Queue has the Index: \`${newQueue.songs.length}\`**`)
					],
					ephemeral: true
				})
				if (songIndex <= 0) return interaction.reply({
					embeds: [
						errorEmbed(client, "**You can't remove the current Song (0)!**")
						.setDescription(`**Use the \`${client.settings.get(guild.id, "prefix")}skip\` (Slash)Command instead!**`)
					],
					ephemeral: true
				})
				if (amount <= 0) return interaction.reply({
					embeds: [errorEmbed(client, "**You need to at least remove 1 Song!**")],
					ephemeral: true
				})
				newQueue.songs.splice(songIndex, amount);
				interaction.reply({
					embeds: [actionEmbed(`**Removed ${amount} Song${amount > 1 ?"s": ""} out of the Queue!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
