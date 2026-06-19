const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannel, handleCommandError, SLASH_MIX_LINKS, resolveMixLink } = require("../../handlers/shared");
module.exports = {
	name: "mix",
	description: "Plays a defined Mix",
	cooldown: 2,
	requiredroles: [],
	alloweduserids: [],
	options: [{
		"StringChoices": {
			name: "what_mix",
			description: "What Mix do you want?",
			required: true,
			choices: [
				["Blues Mix", "blues"],
				["Charts Mix", "charts"],
				["Chill Mix", "chill"],
				["Default Mix", "default"],
				["Heavymetal Mix", "heavymetal"],
				["Gaming Mix", "gaming"],
				["Jazz Mix", "jazz"],
				["Metal Mix", "metal"],
				["Magic-Release Mix", "magic-release"],
				["NCS Mix", "ncs"],
				["No Copyright Mix", "nocopyright"],
				["Old Gaming Mix", "oldgaming"],
				["Pop Mix", "pop"],
				["Remixes Mix", "remixes"],
				["Rock Mix", "rock"],
				["Strange-Fruits Mix", "strange-fruits-gaming"],
			]
		}
	}],
	run: async (client, interaction) => {
		try {
			const { member, channelId, guildId, options } = interaction;
			const { guild } = member;
			const channel = validateVoiceChannel(client, interaction, { checkFull: true });
			if (!channel) return;
			let args = [options.getString("what_mix")];
			let link = resolveMixLink(args[0], SLASH_MIX_LINKS);
			await interaction.reply({
				content: `${client.allEmojis.loading} Loading the **'${args[0] ? args[0] : "Default"}' Music Mix**`,
				ephemeral: true
			});
			try {
				let queue = client.distube.getQueue(guildId)
				let opts = {
					member: member,
				}
				if (!queue) opts.textChannel = guild.channels.cache.get(channelId)
				await client.distube.playVoiceChannel(channel, link, opts)
				interaction.editReply({
					content: `${queue?.songs?.length > 0 ? "Loaded" : "Now Playing"}: the **'${args[0] ? args[0] : "Default"}'**`,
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
