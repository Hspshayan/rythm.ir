const { MessageEmbed } = require("discord.js");
const ee = require("../../botconfig/embed.json");
const { check_if_dj } = require("../functions");
const { errorEmbed, errorEmbedWithFooter } = require("./embeds");

function validateVoiceChannel(client, msgOrInteraction, { checkFull = false } = {}) {
	const { member } = msgOrInteraction;
	const { guild } = member;
	const { channel } = member.voice;
	const isSlash = !!msgOrInteraction.commandName && !msgOrInteraction.content;
	const replyOpts = isSlash ? { ephemeral: true } : {};

	if (!channel) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbed(client, `**Please join ${guild.me.voice.channel ? "__my__" : "a"} VoiceChannel First!**`)
			],
			...replyOpts,
		});
		return null;
	}
	if (checkFull && channel.userLimit != 0 && channel.full) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbedWithFooter(client, "Your Voice Channel is full, I can't join!")
			],
			...replyOpts,
		});
		return null;
	}
	if (channel.guild.me.voice.channel && channel.guild.me.voice.channel.id != channel.id) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbedWithFooter(client, "I am already connected somewhere else")
			],
			...replyOpts,
		});
		return null;
	}
	return channel;
}

function validateVoiceChannelStrict(client, msgOrInteraction) {
	const { member } = msgOrInteraction;
	const { guild } = member;
	const { channel } = member.voice;
	const isSlash = !!msgOrInteraction.commandName && !msgOrInteraction.content;
	const replyOpts = isSlash ? { ephemeral: true } : {};

	if (!channel) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbed(client, `**Please join ${guild.me.voice.channel ? "my" : "a"} VoiceChannel First!**`)
			],
			...replyOpts,
		});
		return null;
	}
	if (channel.guild.me.voice.channel && channel.guild.me.voice.channel.id != channel.id) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbedWithFooter(client, "Join __my__ Voice Channel!", `<#${guild.me.voice.channel.id}>`)
			],
			...replyOpts,
		});
		return null;
	}
	return channel;
}

function validateQueue(client, msgOrInteraction, guildId) {
	const isSlash = !!msgOrInteraction.commandName && !msgOrInteraction.content;
	const replyOpts = isSlash ? { ephemeral: true } : {};
	const newQueue = client.distube.getQueue(guildId);

	if (!newQueue || !newQueue.songs || newQueue.songs.length == 0) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbed(client, "**I am nothing Playing right now!**")
			],
			...replyOpts,
		});
		return null;
	}
	return newQueue;
}

function validateDJ(client, msgOrInteraction, member, song) {
	const isSlash = !!msgOrInteraction.commandName && !msgOrInteraction.content;
	const replyOpts = isSlash ? { ephemeral: true } : {};
	const djResult = check_if_dj(client, member, song);

	if (djResult) {
		msgOrInteraction.reply({
			embeds: [
				errorEmbedWithFooter(
					client,
					"**You are not a DJ and not the Song Requester!**",
					`**DJ-ROLES:**\n> ${djResult}`
				)
			],
			...replyOpts,
		});
		return false;
	}
	return true;
}

module.exports = {
	validateVoiceChannel,
	validateVoiceChannelStrict,
	validateQueue,
	validateDJ,
};
