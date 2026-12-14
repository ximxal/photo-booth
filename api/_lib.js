// ของใช้ร่วมกันของ API (ไฟล์ขึ้นต้นด้วย _ จึงไม่กลายเป็น endpoint)
import { timingSafeEqual } from 'node:crypto';

const ALLOWED = ['https://ximxal.github.io', 'http://127.0.0.1:8765', 'http://localhost:8765'];

// อนุญาตเฉพาะหน้าเว็บของเรา ส่งคืน false ถ้าเป็น preflight ที่ตอบไปแล้ว
export function cors(req, res, methods) {
  const origin = req.headers.origin || '';
  const ok = ALLOWED.includes(origin) || /^https:\/\/photo-booth[\w-]*\.vercel\.app$/.test(origin);
  if (ok) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', methods + ', OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Code');
  }
  if (req.method === 'OPTIONS') { res.status(ok ? 204 : 403).end(); return { done: true, ok }; }
  return { done: false, ok: ok || !origin };
}

// รหัสหลังบ้านอยู่ในตัวแปร ADMIN_CODE ของโปรเจกต์บน Vercel (ไม่อยู่ในโค้ด)
export async function isAdmin(req) {
  const want = process.env.ADMIN_CODE || '';
  const got = String(req.headers['x-admin-code'] || '');
  if (!want) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  if (!ok) await new Promise(r => setTimeout(r, 700)); // เดารหัสช้าลง
  return ok;
}

export async function readBody(req, max) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > max) return null; chunks.push(c); }
  return Buffer.concat(chunks);
}
