const {
  MessageEmbed,
  Message
} = require("discord.js");
const config = require("../../botconfig/config.json");
const ee = require("../../botconfig/embed.json");
const settings = require("../../botconfig/settings.json");
const FiltersSettings = require("../../botconfig/filters.json");
const { handleCommandError } = require("../../handlers/shared");

module.exports = {
  name: "filters",

  category: "Filter",
  usage: "filters",
  aliases: ["listfilter", "listfilters", "allfilters"],

  description: "List all active and possible Filters!",
  cooldown: 5,
  requiredroles: [],
  alloweduserids: [],
  run: async (client, message, args) => {
    try {
      const { member, guildId } = message;
      try {
        let newQueue = client.distube.getQueue(guildId);
        if (!newQueue || !newQueue.songs || newQueue.songs.length == 0) return message.reply({
          embeds: [
            new MessageEmbed()
            .setColor(ee.wrongcolor)
            .setFooter(ee.footertext, ee.footericon)
            .addField("**All available Filters:**", Object.keys(FiltersSettings).map(f => `\`${f}\``).join(", ") + "\n\n**Note:**\n> *All filters, starting with custom are having there own Command, please use them to define what custom amount u want!*")
          ],
        })
        return message.reply({
          embeds: [
            new MessageEmbed()
            .setColor(ee.wrongcolor)
            .setFooter(ee.footertext, ee.footericon)
            .addField("**All available Filters:**", Object.keys(FiltersSettings).map(f => `\`${f}\``).join(", ") + "\n\n**Note:**\n> *All filters, starting with custom are having there own Command, please use them to define what custom amount u want!*")
            .addField("**All __current__ Filters:**", newQueue.filters.map(f => `\`${f}\``).join(", "))
          ],
        })
      } catch (e) {
        handleCommandError(client, message, e);
      }
    } catch (e) {
      console.log(String(e.stack).bgRed)
    }
  }
}
