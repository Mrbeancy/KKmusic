const fetch = require('node-fetch');
const cheerio = require('cheerio');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { q } = req.query;
  if (!q) return res.json({ success: false, songs: [] });

  try {
    const searchUrl = `https://www.kkbox.com/tw/tc/search.php?word=${encodeURIComponent(q)}`;
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const html = await response.text();
    const $ = cheerio.load(html);
    const songs = [];

    $('a[href*="/song/"]').each((i, el) => {
      if (songs.length >= 12) return;
      const songLink = $(el).attr('href') || '';
      const songId = songLink.split('/song/')[1]?.split('?')[0]?.replace('/', '') || '';
      const title = $(el).text().trim();
      
      const parentLi = $(el).closest('li, div, tr');
      const artist = parentLi.find('a[href*="/artist/"], .artist, .singer').first().text().trim() || 'KKBOX 歌手';

      if (title && songId && !songs.some(s => s.id === songId)) {
        songs.push({
          id: songId,
          trackName: title,
          artistName: artist,
          sourceId: 'kkbox'
        });
      }
    });

    return res.json({ success: true, songs });
  } catch (error) {
    return res.json({ success: false, error: error.message, songs: [] });
  }
};
