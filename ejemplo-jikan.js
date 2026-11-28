/*
  Extensión de ejemplo para KAIRO.
  Es el cuerpo de una función que recibe "http" y devuelve un objeto.
  Por eso empieza con "return": no es un script normal, KAIRO lo ejecuta por dentro.

  Qué debe devolver cada función:
    popular(page)      -> [{ title, cover, url }]
    search(q, page)    -> [{ title, cover, url }]
    episodes(url)      -> [{ name, url }]
    sources(url)       -> [{ quality, url }]   (MP4 o .m3u8)

  Esta extensión obtiene títulos, portadas y episodios reales de la API pública
  Jikan (https://jikan.moe). No incluye videos: en sources() devuelve un MP4
  de prueba para que puedas comprobar todo el flujo.
*/
const API = 'https://api.jikan.moe/v4';

const get = async (path) => (await http(API + path)).json();

const lista = (j) => (j.data || []).map((a) => ({
  title: a.title,
  cover: a.images && a.images.jpg ? a.images.jpg.image_url : '',
  url: String(a.mal_id)
}));

return {
  name: 'Ejemplo Jikan',

  popular: async (page = 1) =>
    lista(await get('/top/anime?sfw=true&page=' + page)),

  search: async (q, page = 1) =>
    lista(await get('/anime?sfw=true&q=' + encodeURIComponent(q) + '&page=' + page)),

  episodes: async (id) => {
    const j = await get('/anime/' + id + '/episodes');
    let eps = (j.data || []).map((e) => ({
      name: 'Episodio ' + e.mal_id + (e.title ? ' · ' + e.title : ''),
      url: id + '/' + e.mal_id
    }));
    if (!eps.length) {
      const d = (await get('/anime/' + id)).data || {};
      const n = Math.min(d.episodes || 1, 24);
      eps = Array.from({ length: n }, (_, i) => ({
        name: 'Episodio ' + (i + 1),
        url: id + '/' + (i + 1)
      }));
    }
    return eps;
  },

  sources: async (epUrl) => [
    {
      quality: 'Video de prueba (MP4)',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    }
  ]
};
