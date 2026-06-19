const baseConfig = require("./config.json");

const config = {
  ...baseConfig,
  token: process.env.DISCORD_BOT_TOKEN || baseConfig.token,
  ksoftapi: process.env.KSOFT_API_KEY || baseConfig.ksoftapi,
  youtubeCookie: process.env.YOUTUBE_COOKIE || baseConfig.youtubeCookie,
  spotify_api: {
    ...baseConfig.spotify_api,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET || baseConfig.spotify_api.clientSecret,
    clientId: process.env.SPOTIFY_CLIENT_ID || baseConfig.spotify_api.clientId,
  },
};

module.exports = config;
