/**
 * Función serverless para Vercel (/api/playlist)
 * Devuelve la playlist curada de Spotify en modo solo lectura (sin login para la visitante).
 *
 * Variables de entorno en Vercel (Settings -> Environment Variables):
 *   SPOTIFY_PLAYLIST_ID    = ID o enlace público de tu playlist de Spotify
 *   SPOTIFY_CLIENT_ID      = (Opcional) Client ID de Spotify Developer Dashboard
 *   SPOTIFY_CLIENT_SECRET  = (Opcional) Client Secret de Spotify Developer Dashboard
 */

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
const SPOTIFY_ID_RE = /^[a-zA-Z0-9]{10,32}$/;

let spotifyTokenCache = null;
let playlistCache = null;

function stripWrappingQuotes(value) {
  return String(value || '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

function extractPlaylistId(raw) {
  const value = stripWrappingQuotes(raw);
  if (!value) return '';
  if (SPOTIFY_ID_RE.test(value)) return value;
  const uriMatch = value.match(/spotify:playlist:([a-zA-Z0-9]{10,32})/i);
  if (uriMatch) return uriMatch[1];
  const urlMatch = value.match(/playlist\/([a-zA-Z0-9]{10,32})/i);
  if (urlMatch) return urlMatch[1];
  return '';
}

function safeSpotifyUrl(raw) {
  if (typeof raw !== 'string') return null;
  return raw.startsWith('https://open.spotify.com/') ? raw : null;
}

function safeImageUrl(raw) {
  if (typeof raw !== 'string') return null;
  return raw.startsWith('https://') ? raw : null;
}

function cleanText(raw) {
  return typeof raw === 'string'
    ? raw.replace(/\u00a0/g, ' ').replace(/<[^>]*>/g, '').trim()
    : '';
}

function getQueryParam(req, key) {
  if (req.query && typeof req.query[key] === 'string') {
    return req.query[key];
  }
  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    return parsed.searchParams.get(key) || '';
  } catch {
    return '';
  }
}

function withTimeout(ms) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(ms);
  }
  return undefined;
}

function sendJson(res, statusCode, payload, cacheHeader) {
  if (cacheHeader && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', cacheHeader);
  }
  return res.status(statusCode).json(payload);
}

async function getSpotifyAppToken(clientId, clientSecret) {
  if (spotifyTokenCache && spotifyTokenCache.expiresAt > Date.now()) {
    return spotifyTokenCache.token;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
  const resp = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
    signal: withTimeout(5000),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.access_token) {
    return null;
  }

  const ttlMs = Math.max(60, (data.expires_in || 3600) - 60) * 1000;
  spotifyTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + ttlMs,
  };
  return data.access_token;
}

function normalizeApiTracks(items, fallbackCover) {
  if (!Array.isArray(items)) return [];
  return items
    .map((entry) => entry?.track || entry?.item || null)
    .filter((t) => Boolean(t && t.id && t.name))
    .slice(0, 50)
    .map((t) => ({
      id: t.id,
      name: cleanText(t.name),
      artists:
        (t.artists || [])
          .map((a) => cleanText(a?.name))
          .filter(Boolean)
          .join(', ') || 'Artista',
      album: cleanText(t.album?.name),
      image:
        safeImageUrl(
          t.album?.images?.[0]?.url || t.album?.images?.[t.album.images.length - 1]?.url
        ) || fallbackCover,
      previewUrl: safeImageUrl(t.preview_url),
      durationMs: typeof t.duration_ms === 'number' ? t.duration_ms : 0,
      url: safeSpotifyUrl(t.external_urls?.spotify) || `https://open.spotify.com/track/${t.id}`,
    }));
}

async function fetchSpotifyOEmbed(playlistId) {
  try {
    const target = `https://open.spotify.com/playlist/${encodeURIComponent(playlistId)}`;
    const resp = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(target)}`, {
      signal: withTimeout(4500),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data || typeof data !== 'object') return null;
    return {
      name: cleanText(data.title) || 'Nuestra Playlist',
      description: '',
      image: safeImageUrl(data.thumbnail_url),
      owner: '',
      trackCount: 0,
      url: target,
    };
  } catch {
    return null;
  }
}

function parseEmbedEntity(html) {
  const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (nextMatch) {
    try {
      const data = JSON.parse(nextMatch[1]);
      const entity = data?.props?.pageProps?.state?.data?.entity;
      if (entity && Array.isArray(entity.trackList) && entity.trackList.length > 0) {
        return entity;
      }
    } catch {
      // Continuar con initial-state
    }
  }

  const stateMatch = html.match(/<script id="initial-state"[^>]*>([\s\S]*?)<\/script>/);
  if (stateMatch) {
    try {
      const decoded = Buffer.from(stateMatch[1].trim(), 'base64').toString('utf8');
      const data = JSON.parse(decoded);
      const entity = data?.state?.data?.entity || data?.data?.entity;
      if (entity && Array.isArray(entity.trackList) && entity.trackList.length > 0) {
        return entity;
      }
    } catch {
      // Sin datos parseables
    }
  }

  return null;
}

async function fetchSpotifyEmbedPlaylist(playlistId) {
  try {
    const resp = await fetch(
      `https://open.spotify.com/embed/playlist/${encodeURIComponent(playlistId)}`,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
        },
        signal: withTimeout(6500),
      }
    );
    if (!resp.ok) return null;
    const html = await resp.text();
    const entity = parseEmbedEntity(html);
    if (!entity) return null;

    const sources = Array.isArray(entity.coverArt?.sources) ? entity.coverArt.sources : [];
    const largestCover = sources.reduce((best, cur) => {
      if (!cur?.url) return best;
      if (!best || (cur.width || 0) > (best.width || 0)) return cur;
      return best;
    }, null);
    const smallestCover = sources.reduce((best, cur) => {
      if (!cur?.url) return best;
      if (!best || (cur.width || 9999) < (best.width || 9999)) return cur;
      return best;
    }, null);

    const coverUrl = safeImageUrl(largestCover?.url);
    const thumbUrl = safeImageUrl(smallestCover?.url) || coverUrl;

    const tracks = entity.trackList
      .map((item) => {
        const uriParts = typeof item?.uri === 'string' ? item.uri.split(':') : [];
        const id = uriParts.length === 3 && SPOTIFY_ID_RE.test(uriParts[2]) ? uriParts[2] : '';
        const name = cleanText(item?.title);
        if (!id || !name) return null;
        return {
          id,
          name,
          artists: cleanText(item?.subtitle) || 'Artista',
          album: '',
          image: thumbUrl,
          previewUrl: safeImageUrl(item?.audioPreview?.url),
          durationMs: typeof item?.duration === 'number' ? item.duration : 0,
          url: `https://open.spotify.com/track/${id}`,
        };
      })
      .filter(Boolean)
      .slice(0, 50);

    if (tracks.length === 0) return null;

    return {
      configured: true,
      apiEnabled: true,
      source: 'spotify-embed',
      playlistId,
      playlist: {
        name: cleanText(entity.name || entity.title) || 'Nuestra Playlist',
        description: '',
        image: coverUrl,
        owner: cleanText(entity.subtitle),
        trackCount: tracks.length,
        url: `https://open.spotify.com/playlist/${playlistId}`,
      },
      tracks,
    };
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    if (typeof res.setHeader === 'function') res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Método no permitido' });
  }

  const clientId = stripWrappingQuotes(
    process.env.SPOTIFY_CLIENT_ID || process.env.VITE_SPOTIFY_CLIENT_ID || ''
  );
  const clientSecret = stripWrappingQuotes(process.env.SPOTIFY_CLIENT_SECRET || '');
  const envPlaylistId = extractPlaylistId(
    process.env.SPOTIFY_PLAYLIST_ID ||
      process.env.SPOTIFY_PLAYLIST_URL ||
      process.env.VITE_SPOTIFY_PLAYLIST_ID ||
      ''
  );
  const queryPlaylistId = extractPlaylistId(getQueryParam(req, 'id'));
  const playlistId = envPlaylistId || queryPlaylistId;

  if (!playlistId) {
    return sendJson(
      res,
      200,
      {
        configured: false,
        apiEnabled: false,
        source: 'none',
        playlistId: '',
        playlist: null,
        tracks: [],
      },
      'no-store'
    );
  }

  if (playlistCache && playlistCache.id === playlistId && playlistCache.expiresAt > Date.now()) {
    return sendJson(
      res,
      200,
      playlistCache.payload,
      's-maxage=300, stale-while-revalidate=600'
    );
  }

  let apiMeta = null;

  if (clientId && clientSecret) {
    try {
      const token = await getSpotifyAppToken(clientId, clientSecret);
      if (token) {
        const headers = { Authorization: `Bearer ${token}` };
        const resp = await fetch(`${SPOTIFY_API_BASE}/playlists/${encodeURIComponent(playlistId)}`, {
          headers,
          signal: withTimeout(5500),
        });

        if (resp.ok) {
          const raw = await resp.json();
          const rawCover = safeImageUrl(raw.images?.[0]?.url);
          const container =
            raw.items?.items && raw.items.items.length > 0 ? raw.items : raw.tracks;
          let tracks = normalizeApiTracks(container?.items, rawCover);

          // Si el objeto principal no trajo canciones, intenta /items y /tracks directamente
          if (tracks.length === 0) {
            for (const sub of ['items', 'tracks']) {
              const subResp = await fetch(
                `${SPOTIFY_API_BASE}/playlists/${encodeURIComponent(playlistId)}/${sub}?limit=50`,
                { headers, signal: withTimeout(4500) }
              );
              if (subResp.ok) {
                const subData = await subResp.json();
                tracks = normalizeApiTracks(subData?.items, rawCover);
                if (tracks.length > 0) break;
              }
            }
          }

          apiMeta = {
            name: cleanText(raw.name) || 'Nuestra Playlist',
            description: cleanText(raw.description),
            image: rawCover,
            owner: cleanText(raw.owner?.display_name),
            trackCount: typeof container?.total === 'number' ? container.total : tracks.length,
            url:
              safeSpotifyUrl(raw.external_urls?.spotify) ||
              `https://open.spotify.com/playlist/${playlistId}`,
          };

          if (tracks.length > 0) {
            let source = 'spotify-api';
            if (tracks.some((t) => !t.previewUrl)) {
              const embedData = await fetchSpotifyEmbedPlaylist(playlistId);
              if (embedData?.tracks?.length) {
                source = 'spotify-api+embed';
                const previewById = new Map();
                for (const et of embedData.tracks) {
                  if (et.id && et.previewUrl) previewById.set(et.id, et.previewUrl);
                }
                for (const t of tracks) {
                  if (!t.previewUrl && previewById.has(t.id)) {
                    t.previewUrl = previewById.get(t.id) || null;
                  }
                }
              }
            }

            const payload = {
              configured: true,
              apiEnabled: true,
              source,
              playlistId,
              playlist: apiMeta,
              tracks,
            };
            playlistCache = {
              id: playlistId,
              payload,
              expiresAt: Date.now() + 5 * 60 * 1000,
            };
            return sendJson(res, 200, payload, 's-maxage=300, stale-while-revalidate=600');
          }
        }
      }
    } catch {
      // Continuar con respaldo público
    }
  }

  const embedPayload = await fetchSpotifyEmbedPlaylist(playlistId);
  if (embedPayload) {
    if (apiMeta && embedPayload.playlist) {
      embedPayload.playlist.name = apiMeta.name || embedPayload.playlist.name;
      embedPayload.playlist.description = apiMeta.description || embedPayload.playlist.description;
      embedPayload.playlist.image = apiMeta.image || embedPayload.playlist.image;
      embedPayload.playlist.owner = apiMeta.owner || embedPayload.playlist.owner;
      embedPayload.playlist.url = apiMeta.url || embedPayload.playlist.url;
    }
    playlistCache = {
      id: playlistId,
      payload: embedPayload,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    return sendJson(res, 200, embedPayload, 's-maxage=300, stale-while-revalidate=600');
  }

  const oembedMeta = apiMeta || (await fetchSpotifyOEmbed(playlistId));
  return sendJson(
    res,
    200,
    {
      configured: true,
      apiEnabled: false,
      source: 'embed-only',
      playlistId,
      playlist: oembedMeta,
      tracks: [],
    },
    's-maxage=60'
  );
}
