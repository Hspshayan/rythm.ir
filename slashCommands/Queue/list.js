const {
	MessageEmbed,
	MessageSelectMenu,
	MessageActionRow
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "list",
	description: "Lists the current Queue",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, interaction) => {
		try {
			const { member, guildId } = interaction;
			const { guild } = member;
			const channel = validateVoiceChannelStrict(client, interaction);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, interaction, guildId);
				if (!newQueue) return;
				let embeds = [];
				let k = 10;
				let theSongs = newQueue.songs;
				for (let i = 0; i < theSongs.length; i += 10) {
					let qus = theSongs;
					const current = qus.slice(i, k)
					let j = i;
					const info = current.map((track) => `**${j++} -** [\`${String(track.name).replace(/\[/igu, "{").replace(/\]/igu, "}").substr(0, 60)}\`](${track.url}) - \`${track.formattedDuration}\``).join("\n")
					const embed = new MessageEmbed()
						.setColor(ee.color)
						.setDescription(`${info}`)
					if (i < 10) {
						embed.setTitle(`**Top ${theSongs.length > 50 ? 50 : theSongs.length} | Queue of ${guild.name}**`)
						embed.setDescription(`**(0) Current Song:**\n> [\`${theSongs[0].name.replace(/\[/igu, "{").replace(/\]/igu, "}")}\`](${theSongs[0].url})\n\n${info}`)
					}
					embeds.push(embed);
					k += 10;
				}
				embeds[embeds.length - 1] = embeds[embeds.length - 1]
					.setFooter(ee.footertext + `\n${theSongs.length} Songs in the Queue | Duration: ${newQueue.formattedDuration}`, ee.footericon)
				let pages = []
				for (let i = 0; i < embeds.length; i += 3) {
					pages.push(embeds.slice(i, i + 3));
				}
				pages = pages.slice(0, 24)
				const Menu = new MessageSelectMenu()
					.setCustomId("QUEUEPAGES")
					.setPlaceholder("Select a Page")
					.addOptions([
						pages.map((page, index) => {
							let Obj = {};
							Obj.label = `Page ${index}`
							Obj.value = `${index}`;
							Obj.description = `Shows the ${index}/${pages.length - 1} Page!`
							return Obj;
						})
					])
				const row = new MessageActionRow().addComponents([Menu])
				interaction.reply({
					embeds: [embeds[0]],
					components: [row],
					ephemeral: true
				});
				client.on('interactionCreate', (i) => {
					if (!i.isSelectMenu()) return;
					if (i.customId === "QUEUEPAGES" && i.applicationId == client.user.id) {
						i.reply({
							embeds: pages[Number(i.values[0])],
							ephemeral: true
						}).catch(e => {})
					}
				});
			} catch (e) {
				handleCommandError(client, interaction, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
