// Baca laporan CBM (ICR-S) daripada PDF asal – terus dalam pelayar, tanpa AI, PDF tidak disimpan.
// Input: halaman → senarai item teks { s, x, y } (koordinat PDF, y menaik ke atas).

export async function itemPdf(pdfLib, buf) {
  const doc = await pdfLib.getDocument({ data: new Uint8Array(buf) }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    pages.push(tc.items.filter(t => t.str && t.str.trim()).map(t => ({ s: t.str.trim(), x: t.transform[4], y: t.transform[5] })));
  }
  await doc.destroy?.();
  return pages;
}

const TARIKH = /^(\d{2})\/(\d{2})\/(\d{4})/;
const nombor = s => { const v = Number(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : null; };

// Kumpul item kepada baris (ikut y), atas → bawah
function baris(items) {
  const srt = [...items].sort((a, b) => b.y - a.y || a.x - b.x), out = [];
  for (const t of srt) {
    const L = out[out.length - 1];
    if (L && Math.abs(L.y - t.y) <= 2.5) L.items.push(t); else out.push({ y: t.y, items: [t] });
  }
  out.forEach(L => { L.items.sort((a, b) => a.x - b.x); L.teks = L.items.map(t => t.s).join(' '); });
  return out;
}
// Nilai di sebelah kanan label pada baris yang sama
function nilai(lines, re, minX = 140) {
  for (const L of lines) {
    const lab = L.items.find(t => re.test(t.s));
    if (lab) { const v = L.items.find(t => t.x > Math.max(minX, lab.x + 20)); if (v) return v.s; }
  }
  return null;
}

export function sebabDariTeks(t) {
  t = String(t || '').toLowerCase();
  if (/write.?off/.test(t)) return 'writeoff';
  if (/bankrupt/.test(t)) return 'bankrap';
  if (/insufficient|no ccris|not enough/.test(t)) return 'tiada';
  if (/default|90/.test(t)) return '90+';
  return '';
}

export function bacaCbm(pages) {
  const amaran = [];
  const per = pages.map(baris);
  const semua = per.flatMap((ls, p) => ls.map(L => ({ ...L, p })));
  const p1 = per[0] || [];

  const ic = String(nilai(p1, /^New IC Number$/) || '').replace(/\D/g, '');
  const nama = nilai(p1, /^Name$/) || '';
  const tRaw = nilai(semua, /^Report Date:?$/, 0) || '';
  const tm = tRaw.match(TARIKH);
  const tarikh = tm ? `${tm[1]}/${tm[2]}/${tm[3]}` : '';
  if (!tarikh) amaran.push('Tarikh laporan tidak dijumpai.');

  const skorRaw = nilai(p1, /^Credit Score$/);
  const skor = skorRaw && /^\d{3}$/.test(skorRaw.trim()) ? Number(skorRaw) : null;
  const kif = nilai(p1, /^Key Influencing Factors/) || '';
  const sebab = skor == null ? (sebabDariTeks(kif) || '90+') : '';
  if (skorRaw == null) amaran.push('Skor kredit tidak dijumpai.');

  // ---- Section 3: pinjaman ----
  const pinjaman = [];
  per.forEach(lines => {
    const hi = lines.findIndex(L => /Conduct Of Account/i.test(L.teks));
    if (hi < 0) return;
    // tajuk lajur: item dalam ±12pt dari baris tajuk utama
    const hy = lines[hi].y;
    const tajukItems = lines.filter(L => Math.abs(L.y - hy) <= 12).flatMap(L => L.items);
    const cari = (re, nth = 0) => tajukItems.filter(t => re.test(t.s)).sort((a, b) => a.x - b.x)[nth]?.x;
    const xs = { no: cari(/^No$/), mula: cari(/^Date$/, 0), sts: cari(/^Sts$/), kapasiti: cari(/^Capacity$/), pemberi: cari(/^Lender/),
      fasiliti: cari(/^Facility/), baki: cari(/^Total$/), tkBaki: cari(/^Date$/, 1), had: cari(/^Limit/), term: cari(/^Prin/),
      cagaran: cari(/^Col Type$/), conduct: cari(/^Conduct Of Account/), lgl: cari(/^LGL STS$/), lglTarikh: cari(/^Date$/, 2) };
    const kol = Object.entries(xs).filter(([, x]) => x != null).sort((a, b) => a[1] - b[1]);
    const lajur = x => { let k = null; for (const [n, cx] of kol) if (cx <= x + 1) k = n; return k; };
    // baris bulan (D N O S …)
    const bi = lines.findIndex((L, i) => i > hi && L.items.filter(t => /^[A-Z]$/.test(t.s) && t.x >= (xs.conduct ?? 0) - 2).length >= 6);
    const bulanX = bi >= 0 ? lines[bi].items.filter(t => /^[A-Z]$/.test(t.s) && t.x >= (xs.conduct ?? 0) - 2).map(t => t.x).slice(0, 12) : [];
    // sempadan bawah jadual
    const tamatIdx = lines.findIndex((L, i) => i > hi && (/^Total$/.test(L.items[0]?.s || '') && L.items[0].x > 100 || /Special Attention Account|Credit Application|REMARK LEGEND/.test(L.teks)));
    const bawahY = tamatIdx >= 0 ? lines[tamatIdx].y : -Infinity;
    const mulaBaris = lines.filter((L, i) => i > Math.max(hi, bi) && L.y > bawahY
      && /^\d+$/.test(L.items[0]?.s || '') && L.items[0].x < (xs.mula ?? 35) && L.items.some(t => TARIKH.test(t.s)));
    mulaBaris.forEach((R, k) => {
      const atas = R.y + 6, bawah = k + 1 < mulaBaris.length ? mulaBaris[k + 1].y + 6 : bawahY;
      const its = lines.filter(L => L.y <= atas && L.y > bawah).flatMap(L => L.items.map(t => ({ ...t, ly: L.y })));
      const ambil = n => its.filter(t => lajur(t.x) === n).sort((a, b) => b.ly - a.ly || a.x - b.x);
      const satu = n => ambil(n)[0]?.s || '';
      const md = (ambil('mula').find(t => TARIKH.test(t.s))?.s || '').match(TARIKH);
      const conduct = Array(bulanX.length || 12).fill(null);
      ambil('conduct').forEach(t => {
        if (!/^\d+$/.test(t.s) || !bulanX.length) return;
        let j = 0; bulanX.forEach((bx, i) => { if (Math.abs(bx - t.x) < Math.abs(bulanX[j] - t.x)) j = i; });
        conduct[j] = Number(t.s);
      });
      const bakiN = ambil('baki').map(t => nombor(t.s)).find(v => v != null);
      const hadN = ambil('had').map(t => nombor(t.s)).find(v => v != null);
      let lgl = ambil('lgl').map(t => t.s).join('').replace(/\s+/g, ' ').trim(), tkLgl = '';
      const mt = lgl.match(/^(.*?)\s*(\d{2}\/\d{2}\/\d{4})$/); // tarikh tercantum dengan status
      if (mt) { lgl = mt[1].trim(); tkLgl = mt[2]; }
      pinjaman.push({
        mula: md ? `${md[2]}/${md[3]}` : '', kapasiti: ['Own', 'Joint', 'Guarantor'].find(c => new RegExp(c, 'i').test(satu('kapasiti'))) || satu('kapasiti') || 'Own',
        pemberi: satu('pemberi').toUpperCase(), fasiliti: satu('fasiliti').toUpperCase(), baki: bakiN ?? 0, had: hadN ?? 0,
        cagaran: satu('cagaran') || '', conduct, lgl: lgl === '-' ? '' : lgl,
        lglTarikh: lgl && lgl !== '-' ? (tkLgl || (ambil('lglTarikh').find(t => TARIKH.test(t.s))?.s || '').slice(0, 10)) : '',
      });
    });
  });

  // ---- bilangan baris dalam satu bahagian (cth enquiry, SAA) ----
  const kiraBaris = (mulaRe, tamatRe) => {
    const i = semua.findIndex(L => mulaRe.test(L.teks)); if (i < 0) return 0;
    let j = semua.findIndex((L, k) => k > i && tamatRe.test(L.teks)); if (j < 0) j = semua.length;
    return semua.slice(i + 1, j).filter(L => L.items[0] && L.items[0].x < 60 && TARIKH.test(L.items[0].s)).length;
  };
  const enquiry = kiraBaris(/SECTION 4/i, /Current enquiry/i);
  const saa = (() => {
    const i = semua.findIndex(L => /^Special Attention Account$/.test(L.teks.trim())); if (i < 0) return 0;
    const j = semua.findIndex((L, k) => k > i && /Credit Application|REMARK LEGEND|SECTION 4/.test(L.teks));
    return semua.slice(i + 1, j < 0 ? undefined : j).filter(L => /^\d+$/.test(L.items[0]?.s || '') && L.items[0].x < 30 && L.items.some(t => TARIKH.test(t.s))).length;
  })();

  if (!pinjaman.length && semua.some(L => /Loan Information/.test(L.teks)) && !semua.some(L => /Outstanding Credit/.test(L.teks))) amaran.push('Tiada pinjaman dijumpai.');
  const sah = /CREDIT REPORT/i.test(semua.map(L => L.teks).join(' '));
  if (!sah) amaran.push('Fail ini nampaknya bukan laporan CBM (ICR-S).');
  return { sah, ic, nama, tarikh, skor, sebab, kif, enquiry, saa, pinjaman, amaran };
}
