const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "jump",
	description: "Jumps to a specific Song in the Queue",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"Integer": {
			name: "position",
			description: "To which Song do you want to jump in the Queue?",
			required: true
		}
	}],
	run: async (client, interaction) => {
		try {
			const { member, guildId, options } = interaction;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				if (!validateDJ(client, interaction, member, newQueue.songs[0])) return;
				let Position = options.getInteger("position")
				if (Position > newQueue.songs.length - 1 || Position < 0) return interaction.reply({
					embeds: [errorEmbed(client, `**The Position must be between \`0\` and \`${newQueue.songs.length - 1}\`!**`)],
					ephemeral: true
				})
				await newQueue.jump(Position);
				interaction.reply({
					embeds: [actionEmbed(`**Jumped to the \`${Position}th\` Song in the Queue!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
