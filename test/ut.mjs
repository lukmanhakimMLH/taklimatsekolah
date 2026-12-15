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

const MIME = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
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

  // 4. Menu: Home | Premium Akses
  assert.deepEqual(await K.locator('nav.menu a').allTextContents(), ['🏠Home', '⭐Premium Akses']);
  assert.equal(await K.locator('text=Agent anda').count(), 0);
  await K.click('nav.menu a.pa'); await K.waitForSelector('.pv .bt-dsr');
  const kad = await K.locator('.pv .bt b').allTextContents();
  assert.deepEqual(kad, ['PREMIUM AKSES', 'Apps Kewangan Anda', 'Info Tax', 'Simpan Segala Resit Di Sini', 'Tax Saya', 'Perlindungan Saya', 'Kira DSR', 'Ebook: Bola Salji Hutang', 'Ebook: Runtuhan Faedah', 'Rancang Bebas Hutang']);
  assert.match(await K.locator('.pv .bt-hutang').textContent(), /🔒/);
  for (const t of ['Pencen', 'Ajak Rakan', 'Buku Digital']) assert.equal(await K.locator(`.pv :text("${t}")`).count(), 0, t);
  assert.ok(!(await K.locator('header').isVisible()));
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-premium.png'), fullPage: true });
  await K.click('.pv-top .bk'); await K.waitForSelector('.fund');
  ok('Menu Home | Premium Akses; halaman Premium: kad lengkap + 2 ebook (tiada Pencen / Ajak Rakan / Buku Digital), butang kembali');

  // 4b. Kira DSR
  await K.goto('/klien/?emu#/dsr'); await K.waitForSelector('form[data-dsr]');
  await K.fill('[name=gaji]', '5000'); await K.fill('[name=elaun]', '600'); await K.fill('[name=pcb]', '120');
  await K.fill('[name=kwsp]', '616'); await K.fill('[name=kwspMajikan]', '728'); await K.fill('[name=perkeso]', '28'); await K.fill('[name=eis]', '11.20');
  for (const t of ['Penjawat awam berpencen', 'ANGKASA']) assert.equal(await K.locator(`.pv :text("${t}")`).count(), 0, t);
  assert.match(await K.locator('.amaran-m').textContent(), /OT dan elaun yang tidak tetap tidak dikira/);
  const baris = K.locator('.krow').first();
  await baris.locator('[name=nama]').fill('Bank Rakyat'); await baris.locator('[name=ansuran]').fill('900');
  await K.click('[data-act=tambahDsr]');
  const b2 = K.locator('.krow').nth(1);
  await b2.locator('[name=jenis]').selectOption('kad');
  await K.locator('.krow').nth(1).locator('[name=baki]').fill('4000');
  // bersih = 5600 - 616 - 28 - 11.2 - 120 = 4824.80 (KWSP majikan tidak ditolak) ; komitmen = 900 + 200 = 1100 ; DSR 22.8%
  await K.waitForSelector('.dsr-top b:text("22.8%")');
  assert.match(await K.locator('.dsr-top').textContent(), /Sihat/i);
  await K.fill('[name=b_amaun]', '50000'); await K.fill('[name=b_kadar]', '4'); await K.fill('[name=b_tahun]', '5');
  // ansuran flat = (50000 + 50000×4%×5)/60 = 1000 → DSR 43.5%
  await K.waitForSelector('.dsr-baru:has-text("43.5%")');
  assert.match(await K.locator('.dsr-baru').textContent(), /Berhati-hati/);
  await K.waitForSelector('#dsimpan:text("Disimpan")');
  const dsrDoc = (await get(`ut_premium/${IC}/data/dsr`)).body.fields;
  assert.equal(dsrDoc.gaji.stringValue, '5000');
  assert.equal(dsrDoc.komitmen.arrayValue.values.length, 2);
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-dsr.png'), fullPage: true });
  ok('Kira DSR: potongan KWSP / PERKESO / SIP diisi sendiri, amaran OT, kad kredit 5%, DSR 22.8% (Sihat) → 43.5% selepas pinjaman baru; disimpan');

  // 4c. Rancang Bebas Hutang dikunci sehingga 2 ebook dibaca
  await K.click('[data-act=keHutang]'); await K.waitForSelector('.kunci-h');
  assert.equal(await K.locator('form[data-hutang]').count(), 0);
  for (const [id, n] of [['snowball', 9], ['avalanche', 9]]) {
    await K.click(`.eb-pil[href="#/ebook/${id}"]`); await K.waitForSelector('.eb-muka');
    for (let m = 1; m < n; m++) { await K.click('.eb-nav a.btn:not(.o)'); await K.waitForSelector(`.eb-atas:has-text("${m + 1} / ${n}")`); }
    // kuiz: butang habis baca dikunci sehingga semua jawapan betul
    assert.ok(await K.locator('#btnHabis').isDisabled());
    const JAWAPAN = { snowball: [1, 1, 3, 1], avalanche: [1, 2, 2, 1] }[id];
    await K.click('[data-act=hantarKuiz]'); await K.waitForSelector('.kz-hasil:has-text("Sila jawab soalan 1")');
    for (const [k, v] of JAWAPAN.entries()) await K.check(`input[name=s${k}][value="${k === 0 ? 0 : v}"]`);
    await K.click('[data-act=hantarKuiz]'); await K.waitForSelector('.kz-hasil.gagal:has-text("3/4")');
    assert.equal(await K.locator('.eb-kz label.salah').count(), 1);
    assert.ok(await K.locator('#btnHabis').isDisabled());
    await K.check(`input[name=s0][value="${JAWAPAN[0]}"]`);
    await K.click('[data-act=hantarKuiz]'); await K.waitForSelector('.kz-hasil.lulus:has-text("4/4")');
    assert.match(await K.locator('.kz-hasil').textContent(), /Tahniah! Anda dah faham/);
    if (SHOTS && id === 'snowball') await K.screenshot({ path: path.join(SHOTS, 'klien-ebook-akhir.png'), fullPage: true });
    await K.click('#btnHabis');
    if (id === 'snowball') { await K.waitForSelector('.flash:has-text("Satu lagi")'); await K.goto('/klien/?emu#/hutang'); await K.waitForSelector('.eb-pil.siap'); }
  }
  await K.waitForSelector('.flash:has-text("Rancang Bebas Hutang kini terbuka")');
  await K.waitForSelector('form[data-hutang]');
  // video kartun cara guna – di atas borang, boleh dimainkan
  const yVid = (await K.locator('.vh').boundingBox()).y, yForm = (await K.locator('form[data-hutang]').boundingBox()).y;
  assert.ok(yVid < yForm, 'video sebelum borang');
  await K.click('.vh-main', { force: true });
  await K.waitForSelector('.vh.jalan .vh-cap:has-text("Kak Aina")');
  await K.waitForTimeout(1200);
  assert.notEqual(await K.locator('.vh-masa').textContent(), '0:00 / 1:35');
  // suara Kak Aina betul-betul dimainkan & video ikut masa audio
  const au = await K.locator('.vh').evaluate(e => ({ main: !e.vhAudio.paused, t: e.vhAudio.currentTime, err: e.vhAudio.error?.code || 0, src: e.vhAudio.src }));
  assert.ok(au.main && au.t > 0.5 && !au.err, 'suara dimainkan: ' + JSON.stringify(au));
  await K.click('.vh-suara'); assert.equal(await K.locator('.vh-suara').textContent(), '🔇'); await K.click('.vh-suara');
  await K.click('[data-vh-act=togol]'); await K.waitForSelector('.vh.jeda');
  const ebDoc = (await get(`ut_premium/${IC}/data/ebook`)).body.fields;
  assert.ok(ebDoc.snowball.booleanValue && ebDoc.avalanche.booleanValue);
  ok('Rancang Bebas Hutang dikunci → baca Ebook Snowball (9 muka) & Avalanche (9 muka) + lulus kuiz (markah, jawapan salah ditanda) → dibuka; video kartun bersuara di atas borang boleh main / jeda');

  // 4c2. Rancang Bebas Hutang (dari DSR)
  await K.goto('/klien/?emu#/dsr'); await K.waitForSelector('form[data-dsr]');
  await K.click('[data-act=keHutang]'); await K.waitForSelector('form[data-hutang]');
  assert.equal(await K.locator('.hrow').count(), 2);
  const h0 = K.locator('.hrow').nth(0), h1 = K.locator('.hrow').nth(1);
  assert.equal(await h0.locator('[name=nama]').inputValue(), 'Bank Rakyat');
  assert.equal(await h1.locator('[name=baki]').inputValue(), '4000');
  await h0.locator('[name=baki]').fill('30000'); await h0.locator('[name=kadar]').fill('4.5');
  await K.locator('.hrow').nth(0).locator('[name=tempoh]').fill('5');
  await K.fill('[name=lebih]', '300');
  await K.waitForSelector('.banding');
  const ringkas = await K.locator('.banding').textContent();
  assert.match(ringkas, /Snowball/); assert.match(ringkas, /Avalanche/);
  const susun = await K.locator('.susun li .nm b').allTextContents();
  assert.equal(susun[0], 'Kad kredit'); // avalanche: kadar 18% dahulu
  await K.click('[data-act=kaedah][data-k=snowball]');
  await K.waitForSelector('.seg.kaedah button.on:has-text("Snowball")');
  await K.waitForSelector('#hsimpan:text("Disimpan")');
  assert.equal((await get(`ut_premium/${IC}/data/hutang`)).body.fields.kaedah.stringValue, 'snowball');
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-hutang.png'), fullPage: true });
  ok('Rancang Bebas Hutang: import dari DSR, banding Minimum / Snowball / Avalanche, susunan langsai; disimpan');

  // 4d. Tax Saya, Perlindungan, Resit, Info Tax
  await K.goto('/klien/?emu#/tax-saya'); await K.waitForSelector('form[data-kal]');
  await K.fill('form[data-kal] [name=gaji]', '6000');
  await K.waitForSelector('#kalhasil .kh-top b');
  assert.match(await K.locator('#kalhasil').textContent(), /Cukai setahun/);
  assert.match(await K.locator('#kalhasil').textContent(), /KWSP\s*RM4,000\.00/); // 11% × 72,000 = 7,920 → had RM4,000
  await K.waitForSelector('#kalsimpan:text("Disimpan")');
  await K.goto('/klien/?emu#/perlindungan'); await K.waitForSelector('form[data-lindung]');
  await K.fill('#l-gaji', '5000'); await K.fill('#l-anak', '2'); await K.fill('#l-bongsu', '5');
  await K.waitForSelector('#lfwd');
  await K.waitForSelector('#lsimpan:text("Disimpan")');
  await K.goto('/klien/?emu#/resit/baru'); await K.waitForSelector('form[data-f=resit]');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP4z8CAB+GTG8HSALfKY52fTcuYAAAAAElFTkSuQmCC', 'base64');
  await K.setInputFiles('[name=fail]', { name: 'r.png', mimeType: 'image/png', buffer: png });
  await K.waitForSelector('#pratonton img');
  await K.selectOption('[name=kategori]', 'gayahidup'); await K.fill('[name=amaun]', '899');
  await K.click('form[data-f=resit] button.btn');
  await K.waitForSelector('.flash:has-text("Resit disimpan")');
  assert.match(await K.locator('.rs-top').textContent(), /899/);
  await K.goto('/klien/?emu#/tax'); await K.waitForSelector('.taxhero');
  assert.match(await K.locator('.pv').textContent(), /Khas pekerja swasta/);
  for (const pg of ['#/tax', '#/tax-saya', '#/dsr', '#/resit/baru']) {
    await K.goto('/klien/?emu' + pg); await K.waitForSelector('.pv-top .tt'); await K.waitForTimeout(300);
    assert.doesNotMatch(await K.locator('.pv').textContent(), /penjawat awam|berpencen|ANGKASA/i, pg);
  }
  ok('Tax Saya (KWSP had RM4,000), Perlindungan Saya, Simpan Resit (upload) & Info Tax berfungsi; tiada kandungan penjawat awam');

  // 4d2. Ruang Belajar FCPO
  await K.goto('/klien/?emu'); await K.waitForSelector('.merah-kad');
  assert.equal(await K.locator('.fcpo-kad').count(), 0, 'kad FCPO tiada di Home');
  await K.goto('/klien/?emu#/premium'); await K.waitForSelector('.fcpo-kad');
  assert.match(await K.locator('.fcpo-kad').textContent(), /BELAJAR FCPO[\s\S]*RM1,999[\s\S]*PERCUMA/);
  assert.ok((await K.locator('.fcpo-kad').boundingBox()).y > (await K.locator('.bt-pakses').boundingBox()).y, 'kad FCPO dalam Premium Akses, bawah tajuk');
  await K.click('.fcpo-kad'); await K.waitForSelector('.fc-hero');
  assert.match(await K.locator('.fc-hero').textContent(), /Selamat datang ke Ruang Belajar FCPO[\s\S]*RM1,999 – RM5,999[\s\S]*PERCUMA/);
  assert.equal(await K.locator('.fc-ebook a').count(), 3);
  assert.equal(await K.locator('.fc-li').count(), 8);
  assert.equal(await K.locator('[data-yt]').getAttribute('data-yt'), 'oz62121uUgQ');
  // player terkunci: tiada pautan keluar ke YouTube; atas/bawah ditutup sebelum main; ada butang skrin penuh
  assert.equal(await K.locator('.yt a[href*="youtube"]').count(), 0);
  assert.equal(await K.locator('.yt-tudung').count(), 2);
  // skrin penuh gantian (iPhone): tutup seluruh skrin & putar ke landskap bila menegak
  await K.evaluate(() => { Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true }); Object.defineProperty(document, 'webkitFullscreenEnabled', { value: false, configurable: true }); });
  await K.goto('/klien/?emu#/'); await K.goto('/klien/?emu#/fcpo'); await K.waitForSelector('[data-yt]');
  await K.click('.yt-kawal [data-yt-act=penuh]'); await K.waitForSelector('.yt.penuh');
  const bb = await K.locator('.yt').boundingBox(), vp = K.viewportSize();
  assert.ok(Math.abs(bb.width - vp.width) < 2 && Math.abs(bb.height - vp.height) < 2, 'skrin penuh: ' + JSON.stringify(bb));
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-fcpo-penuh.png') });
  await K.click('.yt-keluar'); await K.waitForSelector('.yt:not(.penuh)');
  // banner buka akaun FCPO (Telegram) di bawah sekali
  const tg = K.locator('.fc-akaun');
  assert.equal(await tg.getAttribute('href'), 'https://t.me/+Bkfrl7Z3GvZhMGM9');
  assert.match(await tg.textContent(), /BUKA AKAUN FCPO SINI[\s\S]*Telegram/);
  assert.equal(await K.evaluate(() => document.querySelector('.fc-akaun').nextElementSibling), null, 'banner di bawah sekali');
  assert.match(await K.locator('.fc-prog').textContent(), /0\/8/);
  if (SHOTS) await K.screenshot({ path: path.join(SHOTS, 'klien-fcpo.png'), fullPage: true });
  // video seterusnya dikunci selagi video semasa belum selesai
  assert.equal(await K.locator('.fc-li.kunci').count(), 7);
  assert.ok(await K.locator('.fc-nav button:has-text("Seterusnya")').isDisabled());
  await K.goto('/klien/?emu#/fcpo?v=5'); await K.waitForSelector('.flash:has-text("Selesaikan Tutorial 1")');
  assert.match(await K.locator('.fc-no').textContent(), /TUTORIAL 01/);
  await K.click('[data-act=fcpoSiap]');
  await K.waitForSelector('.fc-no:text("TUTORIAL 02")');
  assert.match(await K.locator('.fc-prog').textContent(), /1\/8/);
  assert.equal(await K.locator('[data-yt]').getAttribute('data-yt'), 'OXjr9gPZwbA');
  assert.equal(await K.locator('.fc-li.kunci').count(), 6);
  const fcDoc = (await get(`ut_premium/${IC}/data/fcpo`)).body.fields;
  assert.equal(fcDoc.selesai.arrayValue.values[0].stringValue, 'oz62121uUgQ');
  await K.click('.fc-ebook a >> nth=0'); await K.waitForSelector('.pdf-alat');
  const pdf = await K.request.get('/klien/fcpo/fcpo-pemula.pdf'); assert.equal(pdf.status(), 200);
  ok('Kad BELAJAR FCPO (RM1,999 → PERCUMA) dalam Premium Akses (bukan Home); 3 ebook, 8 tutorial video, video seterusnya dikunci sehingga selesai; player terkunci (tiada pautan ke YouTube) + skrin penuh; banner Buka Akaun FCPO (Telegram); Tandakan Selesai → kemajuan 1/8 disimpan');

  // 4f. Ebook Piramid Kewangan Islam (baca sahaja, di bawah kad FCPO)
  await K.goto('/klien/?emu#/'); await K.waitForSelector('.merah-kad');
  assert.equal(await K.locator('.piramid-kad').count(), 0, 'piramid tiada di Home');
  await K.goto('/klien/?emu#/premium'); await K.waitForSelector('.piramid-kad');
  assert.ok((await K.locator('.piramid-kad').boundingBox()).y < (await K.locator('.fcpo-kad').boundingBox()).y, 'piramid di atas FCPO dalam Premium');
  await K.click('.piramid-kad'); await K.waitForSelector('.eb-kulit:has-text("Piramid Kewangan Islam")');
  assert.equal(await K.locator('.eb-muka .pr-pir .pr-t').count(), 5);
  for (let m = 1; m <= 9; m++) {
    if (m > 1) { await K.click('.eb-nav a:has-text("Seterusnya")'); await K.waitForSelector(`.eb-atas:has-text("${m} / 9")`); }
    if (m === 3 || m === 4) assert.match(await K.locator('.pr-wa').first().getAttribute('href'), /^https:\/\/wa\.me\/60197784918\?text=.*(takaful|pelaburan)/);
    if (m === 7) {
      assert.match(await K.locator('.pr-hasil').textContent(), /Belum ada tingkat lengkap/);
      for (const n of ['s0_0', 's0_1', 's1_0', 's1_1', 's2_0']) await K.check(`[name=${n}]`);
      assert.match(await K.locator('.pr-hasil').textContent(), /Tingkat 2: Lindung Harta[\s\S]*5\/10[\s\S]*Kembang Harta/);
      assert.equal(await K.locator('.pr-semak .pr-t.padam').count(), 3);
    }
    await K.waitForTimeout(2600);
    if (SHOTS) await K.screenshot({ path: path.join(SHOTS, `piramid-${m}.png`), fullPage: true });
  }
  // baca sahaja: butang habis tidak dikunci walaupun kuiz belum dijawab
  assert.equal(await K.locator('#btnHabis').isDisabled(), false);
  await K.click('#btnHabis'); await K.waitForSelector('.flash:has-text("habis baca Piramid Kewangan Islam")');
  assert.equal((await get(`ut_premium/${IC}/data/ebook`)).body.fields.piramid.booleanValue, true);
  ok('Ebook Piramid Kewangan Islam: kad dalam Premium Akses (atas FCPO), 9 muka bergerak, butang WhatsApp (takaful / pelaburan), semakan piramid interaktif, baca sahaja → disimpan');

  // 4g. Ebook Cara Kebal Dari Scam (di bawah Piramid)
  await K.goto('/klien/?emu#/'); await K.waitForSelector('.scam-kad');
  const yMr = (await K.locator('.merah-kad').boundingBox()).y, ySc = (await K.locator('.scam-kad').boundingBox()).y, yKp = (await K.locator('.kpis').boundingBox()).y;
  assert.ok((await K.locator('nav.menu').boundingBox()).y < yMr && yMr < ySc && ySc < yKp, 'Home: menu → Merah Jangan Takut → Scam → portfolio');
  await K.click('.scam-kad'); await K.waitForSelector('.eb-kulit:has-text("Cara Kebal Dari Scam")');
  for (let m = 1; m <= 9; m++) {
    if (m > 1) { await K.click('.eb-nav a:has-text("Seterusnya")'); await K.waitForSelector(`.eb-atas:has-text("${m} / 9")`); }
    if (m === 2) assert.match(await K.locator('.eb-muka').textContent(), /Beli emas, dapat emas/);
    if (m === 7) {
      const kad = K.locator('.sc-kad');
      for (let n = 0; n < 6; n++) { const j = await kad.nth(n).getAttribute('data-j'); await kad.nth(n).locator(`button[data-sc="${n === 0 ? 1 - j : j}"]`).click(); }
      assert.equal(await K.locator('.sc-kad.salah').count(), 1);
      assert.match(await K.locator('.sc-akhir').textContent(), /5\/6/);
    }
    if (m === 8) assert.match(await K.locator('.pr-wa').getAttribute('href'), /^https:\/\/wa\.me\/60197784918\?text=.*Scam/);
    await K.waitForTimeout(2600);
    if (SHOTS) await K.screenshot({ path: path.join(SHOTS, `scam-${m}.png`), fullPage: true });
  }
  await K.click('#btnHabis'); await K.waitForSelector('.flash:has-text("habis baca Cara Kebal Dari Scam")');
  assert.equal((await get(`ut_premium/${IC}/data/ebook`)).body.fields.scam.booleanValue, true);
  ok('Ebook Cara Kebal Dari Scam: kad di Home bawah Merah Jangan Takut, 4 cerita (emas, panggilan, kerja/cinta, APK), 7 tanda bahaya, permainan Scam atau Bukan (markah), pautan semakan, langkah jika terkena → disimpan');

  // 4h. Ebook Merah Jangan Takut (Home, atas Scam)
  await K.goto('/klien/?emu#/'); await K.click('.merah-kad'); await K.waitForSelector('.eb-kulit:has-text("Merah Jangan Takut")');
  for (let m = 1; m <= 9; m++) {
    if (m > 1) { await K.click('.eb-nav a:has-text("Seterusnya")'); await K.waitForSelector(`.eb-atas:has-text("${m} / 9")`); }
    if (m >= 3 && m <= 7) assert.equal(await K.locator('.mr-seg.on').count(), 1);
    if (m === 8) {
      assert.match(await K.locator('.mr-tb').first().textContent(), /RM21,000[\s\S]*RM15,510[\s\S]*RM57,154[\s\S]*64,777/);
      assert.match(await K.locator('.eb-muka').textContent(), /\+RM7,623 \(13\.3%\)/);
      await K.fill('[data-rca] [name=lebih]', '100000'); await K.fill('[data-rca] [name=gaji]', '5000');
      assert.match(await K.locator('.mr-out').textContent(), /RM900[\s\S]*RM30,000/);
    }
    await K.waitForTimeout(2600);
    if (SHOTS) await K.screenshot({ path: path.join(SHOTS, `merah-${m}.png`), fullPage: true });
  }
  await K.click('#btnHabis'); await K.waitForSelector('.flash:has-text("habis baca Merah Jangan Takut")');
  ok('Ebook Merah Jangan Takut: kad di Home (ganti Piramid), 5 Golden Rules (roda), RCA guna KWSP Akaun Persaraan setiap 3 bulan (30% lebihan + 75% caruman: 21k → 15.5k → 11.7k → 9k, +13.3%), kalkulator RCA, baca sahaja → disimpan');

  // 4e. Data premium: klien sahaja (agent / orang lain tidak boleh baca)
  const tokAgent = (await signIn('agent@contoh.my', 'rahsia123')).idToken;
  const tokK0 = (await signIn(`${IC}@klien-ut.app`, 'klien123')).idToken;
  assert.equal((await get(`ut_premium/${IC}/data/dsr`, bearer(tokK0))).status, 200);
  for (const p of [`ut_premium/${IC}/data/dsr`, `ut_premium/${IC}/data/hutang`, `ut_premium/${IC}/resit`]) assert.equal((await get(p, bearer(tokAgent))).status, 403, p);
  const tokS = await signUp('orang2@luar.my');
  assert.equal((await get(`ut_premium/${IC}/data/dsr`, bearer(tokS))).status, 403);
  assert.equal((await j(`${FS}/ut_premium/${IC}/data/nota`, { method: 'PATCH', headers: bearer(tokK0), body: JSON.stringify({ fields: { a: { stringValue: 'x' } } }) })).status, 403);
  ok('Data DSR / hutang / resit hanya boleh dibaca klien sendiri (agent & orang lain ditolak)');
  await K.goto('/klien/?emu'); await K.waitForSelector('.fund');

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
  K.once('dialog', dg => dg.accept());
  await K.click('#keluarAtas');
  await K.waitForSelector('#aIc');
  await K.fill('#aIc', IC); await K.fill('#aPw', 'klien123'); await K.click('#aBtn');
  await K.waitForSelector('.err:has-text("salah")');
  await K.fill('#aIc', IC); await K.fill('#aPw', 'baru456'); await K.click('#aBtn');
  await K.waitForSelector('.fund');
  ok('Daftar semula dengan kata laluan baru; kata laluan lama tidak lagi berfungsi');

  // 7. DOWNLINE: daftar → leader lulus → hantar klien sendiri → WhatsApp klien ikut ejen
  const IC3 = '950505055555';
  const DBE = { clients: [
      { id: 'e1', name: 'Zainab Downline', ic: '950505-05-5555', phone: '0135556666', epf: '555', mother: 'RAHSIA' },
      { id: 'e2', name: 'Siti Rebut', ic: '880202-02-5678', phone: '0191112222' }],
    funds: [], tx: [{ id: 'et1', clientId: 'e1', fundId: 'f1', type: 'buy', date: '2026-11-19', units: 1000, amount: 1450, price: 1.45, source: 'KWSP', created: 9 }] };
  const E = await halaman();
  await E.addInitScript(d => { if (!localStorage.getItem('ut-client-app-v1')) localStorage.setItem('ut-client-app-v1', d); }, JSON.stringify(DBE));
  await E.goto('/ut-admin/?emu');
  await E.click('#cloudChip');
  await E.fill('#cl_email', 'downline@contoh.my'); await E.fill('#cl_pw', 'rahsia123');
  await E.click('#cloudBox button.pri');
  await E.waitForSelector('#dj_nama');
  assert.ok(await E.locator('#tabDown').isHidden());
  await E.fill('#dj_nama', 'Ali Downline'); await E.fill('#dj_wa', '012-333 4444'); await E.fill('#dj_kod', 'K123');
  await E.click('text=Hantar permohonan');
  await E.waitForSelector('#cloudBox:has-text("Menunggu kelulusan")');
  const tokE = (await signIn('downline@contoh.my', 'rahsia123')).idToken;
  const uidE = (await j(`${AUTH}/accounts:lookup?key=x`, { method: 'POST', body: JSON.stringify({ idToken: tokE }) })).body.users[0].localId;
  assert.equal((await get(`ut_ejen/${uidE}`)).body.fields.status.stringValue, 'menunggu');
  assert.equal((await get(`ut_klien/${IC3}`)).status, 404);
  // tak boleh luluskan diri sendiri / tulis klien sebelum lulus
  assert.equal((await j(`${FS}/ut_ejen/${uidE}?updateMask.fieldPaths=status`, { method: 'PATCH', headers: bearer(tokE), body: JSON.stringify({ fields: { status: { stringValue: 'aktif' } } }) })).status, 403);
  assert.equal((await j(`${FS}/ut_klien?documentId=${IC3}`, { method: 'POST', headers: bearer(tokE), body: JSON.stringify({ fields: { ejen: { stringValue: uidE } } }) })).status, 403);
  ok('Downline log masuk apps admin → borang daftar → status Menunggu (tak boleh lulus sendiri / hantar klien)');

  // leader nampak & luluskan
  await A.goto('/ut-admin/?emu'); await A.waitForSelector('#tabDown:not([hidden])', { timeout: 10000 });
  await A.click('#tabDown'); await A.waitForSelector(`[data-tunggu="${uidE}"]`);
  A.once('dialog', dg => dg.accept());
  await A.click(`[data-tunggu="${uidE}"] >> text=Lulus`);
  await A.waitForSelector(`.ejen[data-uid="${uidE}"]`);
  assert.equal((await get(`ut_ejen/${uidE}`)).body.fields.status.stringValue, 'aktif');
  ok('Leader: tab Downline → senarai Menunggu kelulusan → Lulus');

  await E.click('text=Semak semula');
  await tunggu(async () => (await get(`ut_klien/${IC3}`)).status === 200);
  const d3 = (await get(`ut_klien/${IC3}`)).body.fields;
  assert.equal(d3.ejen.stringValue, uidE); assert.equal(d3.ejenWa.stringValue, '60123334444'); assert.equal(d3.ejenNama.stringValue, 'Ali Downline');
  assert.ok(!('mother' in d3));
  await tunggu(() => E.locator('#cloudBox').textContent().then(t => /dipegang ejen lain/.test(t) && /Siti Rebut/.test(t)));
  assert.equal((await get(`ut_klien/${IC2}`)).body.fields.nama.stringValue, 'Siti binti Abu');
  assert.ok(await E.evaluate(() => window.utGetDB().funds.some(f => f.name.startsWith('Kenanga Shariah'))), 'dana leader diterima');
  assert.equal(await E.evaluate(() => window.utGetDB().settings.agentName), 'Ali Downline');
  assert.equal((await get(`ut_klien/${IC}`, bearer(tokE))).status, 403);
  assert.equal((await get(`ut_klien/${IC3}`, bearer(tokE))).status, 200);
  assert.equal((await get(`ut_akaun/${IC}`, bearer(tokE))).status, 403);
  assert.equal((await get(`ut_premium/${IC3}/data/dsr`, bearer(tokE))).status, 403);
  assert.equal((await get(`ut_klien/${IC}`)).body.fields.ejenWa.stringValue, '60197784918');
  ok('Downline dilulus → klien sendiri dihantar (ejen + WhatsApp ejen); IC klien leader ditolak; dana & harga leader diterima; tak boleh baca klien leader');

  // leader nampak klien downline (hanya lihat), tak masuk Ringkasan leader
  await A.click('#tabDown'); await A.click('text=↻ Muat semula');
  await A.click(`.ejen[data-uid="${uidE}"]`); await A.waitForSelector('text=Zainab Downline');
  await A.click('text=Zainab Downline'); await A.waitForSelector('#akaunDL');
  assert.match(await A.locator('#app').textContent(), /950505055555[\s\S]*Ali Downline[\s\S]*RM 1,600\.00[\s\S]*Kenanga Shariah[\s\S]*Labur/);
  if (SHOTS) await A.screenshot({ path: path.join(SHOTS, 'admin-downline.png'), fullPage: true });
  assert.ok(!(await A.evaluate(() => window.utGetDB().clients.some(c => c.name === 'Zainab Downline'))));
  ok('Leader nampak klien downline (portfolio penuh, hanya lihat); tidak masuk Ringkasan / sales leader');

  // klien downline: butang WhatsApp → nombor ejen
  const K3 = await halaman();
  await K3.goto('/klien/?emu'); await K3.waitForSelector('#aIc');
  await K3.click('.tabs2 button[data-m="daftar"]');
  await K3.fill('#aIc', IC3); await K3.fill('#aTel', '0135556666'); await K3.fill('#aPw', 'klien123'); await K3.fill('#aPw2', 'klien123');
  await K3.click('#aBtn'); await K3.waitForSelector('#hello');
  await K3.goto('/klien/?emu#/ebook/scam?m=8'); await K3.waitForSelector('.pr-wa');
  await tunggu(async () => /^https:\/\/wa\.me\/60123334444\?/.test(await K3.locator('.pr-wa').getAttribute('href')));
  ok('Klien downline daftar apps klien → butang WhatsApp pergi ke nombor downline');

  // downline reset kata laluan klien sendiri; gantung → tak boleh hantar
  await E.click('text=Tutup'); await E.evaluate(() => go({ tab: 'clients', clientId: 'e1' }));
  await E.waitForSelector('#akaun_e1:has-text("Sudah daftar")');
  E.once('dialog', dg => dg.accept());
  await E.click('#akaun_e1 >> text=Reset kata laluan');
  await E.waitForSelector('#akaun_e1:has-text("Belum daftar")');
  await A.click('text=‹ Ali Downline');
  A.once('dialog', dg => dg.accept());
  await A.click('text=Gantung');
  await tunggu(async () => (await get(`ut_ejen/${uidE}`)).body.fields.status.stringValue === 'gantung');
  const tokE2 = (await signIn('downline@contoh.my', 'rahsia123')).idToken;
  assert.equal((await j(`${FS}/ut_klien/${IC3}?updateMask.fieldPaths=nama`, { method: 'PATCH', headers: bearer(tokE2), body: JSON.stringify({ fields: { nama: { stringValue: 'X' } } }) })).status, 403);
  ok('Downline reset kata laluan klien sendiri; leader gantung downline → tak boleh ubah klien');

  console.log(`\nSemua ${n} ujian lulus.`);
} catch (e) {
  console.error('\nGAGAL:', e);
  if (process.env.DEBUG) for (const pg of browser.contexts().flatMap(c => c.pages())) console.error('  [utCloud]', await pg.evaluate(() => JSON.stringify(window.utCloud?.S && { ...window.utCloud.S, user: !!window.utCloud.S.user })).catch(() => ''));
  if (process.env.DEBUG) for (const pg of browser.contexts().flatMap(c => c.pages())) console.error('  [halaman]', pg.url(), (await pg.locator('body').innerText().catch(() => '')).slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close(); server.close();
}
