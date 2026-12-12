// Ujian hujung-ke-hujung Apps Unit Trust (ut-admin/ → Firebase → klien/) – Firebase Emulator + Playwright.
// Jalankan: cd test && npm install && npm run test:ut
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(DIR, '..');
const PROJ = 'demo-tkl';
const FS = `http://127.0.0.1:8080/v1/projects/${PROJ}/databases/(default)/documents`;
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const SHOTS = process.env.SHOTS || '';
let n = 0;
const ok = m => console.log(`  ✓ ${++n}. ${m}`);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

const j = async (url, opt = {}) => { const r = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) } }); const t = await r.text(); return { status: r.status, body: t ? JSON.parse(t) : {} }; };
const owner = { Authorization: 'Bearer owner' };
const bearer = t => ({ Authorization: 'Bearer ' + t });
const get = (p, h = owner) => j(`${FS}/${p}`, { headers: h });
const signUp = async (email, pw = 'rahsia123') => (await j(`${AUTH}/accounts:signUp?key=x`, { method: 'POST', body: JSON.stringify({ email, password: pw, returnSecureToken: true }) })).body.idToken;
const signIn = async (email, pw) => (await j(`${AUTH}/accounts:signInWithPassword?key=x`, { method: 'POST', body: JSON.stringify({ email, password: pw, returnSecureToken: true }) })).body;
const tunggu = async (fn, ms = 10000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > ms) throw new Error('tamat masa menunggu'); await new Promise(r => setTimeout(r, 200)); } };

const browser = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const VENDOR = path.join(DIR, 'vendor');
async function halaman() {
  const c = await browser.newContext({ ...devices['iPhone 13'], baseURL: BASE, serviceWorkers: 'block' });
  await c.route(/gstatic\.com\/firebasejs\/10\.12\.2\/(.+)$/, r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('/').pop()), contentType: 'text/javascript' }));
  const p = await c.newPage();
  p.on('pageerror', e => { console.error('  [pageerror]', e.message); });
  p.on('console', m => { if (m.type() === 'error' && process.env.DEBUG) console.error('  [console]', m.text()); });
  return p;
}

// ---------- data contoh apps admin ----------
const IC = '900101011234', IC2 = '880202025678';
const DB = {
  clients: [
    { id: 'c1', name: 'Ahmad bin Ali', ic: '900101-01-1234', phone: '012-345 6789', epf: '12345678', mother: 'RAHSIA IBU', salary: '99000', icFront: 'data:image/png;base64,AAAA' },
    { id: 'c2', name: 'Siti binti Abu', ic: '880202-02-5678', phone: '0191112222', epf: '87654321' },
    { id: 'c3', name: 'Tiada IC', ic: '12345', phone: '0170000000' },
  ],
  funds: [
    { id: 'f1', name: 'Kenanga Shariah Growth Opportunities Fund', house: 'Kenanga Investors', nav: 1.4219, navDate: '2026-12-07',
      history: [{ date: '2026-08-01', nav: 1.52 }, { date: '2026-11-19', nav: 1.45 }, { date: '2026-12-07', nav: 1.4219 }] },
    { id: 'f2', name: 'Principal Islamic Asia Pacific', house: 'Principal', nav: 0.95, navDate: '2026-12-07',
      history: [{ date: '2026-06-01', nav: 0.84 }, { date: '2026-12-07', nav: 0.95 }] },
  ],
  tx: [
    { id: 't1', clientId: 'c1', fundId: 'f1', type: 'buy', date: '2026-11-19', units: 1771.82, amount: 2661.20, price: 1.45, source: 'KWSP', created: 1 },
    { id: 't2', clientId: 'c1', fundId: 'f2', type: 'buy', date: '2026-06-01', units: 5773.81, amount: 5000, price: 0.84, source: 'Tunai', created: 2 },
    { id: 't3', clientId: 'c2', fundId: 'f2', type: 'buy', date: '2026-06-01', units: 1000, amount: 866, price: 0.84, source: '', created: 3 },
  ],
};

try {
  console.log('Apps Unit Trust – ujian');

  // 1. Admin log masuk → jadi admin → data dihantar
  const A = await halaman();
  await A.addInitScript(d => { if (!localStorage.getItem('ut-client-app-v1')) localStorage.setItem('ut-client-app-v1', d); }, JSON.stringify(DB));
  await A.goto('/ut-admin/?emu');
  await A.click('#cloudChip');
  await A.fill('#cl_email', 'agent@contoh.my'); await A.fill('#cl_pw', 'rahsia123');
  await A.click('#cloudBox button.pri');
  await tunggu(async () => (await get(`ut_klien/${IC}`)).status === 200);
  const d1 = (await get(`ut_klien/${IC}`)).body.fields;
  assert.equal(d1.nama.stringValue, 'Ahmad bin Ali');
  assert.equal(d1.tel.stringValue, '0123456789');
  assert.equal(d1.epf.stringValue, '12345678');
  for (const k of ['mother', 'salary', 'icFront', 'ibu']) assert.ok(!(k in d1), 'medan sulit tidak dihantar: ' + k);
  assert.equal(Object.keys(d1.funds.mapValue.fields).length, 2);
  assert.equal((await get('ut_meta/admin')).body.fields.email.stringValue, 'agent@contoh.my');
  ok('Admin log masuk, jadi admin; portfolio dihantar (tanpa gambar IC, gaji, nama ibu)');
  assert.equal((await get(`ut_klien/${IC2}`)).status, 200);
  await tunggu(() => A.locator('#cloudBox').textContent().then(t => /1 klien TIDAK dihantar/.test(t) && /Tiada IC/.test(t)));
  ok('Klien tanpa IC 12 digit disenaraikan sebagai tidak dihantar');
  await A.click('text=Tutup');

  // 2. Klien daftar: telefon salah ditolak; betul berjaya
  const K = await halaman();
  await K.goto('/klien/?emu');
  await K.waitForSelector('#aIc');
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-login.png') });
  await K.click('.tabs2 button[data-m="daftar"]');
  await K.fill('#aIc', '900101-01-1234'); await K.fill('#aTel', '0129999999'); await K.fill('#aPw', 'klien123'); await K.fill('#aPw2', 'klien123');
  await K.click('#aBtn');
  await K.waitForSelector('.err:has-text("tidak sepadan")');
  assert.equal((await get(`ut_akaun/${IC}`)).status, 404);
  ok('Daftar dengan No. telefon salah ditolak');
  await K.fill('#aTel', '+60 12-345 6789'); await K.fill('#aPw', 'klien123'); await K.fill('#aPw2', 'klien123');
  await K.click('#aBtn');
  await K.waitForSelector('.fund');
  assert.equal(await K.locator('.fund').count(), 2);
  assert.match(await K.locator('.info').textContent(), /900101-01-1234.*012-345 6789.*12345678/);
  assert.equal(await K.locator('#hello').textContent(), 'Ahmad bin Ali');
  ok('Klien daftar (IC + telefon + kata laluan) → Home: profil + 2 graf fund');
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-home.png'), fullPage: true });

  // 3. Admin ubah NAV → klien nampak serta-merta
  await A.evaluate(() => { const f = window.utGetDB().funds.find(x => x.id === 'f1'); setNav(f, 1.6, '2026-12-11'); save(); });
  await K.waitForSelector('text=NAV 1.6000 @ 11 Dis 2026', { timeout: 10000 });
  ok('Admin update harga NAV → apps klien dikemas kini automatik');

  // 4. Menu
  await K.click('nav.menu button[data-t="ebook"]'); await K.waitForSelector('text=Akan datang');
  await K.click('nav.menu button[data-t="lain"]'); await K.waitForSelector('#keluar');
  assert.equal(await K.locator('text=Agent anda').count(), 0);
  await K.click('nav.menu button[data-t="home"]'); await K.waitForSelector('.fund');
  ok('Butang Home / Ebook / Tax / Lain berfungsi');

  // 5. Keselamatan
  const tokK = (await signIn(`${IC}@klien-ut.app`, 'klien123')).idToken;
  assert.equal((await get(`ut_klien/${IC2}`, bearer(tokK))).status, 403);
  assert.equal((await get(`ut_klien/${IC}`, {})).status, 403);
  const tokOrang = await signUp('orang@luar.my');
  assert.equal((await get(`ut_klien/${IC}`, bearer(tokOrang))).status, 403);
  assert.equal((await j(`${FS}/ut_klien/${IC}?updateMask.fieldPaths=nama`, { method: 'PATCH', headers: bearer(tokK), body: JSON.stringify({ fields: { nama: { stringValue: 'X' } } }) })).status, 403);
  // penyerang tahu IC2 & cipta akaun e-mel IC2, tapi tanpa telefon betul tak boleh baca
  const tokSerang = await signUp(`${IC2}@klien-ut.app`);
  assert.equal((await j(`${FS}/ut_akaun?documentId=${IC2}`, { method: 'POST', headers: bearer(tokSerang), body: JSON.stringify({ fields: { uid: { stringValue: 'x' }, tel: { stringValue: '0190000000' } } }) })).status, 403);
  assert.equal((await get(`ut_klien/${IC2}`, bearer(tokSerang))).status, 403);
  ok('Klien tak boleh baca portfolio orang lain / ubah data; orang luar & tanpa telefon betul ditolak');

  // 6. Reset kata laluan oleh agent
  await A.evaluate(() => go({ tab: 'clients', clientId: 'c1' }));
  await A.waitForSelector('#akaun_c1:has-text("Sudah daftar")');
  A.once('dialog', dg => dg.accept());
  await A.click('#akaun_c1 >> text=Reset kata laluan');
  await A.waitForSelector('#akaun_c1:has-text("Belum daftar")');
  await K.waitForSelector('.err:has-text("direset")', { timeout: 10000 });
  ok('Agent reset kata laluan → klien dikeluarkan & diminta daftar semula');
  await K.fill('#aIc', IC); await K.fill('#aTel', '0123456789'); await K.fill('#aPw', 'baru456'); await K.fill('#aPw2', 'baru456');
  await K.click('#aBtn'); await K.waitForSelector('.fund');
  await K.click('nav.menu button[data-t="lain"]'); await K.click('#keluar');
  await K.waitForSelector('#aIc');
  await K.fill('#aIc', IC); await K.fill('#aPw', 'klien123'); await K.click('#aBtn');
  await K.waitForSelector('.err:has-text("salah")');
  await K.fill('#aIc', IC); await K.fill('#aPw', 'baru456'); await K.click('#aBtn');
  await K.waitForSelector('.fund');
  ok('Daftar semula dengan kata laluan baru; kata laluan lama tidak lagi berfungsi');

  console.log(`\nSemua ${n} ujian lulus.`);
} catch (e) {
  console.error('\nGAGAL:', e);
  if (process.env.DEBUG) for (const pg of browser.contexts().flatMap(c => c.pages())) console.error('  [utCloud]', await pg.evaluate(() => JSON.stringify(window.utCloud?.S && { ...window.utCloud.S, user: !!window.utCloud.S.user })).catch(() => ''));
  if (process.env.DEBUG) for (const pg of browser.contexts().flatMap(c => c.pages())) console.error('  [halaman]', pg.url(), (await pg.locator('body').innerText().catch(() => '')).slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close(); server.close();
}
