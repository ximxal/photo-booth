// Serves a stored strip. Ids are random, so only people with the QR link can open one.
import { get } from '@vercel/blob';
import { Readable } from 'node:stream';

export default async function handler(req, res) {
  const id = String(req.query.id || '');
  if (!/^booth[\w-]*\.(jpg|png)$/.test(id)) return res.status(400).send('bad id');
  const r = await get(`strips/${id}`, { access: 'private' });
  if (!r || r.statusCode !== 200) return res.status(404).send('not found');
  res.setHeader('Content-Type', r.blob.contentType || 'image/jpeg');
  res.setHeader('Content-Disposition', `inline; filename="${id}"`);
  res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
  Readable.fromWeb(r.stream).pipe(res);
}
