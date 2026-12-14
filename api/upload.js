// Stores a printed strip in Vercel Blob and returns a link for the QR code.
import { put } from '@vercel/blob';

const ALLOWED = ['https://ximxal.github.io', 'http://127.0.0.1:8765', 'http://localhost:8765'];
const MAX = 4 * 1024 * 1024; // 4 MB

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  const ok = ALLOWED.includes(origin) || /^https:\/\/photo-booth[\w-]*\.vercel\.app$/.test(origin);
  if (ok) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.status(ok ? 204 : 403).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!ok && origin) return res.status(403).json({ error: 'origin not allowed' });

  const type = req.headers['content-type'] || '';
  if (type !== 'image/jpeg' && type !== 'image/png') return res.status(415).json({ error: 'jpeg or png only' });

  const chunks = []; let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX) return res.status(413).json({ error: 'too large' });
    chunks.push(c);
  }
  const ext = type === 'image/png' ? 'png' : 'jpg';
  // the store is private, so the QR points at /api/photo which streams it
  const blob = await put(`strips/booth.${ext}`, Buffer.concat(chunks), {
    access: 'private', contentType: type, addRandomSuffix: true,
  });
  const id = blob.pathname.replace(/^strips\//, '');
  res.status(200).json({ url: `https://${req.headers.host}/api/photo?id=${encodeURIComponent(id)}` });
}
