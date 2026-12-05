// Zyrix Bot © Axelix09
import axios from 'axios';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const DEEZER_API = 'https://api.deezer.com';


export async function deezerSearch(query, limit = 10) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    throw new Error('Se requiere una búsqueda válida.');
  }
  
  const count = Math.min(Math.max(Number(limit) || 10, 1), 50);
  
  const { data } = await axios.get(`${DEEZER_API}/search`, {
    params: { q: query.trim(), limit: count },
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    timeout: 12000,
  });
  
  if (!Array.isArray(data?.data)) {
    throw new Error('La API de Deezer no devolvió resultados.');
  }
  
  return data.data.slice(0, count).map(t => ({
    id: t.id,
    title: t.title,
    duration: t.duration,
    preview: t.preview,
    explicit: Boolean(t.explicit_lyrics),
    link: t.link,
    artist: { id: t.artist?.id, name: t.artist?.name, picture: t.artist?.picture_medium },
    album: { id: t.album?.id, title: t.album?.title, cover: t.album?.cover_medium, cover_xl: t.album?.cover_xl },
  }));
}
