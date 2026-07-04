import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { gotScraping } from 'got-scraping';
import cloudscraper from 'cloudscraper';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all origins
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    message: 'LinkStream Multi-Tier Proxy Server is running 🚀',
    version: '2.0.0-got-scraping'
  });
});

// Streaming CORS Proxy Endpoint with Multi-Tier Cloudflare Bypass Engine
app.get('/api/proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl) {
    return res.status(400).json({ error: 'Missing "url" query parameter' });
  }

  // Auto-apply Referer and Origin for strict CDN servers like shegu.net / cineby.at / febbox
  const referer = req.query.referer || (targetUrl.includes('shegu.net') || targetUrl.includes('cineby') || targetUrl.includes('febbox') ? 'https://www.cineby.at/' : null);
  const origin = req.query.origin || (targetUrl.includes('shegu.net') || targetUrl.includes('cineby') || targetUrl.includes('febbox') ? 'https://www.cineby.at' : null);

  try {
    const headers = {
      'user-agent': req.headers['user-agent'] || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'accept': req.headers['accept'] || '*/*',
      'accept-language': req.headers['accept-language'] || 'en-US,en;q=0.9',
      'sec-ch-ua': req.headers['sec-ch-ua'] || '"Chromium";v="122", "Not(A:Brand";v="24", "Google Chrome";v="122"',
      'sec-ch-ua-mobile': req.headers['sec-ch-ua-mobile'] || '?0',
      'sec-ch-ua-platform': req.headers['sec-ch-ua-platform'] || '"Windows"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'cross-site'
    };

    if (referer) headers['referer'] = referer;
    if (origin) headers['origin'] = origin;
    if (req.headers.range) headers['range'] = req.headers.range;

    // Check if this is likely an m3u8 playlist by extension or url pattern
    const isM3u8Request = targetUrl.toLowerCase().includes('.m3u8') || targetUrl.toLowerCase().includes('m3u8');

    // Explicit open CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Authorization');

    if (isM3u8Request) {
      // Tier 1: gotScraping (HTTP/2 + Chrome TLS fingerprint impersonation)
      let m3u8Content = null;
      let statusCode = 200;

      try {
        const response = await gotScraping({
          url: targetUrl,
          method: 'GET',
          headers: headers,
          responseType: 'text',
          retry: { limit: 1 },
          timeout: { request: 15000 }
        });
        statusCode = response.statusCode;
        m3u8Content = response.body;

        // Check if Cloudflare returned a challenge page instead of m3u8
        if (m3u8Content && (m3u8Content.includes('_cf_chl_opt') || m3u8Content.includes('challenge-error-text'))) {
          throw new Error('Cloudflare JS Challenge detected in gotScraping response');
        }
      } catch (gotErr) {
        console.warn(`[gotScraping text failed]: ${gotErr.message}. Trying cloudscraper fallback...`);
        try {
          // Tier 2: cloudscraper (Cloudflare JS challenge solver)
          m3u8Content = await cloudscraper.get({
            uri: targetUrl,
            headers: headers
          });
          statusCode = 200;
        } catch (csErr) {
          console.warn(`[cloudscraper failed]: ${csErr.message}. Trying axios fallback...`);
          // Tier 3: axios fallback
          const axiosResp = await axios.get(targetUrl, { headers, responseType: 'text', validateStatus: () => true });
          statusCode = axiosResp.status;
          m3u8Content = axiosResp.data;
        }
      }

      res.status(statusCode);
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');

      if (!m3u8Content || typeof m3u8Content !== 'string') {
        return res.send(m3u8Content || '');
      }

      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
      const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
      const proxyBase = `${protocol}://${host}/api/proxy?url=`;
      const refParam = referer ? `&referer=${encodeURIComponent(referer)}` : '';
      const origParam = origin ? `&origin=${encodeURIComponent(origin)}` : '';

      const lines = m3u8Content.split('\n');
      const rewrittenLines = lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed) return line;

        // Rewrite URI="" inside tags like #EXT-X-KEY or #EXT-X-MEDIA
        if (trimmed.startsWith('#')) {
          return trimmed.replace(/URI="([^"]+)"/g, (match, uri) => {
            try {
              const absUrl = new URL(uri, targetUrl).toString();
              return `URI="${proxyBase}${encodeURIComponent(absUrl)}${refParam}${origParam}"`;
            } catch {
              return match;
            }
          });
        }

        // It's a URI line (sub-playlist or video segment)
        try {
          const absUrl = new URL(trimmed, targetUrl).toString();
          return `${proxyBase}${encodeURIComponent(absUrl)}${refParam}${origParam}`;
        } catch {
          return line;
        }
      });

      const finalM3u8 = rewrittenLines.join('\n');
      res.send(finalM3u8);
    } else {
      // Video segment or direct MP4 stream: Use gotScraping stream with axios fallback
      try {
        const stream = gotScraping.stream({
          url: targetUrl,
          method: 'GET',
          headers: headers,
          retry: { limit: 1 },
          timeout: { request: 30000 }
        });

        stream.on('response', (response) => {
          res.status(response.statusCode);
          const headersToForward = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'last-modified', 'etag', 'cache-control'];
          headersToForward.forEach(h => {
            if (response.headers[h]) res.setHeader(h, response.headers[h]);
          });
        });

        stream.on('error', (err) => {
          console.error('[gotScraping stream error]:', err.message);
          if (!res.headersSent) {
            // Fallback to axios stream
            axios({ method: 'get', url: targetUrl, responseType: 'stream', headers, validateStatus: () => true })
              .then(axiosResp => {
                res.status(axiosResp.status);
                axiosResp.data.pipe(res);
              })
              .catch(axiosErr => {
                if (!res.headersSent) res.status(500).json({ error: 'Stream failed', details: axiosErr.message });
              });
          } else {
            res.end();
          }
        });

        stream.on('data', chunk => res.write(chunk));
        stream.on('end', () => res.end());
      } catch (err) {
        console.error('[gotScraping setup error]:', err.message);
        const axiosResp = await axios({ method: 'get', url: targetUrl, responseType: 'stream', headers, validateStatus: () => true });
        res.status(axiosResp.status);
        axiosResp.data.pipe(res);
      }
    }

  } catch (error) {
    console.error('[Proxy Fetch Error]:', error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to fetch video stream from target URL', details: error.message });
    }
  }
});

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from Vite production build
const clientBuildPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientBuildPath));

// Handle React Router SPA navigation (serve index.html for all non-API routes)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientBuildPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('LinkStream Frontend build not found. Run "npm run build" first.');
    }
  });
});

app.listen(PORT, () => {
  console.log(`🎬 LinkStream Multi-Tier Proxy & Web Server running on http://localhost:${PORT}`);
});
