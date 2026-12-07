(function() {
const DISCORD_SERVER_ID = '1159501560997498952';

    async function updateDiscordCount() {
      try {
        const res = await fetch(`https://discord.com/api/guilds/${DISCORD_SERVER_ID}/widget.json`);
        const data = await res.json();
        const el = document.getElementById('discord-count');
        if (el && data.presence_count !== undefined) {
          el.textContent = data.presence_count;
        }
      } catch (e) {
        // Silently fail â€” button still works without the count
      }
    }

    updateDiscordCount();
    setInterval(updateDiscordCount, 60000); // Refresh every 60 seconds
})();
