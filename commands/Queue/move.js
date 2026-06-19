const {
	MessageEmbed,
	Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const { validateVoiceChannelStrict, validateQueue, validateDJ, errorEmbed, errorEmbedWithFooter, actionEmbed, handleCommandError } = require("../../handlers/shared");
module.exports = {
	name: "move",

	category: "Queue",
	usage: "move <WhatSong> <ToWhere>",

	description: "Moves one Song to another Place",
	cooldown: 10,
	requiredroles: [],
	alloweduserids: [],
	run: async (client, message, args) => {
		try {
			const { member, guildId } = message;
			const channel = validateVoiceChannelStrict(client, message);
			if (!channel) return;
			try {
				let newQueue = validateQueue(client, message, guildId);
				if (!newQueue) return;
				if (!validateDJ(client, message, member, newQueue.songs[0])) return;
				if (!args[0]) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a Song-Position!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}move <SongPosition> <ToPosition>\``)
						],
					});
				}
				if (!args[1]) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a To-Move-Position!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}play <SongPosition> <ToPosition>\``)
						],
					});
				}
				let songIndex = Number(args[0]);
				if (!songIndex) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a Song-Position NUMBER!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}move <SongPosition> <ToPosition>\``)
						],
					});
				}
				let position = Number(args[1]);
				if (!position) {
					return message.reply({
						embeds: [
							errorEmbedWithFooter(client,
								"**Please add a To-Move-Position NUMBER!**",
								`**Usage:**\n> \`${client.settings.get(message.guild.id, "prefix")}play <SongPosition> <ToPosition>\``)
						],
					});
				}
				if (position >= newQueue.songs.length || position < 0) position = -1;
				if (songIndex > newQueue.songs.length - 1) return message.reply({
					embeds: [
						errorEmbed(client, "**This Song does not exist!**")
						.setDescription(`**The last Song in the Queue has the Index: \`${newQueue.songs.length}\`**`)
					],
				})
				if (position == 0) return message.reply({
					embeds: [errorEmbed(client, "**Cannot move Song before Playing Song!**")],
				})
				let song = newQueue.songs[songIndex];
				newQueue.songs.splice(songIndex);
				newQueue.addToQueue(song, position)
				message.reply({
					embeds: [actionEmbed(`Moved **${song.name}** to the **\`${position}th\`** Place right after **_${newQueue.songs[position - 1].name}_!**`, member)]
				})
			} catch (e) {
				handleCommandError(client, message, e);
			}
		} catch (e) {
			console.log(String(e.stack).bgRed)
		}
	}
}
