// Ujian hujung-ke-hujung Apps Ebook (folder ebook/) – Firebase Emulator + Playwright.
// Jalankan: cd test && npm install && npm run test:ebook
// PDF contoh: EBOOK_PDF_PERCUMA=/laluan/a.pdf EBOOK_PDF_PREMIUM=/laluan/b.pdf (jika tiada, PDF kecil dijana)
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

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

const j = async (url, opt = {}) => { const r = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) } }); const t = await r.text(); return { status: r.status, body: t ? JSON.parse(t) : {} }; };
const login = async email => (await j(`${AUTH}/accounts:signInWithPassword?key=x`, { method: 'POST', body: JSON.stringify({ email, password: 'rahsia123', returnSecureToken: true }) })).body;
const owner = { Authorization: 'Bearer owner' };
const bearer = t => ({ Authorization: 'Bearer ' + t.idToken });
const get = (p, h = owner) => j(`${FS}/${p}`, { headers: h });
async function patch(p, fields, h = owner) {
  const mask = Object.keys(fields).map(k => `updateMask.fieldPaths=${k}`).join('&');
  return j(`${FS}/${p}?${mask}`, { method: 'PATCH', headers: h, body: JSON.stringify({ fields }) });
}

const browser = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const VENDOR = path.join(DIR, 'vendor');
// PDF contoh dijana dengan Chromium
async function pdfKecil(tajuk, n) {
  const pg = await browser.newPage();
  await pg.setContent(`<title>${tajuk}</title>` + Array.from({ length: n }, (_, i) => `<div style="height:190mm;page-break-after:always;font:bold 28px sans-serif;color:#14213d;padding:40px">${tajuk}<br>Halaman ${i + 1}</div>`).join(''));
  const out = path.join(DIR, `.${tajuk.replace(/\W+/g, '_')}.pdf`);
  await pg.pdf({ path: out, format: 'A5' }); await pg.close(); return out;
}
// PDF CBM (ICR-S) REKAAN – susun atur sama seperti laporan sebenar, data palsu sepenuhnya
async function pdfCbmRekaan() {
  const T = [];
  const t = (s, x, y) => T.push([s, x, y]);
  t('INDIVIDUAL CREDIT REPORT STANDARD', 202.6, 757.2); t('Report Date:', 466.9, 782.4); t('02/12/2026 10:00:00', 516.9, 782.4);
  t('SUBJECT INFORMATION', 20, 730); t('Name', 25.5, 705); t('NUR AINA BINTI AHMAD', 223.4, 705); t('New IC Number', 25.5, 690.4); t('800315014322', 223.4, 690.4);
  t('Credit Score', 23.5, 324.6); t('601', 199.4, 324.6); t('Key Influencing Factors', 23.5, 295.4); t('- Rekod bayaran lewat pada 12 bulan lepas.', 199.4, 295.4);
  const P2 = [];
  const u = (s, x, y) => P2.push([s, x, y]);
  [['No', 23.5], ['Date', 35.5], ['Sts', 70.5], ['Capacity', 83.5], ['Lender', 110.5], ['Facility/', 133.5], ['Total', 171.5], ['Date', 214.4], ['Limit / Instl', 249.4], ['Prin.', 292.4], ['Col Type', 322.4], ['Conduct Of Account For Last 12 Months', 372.4], ['LGL STS', 492.4], ['Status', 540.4]].forEach(([s, x]) => u(s, x, 508.9));
  u('Outstanding Credit', 23.5, 477.3);
  'DNOSAJJMAMFJ'.split('').forEach((m, i) => u(m, 372.4 + i * 10, 477.3));
  const loan = (no, y, tk, cap, lender, fas, baki, had, cond, lgl) => {
    u(String(no), 23.5, y); u(tk, 35.5, y); u(cap, 83.5, y); u(lender, 110.5, y); u(had, 259.7, y);
    if (lgl) { u(lgl, 492.4, y); u('01/12/2026', 540.4, y); }
    const y2 = y - 20.8; u('O', 70.5, y2); u(fas, 133.5, y2); u(baki, 181.8, y2); u('30/11/2026', 214.4, y2); u('MTH', 292.4, y2); u('Clean', 322.4, y2);
    cond.forEach((c, i) => { if (c !== '') u(String(c), 373 + i * 10, y2); });
  };
  loan(1, 461.5, '15/03/2012', 'Own', 'OTH', 'OTLNFNCE', '33,250.00', '30,000.00', ['', 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0], 'Summons');
  loan(2, 420, '20/06/2019', 'Joint', 'COM', 'HSLNFNCE', '180,000.00', '250,000.00', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], '');
  u('Total', 133.5, 360); u('Special Attention Account', 23.5, 340); u('Credit Application', 23.5, 328);
  u('SECTION 4: ENQUIRY DETAILS', 20, 300); u('05/09/2026 14:00:00', 23.5, 280); u('Current enquiry', 23.5, 250);
  const span = ([s, x, y]) => `<span style="position:absolute;left:${x}pt;top:${(842 - y - 6).toFixed(1)}pt;font:6pt Helvetica,Arial,sans-serif;white-space:nowrap">${s}</span>`;
  const pg = await browser.newPage();
  await pg.setContent(`<style>@page{size:A4;margin:0}body{margin:0}.p{position:relative;width:595pt;height:841pt;page-break-after:always}</style>
    <div class="p">${T.map(span).join('')}</div><div class="p">${P2.map(span).join('')}</div>`);
  const out = path.join(DIR, '.cbm_rekaan.pdf');
  await pg.pdf({ path: out, format: 'A4', printBackground: true }); await pg.close(); return out;
}
async function halaman() {
  const c = await browser.newContext({ ...devices['iPhone 13'], baseURL: BASE });
  await c.route(/gstatic\.com\/firebasejs\/10\.12\.2\/(.+)$/, r => r.fulfill({ path: path.join(VENDOR, r.request().url().split('/').pop()), contentType: 'text/javascript' }));
  await c.route(/cdnjs\.cloudflare\.com\/.*pdf\.worker\.min\.js/, r => r.fulfill({ path: path.join(VENDOR, 'pdf.worker.min.js'), contentType: 'text/javascript' }));
  await c.route(/cdnjs\.cloudflare\.com\/.*pdf-lib\.min\.js/, r => r.fulfill({ path: path.join(VENDOR, 'pdf-lib.min.js'), contentType: 'text/javascript' }));
  await c.route(/cdnjs\.cloudflare\.com\/.*pdf\.min\.js/, r => r.fulfill({ path: path.join(VENDOR, 'pdf.min.js'), contentType: 'text/javascript' }));
  await c.route(/cdnjs\.cloudflare\.com\/.*qrcode\.min\.js/, r => r.fulfill({ path: path.join(VENDOR, 'qrcode.min.js'), contentType: 'text/javascript' }));
  await c.route(/lukmanhakimmlh\.github\.io\/BIJAKKEWANGAN/, r => r.fulfill({ body: '<h1>Bijak Kewangan</h1>', contentType: 'text/html' }));
  const p = await c.newPage();
  p.on('pageerror', e => console.log('   [pageerror]', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('   [console]', m.text().slice(0, 300)); });
  p.on('dialog', d => d.accept());
  return p;
}
const shot = async (p, name, full = true) => { if (SHOTS) { await p.waitForTimeout(250); await p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: full }); } };
const URL0 = `/ebook/?emu=${PROJ}`;
const flash = p => p.locator('.flash').first().textContent({ timeout: 10000 });

// Admin pertama: daftar terus (bootstrap)
async function daftarAdmin(p, v) {
  await p.goto(URL0 + '#/daftar');
  for (const k of ['nama', 'telefon', 'email', 'ic', 'jawatan', 'agensi']) await p.fill('#' + k, v[k]);
  await p.fill('#password', 'rahsia123'); await p.fill('#password2', 'rahsia123');
  await p.click('button:has-text("DAFTAR")');
}
// Peserta: borang QR → admin luluskan → pautan aktif
let A = null, ICPNG = null;
const digitT = s => String(s).replace(/\D/g, '');
async function isiBorang(v, { semak = ['spekar'], slip, cbm, ref, e } = {}) {
  const B = await halaman();
  await B.goto(URL0 + '#/borang' + (ref ? '?ref=' + ref : e ? '?e=' + e : '')); await B.waitForSelector('form[data-f=borang]');
  await B.fill('#b-nama', v.nama); await B.fill('#b-ic', v.ic); await B.fill('#b-tel', v.telefon); await B.fill('#b-agensi', v.agensi);
  for (const s of semak) await B.check(`[name=semak][value=${s}]`);
  if (slip) { await B.setInputFiles('[name=slip]', slip); await B.waitForSelector('[data-pv=slip] img'); }
  if (cbm) { await B.setInputFiles('[name=cbm]', cbm); await B.waitForSelector('#cbmBorang:has-text("dibaca")'); }
  await B.setInputFiles('[name=icDepan]', ICPNG); await B.setInputFiles('[name=icBelakang]', ICPNG);
  await B.waitForSelector('[data-pv=icDepan] img'); await B.waitForSelector('[data-pv=icBelakang] img');
  await B.locator('#ttd').scrollIntoViewIfNeeded(); const bx = await B.locator('#ttd').boundingBox();
  await B.mouse.move(bx.x + 20, bx.y + 30); await B.mouse.down(); await B.mouse.move(bx.x + 150, bx.y + 70, { steps: 8 }); await B.mouse.move(bx.x + 260, bx.y + 30, { steps: 8 }); await B.mouse.up();
  await B.check('[name=setuju]');
  if (v.ic.startsWith('900202')) await shot(B, 'eb-16-borang');
  await B.click('button:has-text("HANTAR")');
  return B;
}
async function luluskan(ic) {
  await A.goto(URL0 + '#/admin'); await A.goto(URL0 + '#/admin/kelulusan/' + digitT(ic));
  if (digitT(ic) === '900202031234') await shot(A, 'eb-17-kelulusan');
  await A.click('button:has-text("LULUSKAN")'); await A.waitForSelector('#pautanAktif');
  if (digitT(ic) === '900202031234') await shot(A, 'eb-18-lulus', false);
  return A.inputValue('#pautanAktif');
}
async function daftar(p, v, opt = {}) {
  const B = await isiBorang(v, opt);
  await B.waitForSelector(':text("sedang disemak"), .flash.err', { timeout: 20000 }).catch(async e => { console.log('MAIN:', (await B.locator('main').textContent()).slice(0, 600)); throw e; });
  if (await B.locator('.flash.err').count()) throw new Error('Borang gagal: ' + await B.locator('.flash.err').textContent());
  await B.context().close();
  const url = await luluskan(v.ic);
  await p.goto(url); await p.waitForSelector('form[data-f=aktif]');
  await p.fill('#a-jawatan', v.jawatan); await p.fill('#a-email', v.email); await p.fill('#a-pw', 'rahsia123'); await p.fill('#a-pw2', 'rahsia123');
  await p.click('button:has-text("AKTIFKAN")');
  return url;
}
// Sesi baharu (konteks berasingan) dengan jam palsu – clock Playwright terpakai pada seluruh konteks
async function sesiJam(email, masa) {
  const Q = await halaman(); await Q.clock.setFixedTime(new Date(masa));
  await Q.goto(URL0 + '#/login'); await Q.fill('#email', email); await Q.fill('#password', 'rahsia123'); await Q.click('button:has-text("LOG MASUK")');
  await Q.waitForSelector('.profil'); return Q;
}
const keluar = async p => { await p.click('button:has-text("Keluar")'); await p.waitForURL('**#/login'); };

try {
  const pdfA = process.env.EBOOK_PDF_PERCUMA || await pdfKecil('Ebook Percuma Ujian', 3);
  const pdfB = process.env.EBOOK_PDF_PREMIUM || await pdfKecil('Ebook Premium Ujian', 2);
  assert(pdfA && pdfB, 'perlu PDF contoh');

  // 1. Admin daftar dahulu
  A = await halaman();
  { const pg = await browser.newPage(); await pg.setViewportSize({ width: 640, height: 400 });
    await pg.setContent('<div style="font:bold 28px sans-serif;padding:30px;background:#cfe3f7;height:340px">KAD PENGENALAN REKAAN<br>000000-00-0000</div>');
    ICPNG = path.join(DIR, '.ic.png'); await pg.screenshot({ path: ICPNG }); await pg.close(); }
  await daftarAdmin(A, { nama: 'Lukman Hakim', telefon: '0123456789', email: 'admin@x.my', ic: '880101-01-5555', jawatan: 'Penceramah', agensi: 'Qaizer Group' });
  assert.match(await flash(A), /ADMIN/);
  await A.waitForSelector('a.chip:has-text("Admin")');
  ok('Pendaftar pertama menjadi ADMIN');

  // 2. Admin muat naik ebook (PDF → gambar halaman)
  await A.goto(URL0 + '#/admin/ebook');
  await A.setInputFiles('input[name=pdf]', pdfA); await A.check('input[name=percuma]');
  await A.click('button:has-text("MUAT NAIK")');
  assert.match(await flash(A), /1 ebook dimuat naik/);
  await A.setInputFiles('input[name=pdf]', pdfB);
  await A.click('button:has-text("MUAT NAIK")');
  await A.waitForSelector('.ebrow >> nth=1', { timeout: 120000 });
  const ebs = (await j(`${FS}/eb_ebooks`, { headers: owner })).body.documents;
  assert.equal(ebs.length, 2);
  const idOf = pc => ebs.find(e => e.fields.percuma.booleanValue === pc).name.split('/').pop();
  const idA = idOf(true), idB = idOf(false);
  await shot(A, 'eb-admin-ebook');
  ok('Admin muat naik 2 ebook (1 percuma, 1 premium) – PDF ditukar kepada halaman gambar');

  // 3. Peserta daftar → dashboard
  const P = await halaman();
  const urlP = await daftar(P, { nama: 'Siti Aminah binti Ali', telefon: '019-876 5432', email: 'siti@x.my', ic: '900202-03-1234', jawatan: 'Guru DG44', agensi: 'SK Taman Merdeka' }, { semak: ['gaji', 'spekar'], slip: ICPNG });
  await P.waitForSelector('.profil');
  const prof = await P.locator('.profil').textContent();
  for (const t of ['Siti Aminah binti Ali', '0198765432', 'siti@x.my', '900202-03-1234', 'Guru DG44', 'SK Taman Merdeka', 'AKSES PERCUMA']) assert(prof.includes(t), t);
  assert(await P.locator('.duo >> text=Belum disemak').count());
  assert(await P.locator('.ebk.lebar.kunci').count() === 1, 'ebook percuma dikunci sebelum semakan');
  await shot(P, 'eb-1-belum-semak');
  ok('Peserta daftar (borang QR → lulus → aktif): maklumat di atas, ebook percuma dikunci sehingga semakan');

  // 3b. Borang QR: data selamat, pautan sekali guna, daftar terbuka ditutup, butang pembiayaan
  const mh = (await get('eb_mohon/900202031234')).body.fields;
  assert.equal(mh.status.stringValue, 'lulus'); assert(!mh.icDepan && !mh.icBelakang, 'gambar IC dipadam selepas lulus');
  assert(mh.slip && mh.ttd && mh.setuju.booleanValue, 'slip & tandatangan disimpan');
  const tPx = await login('siti@x.my');
  assert.equal((await get('eb_mohon/900202031234', bearer(tPx))).status, 403, 'peserta tidak boleh baca borang');
  assert.equal((await j(`${FS}/eb_mohon/900202031234`)).status, 403, 'awam tidak boleh baca borang');
  const uP = (await get(`eb_users/${tPx.localId}`)).body.fields;
  assert.deepEqual(uP.semakPilih.arrayValue.values.map(x => x.stringValue), ['gaji', 'spekar']);
  const Y = await halaman(); await Y.goto(urlP); await Y.waitForSelector('text=sudah diaktifkan');
  await Y.goto(URL0 + '#/daftar'); await Y.waitForSelector('text=Pendaftaran melalui QR');
  assert.equal(await Y.locator('form[data-f=daftar]').count(), 0);
  await Y.context().close();
  const biaya = await P.locator('.bt-biaya').getAttribute('href');
  assert.match(decodeURIComponent(biaya), /wa\.me\/601176089264.*Siti Aminah binti Ali \(IC \*\*\*\*-1234, SK Taman Merdeka\)\. Saya ingin memohon pembiayaan peribadi/);
  assert.equal(await P.locator('.bt-biaya.kunci').count(), 0);
  ok('Borang QR: IC dipadam selepas lulus, hanya admin baca borang, pautan aktif sekali guna, daftar terbuka ditutup; butang Mohon Pembiayaan → WhatsApp');

  // 4. IC sama tidak boleh daftar dua kali
  const X = await isiBorang({ nama: 'Orang Lain', telefon: '0111111111', ic: '900202031234', agensi: 'JPN' });
  assert.match(await flash(X), /sudah menghantar borang/);
  await X.context().close();
  ok('Borang QR dengan No. IC yang sama ditolak');

  // 5. Peraturan: tidak boleh baca halaman sebelum semakan; tidak boleh naikkan akses sendiri
  const tP = await login('siti@x.my');
  assert.equal((await get(`eb_ebooks/${idA}/hal/1`, bearer(tP))).status, 403);
  assert.equal((await patch(`eb_users/${tP.localId}`, { akses: { stringValue: 'klien' } }, bearer(tP))).status, 403);
  assert.equal((await patch(`eb_semakan/900202031234`, { pendapatan: { integerValue: 1 } }, bearer(tP))).status, 403);
  ok('Peraturan: halaman ebook tertutup, peserta tidak boleh ubah akses / semakan sendiri');

  // 6. Klik ebook premium & Rancang Kewangan → mesej takaful / RM999
  assert.equal(await P.locator('.bt-rancang, .bt-tax, .bt-polisi').count(), 0, 'papan utama berhenti di Premium Akses');
  assert.equal(await P.locator('.bt-fwd').count(), 0);
  assert.equal(await P.locator('a.piramid-kad[href="#/piramid"]').count(), 1);
  await P.click('.bt-pakses'); await P.waitForSelector('.pa-kunci');
  assert.match(await P.locator('.pa-kunci').textContent(), /subscribe plan takaful.*bayar RM999/s);
  assert.ok((await P.locator('.btg a.bt').evaluateAll(a => a.map(x => x.className))).join(' ').match(/bt-polisi[^]*bt-tax/), 'Polisi di atas Info Tax');
  await shot(P, 'eb-2b-premium-akses');
  await P.click('.rancang');
  const m = await P.locator('.mbox').textContent();
  assert.match(m, /belum subscribe mana-mana plan takaful/); assert.match(m, /RM999/); assert.match(m, /setahun/);
  await shot(P, 'eb-2-mesej-kunci', false);
  await P.click('.mbox button:has-text("Tutup")');
  await P.click('.bt-buku.kunci');
  assert.match(await P.locator('.mbox').textContent(), /plan takaful/);
  await P.click('.mbox button:has-text("Tutup")');
  await P.click('.bt-polisi.kunci'); assert.match(await P.locator('.mbox').textContent(), /plan takaful/);
  await P.click('.mbox button:has-text("Tutup")');
  await P.goto(URL0 + '#/rancang'); await P.waitForSelector('.mbox');
  assert.equal(await P.locator('iframe.rframe').count(), 0);
  ok('Ebook premium & Apps Kewangan dikunci (Polisi Takaful dikunci, kad Piramid percuma): "Maaf anda belum subscribe… RM999 setahun"');

  // 7. Penceramah isi semakan
  await A.goto(URL0 + '#/admin/semakan');
  await A.fill('input[name=ic]', '900202-03-1234'); await A.click('button:has-text("TERUSKAN")');
  await A.waitForSelector('form[data-f=semakan]');
  assert.equal(await A.locator('img[alt="Slip gaji"]').count(), 1, 'slip dari borang QR dipaparkan');
  await A.fill('input[name=pendapatan]', '4000'); await A.fill('input[name=bersihSlip]', '1700');
  await A.fill('input[name=kereta]', '650'); await A.fill('input[name=kadKredit]', '200'); await A.fill('input[name=payLater]', '150');
  await A.fill('textarea[name=catatan]', 'Langsaikan PayLater dahulu.');
  assert.match(await A.locator('#live').textContent(), /17\.5%/);
  await shot(A, 'eb-admin-semakan');
  await A.click('button:has-text("SIMPAN SEMAKAN")');
  assert.match(await flash(A), /Semakan gaji disimpan/);
  assert.match(await A.locator('.ulasan').first().textContent(), /sebenar 17\.5%/);
  assert(!(await get('eb_mohon/900202031234')).body.fields.slip, 'slip dipadam selepas semakan disimpan');
  ok('Penceramah isi semakan ikut No. IC (kiraan langsung 42.5% slip / 17.5% sebenar)');

  // 8. Peserta nampak semakan & boleh baca ebook percuma
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.sm-ring');
  assert.match(await P.locator('.sm-ring').textContent(), /17\.5%.*MERAH/s);
  await shot(P, 'eb-3-dashboard');
  await P.click('.ebk.lebar'); await P.waitForSelector('.pembaca canvas', { timeout: 20000 });
  assert.equal(await P.locator('.pembaca img').count(), 0, 'tiada <img> dalam pembaca');
  await shot(P, 'eb-4-pembaca', false);
  await P.goto(URL0 + '#/semakan'); await P.waitForSelector('.tb');
  assert.match(await P.locator('.tb').textContent(), /RM700\.00/);
  await shot(P, 'eb-5-semakan');
  assert.equal((await get(`eb_ebooks/${idA}/hal/1`, bearer(tP))).status, 200);
  assert.equal((await get(`eb_ebooks/${idB}/hal/1`, bearer(tP))).status, 403);
  ok('Selepas semakan: Detail Semakan dipapar, ebook percuma boleh dibaca (canvas + tera air), premium masih ditutup');

  // 8b. SPEKAR (contoh penyata ANGKASA) – peserta lain, tanpa semakan gaji
  const K = await halaman();
  await daftar(K, { nama: 'Nur Aina binti Ahmad', telefon: '0122222222', email: 'aina@x.my', ic: '800315-01-4322', jawatan: 'Guru', agensi: 'SMK Taman Contoh' }, { semak: ['spekar', 'cbm'], cbm: await pdfCbmRekaan() });
  await K.waitForSelector('.ebk.lebar.kunci');
  await A.goto(URL0 + '#/admin/semakan/800315014322'); await A.waitForSelector('form[data-f=spekar][data-ic="800315014322"]');
  const baris = [['D0222', 'Pinjaman', '456.90', '092011', '072031'], ['JL505', 'Yuran', '7', '122014', 'P'], ['W0011', 'Pinjaman', '179', '092012', '042013'], ['W0035', 'Pinjaman', '656', '022015', '042033']];
  for (const [i, [kod, jenis, rmv, mula, akhir]] of baris.entries()) {
    if (i) await A.click('button:has-text("Tambah baris")');
    const b = A.locator('.baris').nth(i);
    await b.locator('[name=kod]').fill(kod); await b.locator('[name=jenis]').selectOption(jenis);
    await b.locator('[name=jumlah]').fill(rmv); await b.locator('[name=mula]').fill(mula);
    if (akhir === 'P') await b.locator('[name=pencen]').check(); else await b.locator('[name=akhir]').fill(akhir);
  }
  assert.match(await A.locator('.baris').first().locator('.org').textContent(), /KOPERASI WAWASAN MALAYSIA BERHAD/);
  await A.click('button:has-text("SIMPAN SPEKAR")');
  assert.match(await flash(A), /SPEKAR disimpan/);
  const ul = await A.locator('.ulasan').last().textContent();
  assert.match(ul, /RM1,119\.90/); assert.match(ul, /overlap/); assert.match(ul, /2 pinjaman aktif/);
  await shot(A, 'eb-admin-spekar');
  await K.reload(); await K.waitForSelector('.sm-ring.sp');
  assert.equal(await K.locator('.ebk.lebar.kunci').count(), 0, 'ebook percuma dibuka selepas SPEKAR sahaja');
  await shot(K, 'eb-6-dashboard-spekar');
  ok('SPEKAR manual: kod → nama organisasi, 9999 = Sampai pencen, ulasan (overlap, jumlah), ebook percuma dibuka');

  await K.click('a:has-text("Lihat laporan")'); await K.waitForSelector('#lapor .page');
  assert.equal(await K.locator('#lapor .page').count(), 4);
  const lapS = await K.locator('#lapor .zoom').textContent();
  assert.match(lapS, /Puan Nur Aina/); assert.doesNotMatch(lapS, /Encik/);
  assert.match(lapS, /KESATUAN PERKHIDMATAN PERGURUAN SEMENANJUNG/); assert.match(lapS, /Sampai pencen|Berjalan sampai pencen/);
  assert.match(lapS, /overlap/i); assert.match(lapS, /RM1,120/); assert.doesNotMatch(lapS, /Manfaat/);
  assert.equal(await K.locator('a[download]').count(), 0);
  await shot(K, 'eb-7-laporan-spekar');
  ok('Laporan SPEKAR 4 muka (Puan ikut IC): kod, pencen, overlap; tiada muat turun');

  // 8d. CBM: admin taip → peserta nampak kotak meter + laporan
  await A.goto(URL0 + '#/admin'); await A.waitForSelector('.stats');
  await A.goto(URL0 + '#/admin/semakan/800315014322'); await A.waitForSelector('form[data-f=cbm]');
  const fc = A.locator('form[data-f=cbm]');
  // Upload PDF CBM rekaan → borang diisi automatik (PDF tidak disimpan)
  await fc.locator('button:has-text("Isi dari borang QR")').click();
  await A.waitForSelector('.cbm-info.ok-box');
  assert.match(await A.locator('.cbm-info').textContent(), /skor 601.*2 pinjaman.*1 enquiry/s);
  assert.equal(await fc.locator('[name=tarikh]').inputValue(), '02/12/2026');
  assert.equal(await fc.locator('[name=skor]').inputValue(), '601');
  assert.equal(await fc.locator('.bcbm').count(), 2);
  const b1 = fc.locator('.bcbm').first();
  assert.equal(await b1.locator('[name=mula]').inputValue(), '03/2012');
  assert.equal(await b1.locator('[name=baki]').inputValue(), '33250'); assert.equal(await b1.locator('[name=had]').inputValue(), '30000');
  assert.equal(await b1.locator('[name=conduct]').inputValue(), '- 5 4 3 2 1 0 0 0 0 0 0');
  assert.equal(await b1.locator('[name=lgl]').inputValue(), 'Summons');
  assert.equal(await fc.locator('.bcbm').nth(1).locator('[name=kapasiti]').inputValue(), 'Joint');
  await shot(A, 'eb-admin-cbm-pdf');
  ok('PDF CBM dari borang QR peserta: tarikh, skor, enquiry, 2 pinjaman (conduct ikut bulan, LGL, Joint) diisi automatik');
  // Tukar kepada data kes contoh untuk laporan
  await fc.locator('.bcbm').nth(1).locator('button:has-text("Buang")').click();
  await fc.locator('.bcbm').first().locator('button:has-text("Buang")').click();
  await fc.locator('[name=skor]').fill('');
  await fc.locator('[name=tarikh]').fill('08122026'); await fc.locator('[name=sebab]').selectOption('90+'); await fc.locator('[name=enquiry]').fill('0');
  await fc.locator('button:has-text("Tambah pinjaman")').click();
  const bc = fc.locator('.bcbm').first();
  await bc.locator('[name=mula]').fill('122010'); await bc.locator('[name=pemberi]').fill('OTH'); await bc.locator('[name=fasiliti]').fill('OTLNFNCE');
  await bc.locator('[name=baki]').fill('26638'); await bc.locator('[name=had]').fill('24000');
  await bc.locator('[name=conduct]').fill('12 11 10 9 8 7 6 5 4 3 2 1'); await bc.locator('[name=lgl]').fill('Jdgmtord/ordsal');
  assert.equal(await bc.locator('.cpv .cc').count(), 12);
  await fc.locator('button:has-text("SIMPAN CBM")').click(); assert.match(await flash(A), /CBM disimpan/);
  assert(!(await get('eb_mohon/800315014322')).body.fields.cbmData, 'data CBM borang dipadam selepas disimpan');
  await A.waitForSelector('a:has-text("Pratonton laporan CBM")');
  await K.goto(URL0 + '#/'); await K.waitForSelector('.cbmk .cbm-in');
  assert.match(await K.locator('.cbmk').textContent(), /Perlu Tindakan Segera/);
  await shot(K, 'eb-8-dashboard-cbm');
  await K.click('a:has-text("Baca laporan saya")'); await K.waitForSelector('#lapor .page');
  assert.equal(await K.locator('#lapor .page').count(), 4);
  const lapC = await K.locator('#lapor .zoom').textContent();
  assert.match(lapC, /Puan Nur Aina/); assert.match(lapC, /TIADA SKOR/); assert.match(lapC, /RM26,638/); assert.match(lapC, /Jdgmtord\/ordsal/);
  assert.match(lapC, /Dis 26/); assert.match(lapC, /Pelan Tindakan/);
  await shot(K, 'eb-9-laporan-cbm');
  ok('CBM: borang admin (conduct, LGL) → kotak meter di dashboard → laporan 4 muka dalam apps');

  // 9. Admin rekod bayaran RM999 → akses penuh 1 tahun
  await A.goto(URL0 + '#/admin');
  await A.click('.li:has-text("Siti Aminah")');
  await A.click('button:has-text("Rekod bayaran RM999")');
  assert.match(await flash(A), /Akses dikemas kini/);
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.profil');
  assert.match(await P.locator('.profil').textContent(), /AKSES PENUH · hingga/);
  assert.equal(await P.locator('.bt-buku.kunci, .bt-pakses.kunci').count(), 0);
  assert.match(await P.locator('.bt-pakses').textContent(), /AKTIF hingga/);
  await P.click('.bt-pakses'); await P.waitForSelector('.pa-status:has-text("AKTIF hingga")');
  await P.click('.bt-buku'); await P.waitForSelector('.pr-hero');
  assert.equal(await P.locator('.grid .ebk:not(.kunci)').count(), 1);
  await shot(P, 'eb-14-buku-premium');
  await P.goto(URL0 + '#/premium-akses');
  await P.click('.rancang'); await P.waitForSelector('iframe.rframe');
  assert.equal((await get(`eb_ebooks/${idB}/hal/1`, bearer(tP))).status, 200);
  ok('Bayaran RM999 direkod: semua ebook + Rancang Kewangan dibuka (sah 1 tahun)');

  // 10. Tamat tempoh → dikunci semula
  await patch(`eb_users/${tP.localId}`, { aksesHingga: { timestampValue: new Date(Date.now() - 86400000).toISOString() } });
  assert.equal((await get(`eb_ebooks/${idB}/hal/1`, bearer(tP))).status, 403);
  await P.goto(URL0 + '#/premium-akses'); await P.reload(); await P.waitForSelector('.rancang.kunci');
  await P.click('.rancang'); assert.match(await P.locator('.mbox').textContent(), /telah tamat/);
  ok('Akses bayaran tamat selepas 1 tahun → dikunci semula');

  // 11. Klien takaful → akses penuh tanpa had
  await A.reload(); await A.click('button:has-text("Jadikan KLIEN TAKAFUL")');
  assert.match(await flash(A), /Akses dikemas kini/);
  assert.equal((await get(`eb_ebooks/${idB}/hal/1`, bearer(tP))).status, 200);
  ok('Jadikan klien takaful → akses penuh');

  // 12. Penceramah: boleh semakan, tidak boleh urus ebook / akses
  const C = await halaman();
  await daftar(C, { nama: 'Penceramah Dua', telefon: '0133333333', email: 'pen@x.my', ic: '850505-05-5050', jawatan: 'Penceramah', agensi: 'Qaizer' });
  await C.waitForSelector('.profil');
  const tC = await login('pen@x.my');
  await A.goto(URL0 + '#/admin'); await A.click('.li:has-text("Penceramah Dua")');
  await A.click('.seg button:has-text("penceramah")'); assert.match(await flash(A), /Peranan/);
  assert.equal((await patch(`eb_semakan/700101011111`, { pendapatan: { integerValue: 3000 }, bersihSlip: { integerValue: 2000 } }, bearer(tC))).status, 200);
  assert.equal((await patch(`eb_ebooks/${idA}`, { percuma: { booleanValue: false } }, bearer(tC))).status, 403);
  assert.equal((await patch(`eb_users/${tP.localId}`, { akses: { stringValue: 'free' } }, bearer(tC))).status, 403);
  ok('Penceramah boleh isi semakan; tidak boleh ubah ebook atau akses');

  // 13. Email yang sudah ada akaun Firebase (apps Taklimat Agensi) → daftar guna kata laluan sama
  const signUp = email => j(`${AUTH}/accounts:signUp?key=x`, { method: 'POST', body: JSON.stringify({ email, password: 'rahsia123', returnSecureToken: true }) });
  await signUp('ejen@x.my');
  const E = await halaman();
  await daftar(E, { nama: 'Ejen Lama', telefon: '0144444444', email: 'ejen@x.my', ic: '770707-07-7777', jawatan: 'Ejen', agensi: 'Qaizer' });
  await E.waitForSelector('.profil');
  assert.match(await E.locator('.profil').textContent(), /Ejen Lama/);
  ok('Email sudah ada akaun Firebase: daftar dengan kata laluan sama → berjaya');

  // 14. Akaun lama log masuk tanpa profil → borang Lengkapkan Maklumat
  await signUp('lama@x.my');
  const L = await halaman();
  await L.goto(URL0 + '#/login');
  await L.fill('#email', 'lama@x.my'); await L.fill('#password', 'rahsia123'); await L.click('button:has-text("LOG MASUK")');
  await L.waitForSelector('text=Akaun belum didaftarkan');
  assert.equal(await L.locator('form[data-f=lengkap]').count(), 0);
  const BL = await isiBorang({ nama: 'Akaun Lama', telefon: '0155555555', ic: '660606066666', agensi: 'JPN' }); await BL.waitForSelector('text=sedang disemak'); await BL.context().close();
  await L.goto(await luluskan('660606066666')); await L.waitForSelector('form[data-f=aktif]');
  assert.equal(await L.locator('#a-email').count(), 0, 'akaun sedia ada: tiada ruang email/kata laluan');
  await L.fill('#a-jawatan', 'Kerani'); await L.click('button:has-text("AKTIFKAN")');
  await L.waitForSelector('.profil');
  assert.match(await L.locator('.profil').textContent(), /lama@x\.my/);
  ok('Akaun lama tanpa profil: tidak boleh daftar sendiri → borang QR → pautan aktif → masuk dashboard');

  // 15b. Admin: QR pendaftaran + PWA
  await A.goto(URL0 + '#/admin/qr'); await A.waitForSelector('.qrkad .qr svg');
  assert.match(await A.inputValue('input[readonly]'), /#\/borang$/);
  await shot(A, 'eb-15-qr');
  const man = await (await fetch(BASE + '/ebook/manifest.json')).json();
  assert.equal(man.name, 'Bijak Kewangan'); assert.equal(man.background_color, '#0a0a0f');
  for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) assert.equal((await fetch(BASE + '/ebook/' + f)).status, 200, f);
  assert.equal(await P.locator('#splash').count(), 0, 'skrin pembuka ditutup');
  ok('Admin: QR pendaftaran dijana; manifest "Bijak Kewangan" + ikon Perisai Emas');


  // 15. Info Tax & Simpan Resit dikunci untuk akaun percuma
  await E.goto(URL0 + '#/'); await E.reload(); await E.waitForSelector('.profil');
  await E.goto(URL0 + '#/tax'); await E.waitForSelector('.mbox');
  assert.match(await E.locator('.mbox').textContent(), /Info Tax/);
  const tE = await login('ejen@x.my');
  const resitDoc = { kategori: { stringValue: 'perubatan' }, tahun: { integerValue: 2026 }, amaun: { doubleValue: 10 } };
  assert.equal((await patch(`eb_resit/${tE.localId}/item/x1`, resitDoc, bearer(tE))).status, 403);
  ok('Info Tax & Simpan Resit dikunci untuk akaun percuma (UI & rules)');

  // 16. Klien: Info Tax + kalkulator
  await P.goto(URL0 + '#/premium-akses'); await P.reload(); await P.waitForSelector('.bt-tax:not(.kunci)');
  assert.equal(await P.locator('.bt-resit.kunci').count(), 0);
  assert.equal(await P.locator('.bt-taxsaya:not(.kunci)').count(), 1);
  await shot(P, 'eb-10a-dashboard-butang');
  await P.click('.bt-tax'); await P.waitForSelector('.taxhero');
  assert.match(await P.locator('#app').textContent(), /Gaya hidup/);
  await shot(P, 'eb-10-tax');
  await P.goto(URL0 + '#/tax-saya'); await P.waitForSelector('form[data-kal]');
  await P.fill('form[data-kal] [name=gaji]', '5000'); await P.check('form[data-kal] [name=pencen]');
  for (const [k] of [['insurans'], ['perubatan'], ['gayahidup'], ['zakat']]) await P.fill(`form[data-kal] [name=${k}]`, '');
  await P.fill('form[data-kal] [name=bonus]', '');
  const kh = await P.locator('#kalhasil').textContent();
  assert.match(kh, /51,000/); assert.match(kh, /1,610/);
  assert.match(await P.locator('#kalring').textContent(), /1,610/);
  await P.waitForSelector('#kalsimpan:has-text("disimpan")');
  assert.equal((await get(`eb_taxsaya/${tP.localId}`, bearer(tP))).body.fields.gaji.stringValue, '5000');
  assert.equal((await get(`eb_taxsaya/${tP.localId}`, bearer(tC))).status, 403);
  await shot(P, 'eb-11-kalkulator');
  ok('Klien buka Info Tax; Tax Saya simpan maklumat; kalkulator: gaji RM5,000 (pencen) → bercukai RM51,000, cukai RM1,610');

  // 17. Upload resit (gambar & PDF) + ringkasan kategori
  const png = path.join(DIR, '.resit.png');
  { const pg = await browser.newPage(); await pg.setViewportSize({ width: 400, height: 500 });
    await pg.setContent('<div style="font:20px monospace;padding:20px">KLINIK REKAAN<br>Resit #001<br>Jumlah RM 350.00</div>'); await pg.screenshot({ path: png }); await pg.close(); }
  const pdfR = await pdfKecil('Resit Rekaan', 2);
  const upload = async (fail, kat, amaun) => {
    await P.goto(URL0 + '#/resit/baru'); await P.waitForSelector('form[data-f=resit]');
    await P.setInputFiles('input[name=fail]', fail); await P.waitForSelector('#pratonton img');
    await P.selectOption('select[name=kategori]', kat); await P.fill('input[name=tarikh]', '2026-03-15'); await P.fill('input[name=amaun]', amaun);
    await P.click('button:has-text("SIMPAN RESIT")');
    assert.match(await flash(P), /Resit disimpan/);
  };
  await upload(png, 'perubatan', '350');
  await upload(pdfR, 'gayahidup', '2800');
  await P.waitForSelector('.li.rs >> nth=1');
  const rs = await P.locator('#app').textContent();
  assert.match(rs, /Melebihi had/);
  const items = (await get(`eb_resit/${tP.localId}/item`, bearer(tP))).body.documents;
  assert.equal(items.length, 2);
  const jumMuka = items.reduce((a, d) => a + Number(d.fields.halaman.integerValue), 0);
  assert(jumMuka >= 3, 'PDF resit berbilang muka'); assert.match(rs, new RegExp(`${jumMuka - 1} muka`));
  assert.equal((await get(`eb_resit/${tP.localId}/item`, bearer(tC))).status, 403);
  assert.equal((await get(`eb_resit/${tP.localId}/item`, bearer(await login('admin@x.my')))).status, 403);
  await shot(P, 'eb-12-resit');
  ok('Upload resit PNG & PDF (berbilang muka) dengan kategori → bar had; admin/penceramah tidak boleh baca');

  // 18. Buku Resit PDF
  await P.click('button[data-act=pdfResit]'); await P.waitForSelector('#dlPdf', { timeout: 60000 });
  const [dl] = await Promise.all([P.waitForEvent('download'), P.click('#dlPdf')]);
  const buf = fs.readFileSync(await dl.path());
  assert.equal(buf.slice(0, 4).toString(), '%PDF');
  const muka = await P.evaluate(async b64 => (await window.PDFLib.PDFDocument.load(Uint8Array.from(atob(b64), c => c.charCodeAt(0)))).getPageCount(), buf.toString('base64'));
  assert.equal(muka, 1 + jumMuka, 'kulit + semua muka resit');
  await P.keyboard.press('Escape').catch(() => {});
  await P.goto(URL0 + '#/'); await P.goto(URL0 + '#/tax-saya'); await P.waitForSelector('form[data-kal]');
  assert.equal(await P.inputValue('form[data-kal] [name=gaji]'), '5000');
  assert.equal(await P.inputValue('form[data-kal] [name=perubatan]'), '350.00');
  assert.equal(await P.inputValue('form[data-kal] [name=gayahidup]'), '2800.00');
  assert.match(await P.locator('.import').textContent(), /2 resit/);
  await shot(P, 'eb-13-taxsaya');
  ok('Buku Resit TT2026 dijana (ringkasan + semua muka resit); Tax Saya import resit automatik & ingat gaji');


  // 19. Langkah Seterusnya Anda (peraturan tetap, 3 teratas)
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.langkah');
  const lkP = await P.locator('.langkah .lk').allTextContents();
  assert.equal(lkP.length, 3);
  assert.match(lkP[0], /SPEKAR anda sedang diproses/); assert.match(lkP[1], /zon merah.*Baca/s); assert.match(lkP[2], /pembiayaan.*Mohon/s);
  assert(await P.locator('.profil + .langkah + .duo').count(), 'kad di atas Semakan Gaji');
  await shot(P, 'eb-19-langkah');
  await K.goto(URL0 + '#/'); await K.reload(); await K.waitForSelector('.langkah');
  const lkK = await K.locator('.langkah').textContent();
  assert.match(lkK, /tindakan undang-undang/); assert.match(lkK, /WhatsApp/); assert.match(lkK, /Premium Akses/);
  ok('Kad Langkah Seterusnya: semakan belum siap, gaji merah → ebook, pembiayaan; CBM ada tindakan → WhatsApp; akaun percuma → Premium');

  // 20. Perlindungan Saya (premium): kiraan jurang, simpan, FWD
  await P.goto(URL0 + '#/premium-akses'); await P.click('.bt-lindung'); await P.waitForSelector('form[data-lindung]');
  assert.equal(await P.inputValue('#l-gaji'), '4000', 'gaji dari Semakan Gaji');
  await P.selectOption('#l-status', 'kahwin'); await P.fill('#l-anak', '2'); await P.fill('#l-bongsu', '6');
  await P.fill('#l-gaji', '5000'); await P.fill('#l-hutang', '80000'); await P.fill('#l-polisi', '100000'); await P.fill('#l-simpanan', '20000');
  const lh = await P.locator('#lhasil').textContent();
  assert.match(lh, /RM700,000/); assert.match(lh, /RM820,000/); assert.match(lh, /15 tahun/); assert.match(lh, /RM630,000/);
  assert.match(decodeURIComponent(await P.locator('#lfwd').getAttribute('href')), /wa\.me.*RM700,000.*FWD Takaful/);
  await P.waitForSelector('#lsimpan:has-text("Disimpan")');
  assert.equal((await get(`eb_lindung/${tP.localId}`, bearer(tP))).body.fields.jurang.integerValue, '700000');
  assert.equal((await get(`eb_lindung/${tP.localId}`, bearer(tC))).status, 403, 'orang lain tidak boleh baca');
  await shot(P, 'eb-20-perlindungan');
  await E.goto(URL0 + '#/premium-akses'); await E.reload(); await E.waitForSelector('.bt-lindung.kunci'); await E.click('.bt-lindung');
  assert.match(await E.locator('.mbox').textContent(), /Perlindungan Saya/);
  assert.equal((await patch(`eb_lindung/${tE.localId}`, { jurang: { integerValue: 1 } }, bearer(tE))).status, 403, 'akaun percuma tidak boleh simpan');
  // semua langkah awal selesai → jurang > RM100k → FWD
  await patch(`eb_users/${tP.localId}`, { semakPilih: { arrayValue: {} } });
  await patch('eb_semakan/900202031234', { bersihSlip: { integerValue: 3500 }, kereta: { integerValue: 0 }, kadKredit: { integerValue: 0 }, payLater: { integerValue: 0 } });
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.langkah');
  const lkP2 = await P.locator('.langkah .lk').allTextContents();
  assert.equal(lkP2.length, 1); assert.match(lkP2[0], /RM700,000.*FWD/s);
  await P.click('.langkah [data-act=fwd]'); await P.waitForSelector('.mbox:has-text("FWD Takaful")'); await P.click('.mbox button:has-text("Tutup")');
  ok('Perlindungan Saya: 2 anak (bongsu 6) gaji RM5,000 → keperluan RM820,000, jurang RM700,000 → FWD; disimpan (pemilik sahaja); dikunci untuk akaun percuma');

  // 21. Banner: pengumuman admin, tutup untuk sesi, tamat ikut tarikh, akses hampir tamat
  const esok = new Date(Date.now() + 86400000).toISOString().slice(0, 10), semalam = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  await A.goto(URL0 + '#/admin/pengumuman'); await A.waitForSelector('form[data-f=pengumuman]');
  await A.fill('#p-tajuk', 'Taklimat Kewangan Sabtu ini'); await A.fill('#p-teks', 'Dewan SK Taman Merdeka, 9 pagi.'); await A.fill('#p-pautan', 'javascript:alert(1)'); await A.fill('#p-tamat', esok);
  await A.click('button:has-text("SIMPAN & PAPAR")'); assert.match(await A.locator('.flash.err').textContent(), /https/);
  await A.fill('#p-pautan', '#/tax'); await A.click('button:has-text("SIMPAN & PAPAR")'); await A.waitForSelector('.flash:has-text("Pengumuman disimpan")');
  await shot(A, 'eb-21-pengumuman');
  assert.equal((await patch('eb_meta/pengumuman', { tajuk: { stringValue: 'Godam' } }, bearer(tP))).status, 403, 'peserta tidak boleh tulis pengumuman');
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.banner');
  assert.match(await P.locator('.banner').textContent(), /Taklimat Kewangan Sabtu ini.*9 pagi/s);
  assert(await P.locator('main > .banner:first-child').count(), 'banner paling atas');
  await shot(P, 'eb-22-banner', false);
  await P.click('.banner .x'); await P.waitForSelector('.banner', { state: 'detached' });
  await P.reload(); await P.waitForSelector('.profil'); assert.equal(await P.locator('.banner').count(), 0, 'tutup kekal dalam sesi');
  const P2 = await P.context().newPage(); await P2.goto(URL0 + '#/'); await P2.waitForSelector('.banner:has-text("Taklimat Kewangan")'); await P2.close();
  await patch('eb_meta/pengumuman', { tamat: { stringValue: semalam } });
  const P3 = await P.context().newPage(); await P3.goto(URL0 + '#/'); await P3.waitForSelector('.profil'); assert.equal(await P3.locator('.banner').count(), 0, 'pengumuman tamat');
  await patch(`eb_users/${tP.localId}`, { akses: { stringValue: 'bayar' }, aksesHingga: { timestampValue: new Date(Date.now() + 10 * 86400000 - 3600000).toISOString() } });
  await P3.reload(); await P3.waitForSelector('.banner');
  assert.match(await P3.locator('.banner').textContent(), /tamat dalam 10 hari.*Sambung/s);
  await P3.close();
  await patch(`eb_users/${tP.localId}`, { akses: { stringValue: 'klien' } });
  // ikut tarikh: e-Filing (Mac), tiada resit baharu 30 hari, arkib resit tahun lepas (Jul)
  const P4 = await sesiJam('siti@x.my', '2027-03-10T10:00:00'); await P4.waitForSelector('.banner');
  assert.match(await P4.locator('.banner').textContent(), /e-Filing TT2026/);
  await P4.click('.banner .x'); await P4.waitForSelector('.banner:has-text("resit baharu")');
  await P4.context().close();
  const P5 = await sesiJam('siti@x.my', '2027-07-01T10:00:00'); await P5.waitForSelector('.banner:has-text("resit baharu")');
  await P5.click('.banner .x'); await P5.waitForSelector('.banner:has-text("Arkib resit TT2026")');
  await P5.context().close();
  ok('Banner: pengumuman admin (pautan selamat) di atas, tutup untuk sesi, tamat ikut tarikh; akses tamat ≤30 hari; e-Filing, resit 30 hari, arkib resit');


  // 22. Ajak Rakan & Mata Ganjaran
  await P.goto(URL0 + '#/'); await P.click('.bt-ajak'); await P.waitForSelector('.gj-hero');
  const kodP = tP.localId.slice(0, 10);
  assert.match(await P.inputValue('#pautanRujuk'), new RegExp(`#/borang\\?ref=${kodP}$`));
  assert.match(decodeURIComponent(await P.locator('#kongsiWa').getAttribute('href')), /wa\.me\/\?text=.*Daftar di sini/);
  assert.equal((await P.locator('.gj-mata').textContent()).trim(), '0');
  assert.equal(await P.locator('.gj-h button:disabled').count(), 4);
  const F = await halaman();
  await daftar(F, { nama: 'Rakan Siti', telefon: '0166666666', email: 'rakan@x.my', ic: '920909-09-9090', jawatan: 'Guru', agensi: 'SK Taman Merdeka' }, { ref: kodP });
  await F.waitForSelector('.profil');
  const tF = await login('rakan@x.my');
  assert.equal((await get(`eb_users/${tF.localId}`)).body.fields.rujukOleh.stringValue, kodP);
  await A.goto(URL0 + '#/admin'); await A.click('.li:has-text("Rakan Siti")'); await A.waitForSelector('dd:has-text("Siti Aminah")');
  await A.click('button:has-text("Jadikan KLIEN TAKAFUL")'); await A.waitForSelector('.flash:has-text("+30 mata untuk perujuk Siti Aminah")');
  await A.click('button:has-text("Rekod bayaran RM999")'); await A.waitForSelector('.flash:text-is("Akses dikemas kini.")');
  assert.equal((await get(`eb_mata/${tP.localId}/log`)).body.documents.length, 1);
  assert.equal((await patch(`eb_mata/${tP.localId}/log/rujuk_palsu`, { jenis: { stringValue: 'rujuk' }, mata: { integerValue: 30 }, tahun: { integerValue: 2026 } }, bearer(tP))).status, 403, 'peserta tidak boleh beri mata sendiri');
  assert.equal((await get(`eb_mata/${tP.localId}/log`, bearer(tF))).status, 403, 'orang lain tidak boleh baca mata');
  // banner mata hampir luput (Okt – Dis)
  const thD = new Date().getFullYear() + 1;
  await patch(`eb_mata/${tP.localId}/log/rujuk_ujian`, { jenis: { stringValue: 'rujuk' }, mata: { integerValue: 30 }, tahun: { integerValue: thD } });
  const P6 = await sesiJam('siti@x.my', `${thD}-11-01T10:00:00`); await P6.waitForSelector('.banner:has-text("30 mata anda luput 31 Dis")'); await P6.context().close();
  await j(`${FS}/eb_mata/${tP.localId}/log/rujuk_ujian`, { method: 'DELETE', headers: owner });
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.bt-ajak:has-text("30 mata")');
  await P.click('.bt-ajak'); await P.waitForSelector('.gj-hero');
  assert.equal((await P.locator('.gj-mata').textContent()).trim(), '30');
  assert.match(await P.locator('.gj-hero').textContent(), /Rakan jadi Premium\s*1/);
  assert.equal(await P.locator('.gj-h button:not(:disabled)').count(), 1, 'hanya tumbler boleh ditebus');
  await shot(P, 'eb-23-ganjaran');
  await P.click('button[data-h=tumbler]'); await P.waitForSelector('#waTebus');
  assert.match(decodeURIComponent(await P.locator('#waTebus').getAttribute('href')), /tebus Tumbler \(30 mata\)/);
  await P.click('.mbox button:has-text("Tutup")');
  assert.match(await P.locator('.gj-hero').textContent(), /30 sedang ditebus/); assert.equal(await P.locator('.gj-h button:not(:disabled)').count(), 0);
  assert.equal((await patch('eb_tebus/palsu', { uid: { stringValue: tP.localId }, nama: { stringValue: 'x' }, t: { stringValue: 'Gold' }, hadiah: { stringValue: 'emas05' }, mata: { integerValue: 30 }, tahun: { integerValue: 2026 }, status: { stringValue: 'minta' } }, bearer(tP))).status, 403, 'kos hadiah tidak boleh diubah');
  await A.goto(URL0 + '#/admin/ganjaran'); await A.waitForSelector('.li:has-text("Tumbler")');
  assert.match(await A.locator('main').textContent(), /1\. Siti Aminah binti Ali.*1 premium.*1 rakan daftar/s);
  await shot(A, 'eb-24-admin-mata');
  await A.click('button:has-text("Diserahkan")'); await A.waitForSelector('.flash:has-text("ditanda diserahkan")');
  await P.reload(); await P.waitForSelector('.gj-hero');
  assert.equal((await P.locator('.gj-mata').textContent()).trim(), '0');
  assert.match(await P.locator('.gj-sj').textContent(), /Tumbler.*Diserahkan/s);
  await F.context().close();
  ok('Ajak Rakan: pautan rujuk → rakan daftar → jadi Premium → +30 mata (sekali sahaja); banner mata luput; tebus Tumbler → WhatsApp → admin serah → mata ditolak; rules selamat');


  // 23. Pencen Saya (premium, berpencen sahaja) – ANGGARAN
  await P.goto(URL0 + '#/premium-akses'); await P.reload(); await P.waitForSelector('.btg:has(.bt-lindung):has(.bt-pencen)');
  await P.click('.bt-pencen'); await P.waitForSelector('form[data-pencen]');
  await P.fill('#pc-lantik', '2025-01-01'); await P.fill('#pc-gaji', '4000'); await P.fill('#pc-naik', '0'); await P.fill('#pc-elaun', '500'); await P.fill('#pc-cuti', '150');
  let ph = await P.locator('#pchasil').textContent();
  assert.match(ph, /RM2,007/); assert.match(ph, /RM90,300/); assert.match(ph, /RM22,500/); assert.match(ph, /301 bulan/); assert.match(ph, /02\/02\/2050/);
  assert.match(ph, /55\s*241\s*RM1,607/); assert.match(ph, /ANGGARAN/);
  await shot(P, 'eb-25-pencen');
  await P.selectOption('#pc-umur', '50'); ph = await P.locator('#pchasil').textContent();
  assert.match(ph, /mula umur 55/); assert.match(ph, /RM1,207/);
  await P.selectOption('#pc-umur', '40'); ph = await P.locator('#pchasil').textContent();
  assert.match(ph, /Bersara pilihan memerlukan/); assert.match(ph, /Tidak layak/);
  await P.check('[name=skim][value=tidak]'); assert.match(await P.locator('#pchasil').textContent(), /skim pencen sahaja/);
  await P.check('[name=skim][value=ya]'); await P.selectOption('#pc-umur', '60');
  await P.waitForSelector('#pcsimpan:has-text("Disimpan")'); await P.waitForTimeout(800);
  const pcDoc = (await get(`eb_pencen/${tP.localId}`, bearer(tP))).body.fields;
  assert.equal(pcDoc.lantik.stringValue, '2025-01-01'); assert.equal(pcDoc.umur.integerValue, '60');
  assert.equal((await get(`eb_pencen/${tP.localId}`, bearer(tC))).status, 403);
  await E.goto(URL0 + '#/premium-akses'); await E.reload(); await E.waitForSelector('.bt-pencen.kunci'); await E.click('.bt-pencen');
  assert.match(await E.locator('.mbox').textContent(), /Pencen Saya/);
  ok('Pencen Saya: lantik 2025, gaji RM4,000 → 301 bulan, pencen RM2,007, ganjaran RM90,300, GCR RM22,500; banding 55/58/60; bersara pilihan (mula 55, syarat 10 tahun); bukan skim pencen; dikunci akaun percuma');

  // 24. Bebas Hutang: ebook Snowball & Avalanche → kalkulator (dikunci sehingga 2 ebook dibaca) + video kartun + isi dari semakan
  const smK = (await get('eb_semakan/800315014322')).body.fields;
  await patch('eb_semakan/900202031234', { kadKredit: { integerValue: 200 }, payLater: { integerValue: 150 }, spekar: smK.spekar, cbm: smK.cbm });
  await P.goto(URL0 + '#/'); await P.reload(); await P.waitForSelector('.bt-pakses');
  const pak = await P.locator('.bt-pakses').textContent();
  await P.goto(URL0 + '#/premium-akses'); await P.waitForSelector('.btg:has(.bt-snowball):has(.bt-avalanche)');
  assert.match(pak, /Khas untuk client takaful saya/); assert.match(pak, /Klien Takaful – akses tanpa had/);
  assert.equal(await P.locator('.btg.satu .bt-bebashutang').count(), 1);
  await P.click('.bt-bebashutang'); await P.waitForSelector('.kunci-h');
  assert.equal(await P.locator('.eb-pil').count(), 2); assert.equal(await P.locator('#vid').count(), 0);
  await P.click('.eb-pil >> nth=0'); await P.waitForSelector('.eb-kulit');
  assert.match(await P.locator('.eb-muka').textContent(), /Cikgu Aina/);
  await P.click('a:has-text("Seterusnya")'); await P.waitForSelector('.eb-muka h2:has-text("Gaji bersih 40%")');
  await shot(P, 'eb-26-ebook-snowball');
  await P.goto(URL0 + '#/ebook-hutang/snowball?m=10'); await P.waitForSelector('[data-act=habisBacaH]');
  await P.click('.eb-kuiz p >> nth=0'); assert.equal(await P.locator('.eb-kuiz span.buka').count(), 1);
  await P.click('[data-act=habisBacaH]'); await P.waitForSelector('.flash:has-text("Satu lagi: Runtuhan Faedah")');
  await P.goto(URL0 + '#/ebook-hutang/avalanche?m=9'); await P.waitForSelector('[data-act=habisBacaH]');
  await P.click('[data-act=habisBacaH]'); await P.waitForSelector('.flash:has-text("Rancang Bebas Hutang kini terbuka")');
  // video kartun sebelum isi
  await P.waitForSelector('#vid .vid-play'); assert.equal(await P.locator('#vid .sc').count(), 7);
  assert.ok(await P.evaluate(() => document.getElementById('vid').getBoundingClientRect().top < document.querySelector('form[data-hutang]').getBoundingClientRect().top), 'video di atas borang');
  await P.click('#vid .vid-play'); await P.waitForSelector('#vid.main');
  await P.click('[data-act=vidLangkah][data-d="1"]'); await P.waitForTimeout(2600);
  assert.match(await P.locator('.vid-cap').textContent(), /Langkah satu: sediakan dokumen/);
  assert.equal(await P.locator('#vid .sc.on').count(), 1);
  await shot(P, 'eb-27-video');
  assert.match(await P.locator('.vid-masa').textContent(), /^0:1[0-9] \/ 1:3[0-9]/);
  assert.equal((await P.request.get(URL0.split('#')[0].replace(/\?.*$/, '') + 'suara/video-hutang.mp3?v=1')).status(), 200, 'trek suara ada');
  assert.ok(await P.evaluate(() => [...document.querySelectorAll('audio')].length === 0), 'audio tidak ditambah ke DOM');
  await P.click('#vid .pp'); assert.match(await P.locator('#vid .pp').textContent(), /Sambung/);
  // kalkulator: contoh Cikgu Aina
  const H = [['PayLater', 600, 100, 0], ['Kad kredit', 3000, 150, 18], ['PTPTN', 9000, 150, 1], ['Koperasi', 12000, 300, 8]];
  await P.click('[data-act=tambahHutang]'); await P.click('[data-act=tambahHutang]');
  for (const [i, [nm, b, m, k]] of H.entries()) {
    const r0 = P.locator('.hrow').nth(i);
    await r0.locator('[name=nama]').fill(nm); await r0.locator('[name=baki]').fill(String(b)); await r0.locator('[name=minimum]').fill(String(m)); await r0.locator('[name=kadar]').fill(String(k));
  }
  await P.fill('#h-lebih', '200');
  let hh = await P.locator('#huthasil').textContent();
  assert.match(hh, /5 thn 2 bln/); assert.match(hh, /2 thn 6 bln/); assert.match(hh, /RM2,834/); assert.match(hh, /RM1,949/); assert.match(hh, /RM1,537/);
  await P.click('[data-act=kaedah][data-k=snowball]');
  assert.match(await P.locator('.susun li').first().textContent(), /PayLater.*bulan ke-2/s);
  await P.waitForSelector('#hsimpan:has-text("Disimpan")'); await P.waitForTimeout(900);
  await shot(P, 'eb-28-kalkulator');
  let hd = (await get(`eb_hutang/${tP.localId}`, bearer(tP))).body.fields;
  assert.equal(hd.kaedah.stringValue, 'snowball'); assert.equal(hd.hutang.arrayValue.values.length, 4); assert.equal(hd.baca.mapValue.fields.avalanche.booleanValue, true);
  assert.equal((await get(`eb_hutang/${tP.localId}`, bearer(tC))).status, 403);
  // kadar flat → kadar sebenar
  await P.locator('.hrow').nth(3).locator('[name=jenisKadar]').selectOption('flat');
  await P.locator('.hrow').nth(3).locator('[name=kadar]').fill('4.5'); await P.locator('.hrow').nth(3).locator('[name=tempoh]').fill('5');
  assert.match(await P.locator('.hrow').nth(3).locator('.kef').textContent(), /8\.85%/);
  // isi dari semakan (SPEKAR + CBM + Semakan Gaji)
  await P.click('[data-act=isiHutangSemakan]'); await P.waitForSelector('.flash:has-text("dimasukkan dari semakan")');
  const nRow = await P.locator('.hrow').count(); assert.equal(nRow, 6, 'tambah 2 pinjaman SPEKAR; koperasi CBM (sudah dlm SPEKAR), rumah & kad/PayLater sedia ada tidak ditambah');
  assert.equal(await P.locator('.hrow:has(.sumber:has-text("Dari SPEKAR"))').count(), 2);
  assert.ok(await P.locator('.hrow:has([value=PayLater]) .sumber').count() === 0, 'PayLater sedia ada tidak ditindih');
  assert.equal(await P.locator('.isi-sm').count(), 0);
  await shot(P, 'eb-29-isi-semakan');
  await P.waitForSelector('#hsimpan:has-text("Disimpan")'); await P.waitForTimeout(900);
  hd = (await get(`eb_hutang/${tP.localId}`, bearer(tP))).body.fields;
  assert.equal(hd.hutang.arrayValue.values.length, nRow);
  // akaun percuma dikunci
  await E.goto(URL0 + '#/premium-akses'); await E.reload(); await E.waitForSelector('.bt-snowball.kunci'); await E.click('.bt-snowball');
  assert.match(await E.locator('.mbox').textContent(), /Bola Salji Hutang/);
  await E.goto(URL0 + '#/hutang'); await E.waitForSelector('.mbox:has-text("Rancang Bebas Hutang")');
  assert.equal(await E.locator('form[data-hutang]').count(), 0);
  ok('Bebas Hutang: Premium Akses "Khas untuk client takaful saya"; 2 ebook (penjawat awam) → kalkulator dibuka; video kartun 7 babak di atas borang; contoh Cikgu Aina 62 → 30 bulan, faedah RM2,834/RM1,949/RM1,537; flat 4.5% ≈ 8.85%; isi dari SPEKAR/CBM/Semakan Gaji (tiada pendua, tiada pinjaman rumah); data pemilik sahaja; dikunci akaun percuma');

  // 31. Piramid Kewangan Islam (percuma) + Polisi Takaful Saya (premium)
  await E.goto(URL0 + '#/'); await E.reload(); await E.waitForSelector('a.piramid-kad');
  await E.click('a.piramid-kad'); await E.waitForSelector('.eb[data-pir] .eb-kulit:has-text("EBOOK PERCUMA")');
  assert.equal(await E.locator('.mbox').count(), 0, 'piramid tidak dikunci untuk akaun percuma');
  await shot(E, 'eb-30-piramid');
  await E.goto(URL0 + '#/piramid?m=7'); await E.waitForSelector('[data-semak] .pr-hasil');
  for (const nm of ['s0_0', 's0_1']) await E.check(`[data-semak] [name=${nm}]`);
  assert.match(await E.locator('.pr-hasil').textContent(), /Tingkat 1/);
  assert.match(await E.locator('.eb').innerHTML(), /SPEKAR|Semakan Gaji|potongan gaji/i);
  await E.goto(URL0 + '#/piramid?m=9'); await E.waitForSelector('.eb-kz');
  await E.click('[data-act=hantarKuiz]'); assert.match(await E.locator('.kz-hasil').textContent(), /soalan 1/);
  for (const [k, v] of [[0, 2], [1, 1], [2, 1], [3, 0]]) await E.check(`.eb-kz [name=s${k}][value="${v}"]`);
  await E.click('[data-act=hantarKuiz]'); assert.match(await E.locator('.kz-hasil').textContent(), /4\/4/);
  await E.click('[data-act=habisBacaH]'); await E.waitForSelector('.flash:has-text("Piramid Kewangan Islam")');
  // Polisi: akaun percuma dikunci
  await E.goto(URL0 + '#/polisi'); await E.waitForSelector('.mbox:has-text("Polisi Takaful Saya")');
  assert.equal(await E.locator('.pl').count(), 0);
  // Klien tanpa polisi → mesej
  await P.goto(URL0 + '#/polisi'); await P.waitForSelector('.pl-tiada:has-text("belum dimasukkan")');
  // Admin isi maklumat ejen + polisi
  await A.goto(URL0 + '#/admin/pengumuman'); await A.waitForSelector('form[data-f=ejen]');
  await A.fill('#ej-nama', 'Ejen Contoh'); await A.fill('#ej-kod', 'AG0001'); await A.fill('#ej-tel', '0123456789');
  await A.click('form[data-f=ejen] button'); await A.waitForSelector('.flash:has-text("Maklumat ejen disimpan")');
  await A.goto(URL0 + '#/admin/peserta/' + tP.localId); await A.waitForSelector('a:has-text("Tambah polisi")');
  await A.click('a:has-text("Tambah polisi")'); await A.waitForSelector('form[data-f=polisi]');
  await A.fill('#pl-asas', '60000'); await A.fill('#pl-haji', '50000'); await A.fill('#pl-tarikh', '2024-03-01');
  assert.equal(await A.locator('#m-h3').getAttribute('placeholder'), '150000');
  await A.click('[data-act=tambahPenerima]'); await A.click('[data-act=tambahPenerima]');
  await A.locator('.pn-row').nth(0).locator('.pn-n').fill('Isteri Contoh'); await A.locator('.pn-row').nth(0).locator('.pn-h').selectOption('isteri'); await A.locator('.pn-row').nth(0).locator('.pn-p').fill('60');
  await A.locator('.pn-row').nth(1).locator('.pn-n').fill('Anak Contoh'); await A.locator('.pn-row').nth(1).locator('.pn-h').selectOption('anakL'); await A.locator('.pn-row').nth(1).locator('.pn-p').fill('30');
  assert.match(await A.locator('.pn-jum').textContent(), /90%.*mesti 100%/);
  await A.click('form[data-f=polisi] button.gold'); await A.waitForSelector('.flash.err:has-text("mesti 100%")');
  await A.locator('.pn-row').nth(1).locator('.pn-p').fill('40'); assert.match(await A.locator('.pn-jum').textContent(), /✓ Jumlah: 100%/);
  await A.click('form[data-f=polisi] button.gold'); await A.waitForSelector('.flash:has-text("Polisi disimpan")');
  await A.click('a:has-text("Lihat macam client")'); await A.waitForSelector('.pl');
  assert.match(await A.locator('.pl').textContent(), /RM120,000[^]*Siti Aminah/);
  assert.match(await A.locator('.pl-admin').textContent(), /Paparan client/);
  await P.goto(URL0 + '#/'); await P.goto(URL0 + '#/polisi'); await P.waitForSelector('.pl');
  const pt = await P.locator('.pl').textContent();
  for (const x of ['RM120,000', 'RM180,000', 'RM300,000', 'RM15,000', 'RM6,000', 'RM100,000', 'RM150,000', 'RM200,000', 'RM25,000', 'Ejen Contoh', 'AG0001']) assert.ok(pt.includes(x), 'polisi papar ' + x);
  assert.match(await P.locator('.pl-bonus').textContent(), /RM1,500 setiap 2 tahun[^]*10 kali dalam 20 tahun[^]*RM15,000[^]*RM2,000 setiap kali[^]*5 kali[^]*RM10,000[^]*sehingga RM25,000/);
  // Penerima hibah: 60k/50k → sebab biasa RM110,000; kemalangan RM170,000 → isteri 60% RM102,000, anak RM68,000
  await P.waitForSelector('.pl-hibah.hidup'); await P.locator('.pl-hibah').scrollIntoViewIfNeeded();
  await P.waitForFunction(() => document.querySelector('.pl-dn-t b')?.textContent === 'RM110,000');
  assert.equal(await P.locator('.pl-tab button').count(), 5);
  await P.click('.pl-tab button:has-text("Kemalangan") >> nth=0');
  await P.waitForFunction(() => [...document.querySelectorAll('.pl-pk em')].map(e => e.textContent).join() === 'RM102,000,RM68,000');
  assert.match(await P.locator('.pl-dn-t').textContent(), /RM170,000/);
  assert.match(await P.locator('.pl-jadual').textContent(), /Luar negara[^]*RM350,000[^]*RM210,000[^]*RM140,000/);
  await shot(P, 'eb-33-penerima');
  await shot(P, 'eb-31-polisi');
  assert.equal(await P.locator('[data-act=kongsiWaris]').count(), 1);
  // rules
  assert.equal((await get(`eb_polisi/${tP.localId}`, bearer(tP))).status, 200);
  assert.equal((await get(`eb_polisi/${tP.localId}`, bearer(tC))).status, 403);
  assert.equal((await patch(`eb_polisi/${tP.localId}`, { senarai: { arrayValue: {} } }, bearer(tP))).status, 403);
  assert.equal((await patch('eb_meta/ejen', { nama: { stringValue: 'Godam' } }, bearer(tP))).status, 403);
  ok('Piramid Kewangan Islam (percuma, penjawat awam): kad ganti butang FWD → baca → semak tingkat → kuiz 4/4 → habis; Polisi Takaful Saya: dikunci akaun percuma, "belum dimasukkan", admin isi 60k/50k → klien nampak RM120k/180k/300k & Haji RM100k–200k + ejen; data pemilik/admin sahaja');

  // 32. Tandakan borang sebagai klien takaful sebelum peserta aktif
  const vK = { nama: 'Klien Contoh', ic: '850505105555', telefon: '0135555555', agensi: 'SK Contoh', jawatan: 'Guru', email: 'klien5@x.my' };
  const BK = await isiBorang(vK); await BK.waitForSelector(':text("sedang disemak")'); await BK.context().close();
  await A.goto(URL0 + '#/admin'); await A.goto(URL0 + '#/admin/kelulusan/' + vK.ic); await A.waitForSelector('[data-act=klienMohon]');
  await A.click('[data-act=klienMohon][data-v="1"]'); await A.waitForSelector('.flash:has-text("Ditandakan sebagai klien takaful")');
  const urlK = await luluskan(vK.ic);
  await A.waitForSelector('.kl-kad:has-text("Ditandakan sebagai KLIEN TAKAFUL")');
  await shot(A, 'eb-32-tanda-klien');
  const tokK = urlK.split('/aktif/')[1];
  assert.equal((await get(`eb_aktif/${tokK}`)).body.fields.klien.booleanValue, true);
  assert.equal((await patch(`eb_aktif/${tokK}`, { klien: { booleanValue: false } }, bearer(tP))).status, 403, 'peserta tidak boleh ubah tanda klien');
  // token biasa (bukan klien) tidak boleh cipta profil akses klien
  const KL = await halaman();
  await KL.goto(urlK); await KL.waitForSelector('form[data-f=aktif]');
  await KL.fill('#a-jawatan', vK.jawatan); await KL.fill('#a-email', vK.email); await KL.fill('#a-pw', 'rahsia123'); await KL.fill('#a-pw2', 'rahsia123');
  await KL.click('button:has-text("AKTIFKAN")'); await KL.waitForSelector('.bt-pakses');
  assert.match(await KL.locator('.bt-pakses').textContent(), /Klien Takaful – akses tanpa had/);
  await KL.click('.bt-pakses'); await KL.waitForSelector('.bt-polisi:not(.kunci)');
  await A.goto(URL0 + '#/admin/kelulusan'); await A.goto(URL0 + '#/admin/kelulusan/' + vK.ic); await A.waitForSelector('.kl-kad a:has-text("Buka halaman peserta")');
  await A.click('.kl-kad a'); await A.waitForSelector('.pa-skrg:has-text("KLIEN TAKAFUL")');
  // peserta biasa (token tanpa klien) cuba cipta profil akses klien → ditolak
  const vX = { nama: 'Cuba Godam', ic: '860606106666', telefon: '0136666666', agensi: 'SK Lain', jawatan: 'Guru', email: 'godam6@x.my' };
  const BX = await isiBorang(vX); await BX.waitForSelector(':text("sedang disemak")'); await BX.context().close();
  const tokX = (await luluskan(vX.ic)).split('/aktif/')[1];
  const sx = await j(`${AUTH}/accounts:signUp?key=x`, { method: 'POST', body: JSON.stringify({ email: vX.email, password: 'rahsia123', returnSecureToken: true }) });
  const tX = sx.body;
  const commit = await j(`${FS.replace(/\/documents$/, '')}/documents:commit`, { method: 'POST', headers: bearer(tX), body: JSON.stringify({ writes: [
    { update: { name: `projects/${PROJ}/databases/(default)/documents/eb_users/${tX.localId}`, fields: { nama: { stringValue: vX.nama }, telefon: { stringValue: vX.telefon }, email: { stringValue: vX.email }, ic: { stringValue: vX.ic }, jawatan: { stringValue: 'Guru' }, agensi: { stringValue: vX.agensi }, role: { stringValue: 'peserta' }, akses: { stringValue: 'klien' }, token: { stringValue: tokX } } } },
    { update: { name: `projects/${PROJ}/databases/(default)/documents/eb_ic/${vX.ic}`, fields: { uid: { stringValue: tX.localId } } } },
    { update: { name: `projects/${PROJ}/databases/(default)/documents/eb_aktif/${tokX}`, fields: { guna: { stringValue: tX.localId } } }, updateMask: { fieldPaths: ['guna'] } },
  ] }) });
  if (commit.status !== 403) console.log(JSON.stringify(commit.body).slice(0, 400));
  assert.equal(commit.status, 403, 'akses klien tanpa tanda admin ditolak');
  ok('Tanda klien takaful pada borang (sebelum aktif): peserta aktifkan akaun → terus Klien Takaful (Premium Akses dibuka); pautan ke halaman peserta; peserta tidak boleh ubah tanda / cipta akses klien sendiri');

  // 33. Ebook percuma Cara Kebal Dari Scam
  // admin: habis baca → kembali ke papan utama (bug: halaman tersangkut pudar)
  A.on('console', m => { if (m.type() === 'error') console.log('   [A console]', m.text()); });
  A.on('pageerror', e => console.log('   [A pageerror]', e.message));
  await A.goto(URL0 + '#/'); await A.reload(); await A.waitForSelector('a.scam-kad');
  await A.goto(URL0 + '#/scam?m=9'); await A.waitForSelector('[data-act=habisBacaH]');
  for (const [k, v] of [[0, 1], [1, 1], [2, 1], [3, 1], [4, 2]]) await A.check(`.eb-kz [name=s${k}][value="${v}"]`);
  await A.click('[data-act=hantarKuiz]');
  await A.click('[data-act=habisBacaH]');
  await A.waitForSelector('.flash:has-text("Cara Kebal Dari Scam")', { timeout: 15000 }).catch(async e => { console.log('   STUCK hash=', await A.evaluate(() => location.hash), 'opacity=', await A.evaluate(() => document.querySelector('main')?.style.opacity)); throw e; });
  await E.goto(URL0 + '#/'); await E.reload(); await E.waitForSelector('a.scam-kad');
  assert.ok(await E.locator('a.piramid-kad + a.scam-kad').count() === 1, 'kad scam di bawah piramid');
  await E.click('a.scam-kad'); await E.waitForSelector('.eb[data-scam] .eb-kulit:has-text("EBOOK PERCUMA")');
  assert.match(await E.locator('.eb-muka').textContent(), /RM2\.97 bilion[^]*66,204/);
  await shot(E, 'eb-34-scam-1');
  await E.goto(URL0 + '#/scam?m=2'); await E.waitForSelector('.eb-muka:has-text("beli emas, dapat emas")');
  assert.match(await E.locator('.eb-muka').textContent(), /serah terima dalam majlis akad/);
  await shot(E, 'eb-35-scam-emas');
  await E.goto(URL0 + '#/scam?m=8'); await E.waitForSelector('.sc-langkah'); assert.match(await E.locator('.sc-langkah').textContent(), /997[^]*24 jam/);
  await E.goto(URL0 + '#/scam?m=9'); await E.waitForSelector('[data-kebal] .sc-hasil b');
  assert.match(await E.locator('.sc-hasil').textContent(), /Mudah terdedah[^]*0\/10/);
  for (let i = 0; i < 10; i++) await E.check(`[data-kebal] [name=k${i}]`);
  assert.match(await E.locator('.sc-hasil').textContent(), /KEBAL SCAM[^]*10\/10/);
  assert.match(decodeURIComponent(await E.locator('[data-wa=umum]').getAttribute('href')), /wa\.me\/\d+\?text=.*tahap kebal scam/);
  for (const [k, v] of [[0, 1], [1, 1], [2, 1], [3, 1], [4, 2]]) await E.check(`.eb-kz [name=s${k}][value="${v}"]`);
  await E.click('[data-act=hantarKuiz]'); assert.match(await E.locator('.kz-hasil').textContent(), /5\/5/);
  await shot(E, 'eb-36-scam-semak');
  await E.click('[data-act=habisBacaH]'); await E.waitForSelector('.flash:has-text("Cara Kebal Dari Scam")');
  ok('Cara Kebal Dari Scam (percuma): kad bawah Piramid → 9 muka (fakta PDRM RM2.97 bilion, emas serah terima, 997 24 jam) → semak tahap kebal 10/10 → kuiz 5/5 → habis');

  // 34. EJEN (downline): daftar → admin luluskan → QR sendiri → client masuk bawah ejen → polisi + ACE → APA → MAPA
  const J = await halaman();
  await J.goto(URL0 + '#/login'); await J.click('a:has-text("Daftar sebagai ejen")'); await J.waitForSelector('form[data-f=daftarEjen]');
  await J.fill('#e-nama', 'Aiman Ejen Rekaan'); await J.fill('#e-ic', '930303-03-3333'); await J.fill('#e-tel', '0133333333');
  await J.fill('#e-kod', 'AG777'); await J.fill('#e-up', 'Lukman'); await J.fill('#e-email', 'ejen1@x.my');
  await J.fill('#e-pw', 'rahsia123'); await J.fill('#e-pw2', 'rahsia123');
  await J.click('button:has-text("DAFTAR EJEN")'); await J.waitForSelector('h2:has-text("Menunggu kelulusan")');
  await J.goto(URL0 + '#/admin'); await J.waitForSelector('h2:has-text("Menunggu kelulusan")');
  const tJ = await login('ejen1@x.my'), uidJ = tJ.localId;
  assert.equal((await get(`eb_mohon`, bearer(tJ))).status, 403, 'calon tidak boleh senarai borang');
  await A.goto(URL0 + '#/admin/ejen'); await A.waitForSelector('.li:has-text("Aiman Ejen Rekaan") [data-act=lulusEjen]');
  await shot(A, 'eb-37-admin-ejen');
  await A.click('[data-act=lulusEjen]'); await A.waitForSelector('.flash:has-text("Ejen diluluskan")');
  await A.waitForSelector('a.li:has-text("Aiman Ejen Rekaan")');
  await J.click('[data-act=cubaLagi]'); await J.waitForSelector('nav.tabs a:has-text("QR saya")');
  await J.goto(URL0 + '#/'); await J.waitForSelector('a.bt-ejen');
  await J.click('a.bt-ejen'); await J.waitForSelector('nav.tabs a:has-text("QR saya")');
  assert.match(await J.locator('main').textContent(), /Belum ada client/);
  assert.equal(await J.locator('nav.tabs a:has-text("Ebook")').count(), 0, 'ejen tiada tab admin penuh');
  await J.click('nav.tabs a:has-text("QR saya")'); await J.waitForSelector('.qrkad svg');
  const urlQr = await J.inputValue('.qrkad ~ input'); assert.ok(urlQr.endsWith('#/borang?e=' + uidJ), urlQr);
  await shot(J, 'eb-38-ejen-qr');
  // ejen tidak boleh baca data peserta lain / borang semua / tab admin
  const tAdm = await login('admin@x.my');
  assert.equal((await get(`eb_users/${tAdm.localId}`, bearer(tJ))).status, 403, 'ejen tidak boleh baca peserta lain');
  assert.equal((await get(`eb_mohon`, bearer(tJ))).status, 403, 'ejen tidak boleh senarai semua borang');
  assert.equal((await get(`eb_polisi/${tAdm.localId}`, bearer(tJ))).status, 403);
  await J.goto(URL0 + '#/admin/ebook'); await J.waitForSelector('nav.tabs a:has-text("QR saya")');
  // client imbas QR ejen
  const vC = { nama: 'Client Ejen Rekaan', ic: '940404044444', telefon: '0144444444', agensi: 'SK Rekaan', jawatan: 'Guru DG41', email: 'clientej@x.my' };
  const BC = await isiBorang(vC, { e: uidJ });
  await BC.waitForSelector(':text("sedang disemak")'); await BC.context().close();
  assert.equal((await get(`eb_mohon/${vC.ic}`)).body.fields.ejen.stringValue, uidJ);
  await A.goto(URL0 + '#/admin/kelulusan'); await A.waitForSelector(`.li:has-text("${vC.nama}") .ej-lbl:has-text("Aiman")`);
  await J.goto(URL0 + '#/admin/kelulusan'); await J.waitForSelector(`.li:has-text("${vC.nama}")`);
  assert.equal(await J.locator('a.li').count(), 1, 'ejen nampak borang client sendiri sahaja');
  await J.click(`.li:has-text("${vC.nama}")`); await J.click('button:has-text("LULUSKAN")'); await J.waitForSelector('#pautanAktif');
  const urlC = await J.inputValue('#pautanAktif');
  const CJ = await halaman(); await CJ.goto(urlC); await CJ.waitForSelector('form[data-f=aktif]');
  await CJ.fill('#a-jawatan', vC.jawatan); await CJ.fill('#a-email', vC.email); await CJ.fill('#a-pw', 'rahsia123'); await CJ.fill('#a-pw2', 'rahsia123');
  await CJ.click('button:has-text("AKTIFKAN")'); await CJ.waitForSelector('.bt-pakses');
  assert.equal(await CJ.locator('.bt-ajak').count(), 0, 'client downline tiada Ajak Rakan');
  assert.match(await CJ.locator('.bt-biaya').getAttribute('href'), /wa\.me\/601176089264/);
  await CJ.click('.bt-pakses'); await CJ.waitForSelector('.pa-kunci');
  assert.match(await CJ.locator('.pa-btn a').first().getAttribute('href'), /wa\.me\/60133333333\?/, 'WhatsApp ke no. ejen');
  const uidC = (await get(`eb_ic/${vC.ic}`)).body.fields.uid.stringValue;
  assert.equal((await get(`eb_users/${uidC}`)).body.fields.ejen.stringValue, uidJ);
  // ejen: client dalam panel → jadikan klien → polisi + ACE
  await J.goto(URL0 + '#/admin'); await J.waitForSelector(`a.li:has-text("${vC.nama}")`);
  await J.click(`a.li:has-text("${vC.nama}")`); await J.waitForSelector('button:has-text("Jadikan KLIEN TAKAFUL")');
  assert.equal(await J.locator('h3:has-text("Peranan")').count(), 0, 'ejen tidak boleh tukar peranan');
  await J.click('button:has-text("Jadikan KLIEN TAKAFUL")'); await J.waitForSelector('.pa-skrg:has-text("KLIEN TAKAFUL")');
  await J.click('a:has-text("Tambah polisi")'); await J.waitForSelector('form[data-f=polisi]');
  await J.fill('#pl-asas', '100000'); await J.fill('#pl-haji', '50000'); await J.fill('#pl-tarikh', '2027-01-15'); await J.fill('#pl-tempoh', '20');
  await J.fill('#pl-ace', '1500');
  await J.click('[data-act=tambahPenerima]'); await J.fill('.pn-row >> nth=0 >> .pn-n', 'Waris Rekaan'); await J.fill('.pn-row >> nth=0 >> .pn-p', '100');
  await shot(J, 'eb-39-ejen-polisi');
  await J.click('button:has-text("SIMPAN POLISI")'); await J.waitForSelector('.flash:has-text("masuk APA")');
  const kes = (await j(`${FS}/rk_kes`, { headers: owner })).body.documents;
  assert.equal(kes.length, 1); const kf = kes[0].fields;
  assert.equal(kf.ejen.stringValue, uidJ); assert.equal(Number(kf.ace.integerValue ?? kf.ace.doubleValue), 1500);
  assert.equal(Number(kf.y.integerValue), 2027); assert.equal(Number(kf.m.integerValue), 1);
  // client nampak amanah ejen downline
  await CJ.goto(URL0 + '#/'); await CJ.reload(); await CJ.waitForSelector('.bt-pakses'); await CJ.goto(URL0 + '#/polisi'); await CJ.waitForSelector('.pl-hibah');
  assert.match(await CJ.locator('main').textContent(), /Aiman Ejen Rekaan/);
  // APA ejen (dalam apps, #/apa): APA dicipta semasa lulus → kali pertama isi target sahaja → kes Closed automatik ACE RM 1,500 (baca sahaja)
  assert.equal((await get(`rk_apa/${uidJ}`)).body.fields.profile.mapValue.fields.nama.stringValue, 'Aiman Ejen Rekaan', 'APA dicipta semasa lulus');
  await J.evaluate(() => localStorage.setItem('qz-year', '2027'));
  await J.goto(URL0 + '#/admin'); await J.click('a.ej-apa'); await J.waitForSelector('iframe.apa-fr');
  assert.match(J.url(), /#\/apa$/, 'APA dibuka dalam apps');
  const FJ = J.frameLocator('iframe.apa-fr');
  await FJ.locator('#goal').waitFor(); assert.equal(await FJ.locator('#nama').count(), 0, 'kali pertama hanya target');
  assert.equal(await FJ.locator('#balik').count(), 0, 'tiada butang keluar apps dalam bingkai');
  await shot(J, 'eb-40a-apa-target');
  await FJ.locator('#goal').fill('120000'); await FJ.locator('#ok').click();
  await FJ.locator('.tabs').waitFor(); await FJ.locator('.tabs button:has-text("Bulanan")').click();
  const kad = FJ.locator(`.card.agent:has-text("${vC.nama}")`); await kad.waitFor();
  assert.match(await kad.textContent(), /RM 1,500[^]*Closed/);
  await shot(J, 'eb-40-apa-bulan');
  await kad.click(); await FJ.locator('h2:has-text("Kes dari Polisi")').waitFor();
  assert.ok(!(await get(`rk_apa/${uidJ}`)).body.fields.years.mapValue.fields['2027'].mapValue.fields.months?.mapValue?.fields?.['1']?.arrayValue?.values?.length, 'kes automatik tidak disimpan dalam doc APA');
  // leader: MAPA (dalam apps) nampak ejen & ACE
  await A.evaluate(() => localStorage.setItem('qz-year', '2027'));
  await A.goto(URL0 + '#/admin/ejen'); await A.click('a:has-text("MAPA")'); await A.waitForSelector('iframe.apa-fr');
  const FA = A.frameLocator('iframe.apa-fr');
  await FA.locator('.tabs button:has-text("Ejen")').click();
  const kadA = FA.locator('.card.agent:has-text("Aiman Ejen Rekaan")'); await kadA.waitFor({ timeout: 15000 });
  assert.match(await kadA.textContent(), /RM 1,500/);
  await shot(A, 'eb-41-mapa');
  // admin: label & tapis ejen; tukar client ke admin → kes APA ikut pindah
  await A.goto(URL0 + `#/admin?ejen=${uidJ}`); await A.waitForSelector(`a.li:has-text("${vC.nama}") .ej-lbl`);
  assert.equal(await A.locator('a.li[href^="#/admin/peserta/"]').count(), 1);
  await A.click(`a.li:has-text("${vC.nama}")`); await A.waitForSelector('#pilihEjen');
  await A.selectOption('#pilihEjen', ''); await A.click('[data-act=tukarEjen]'); await A.waitForSelector('.flash:has-text("di bawah anda")');
  const kes2 = (await j(`${FS}/rk_kes`, { headers: owner })).body.documents;
  assert.equal(kes2.length, 1); assert.equal(kes2[0].fields.ejen.stringValue, tAdm.localId);
  assert.equal((await get(`eb_users/${uidC}`, bearer(tJ))).status, 403, 'client yang dipindah tidak lagi boleh dibaca ejen');
  ok('EJEN: daftar → admin luluskan → Panel Ejen terhad + QR sendiri → client daftar melalui QR ejen (masuk bawah ejen, WhatsApp ke no. ejen, tiada Ajak Rakan) → ejen luluskan, tanda klien, isi polisi + ACE → kes Closed masuk APA ejen (baca sahaja) & MAPA leader → admin tapis & pindah client (kes APA ikut)');

  console.log(`\nSEMUA ${n} UJIAN LULUS`);
} catch (e) {
  console.error('\n✗ GAGAL:', e); process.exitCode = 1;
} finally {
  await browser.close(); server.close();
  for (const f of fs.readdirSync(DIR)) if (f.startsWith('.') && /\.(pdf|png)$/.test(f)) fs.unlinkSync(path.join(DIR, f));
}
