/*
  Extensión de ejemplo para KAIRO (datos de AniList, https://anilist.co).
  Es el cuerpo de una función que recibe "http" y devuelve un objeto.
  Por eso empieza con "return": KAIRO la ejecuta por dentro.

  Qué debe devolver cada función:
    popular(page)      -> [{ title, cover, url }]
    search(q, page)    -> [{ title, cover, url }]
    episodes(url)      -> [{ name, url }]
    sources(url)       -> [{ quality, url }]   (MP4 o .m3u8)

  Esta extensión trae títulos y portadas reales. No incluye videos:
  en sources() devuelve un video de prueba para comprobar el flujo.
*/
const API = 'https://graphql.anilist.co';

// Si la fuente no responde en 15 segundos, KAIRO muestra un error en lugar de quedarse esperando
const limite = (ms) =>
  new Promise((_, no) => setTimeout(() => no(Error('La fuente tardó demasiado en responder')), ms));

const pedir = async (query, variables) => {
  const r = await Promise.race([
    http(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables })
    }),
    limite(15000)
  ]);
  const j = await r.json();
  if (j.errors) throw Error(j.errors[0].message);
  return j.data;
};

const LISTA =
  'query($p:Int,$s:String){Page(page:$p,perPage:20){media(type:ANIME,search:$s,sort:[POPULARITY_DESC],isAdult:false){id title{romaji english}coverImage{large}}}}';

const mapa = (d) =>
  d.Page.media.map((a) => ({
    title: a.title.english || a.title.romaji,
    cover: a.coverImage.large,
    url: String(a.id)
  }));

return {
  name: 'Ejemplo AniList',

  popular: async (page = 1) => mapa(await pedir(LISTA, { p: page, s: null })),

  search: async (q, page = 1) => mapa(await pedir(LISTA, { p: page, s: q })),

  episodes: async (id) => {
    const d = (
      await pedir(
        'query($id:Int){Media(id:$id,type:ANIME){episodes nextAiringEpisode{episode}}}',
        { id: Number(id) }
      )
    ).Media;
    let n = d.episodes || (d.nextAiringEpisode ? d.nextAiringEpisode.episode - 1 : 0) || 12;
    n = Math.min(n, 150);
    return Array.from({ length: n }, (_, i) => ({
      name: 'Episodio ' + (i + 1),
      url: id + '/' + (i + 1)
    }));
  },

  sources: async (epUrl) => [
    {
      quality: 'Video de prueba (MP4)',
      url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
    }
  ]
};
