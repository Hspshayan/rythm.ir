const { MessageEmbed } = require("discord.js");
const ee = require("../../botconfig/embed.json");

function errorEmbed(client, title) {
	return new MessageEmbed()
		.setColor(ee.wrongcolor)
		.setTitle(`${client.allEmojis.x} ${title}`);
}

function errorEmbedWithFooter(client, title, description) {
	const embed = new MessageEmbed()
		.setColor(ee.wrongcolor)
		.setFooter(ee.footertext, ee.footericon)
		.setTitle(`${client.allEmojis.x} ${title}`);
	if (description) embed.setDescription(description);
	return embed;
}

function actionEmbed(title, member) {
	return new MessageEmbed()
		.setColor(ee.color)
		.setTimestamp()
		.setTitle(title)
		.setFooter(`Action by: ${member.user.tag}`, member.user.displayAvatarURL({ dynamic: true }));
}

function exceptionEmbed(error) {
	return new MessageEmbed()
		.setColor(ee.wrongcolor)
		.setDescription(`\`\`\`${error}\`\`\``);
}

module.exports = {
	errorEmbed,
	errorEmbedWithFooter,
	actionEmbed,
	exceptionEmbed,
};
