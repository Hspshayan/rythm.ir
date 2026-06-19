const { exceptionEmbed } = require("./embeds");

function handleCommandError(client, msgOrInteraction, e) {
	const isSlash = !!msgOrInteraction.commandName && !msgOrInteraction.content;
	console.log(e.stack ? e.stack : e);

	if (isSlash) {
		msgOrInteraction.editReply({
			content: `${client.allEmojis.x} | Error: `,
			embeds: [exceptionEmbed(e)],
			ephemeral: true,
		}).catch(() => {
			msgOrInteraction.reply({
				content: `${client.allEmojis.x} | Error: `,
				embeds: [exceptionEmbed(e)],
				ephemeral: true,
			}).catch(() => {});
		});
	} else {
		msgOrInteraction.reply({
			content: `${client.allEmojis.x} | Error: `,
			embeds: [exceptionEmbed(e)],
		});
	}
}

module.exports = { handleCommandError };
