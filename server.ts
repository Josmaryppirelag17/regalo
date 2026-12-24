import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import sendEmailHandler from './api/send-email.js';

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
const SPOTIFY_ID_RE = /^[a-zA-Z0-9]{10,32}$/;

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Cached Spotify Client Credentials token (server-side only)
let spotifyTokenCache: { token: string; expiresAt: number } | null = null;
let playlistCache: { id: string; payload: unknown; expiresAt: number } | null = null;

function extractPlaylistId(raw: string): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  if (SPOTIFY_ID_RE.test(value)) return value;
  const uriMatch = value.match(/^spotify:playlist:([a-zA-Z0-9]{10,32})$/);
  if (uriMatch) return uriMatch[1];
  const urlMatch = value.match(/open\.spotify\.com\/(?:embed\/)?playlist\/([a-zA-Z0-9]{10,32})/);
  if (urlMatch) return urlMatch[1];
  return '';
}

function safeSpotifyUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  return raw.startsWith('https://open.spotify.com/') ? raw : null;
}

function safeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  return raw.startsWith('https://') ? raw : null;
}

async function getSpotifyAppToken(clientId: string, clientSecret: string): Promise<string | null> {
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
  });

  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
  };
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

// Email reply handler (also works on Vercel via /api/send-email.js)
app.post('/api/send-email', async (req, res) => {
  await sendEmailHandler(req, res);
});

interface NormalizedTrack {
  id: string;
  name: string;
  artists: string;
  album: string;
  image: string | null;
  previewUrl: string | null;
  durationMs: number;
  url: string | null;
}

interface NormalizedPlaylistPayload {
  configured: boolean;
  apiEnabled: boolean;
  playlistId: string;
  playlist: {
    name: string;
    description: string;
    image: string | null;
    owner: string;
    trackCount: number;
    url: string | null;
  } | null;
  tracks: NormalizedTrack[];
}

function cleanText(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\u00a0/g, ' ').trim() : '';
}

async function fetchSpotifyEmbedPlaylist(playlistId: string): Promise<NormalizedPlaylistPayload | null> {
  try {
    const resp = await fetch(`https://open.spotify.com/embed/playlist/${encodeURIComponent(playlistId)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NavidadContigo/1.0)',
        Accept: 'text/html',
      },
    });
    if (!resp.ok) return null;
    const html = await resp.text();
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) return null;

    const data = JSON.parse(match[1]) as {
      props?: {
        pageProps?: {
          state?: {
            data?: {
              entity?: {
                name?: string;
                title?: string;
                subtitle?: string;
                coverArt?: { sources?: Array<{ url?: string; width?: number }> };
                trackList?: Array<{
                  uri?: string;
                  title?: string;
                  subtitle?: string;
                  duration?: number;
                  audioPreview?: { url?: string | null } | null;
                }>;
              };
            };
          };
        };
      };
    };

    const entity = data?.props?.pageProps?.state?.data?.entity;
    if (!entity || !Array.isArray(entity.trackList) || entity.trackList.length === 0) {
      return null;
    }

    const sources = entity.coverArt?.sources || [];
    const largestCover = sources.reduce<{ url?: string; width?: number } | null>((best, cur) => {
      if (!cur?.url) return best;
      if (!best || (cur.width || 0) > (best.width || 0)) return cur;
      return best;
    }, null);
    const smallestCover = sources.reduce<{ url?: string; width?: number } | null>((best, cur) => {
      if (!cur?.url) return best;
      if (!best || (cur.width || 9999) < (best.width || 9999)) return cur;
      return best;
    }, null);

    const coverUrl = safeImageUrl(largestCover?.url);
    const thumbUrl = safeImageUrl(smallestCover?.url) || coverUrl;

    const tracks: NormalizedTrack[] = entity.trackList
      .map((item) => {
        const uriParts = typeof item.uri === 'string' ? item.uri.split(':') : [];
        const id = uriParts.length === 3 && SPOTIFY_ID_RE.test(uriParts[2]) ? uriParts[2] : '';
        const name = cleanText(item.title);
        if (!id || !name) return null;
        return {
          id,
          name,
          artists: cleanText(item.subtitle) || 'Artista',
          album: '',
          image: thumbUrl,
          previewUrl: safeImageUrl(item.audioPreview?.url),
          durationMs: typeof item.duration === 'number' ? item.duration : 0,
          url: `https://open.spotify.com/track/${id}`,
        };
      })
      .filter((t): t is NormalizedTrack => Boolean(t))
      .slice(0, 50);

    if (tracks.length === 0) return null;

    return {
      configured: true,
      apiEnabled: true,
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

// Public read-only endpoint returning the curated gift playlist (server-side only)
app.get('/api/playlist', async (_req, res) => {
  const clientId = (process.env['SPOTIFY_CLIENT_ID'] || '').trim();
  const clientSecret = (process.env['SPOTIFY_CLIENT_SECRET'] || '').trim();
  const playlistId = extractPlaylistId(process.env['SPOTIFY_PLAYLIST_ID'] || '');

  if (!playlistId) {
    res.json({
      configured: false,
      playlistId: '',
      playlist: null,
      tracks: [],
    });
    return;
  }

  if (playlistCache && playlistCache.id === playlistId && playlistCache.expiresAt > Date.now()) {
    res.json(playlistCache.payload);
    return;
  }

  let apiMeta: NormalizedPlaylistPayload['playlist'] = null;

  if (clientId && clientSecret) {
    try {
      const token = await getSpotifyAppToken(clientId, clientSecret);
      if (token) {
        const resp = await fetch(`${SPOTIFY_API_BASE}/playlists/${encodeURIComponent(playlistId)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.ok) {
          type RawTrackNode = {
            id?: string;
            name?: string;
            duration_ms?: number;
            preview_url?: string | null;
            artists?: Array<{ name?: string }>;
            album?: { name?: string; images?: Array<{ url?: string }> };
            external_urls?: { spotify?: string };
          };
          type RawItemWrapper = {
            track?: RawTrackNode | null;
            item?: RawTrackNode | null;
          };
          const raw = (await resp.json()) as {
            id?: string;
            name?: string;
            description?: string;
            images?: Array<{ url?: string }>;
            owner?: { display_name?: string };
            external_urls?: { spotify?: string };
            tracks?: { total?: number; items?: RawItemWrapper[] };
            items?: { total?: number; items?: RawItemWrapper[] };
          };

          const rawCover = safeImageUrl(raw.images?.[0]?.url);
          const container = raw.items?.items?.length ? raw.items : raw.tracks;
          const tracks: NormalizedTrack[] = (container?.items || [])
            .map((entry) => entry?.track || entry?.item || null)
            .filter((t): t is RawTrackNode => Boolean(t && t.id && t.name))
            .slice(0, 50)
            .map((t) => ({
              id: t.id as string,
              name: cleanText(t.name),
              artists:
                (t.artists || [])
                  .map((a) => cleanText(a.name))
                  .filter(Boolean)
                  .join(', ') || 'Artista',
              album: cleanText(t.album?.name),
              image:
                safeImageUrl(t.album?.images?.[0]?.url || t.album?.images?.[t.album.images.length - 1]?.url) ||
                rawCover,
              previewUrl: safeImageUrl(t.preview_url),
              durationMs: typeof t.duration_ms === 'number' ? t.duration_ms : 0,
              url: safeSpotifyUrl(t.external_urls?.spotify),
            }));

          apiMeta = {
            name: cleanText(raw.name) || 'Nuestra Playlist',
            description: cleanText(raw.description),
            image: rawCover,
            owner: cleanText(raw.owner?.display_name),
            trackCount: typeof container?.total === 'number' ? container.total : tracks.length,
            url: safeSpotifyUrl(raw.external_urls?.spotify),
          };

          if (tracks.length > 0) {
            // Spotify's Web API returns preview_url: null for most tracks,
            // so enrich missing preview URLs from the public embed metadata.
            if (tracks.some((t) => !t.previewUrl)) {
              const embedData = await fetchSpotifyEmbedPlaylist(playlistId);
              if (embedData?.tracks?.length) {
                const previewById = new Map<string, string>();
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

            const payload: NormalizedPlaylistPayload = {
              configured: true,
              apiEnabled: true,
              playlistId,
              playlist: apiMeta,
              tracks,
            };
            playlistCache = {
              id: playlistId,
              payload,
              expiresAt: Date.now() + 5 * 60 * 1000,
            };
            res.json(payload);
            return;
          }
        }
      }
    } catch {
      // Fall through to public embed metadata
    }
  }

  // Fallback: Spotify restricts Client Credentials from reading playlist items,
  // so fetch the public embed tracklist to power the in-page player.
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
    res.json(embedPayload);
    return;
  }

  res.json({
    configured: true,
    apiEnabled: false,
    playlistId,
    playlist: apiMeta,
    tracks: [],
  });
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
