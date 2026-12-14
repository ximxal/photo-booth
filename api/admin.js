// หลังบ้าน: รายการรูปที่ผู้ใช้ถ่าย (รูปที่ถูกอัปโหลดไปทำ QR) ใหม่สุดก่อน
//   GET ?offset=0&limit=60   (ต้องส่งรหัสใน X-Admin-Code)
import { list } from '@vercel/blob';
import { cors, isAdmin } from './_lib.js';

export default async function handler(req, res) {
  const c = cors(req, res, 'GET');
  if (c.done) return;
  if (!c.ok) return res.status(403).json({ error: 'origin not allowed' });
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  if (!process.env.ADMIN_CODE) return res.status(503).json({ error: 'ADMIN_CODE is not set' });
  if (!(await isAdmin(req))) return res.status(401).json({ error: 'wrong code' });

  const all = []; let cursor;
  do {
    const r = await list({ prefix: 'strips/', limit: 1000, cursor });
    all.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && all.length < 10000);
  all.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

  const offset = Math.max(0, Number(req.query.offset) || 0), limit = Math.min(Number(req.query.limit) || 60, 200);
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    total: all.length,
    items: all.slice(offset, offset + limit).map(b => {
      const id = b.pathname.slice(7);
      return { id, url: `https://${req.headers.host}/api/photo?id=${encodeURIComponent(id)}`, at: b.uploadedAt, size: b.size };
    }),
  });
}
