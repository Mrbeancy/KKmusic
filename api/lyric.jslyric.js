const fetch = require('node-fetch');
const cheerio = require('cheerio');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { id } = req.query;
  if (!id) return res.json({ success: false, lyrics: '' });

  try {
    const songUrl = `https://www.kkbox.com/tw/tc/song/${id}`;
    const response = await fetch(songUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const html = await response.text();
    const $ = cheerio.load(html);

    let lyricsText = '';

    // 1. 從 JSON-LD 結構化資料中提取完整正版歌詞
    $('script[type="application/ld+json"]').each((i, el) => {
      try {
        const jsonData = JSON.parse($(el).html());
        if (jsonData.lyrics && jsonData.lyrics.text) {
          lyricsText = jsonData.lyrics.text;
        }
      } catch (e) {}
    });

    // 2. 備援：若無 JSON-LD 則從網頁元素提取
    if (!lyricsText) {
      lyricsText = $('.lyrics, .lyrics-text, [class*="lyrics"]').text().trim();
    }

    return res.json({
      success: true,
      id,
      lyrics: lyricsText || '此歌曲暫無歌詞'
    });
  } catch (error) {
    return res.json({ success: false, error: error.message, lyrics: '' });
  }
};
