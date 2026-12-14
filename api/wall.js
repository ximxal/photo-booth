// ผนังรูปหน้าตู้ (ใช้ร่วมกันทุกเครื่อง)
//   GET              → รายการรูปบนผนัง ใหม่สุดก่อน
//   GET ?id=…        → ตัวรูป
//   POST (jpeg)      → แปะรูปใหม่
//   DELETE ?id=…     → เอารูปออก (หลังบ้านเท่านั้น)
import { put, list, get, del } from '@vercel/blob';
import { Readable } from 'node:stream';
import { cors, isAdmin, readBody } from './_lib.js';

export const config = { api: { bodyParser: false } };
const ID = /^[\w-]+\.jpg$/;
const urlOf = (req, id) => `https://${req.headers.host}/api/wall?id=${encodeURIComponent(id)}`;

export default async function handler(req, res) {
  const c = cors(req, res, 'GET, POST, DELETE');
  if (c.done) return;
  if (!c.ok) return res.status(403).json({ error: 'origin not allowed' });
  const id = String(req.query.id || '');

  if (req.method === 'GET' && id) {
    if (!ID.test(id)) return res.status(400).send('bad id');
    const r = await get(`wall/${id}`, { access: 'private' });
    if (!r || r.statusCode !== 200) return res.status(404).send('not found');
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    return Readable.fromWeb(r.stream).pipe(res);
  }

  if (req.method === 'GET') {
    // ชื่อไฟล์ขึ้นต้นด้วยเวลาแบบนับถอยหลัง เรียงตามชื่อจึงได้ใหม่สุดก่อน
    const limit = Math.min(Number(req.query.limit) || 12, 500);
    const { blobs } = await list({ prefix: 'wall/', limit });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ items: blobs.map(b => {
      const bid = b.pathname.slice(5);
      return { id: bid, url: urlOf(req, bid), at: b.uploadedAt, size: b.size };
    }) });
  }

  if (req.method === 'POST') {
    if ((req.headers['content-type'] || '') !== 'image/jpeg') return res.status(415).json({ error: 'jpeg only' });
    const body = await readBody(req, 1024 * 1024);
    if (!body) return res.status(413).json({ error: 'too large' });
    const key = String(9999999999999 - Date.now()).padStart(13, '0');
    const blob = await put(`wall/${key}.jpg`, body, { access: 'private', contentType: 'image/jpeg', addRandomSuffix: true });
    const bid = blob.pathname.slice(5);
    return res.status(200).json({ id: bid, url: urlOf(req, bid) });
  }

  if (req.method === 'DELETE') {
    if (!(await isAdmin(req))) return res.status(401).json({ error: 'wrong code' });
    if (!ID.test(id)) return res.status(400).json({ error: 'bad id' });
    await del(`wall/${id}`);
    return res.status(200).json({ ok: true });
  }

  res.status(405).json({ error: 'method not allowed' });
}
