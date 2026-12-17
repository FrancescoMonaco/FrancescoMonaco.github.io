const userId = 'Piowithoutblood';
const endpoint = `https://lastfm-last-played.biancarosa.com.br/${encodeURIComponent(userId)}/latest-song`;

async function loadLastFmTrack() {
  const container = document.querySelector('.last-fm-info');
  if (!container) return;

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const track = data?.track;
    if (!track || !track.name) return;

    const trackName = track.name;
    const artistName = track.artist?.['#text'] || '';
    const nowPlaying = track['@attr']?.nowplaying === 'true';

    const images = Array.isArray(track.image) ? track.image : [];
    const albumImageUrl =
      images.find((img) => img?.size === 'large')?.['#text'] ||
      images.find((img) => img?.['#text'])?.['#text'] ||
      '';

    const nodes = [];

    if (albumImageUrl) {
      const albumArt = document.createElement('img');
      albumArt.src = albumImageUrl;
      albumArt.alt = `Album art for ${trackName}`;
      nodes.push(albumArt);
    }

    const trackInfo = document.createElement('small');
    trackInfo.textContent = artistName ? `${trackName} by ${artistName}` : trackName;
    nodes.push(trackInfo);

    if (nowPlaying) {
      const waveGif = document.createElement('img');
      waveGif.src = './Content/giphy.webp';
      waveGif.alt = 'Wave Animation';
      waveGif.style.width = '200px';
      waveGif.style.height = '50px';
      nodes.push(waveGif);
    }

    container.replaceChildren(...nodes);
  } catch (error) {
    console.error('Error fetching Last.fm data:', error);
    container.replaceChildren();
  }
}

loadLastFmTrack();
