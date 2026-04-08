const axios = require("axios");

module.exports = () => ({
  name: "SoundCloud Downloader",
  triggers: ["sc", "soundcloud"],
  description: "Download songs from SoundCloud by searching with a name",
  category: "Media",
  react: "🎧",
  credits: "Owner: Huseyn Memmedov | t.me/silgiteam",

  run: async ({ m, Cypher, text }) => {
    try {
      if (!text) {
        return m.reply("❌ Please provide a song name.\nExample: .sc Eminem Mockingbird");
      }

      await m.reply("🔎 Searching on SoundCloud...");

      const client_ids = [
        "yNSW5UvBmb1A5j7qPUtIMuB9Itx3jsOC",
        "EsIST4DWFy7hEa8mvPoVwdjZ4NTZqmei"
      ];

      let track = null;
      let workingClient = null;

      for (const client_id of client_ids) {
        try {
          const res = await axios.get("https://api-v2.soundcloud.com/search/tracks", {
            params: {
              q: text,
              client_id,
              limit: 1
            }
          });

          if (res.data?.collection?.length) {
            track = res.data.collection[0];
            workingClient = client_id;
            break;
          }
        } catch (e) {}
      }

      if (!track || !workingClient) {
        return m.reply("❌ No results found or all client IDs failed.");
      }

      await m.reply(`🎶 Found:\n${track.title}\n\n⬇️ Downloading...`);

      const stream = await axios.get(
        `https://api-v2.soundcloud.com/tracks/${track.id}/streams?client_id=${workingClient}`
      );

      const audioUrl = stream.data?.http_mp3_128_url;

      if (!audioUrl) {
        return m.reply("❌ Unable to fetch audio stream.");
      }

      await Cypher.sendMessage(
        m.chat,
        {
          audio: { url: audioUrl },
          mimetype: "audio/mpeg",
          fileName: `${track.title}.mp3`
        },
        { quoted: m }
      );

    } catch (error) {
      console.error(error);
      await m.reply("❌ An error occurred while downloading.");
    }
  }
});