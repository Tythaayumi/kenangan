// Vercel Serverless Function — Penghubung Upstash Redis (kenangan-db)
// Menggunakan env bawaan Vercel: KV_REST_API_URL & KV_REST_API_TOKEN

const DEFAULT_BUCKET = [
  { id: 1, judul: 'Jalan sore sambil cerita panjang', selesai: 0 },
  { id: 2, judul: 'Foto bareng yang rapi dan nggak candid', selesai: 0 },
  { id: 3, judul: 'Jajan makanan favorit bareng', selesai: 0 },
  { id: 4, judul: 'Ngerayain waktu target iPad-nya tercapai', selesai: 0 }
];
const DEFAULT_IPAD = { terkumpul: 0, target: 8000000 };

async function kvCommand(args) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('KV env belum terhubung');

  const r = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error('KV HTTP ' + r.status);
  const data = await r.json();
  return data.result;
}

async function kvGetJson(key, fallback) {
  const raw = await kvCommand(['GET', key]);
  if (!raw) return fallback;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch (e) {
    return fallback;
  }
}

async function kvSetJson(key, value) {
  await kvCommand(['SET', key, JSON.stringify(value)]);
}

function formatWaktuWIB() {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date());
  } catch (e) {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
  }
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET') {
      const [balasan, ipad, bucket] = await Promise.all([
        kvGetJson('kenangan:balasan', []),
        kvGetJson('kenangan:ipad', DEFAULT_IPAD),
        kvGetJson('kenangan:bucket', DEFAULT_BUCKET)
      ]);
      return res.status(200).json({ ok: true, balasan, ipad, bucket });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (e) { body = {}; }
    }
    body = body || {};
    const action = String(body.action || '');

    if (action === 'kirim_balasan') {
      const nama = String(body.nama || '').trim().slice(0, 80) || 'Princes Tytha';
      const pesan = String(body.pesan || '').trim().slice(0, 1000);
      if (!pesan) return res.status(422).json({ ok: false, error: 'Pesan belum diisi.' });

      const list = await kvGetJson('kenangan:balasan', []);
      const item = { id: Date.now(), nama, pesan, waktu: formatWaktuWIB() };
      list.unshift(item);
      await kvSetJson('kenangan:balasan', list.slice(0, 50));
      return res.status(200).json({ ok: true, item });
    }

    if (action === 'tambah_tabungan') {
      const delta = parseInt(String(body.jumlah || '0').replace(/[^0-9\-]/g, ''), 10) || 0;
      if (delta === 0) return res.status(422).json({ ok: false, error: 'Nominal tidak valid.' });

      const ipad = await kvGetJson('kenangan:ipad', DEFAULT_IPAD);
      const terkumpul = Math.max(0, (Number(ipad.terkumpul) || 0) + delta);
      const target = Number(ipad.target) || 8000000;
      const updated = { terkumpul, target };
      await kvSetJson('kenangan:ipad', updated);
      const persen = target > 0 ? Math.min(100, Math.max(0, Math.round((terkumpul / target) * 100))) : 0;
      return res.status(200).json({ ok: true, terkumpul, target, persen });
    }

    if (action === 'tambah_bucket') {
      const judul = String(body.judul || '').trim().slice(0, 160);
      if (!judul) return res.status(422).json({ ok: false, error: 'Judul belum diisi.' });

      const list = await kvGetJson('kenangan:bucket', DEFAULT_BUCKET);
      const item = { id: Date.now(), judul, selesai: 0 };
      list.push(item);
      await kvSetJson('kenangan:bucket', list);
      return res.status(200).json({ ok: true, item });
    }

    if (action === 'toggle_bucket') {
      const id = String(body.id || '');
      const list = await kvGetJson('kenangan:bucket', DEFAULT_BUCKET);
      let nextState = 0;
      const updated = list.map((it) => {
        if (String(it.id) === id) {
          nextState = it.selesai ? 0 : 1;
          return { ...it, selesai: nextState };
        }
        return it;
      });
      await kvSetJson('kenangan:bucket', updated);
      return res.status(200).json({ ok: true, id, selesai: nextState });
    }

    return res.status(400).json({ ok: false, error: 'Action tidak dikenal.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
};
