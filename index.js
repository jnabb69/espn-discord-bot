require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const cron = require('node-cron');
const axios = require('axios');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const SPORTS = [
  {
    name: 'NFL',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/news',
    channelId: process.env.NFL_CHANNEL_ID,
    color: 0x013369,
  },
  {
    name: 'NBA',
    url: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/news',
    channelId: process.env.NBA_CHANNEL_ID,
    color: 0xC9082A,
  },
  {
    name: 'MLB',
    url: 'https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/news',
    channelId: process.env.MLB_CHANNEL_ID,
    color: 0x002D72,
  },
  {
    name: 'NCAAF',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/news',
    channelId: process.env.NCAAF_CHANNEL_ID,
    color: 0xFF6600,
  },
];

const sentHeadlines = new Set();

async function fetchAndPost(sport) {
  try {
    const { data } = await axios.get(sport.url);
    const articles = data.articles?.slice(0, 3) ?? [];

    const channel = await client.channels.fetch(sport.channelId);

    for (const article of articles) {
      if (sentHeadlines.has(article.headline)) continue;
      sentHeadlines.add(article.headline);

      const embed = new EmbedBuilder()
        .setColor(sport.color)
        .setTitle(article.headline)
        .setDescription(article.description ?? '')
        .setURL(article.links?.web?.href ?? '')
        .setFooter({ text: `ESPN ${sport.name}` })
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    }
  } catch (err) {
    console.error(`Error fetching ${sport.name}:`, err.message);
  }
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);

  SPORTS.forEach(fetchAndPost);

  cron.schedule('*/30 * * * *', () => {
    console.log('Checking for new ESPN stories...');
    SPORTS.forEach(fetchAndPost);
  });
});

client.login(process.env.DISCORD_TOKEN);