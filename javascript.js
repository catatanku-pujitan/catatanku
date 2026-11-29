/* Catatanku v1 — semua data disimpan di perangkat (IndexedDB). Tanpa server. */
'use strict';
const CONFIG = { NAMA: 'Puji Tan', VERSI: '1.11', MAKS_FOTO_KET: 5000, MAKS_UMUM: 10000, MAKS_JUDUL: 120, PER_HAL: 20,
  TESS: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js' };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID();
const tgl = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const dariTgl = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const fTgl = s => { const d = dariTgl(s); return `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]}`; };
const fJam = s => s.slice(11, 16).replace(':', '.');
const sesiLabel = s => { const d = dariTgl(s); return `Sesi ${d.getDate()} ${BLN[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };

/* ---------- ikon (SVG satu keluarga) ---------- */
const I = {
  rumah: '<path d="M3 11 12 4l9 7v8a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>', catat: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',
  tugas: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12 2.5 2.5 4.5-5"/>', jadwal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  atur: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', bulan: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', matahari: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  kamera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', galeri: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  pensil: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', sampah: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', kembali: '<path d="m15 18-6-6 6-6"/>',
  tutup: '<path d="M6 6l12 12M18 6 6 18"/>', cek: '<path d="m5 12 4.5 4.5L19 7"/>', unduh: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  unggah: '<path d="M12 15V3m0 0 4 4m-4-4-4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', lonceng: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>',
  gembok: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', pindah: '<path d="M5 12h14M13 6l6 6-6 6"/>', ide: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  awas: '<path d="M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>', kembalikan: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
};
const ik = (n, s = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${s}>${I[n]}</svg>`;
const TITIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
const PUTAR = '<span class="putar" aria-hidden="true">' + Array.from({ length: 12 }, (_, k) => `<i style="transform:rotate(${k * 30}deg);animation-delay:${-k / 12}s"></i>`).join('') + '</span>';

/* ---------- lapisan data (satu pintu, supaya mudah pindah platform) ---------- */
const TOKO = ['acara', 'foto', 'baca', 'teks', 'tugas', 'jadwal', 'set'];
const namaDB = () => localStorage.getItem('ck-db') || 'catatanku';
function bukaDB(nama) {
  return new Promise((ok, no) => {
    const r = indexedDB.open(nama, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      ['acara', 'baca', 'tugas', 'jadwal'].forEach(s => d.createObjectStore(s, { keyPath: 'id' }));
      d.createObjectStore('foto', { keyPath: 'id' }).createIndex('acara', 'acara');
      const t = d.createObjectStore('teks', { keyPath: 'id' }); t.createIndex('acara', 'acara'); t.createIndex('status', 'status');
      d.createObjectStore('set');
    };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
  });
}
let db;
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const D = {
  semua: s => req(db.transaction(s).objectStore(s).getAll()),
  ambil: (s, k) => req(db.transaction(s).objectStore(s).get(k)),
  indeks: (s, i, v) => req(db.transaction(s).objectStore(s).index(i).getAll(v)),
  // tulis beberapa toko dalam satu transaksi: semua berhasil atau semua batal
  tulis: (daftar) => new Promise((ok, no) => {
    const tk = [...new Set(daftar.map(x => x[0]))], t = db.transaction(tk, 'readwrite');
    daftar.forEach(([s, v, k, hapus]) => hapus ? t.objectStore(s).delete(k) : (k === undefined ? t.objectStore(s).put(v) : t.objectStore(s).put(v, k)));
    t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('gagal'));
  }),
  simpan: (s, v) => D.tulis([[s, v]]).then(() => v),
  // baca-ubah-tulis dalam satu transaksi (aman bila dua proses mengubah data yang sama)
  ubah: (s, k, fn, awal) => new Promise((ok, no) => { const t = db.transaction(s, 'readwrite'), st = t.objectStore(s); let v; st.get(k).onsuccess = e => { v = e.target.result || awal; if (v) { fn(v); st.put(v); } }; t.oncomplete = () => ok(v); t.onerror = t.onabort = () => no(t.error); }),
  set: async k => req(db.transaction('set').objectStore('set').get(k)),
  aturSet: (k, v) => D.tulis([['set', v, k]]),
};

/* ---------- keadaan aplikasi ---------- */
const S = { gen: 0, layar: 'beranda', param: {}, urlFoto: [], cache: {}, berkasTunda: null, ocrJalan: false, ocrSisa: 0, ocrTotal: 0, ocrSelesai: 0 };
const bersihkanUrl = () => { S.urlFoto.forEach(u => URL.revokeObjectURL(u)); S.urlFoto = []; };
const urlDari = b => { const u = URL.createObjectURL(b); S.urlFoto.push(u); return u; };
const hapusCache = (...k) => k.forEach(x => delete S.cache[x]);
async function ambilAcara() { return S.cache.acara ??= (await D.semua('acara')).filter(a => !a.dihapus).sort((a, b) => b.diubah.localeCompare(a.diubah)); }
async function ambilTugas() { return S.cache.tugas ??= (await D.semua('tugas')).filter(a => !a.dihapus); }
async function ambilJadwal() { return S.cache.jadwal ??= (await D.semua('jadwal')).filter(a => !a.dihapus).sort((a, b) => a.waktu.localeCompare(b.waktu)); }

/* ---------- kartu keterangan aksi ---------- */
let kartuTimer, kartuLama;
function kartu(teks, jenis = 'proses') {
  const k = $('#kartu'); clearTimeout(kartuTimer); clearTimeout(kartuLama);
  k.hidden = false;
  k.innerHTML = (jenis === 'proses' ? PUTAR : `<span class="ok ${jenis === 'gagal' ? 'gagal' : ''}">${ik(jenis === 'gagal' ? 'tutup' : 'cek', 'style="stroke:#fff;stroke-width:3"')}</span>`) + `<span id="kt">${esc(teks)}</span>`;
  if (jenis === 'proses') kartuLama = setTimeout(() => { const t = $('#kt'); if (t) t.textContent = teks + ' Masih diproses, mohon tunggu sebentar.'; }, 8000);
  else kartuTimer = setTimeout(() => k.hidden = true, jenis === 'gagal' ? 4500 : 2200);
}
const kartuTeks = t => { const x = $('#kt'); if (x) x.textContent = t; };
async function aksi(btn, teksProses, teksBerhasil, fn) {
  if (btn) { btn.disabled = true; btn.dataset.asli = btn.innerHTML; btn.innerHTML = PUTAR + ' ' + esc(teksProses.replace('…', '')) + '…'; }
  kartu(teksProses);
  try { const r = await fn(); kartu(teksBerhasil, 'ok'); return r; }
  catch (e) { if (e.message === 'batal') { $('#kartu').hidden = true; throw e; } console.error(e); kartu('Gagal. Coba lagi ya.', 'gagal'); throw e; }
  finally { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = btn.dataset.asli; } }
}

/* ---------- navigasi ---------- */
const MENU = [['beranda', 'Beranda', 'rumah'], ['catatan', 'Catatan', 'catat'], ['tugas', 'Tugas', 'tugas'], ['jadwal', 'Jadwal', 'jadwal'], ['atur', 'Pengaturan', 'atur']];
async function gambarNav() {
  const tg = await ambilTugas(), hari = tgl();
  const n = tg.filter(t => !t.selesai && t.batas && t.batas <= hari).length; // lencana: lewat batas + batas hari ini
  const nj = (await ambilJadwal()).filter(j => j.waktu.slice(0, 10) === hari && new Date(j.waktu) > new Date()).length; // jadwal hari ini yang belum lewat
  const utama = { acara: 'catatan', foto: 'catatan', baru: 'catatan', sampah: 'atur' }[S.layar] || S.layar;
  $('#nav').innerHTML = MENU.map(([k, t, i]) => `<button data-ke="${k}" ${utama === k ? 'aria-current="page"' : ''}><span class="ik">${ik(i)}</span>${t}${k === 'tugas' && n ? `<span class="lencana" aria-label="${n} tugas perlu perhatian">${n}</span>` : ''}${k === 'jadwal' && nj ? `<span class="lencana" aria-label="${nj} jadwal hari ini">${nj}</span>` : ''}</button>`).join('');
}
async function ke(layar, param = {}, simpanRiwayat = true) {
  tutupLapis(); bersihkanUrl(); S.gen = (S.gen || 0) + 1; S.layar = layar; S.param = param;
  if (simpanRiwayat) history.pushState({ layar, param }, '');
  $('#fab').hidden = !['beranda', 'catatan'].includes(layar);
  await gambarNav(); await (L[layar] || L.beranda)(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => { if ($('#zIsi')) { $('#zIsi').closest('.penuh').remove(); history.pushState(e.state, ''); return; } if ($('#ketF')) { $('#tF').click(); history.pushState(e.state, ''); return; } if ($('#lapis').innerHTML) { tutupLapis(); history.pushState(e.state, ''); return; } ke(e.state?.layar || 'beranda', e.state?.param || {}, false); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ke]'); if (b) { e.preventDefault(); ke(b.dataset.ke, b.dataset.id ? { id: b.dataset.id } : {}); }
});
const tutupLapis = () => { $('#lapis').innerHTML = ''; };
function lembar(html) { $('#lapis').innerHTML = `<div class="gelap" data-tutup></div><div class="lembar" role="dialog" aria-modal="true"><div class="pegangan"></div>${html}</div>`; $('#lapis [data-tutup]').onclick = tutupLapis; }
function tanya(judul, isi, tombolYa, bahaya = false) {
  return new Promise(ok => {
    lembar(`<h2>${esc(judul)}</h2><div class="redup">${isi}</div><button class="btn ${bahaya ? 'bahaya' : ''} lebar" id="ya">${esc(tombolYa)}</button><button class="btn polos lebar" id="tidak">Batal</button>`);
    $('#ya').onclick = () => { tutupLapis(); ok(true); }; $('#tidak').onclick = $('#lapis [data-tutup]').onclick = () => { tutupLapis(); ok(false); };
  });
}

/* ---------- kolom ketik: memanjang & ikut ke baris yang diketik ---------- */
function rapikanKetik(akar = document) {
  $$('textarea.f', akar).forEach(t => {
    const tumbuh = () => {
      t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px';
      const maks = +t.maxLength, h = t.parentElement.querySelector('.hitung');
      if (h && maks > 0) { const n = t.value.length; h.hidden = n < maks * 0.8; h.textContent = `${n.toLocaleString('id')} / ${maks.toLocaleString('id')} huruf`; }
    };
    const ikuti = () => {
      if (document.activeElement !== t || t.selectionStart < t.value.length - 2) return;
      const vv = window.visualViewport, bawah = vv ? vv.height + vv.offsetTop : innerHeight;
      const r = t.getBoundingClientRect(), batas = bawah - 24;
      if (r.bottom > batas) (t.closest('.penuh,.lembar') || window).scrollBy({ top: r.bottom - batas, behavior: 'auto' });
    };
    t.addEventListener('input', () => { tumbuh(); requestAnimationFrame(ikuti); });
    t.addEventListener('focus', () => setTimeout(ikuti, 350));
    tumbuh();
  });
}
window.visualViewport?.addEventListener('resize', () => { const a = document.activeElement; if (a?.matches?.('textarea.f')) a.dispatchEvent(new Event('focus')); });

/* ---------- layar ---------- */
const L = {};
const kosong = (gb, teks) => `<div class="kosong"><img src="./img/kosong-${gb}.webp" alt="" loading="lazy">${esc(teks)}</div>`;
function sisaWaktu(w) { const m = Math.round((new Date(w) - new Date()) / 60000);
  return m <= 0 ? 'Sudah lewat' : m <= 60 ? `Sebentar lagi (${m} menit)` : m < 24 * 60 ? `${Math.round(m / 60)} jam lagi · ${fJam(w)}` : fJam(w); }
const sapa = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; };

L.beranda = async () => { const g = S.gen;
  const [ac, tg, jd, bk] = await Promise.all([ambilAcara(), ambilTugas(), ambilJadwal(), D.set('backup')]);
  const h = tgl(), now = new Date();
  const jHari = jd.filter(j => j.waktu.slice(0, 10) === h), bsk = tgl(new Date(Date.now() + 864e5)), jBesok = jd.filter(j => j.waktu.slice(0, 10) === bsk);
  const tLewat = tg.filter(t => !t.selesai && t.batas && t.batas < h), tHari = tg.filter(t => !t.selesai && t.batas === h);
  const tLain = tg.filter(t => !t.selesai && (!t.batas || t.batas > h)).sort((a, b) => (a.batas || '9').localeCompare(b.batas || '9')).slice(0, 3);
  const adaData = ac.length || tg.length || jd.length, hariBk = bk ? Math.floor((now - new Date(bk)) / 864e5) : null;
  const butuhBk = adaData && (hariBk === null || hariBk >= 7);
  const baris = (warna, ikon, judul, sub, merah, ke_, id) => `<button class="item" data-ke="${ke_}" ${id ? `data-id="${id}"` : ''} style="border:0;background:none;width:100%;text-align:left;color:inherit"><span class="kotakikon" style="background:var(--${warna}-muda);color:var(--${warna === 'merah' ? 'merah' : warna === 'toska' ? 'toska' : 'ungu-tua'})">${ik(ikon)}</span><span class="isi"><span class="tebal" style="display:block">${esc(judul)}</span><span class="kecil ${merah ? 'lewat' : 'redup'}">${esc(sub)}</span></span></button>`;
  const hariIni = [...jHari.filter(j => new Date(j.waktu) > now).map(j => baris('toska', 'jadwal', j.judul, `${sisaWaktu(j.waktu)}${j.siapa ? ' · ' + j.siapa : ''}`, false, 'jadwal')),
    ...tLewat.map(t => baris('merah', 'tugas', t.judul, `Lewat ${Math.round((dariTgl(h) - dariTgl(t.batas)) / 864e5)} hari`, true, 'tugas')),
    ...tHari.map(t => baris('ungu', 'tugas', t.judul, 'Batas: hari ini', false, 'tugas')),
    ...tLain.map(t => baris('ungu', 'tugas', t.judul, t.batas ? 'Batas: ' + fTgl(t.batas) : 'Tanpa batas waktu', false, 'tugas')),
    ...jBesok.map(j => baris('ungu', 'jadwal', j.judul, `Besok · ${fJam(j.waktu)}${j.siapa ? ' · ' + j.siapa : ''}`, false, 'jadwal'))];
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk">
  <div class="baris antara" style="align-items:flex-start"><div><div class="redup kecil">${HARI[now.getDay()]}, ${now.getDate()} ${BULAN[now.getMonth()]} · ${sapa()}</div><h1>Halo, <span style="color:var(--pink)">${esc(CONFIG.NAMA)}</span></h1></div>
  <button class="ikonbtn" id="tema" aria-label="Ganti mode terang/gelap">${ik(document.documentElement.dataset.tema === 'gelap' ? 'matahari' : 'bulan')}</button></div>
  <label class="cari">${ik('cari')}<input id="qB" type="search" placeholder="Cari catatan, foto slide, tugas…" aria-label="Cari" enterkeyhint="search" autocomplete="off"><button class="xcari" id="xB" aria-label="Hapus kata, cari kata baru" hidden>${ik('tutup')}</button></label>
  <div id="riwayat" class="riwayat" hidden></div>
  <div id="hasilB" class="tumpuk" hidden></div><div id="isiB" class="tumpuk">
  ${butuhBk ? `<div class="kartu baris" style="background:var(--pink-muda);border-color:#F7D3DF"><span class="isi kecil"><b>${hariBk === null ? 'Belum pernah backup.' : `Sudah ${hariBk} hari belum backup.`}</b><br>Simpan cadangan supaya catatan aman.</span><button class="btn" style="background:var(--pink);min-height:46px" id="bkCepat">Backup</button></div>` : ''}
  <div class="kartu"><div class="baris antara" style="margin-bottom:6px"><h2>Hari ini</h2><span class="kecil redup">${hariIni.length} hal</span></div>
  ${hariIni.length ? hariIni.join('') : '<div class="redup kecil" style="padding:6px 0">Tidak ada jadwal atau tugas. Hari yang tenang.</div>'}</div>
  <div class="baris antara"><h2>Catatan terbaru</h2>${ac.length ? '<button class="chip" data-ke="catatan" style="border:0;background:none;color:var(--ungu-tua);font-weight:700">Lihat semua</button>' : ''}</div>
  ${ac.length ? `<div class="grid2" id="terbaru">${ac.slice(0, 4).map(kartuAcara).join('')}</div>` : kosong('catatan', 'Belum ada catatan. Tekan tombol + untuk mulai.')}</div></div>`;
  let tq; const qB = $('#qB');
  const tampilRiwayat = async () => { const r = (await D.set('riwayatCari')) || [], el = $('#riwayat'); if (!el) return;
    el.hidden = !!qB.value || !r.length || document.activeElement !== qB;
    el.innerHTML = r.length ? `<span class="kecil redup tebal">Terakhir:</span>${r.map(k => `<button class="chip" data-rw="${esc(k)}">${esc(k)}</button>`).join('')}` : '';
    $$('[data-rw]', el).forEach(b => b.onmousedown = b.ontouchstart = e => { e.preventDefault(); qB.value = b.dataset.rw; qB.dispatchEvent(new Event('input')); simpanRiwayat(b.dataset.rw); }); };
  qB.oninput = () => { $('#xB').hidden = !qB.value; tampilRiwayat(); clearTimeout(tq); tq = setTimeout(() => { const v = qB.value.trim(), ada = v.length > 0; $('#isiB').hidden = ada; $('#hasilB').hidden = !ada; if (ada) cariJalan(v, $('#hasilB')); }, 300); };
  qB.onfocus = tampilRiwayat; qB.onblur = () => setTimeout(() => { const el = $('#riwayat'); if (el && document.activeElement !== qB) el.hidden = true; }, 150);
  $('#xB').onmousedown = e => e.preventDefault();
  qB.onchange = () => simpanRiwayat(qB.value);
  $('#xB').onclick = e => { e.preventDefault(); qB.value = ''; qB.dispatchEvent(new Event('input')); qB.focus(); };
  $('#tema').onclick = () => gantiTema(); $('#bkCepat') && ($('#bkCepat').onclick = e => backup(e.currentTarget));
  isiMini($('#terbaru'));
};
const kartuAcara = a => `<button class="acara" data-ke="acara" data-id="${a.id}"><img class="mini" data-mini="${a.sampul || ''}" alt=""><span class="tebal" style="line-height:1.25">${esc(a.judul)}</span><span class="kecil redup">${fTgl(a.tgl)} · ${a.jmlFoto || 0} foto</span></button>`;
async function isiMini(akar) { if (!akar) return; for (const im of $$('img[data-mini]', akar)) { const f = im.dataset.mini && await D.ambil('foto', im.dataset.mini); if (f?.mini) im.src = urlDari(f.mini); } }

L.catatan = async () => { const g = S.gen;
  const ac = await ambilAcara(), n = S.param.n || CONFIG.PER_HAL, thn = new Date().getFullYear(), batasArsip = tgl(new Date(Date.now() - 365 * 864e5));
  const aktif = ac.filter(a => a.tgl >= batasArsip), arsip = ac.filter(a => a.tgl < batasArsip);
  const tampil = [...aktif, ...arsip].slice(0, n);
  let html = '', arsipThn = null;
  tampil.forEach(a => { if (a.tgl < batasArsip && arsipThn !== a.tgl.slice(0, 4)) { arsipThn = a.tgl.slice(0, 4); html += `<div class="label" style="grid-column:1/-1">Arsip ${arsipThn}</div>`; } html += kartuAcara(a); });
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk"><div class="baris antara"><h1>Catatan</h1><span class="redup kecil">${ac.length} catatan</span></div>
  ${ac.length ? `<div class="grid2" id="daftar">${html}</div>${ac.length > n ? '<button class="btn polos lebar" id="lagi">Tampilkan lebih banyak</button>' : ''}` : kosong('catatan', 'Belum ada catatan. Tekan tombol + untuk mulai.')}</div>`;
  isiMini($('#daftar')); $('#lagi') && ($('#lagi').onclick = () => { S.param.n = n + CONFIG.PER_HAL; L.catatan(); });
};

/* --- isi catatan acara --- */
L.acara = async () => { const g = S.gen;
  const a = await D.ambil('acara', S.param.id); if (!a || a.dihapus) return ke('catatan');
  const [fotos, teks] = await Promise.all([D.indeks('foto', 'acara', a.id), D.indeks('teks', 'acara', a.id)]);
  const tm = Object.fromEntries(teks.map(t => [t.id, t])), fs = fotos.filter(f => !f.dihapus).sort((x, y) => x.sesi.localeCompare(y.sesi) || x.urut - y.urut);
  const grup = {}; fs.forEach(f => (grup[f.sesi] ??= []).push(f));
  const sesiList = Object.keys(grup), banyakSesi = sesiList.length > 1;
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk">
  <div class="baris"><button class="ikonbtn" aria-label="Kembali" id="kmb">${ik('kembali')}</button><div class="isi"><div class="kecil redup">${fTgl(a.tgl)}</div><h1 style="font-size:1.35rem">${esc(a.judul)}</h1></div><button class="titik" aria-label="Pilihan catatan" id="opsiAcara">${TITIK}</button></div>
  <div class="kartu"><label class="f" for="umum">Catatan umum</label><textarea class="f" id="umum" rows="2" maxlength="${CONFIG.MAKS_UMUM}" placeholder="Siapa narasumbernya, intinya apa…">${esc(a.umum)}</textarea><div class="hitung" hidden></div><div class="kecil redup" id="stUmum" style="min-height:1.2em"></div></div>
  <div class="grid2"><button class="btn" id="bKam">${ik('kamera')}Foto Kamera</button><button class="btn garis" id="bGal">${ik('galeri')}Dari Galeri</button></div>
  <div id="ocrInfo"></div>
  <div class="tebal">Foto slide <span class="redup" style="font-weight:500">· ${fs.length} foto</span></div>
  ${fs.length ? sesiList.map(s => `${banyakSesi ? `<div class="sesi">${sesiLabel(s)}</div>` : ''}<div class="grid3">${grup[s].map(f => { const t = tm[f.id]; return `<button class="thumb" data-foto="${f.id}" aria-label="Buka foto"><img class="mini" data-src="${f.id}" alt="">${t?.status === 'ok' ? `<span class="tanda">${ik('cek')}</span>` : ''}${t?.ket ? '<span class="ada">Catatan</span>' : ''}</button>`; }).join('')}</div>`).join('') : '<div class="redup kecil">Belum ada foto. Tekan Foto Kamera atau Dari Galeri.</div>'}
  </div>`;
  $('#kmb').onclick = () => history.back();
  $('#bKam').onclick = () => { S.target = a.id; $('#fKamera').click(); };
  $('#bGal').onclick = () => { S.target = a.id; $('#fGaleri').click(); };
  $('#opsiAcara').onclick = () => opsiAcara(a);
  $$('[data-foto]').forEach(b => b.onclick = () => bukaFoto(b.dataset.foto, fs.map(f => f.id)));
  const ta = $('#umum'); let tunda;
  ta.oninput = () => { $('#stUmum').textContent = 'Menyimpan…'; clearTimeout(tunda); tunda = setTimeout(async () => {
    try { const x = await D.ambil('acara', a.id); x.umum = ta.value; x.diubah = new Date().toISOString(); await D.simpan('acara', x); hapusCache('acara'); $('#stUmum').textContent = 'Tersimpan'; }
    catch { $('#stUmum').textContent = 'Gagal menyimpan. Coba ketik lagi.'; }
  }, 600); };
  rapikanKetik($('#app')); gambarOcrInfo();
  const io = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; io.unobserve(e.target); const f = fs.find(x => x.id === e.target.dataset.src); if (f?.mini) e.target.src = urlDari(f.mini); }), { rootMargin: '200px' });
  $$('img[data-src]').forEach(i => io.observe(i));
};
function opsiAcara(a) {
  lembar(`<h2>${esc(a.judul)}</h2><button class="opsi" id="oUbah">${ik('pensil')}<span class="tebal">Ubah judul</span></button><button class="opsi merah" id="oHapus">${ik('sampah')}<span class="tebal">Hapus catatan ini</span></button>`);
  $('#oUbah').onclick = () => {
    lembar(`<h2>Ubah judul</h2><input class="f" id="jBaru" maxlength="${CONFIG.MAKS_JUDUL}" value="${esc(a.judul)}"><button class="btn lebar" id="sJ">Simpan</button>`);
    $('#sJ').onclick = async e => { const v = $('#jBaru').value.trim(); if (!v) return kartu('Judul belum diisi.', 'gagal');
      await aksi(e.currentTarget, 'Menyimpan judul…', 'Judul tersimpan', async () => { const x = await D.ambil('acara', a.id); x.judul = v; x.diubah = new Date().toISOString(); await D.simpan('acara', x); hapusCache('acara'); }); tutupLapis(); L.acara(); };
  };
  $('#oHapus').onclick = async () => { if (!await tanya('Hapus catatan ini?', 'Catatan dan semua fotonya masuk Tempat Sampah selama 30 hari. Masih bisa dikembalikan.', 'Ya, hapus', true)) return;
    await aksi(null, 'Menghapus…', 'Masuk Tempat Sampah', async () => { const x = await D.ambil('acara', a.id); x.dihapus = Date.now(); await D.simpan('acara', x); hapusCache('acara'); }); ke('catatan'); };
}

/* --- foto besar + catatan per foto --- */
async function bukaFoto(id, urutan, q = '', dariCari = false) {
  // dibuka dari hasil cari: setelah ditutup tetap di hasil cari yang sama
  const selesai = () => { tutupLapis(); if (dariCari) { const v = $('#qB')?.value; if (v) cariJalan(v, $('#hasilB')); } else L.acara(); };
  const [f, b, t] = await Promise.all([D.ambil('foto', id), D.ambil('baca', id), D.ambil('teks', id)]);
  if (!f) return; const i = urutan.indexOf(id);
  const url = b?.blob ? urlDari(b.blob) : (f.mini ? urlDari(f.mini) : '');
  $('#lapis').innerHTML = `<div class="penuh" role="dialog" aria-modal="true" aria-label="Foto">
  <div class="baris antara"><span class="tebal">Foto ${i + 1} dari ${urutan.length}</span><span class="baris"><button class="titik" style="color:#fff" aria-label="Pilihan foto" id="opF">${TITIK}</button><button class="ikonbtn" style="background:rgba(255,255,255,.12);border:0;color:#fff" aria-label="Tutup" id="tF">${ik('tutup')}</button></span></div>
  ${q ? `<div id="petunjuk" class="info" style="margin-top:12px;background:#FFE08A;color:#2A1E3B"></div>` : ''}
  <div style="overflow:hidden;border-radius:12px;margin-top:12px"><div id="bingkai" style="position:relative;transition:transform .35s;transform-origin:0 0"><img src="${url}" alt="Foto slide" id="fotoBesar" style="margin:0;min-height:200px"></div></div>
  <div class="kecil" style="color:#CFC6E0;text-align:center;margin-top:8px">Ketuk foto untuk melihat lebih besar</div>
  <div class="baris" style="justify-content:center;margin-top:8px">${i > 0 ? `<button class="btn polos" id="fSeb" style="background:transparent;color:#fff;border-color:#4A3E5A">${ik('kembali')}Sebelumnya</button>` : ''}${i < urutan.length - 1 ? `<button class="btn polos" id="fBer" style="background:transparent;color:#fff;border-color:#4A3E5A">Berikutnya${ik('kembali', 'style="transform:scaleX(-1)"')}</button>` : ''}</div>
  ${dariCari ? `<button class="btn polos lebar" id="keAcara" style="margin-top:12px;background:transparent;color:#fff;border-color:#4A3E5A">Buka catatan lengkapnya</button>` : ''}
  <div class="panel"><label class="f" for="ketF">Catatan untuk foto ini</label><textarea class="f" id="ketF" rows="3" maxlength="${CONFIG.MAKS_FOTO_KET}" placeholder="Tulis catatanmu di sini…">${esc(t?.ket)}</textarea><div class="hitung" hidden></div><div class="kecil redup" id="stKet" style="min-height:1.2em"></div>
  <button class="btn lebar" id="sKet" style="margin-top:10px">Simpan catatan</button>
  ${t?.status === 'ok' && t.ocr ? `<details style="margin-top:12px"><summary class="kecil tebal" style="color:var(--ungu-tua);min-height:44px;display:flex;align-items:center">Lihat teks yang terbaca dari foto</summary><div class="kecil" style="white-space:pre-wrap">${esc(t.ocr)}</div></details>` : ''}</div></div>`;
  const imB = $('#fotoBesar');
  $('#bingkai').onclick = () => {
    let z = 1; const el = document.createElement('div'); el.className = 'penuh'; el.style.cssText = 'z-index:50;padding:0';
    el.innerHTML = `<div class="baris" style="padding:12px 14px;gap:8px;position:sticky;top:0;left:0;z-index:2;background:#17111F"><button class="btn polos" id="zKecil" style="background:transparent;color:#fff;border-color:#4A3E5A;min-width:64px">−</button><button class="btn polos" id="zBesar" style="background:transparent;color:#fff;border-color:#4A3E5A;min-width:64px">+</button><span class="isi kecil" style="color:#CFC6E0">Geser foto dengan jari</span><button class="ikonbtn" id="zTutup" aria-label="Tutup" style="background:rgba(255,255,255,.12);border:0;color:#fff">${ik('tutup')}</button></div>
      <div id="zWadah" style="overflow:auto;flex:1"><div id="zIsi" style="position:relative;width:100%">${$('#bingkai').innerHTML}</div></div>`;
    document.body.append(el); const isi = $('#zIsi', el); isi.querySelector('img').removeAttribute('id');
    const atur = () => { isi.style.width = z * 100 + '%'; $('#zKecil', el).disabled = z <= 1; $('#zBesar', el).disabled = z >= 4; };
    $('#zBesar', el).onclick = () => { z = Math.min(4, z + 1); atur(); }; $('#zKecil', el).onclick = () => { z = Math.max(1, z - 1); atur(); };
    $('#zTutup', el).onclick = () => el.remove(); atur();
  }; imB.onerror = () => { if (f.mini && !imB.dataset.cadangan) { imB.dataset.cadangan = 1; imB.src = urlDari(f.mini); } };
  rapikanKetik($('#lapis')); if (q) tandaiKata(q, b?.kata || [], t);
  let tunda, simpanKe = Promise.resolve();
  const simpanKet = () => { const v = $('#ketF')?.value; return simpanKe = simpanKe.then(() => v === undefined ? null : D.ubah('teks', id, x => { x.ket = v; }, { id, acara: f.acara, ocr: '', status: 'antre' })); };
  $('#ketF').addEventListener('input', () => { $('#stKet').textContent = 'Menyimpan…'; clearTimeout(tunda); tunda = setTimeout(() => simpanKet().then(() => { const e = $('#stKet'); if (e) e.textContent = 'Tersimpan otomatis'; }).catch(() => { const e = $('#stKet'); if (e) e.textContent = 'Gagal menyimpan. Tekan Simpan catatan.'; }), 600); });
  const tutup = async () => { clearTimeout(tunda); await simpanKet().catch(() => {}); selesai(); };
  $('#tF').onclick = tutup;
  $('#keAcara') && ($('#keAcara').onclick = async () => { clearTimeout(tunda); await simpanKet().catch(() => {}); ke('acara', { id: f.acara }); });
  $('#fSeb') && ($('#fSeb').onclick = async () => { clearTimeout(tunda); await simpanKet().catch(() => {}); bukaFoto(urutan[i - 1], urutan, q, dariCari); }); $('#fBer') && ($('#fBer').onclick = async () => { clearTimeout(tunda); await simpanKet().catch(() => {}); bukaFoto(urutan[i + 1], urutan, q, dariCari); });
  $('#sKet').onclick = async e => { clearTimeout(tunda); await aksi(e.currentTarget, 'Menyimpan catatan…', 'Catatan tersimpan', simpanKet); selesai(); };
  $('#opF').onclick = async () => {
    const ac = (await ambilAcara()).filter(x => x.id !== f.acara);
    lembar(`<h2>Pilihan foto</h2><button class="opsi" id="oPin">${ik('pindah')}<span class="tebal">Pindah ke catatan lain</span></button><button class="opsi merah" id="oHf">${ik('sampah')}<span class="tebal">Hapus foto ini</span></button>`);
    $('#oPin').onclick = () => { if (!ac.length) return kartu('Belum ada catatan lain.', 'gagal');
      lembar(`<h2>Pindah ke…</h2>${ac.slice(0, 30).map(x => `<button class="opsi" data-pin="${x.id}"><span class="isi"><span class="tebal" style="display:block">${esc(x.judul)}</span><span class="kecil redup">${fTgl(x.tgl)}</span></span></button>`).join('')}`);
      $$('[data-pin]').forEach(b => b.onclick = async () => { await aksi(null, 'Memindahkan foto…', 'Foto dipindah', () => pindahFoto(f, b.dataset.pin)); selesai(); });
    };
    $('#oHf').onclick = async () => { if (!await tanya('Hapus foto ini?', 'Foto masuk Tempat Sampah selama 30 hari.', 'Ya, hapus', true)) return;
      await aksi(null, 'Menghapus foto…', 'Foto masuk Tempat Sampah', async () => { f.dihapus = Date.now(); const a = await D.ambil('acara', f.acara); a.jmlFoto = Math.max(0, (a.jmlFoto || 1) - 1); if (a.sampul === f.id) a.sampul = ''; await D.tulis([['foto', f], ['acara', a]]); hapusCache('acara'); }); selesai(); };
  };
}
// tandai kata yang dicari di atas foto (kotak kuning) dan beri petunjuk
function tandaiKata(q, kata, t) {
  const kunci = kunciDari(q), im = $('#fotoBesar'), pt = $('#petunjuk');
  const cocok = kata.filter(([tx]) => { const w = tx.toLowerCase().replace(/^[^\p{L}\p{N}]+/u, ''); return kunci.some(k => w.startsWith(k)); });
  const diKet = adaAwal(t?.ket, kunci);
  const pasang = () => {
    const W = im.naturalWidth, H = im.naturalHeight; if (!W) return;
    // stabilo: warnanya dipilih otomatis supaya tidak sama dengan warna di foto
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); cv.width = W; cv.height = H; cx.drawImage(im, 0, 0);
    // stabilo [warna, rentang hue]; warna yang mirip dengan latar di sekitar kata tidak dipakai
    const STABILO = [[[255, 230, 0], 52], [[60, 230, 120], 140], [[255, 80, 170], 330], [[60, 200, 255], 200]];
    const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
      const sat = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, sat, l]; };
    cocok.forEach(([, x0, y0, x1, y1]) => {
      // warna latar = warna paling banyak di sekitar kata (bukan warna huruf)
      const pad = Math.round((y1 - y0) * .6), X = Math.max(0, x0 - pad), Y = Math.max(0, y0 - pad), w2 = Math.min(W - X, x1 - x0 + pad * 2), h2 = Math.min(H - Y, y1 - y0 + pad * 2);
      // ambil piksel di CINCIN sekitar kata (tanpa hurufnya), lalu nilai tengahnya = warna latar
      let r = 245, g = 245, bb = 245; try { const px = cx.getImageData(X, Y, Math.max(1, w2), Math.max(1, h2)).data, R = [], G = [], B = [];
        for (let yy = 0; yy < h2; yy += 2) for (let xx = 0; xx < w2; xx += 2) { const ax = X + xx, ay = Y + yy; if (ax > x0 - 2 && ax < x1 + 2 && ay > y0 - 2 && ay < y1 + 2) continue; const k = (yy * w2 + xx) * 4; R.push(px[k]); G.push(px[k + 1]); B.push(px[k + 2]); }
        const med = a => a.sort((p, q) => p - q)[a.length >> 1]; if (R.length) [r, g, bb] = [med(R), med(G), med(B)]; } catch {}
      const [hl, sl, ll] = hsl(r, g, bb), terang = ll > .5, jarak = (x, y) => { const d = Math.abs(x - y) % 360; return Math.min(d, 360 - d); };
      const warna = (STABILO.find(([, hu]) => !(sl > .08 && jarak(hl, hu) < 45)) || STABILO[1])[0];
      const d = document.createElement('span');
      d.style.cssText = `position:absolute;left:${x0 / W * 100 - .4}%;top:${y0 / H * 100 - .3}%;width:${(x1 - x0) / W * 100 + .8}%;height:${(y1 - y0) / H * 100 + .6}%;background:rgba(${warna.join(',')},${terang ? .45 : .55});mix-blend-mode:${terang ? 'multiply' : 'normal'};border-radius:3px;pointer-events:none`;
      $('#bingkai').append(d); });
    if (cocok.length && pt && !$('#zoomK')) { pt.insertAdjacentHTML('beforeend', ' <button class="btn" id="zoomK" style="min-height:44px;margin-top:8px;width:100%">Perbesar bagian yang ditandai</button>');
      let ke_ = -1; $('#zoomK').onclick = () => { ke_ = ke_ + 1 >= cocok.length ? -1 : ke_ + 1; const bx = $('#bingkai');
        if (ke_ < 0) { bx.style.transform = ''; $('#zoomK').textContent = 'Perbesar bagian yang ditandai'; return; }
        const [, x0, y0, x1, y1] = cocok[ke_], z = 2.5, w = bx.offsetWidth, h = bx.offsetHeight, cx = (x0 + x1) / 2 / W * w, cy = (y0 + y1) / 2 / H * h;
        const tx = Math.min(0, Math.max(w - w * z, w / 2 - cx * z)), ty = Math.min(0, Math.max(h - h * z, h / 2 - cy * z));
        bx.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; $('#zoomK').textContent = cocok.length > 1 ? (ke_ + 1 < cocok.length ? `Tempat berikutnya (${ke_ + 1} dari ${cocok.length})` : `Kembali ke ukuran biasa (${ke_ + 1} dari ${cocok.length})`) : 'Kembali ke ukuran biasa'; }; }
  };
  if (im.complete) pasang(); else im.onload = pasang;
  if (!pt) return;
  pt.innerHTML = cocok.length ? `Kata “<b>${esc(q)}</b>” diberi <b>stabilo</b> di foto (${cocok.length} tempat).` + (diKet ? ' Juga ada di catatan foto di bawah.' : '')
    : diKet ? `Kata “<b>${esc(q)}</b>” ada di <b>catatan foto</b> di bawah.` : adaAwal(t?.ocr, kunci) ? `Kata “<b>${esc(q)}</b>” ada di teks foto ini. Buka “Lihat teks yang terbaca” di bawah.` : `Cari kata “<b>${esc(q)}</b>” di foto ini.`;
  if (diKet) $('#ketF').style.boxShadow = '0 0 0 4px #FFD43B';
  if (adaAwal(t?.ocr, kunci)) { const d = $('.penuh details'); if (d) { d.open = true; 
    const baris = t.ocr.split('\n').filter(l => reAwal(kunci).test(l)).filter((l, i, a) => a.indexOf(l) === i).slice(0, 6);
    $('div', d).innerHTML = `<div class="tebal" style="margin:4px 0">Bagian yang cocok:</div>${baris.map(l => `<div style="padding:6px 0;border-bottom:1px solid var(--garis)">${tandaiHtml(l, kunci)}</div>`).join('')}<details style="margin-top:8px"><summary class="kecil redup" style="min-height:44px;display:flex;align-items:center">Lihat semua teks</summary><div style="white-space:pre-wrap">${esc(t.ocr)}</div></details>`; } }
}
async function pindahFoto(f, keId) {
  const [a1, a2, t] = await Promise.all([D.ambil('acara', f.acara), D.ambil('acara', keId), D.ambil('teks', f.id)]);
  a1.jmlFoto = Math.max(0, (a1.jmlFoto || 1) - 1); if (a1.sampul === f.id) a1.sampul = '';
  a2.jmlFoto = (a2.jmlFoto || 0) + 1; a2.sampul ||= f.id; a2.diubah = new Date().toISOString();
  f.acara = keId; const list = [['foto', f], ['acara', a1], ['acara', a2]]; if (t) { t.acara = keId; list.push(['teks', t]); }
  await D.tulis(list); hapusCache('acara');
}

/* --- menambah foto: dikecilkan jadi 2 versi, ditulis per foto dalam 1 transaksi --- */
async function kecilkan(file, sisi, mutu) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const s = Math.min(1, sisi / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('gambar')), 'image/jpeg', mutu));
}
async function tambahFoto(acaraId, files) {
  files = files.filter(f => f.type.startsWith('image/')); if (!files.length) return kartu('Berkas bukan foto.', 'gagal');
  const sesi = tgl(); let berhasil = 0;
  kartu(`Menyimpan foto (1 dari ${files.length})…`);
  const ada = await D.indeks('foto', 'acara', acaraId); let urut = ada.length;
  for (const [k, file] of files.entries()) {
    kartuTeks(`Menyimpan foto (${k + 1} dari ${files.length})…`);
    try {
      const [mini, baca] = await Promise.all([kecilkan(file, 320, .6), kecilkan(file, 1600, .72)]);
      const id = uid(), a = await D.ambil('acara', acaraId);
      a.jmlFoto = (a.jmlFoto || 0) + 1; a.sampul ||= id; a.tgl = sesi; a.diubah = new Date().toISOString();
      await D.tulis([['foto', { id, acara: acaraId, sesi, urut: urut++, mini }], ['baca', { id, blob: baca }], ['teks', { id, acara: acaraId, ocr: '', ket: '', status: 'antre' }], ['acara', a]]);
      berhasil++;
    } catch (e) { console.error(e); }
  }
  hapusCache('acara');
  kartu(berhasil === files.length ? `${berhasil} foto tersimpan` : `${berhasil} dari ${files.length} foto tersimpan. Sisanya gagal, coba lagi.`, berhasil === files.length ? 'ok' : 'gagal');
  if (S.layar === 'acara' && S.param.id === acaraId) await L.acara(); else await ke('acara', { id: acaraId });
  jalankanOcr();
}
async function pilihBerkas(e) {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  if (S.target) { const t = S.target; S.target = null; return tambahFoto(t, files); }
  S.berkasTunda = files; ke('baru', { foto: files.length });
}
$('#fKamera').onchange = pilihBerkas; $('#fGaleri').onchange = pilihBerkas;

/* --- baca teks di foto (Tesseract, jalan di HP, antrean) --- */
let tessWorkers;
function muatSkrip(src) { return new Promise((ok, no) => { if (window.Tesseract) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }); }
async function bacaSatu(w, id) {
  const [b, f, x] = await Promise.all([D.ambil('baca', id), D.ambil('foto', id), D.ambil('teks', id)]);
  if (!x || x.status !== 'antre') return;
  let ocr = '', status = 'gagal';
  if (b && f && !f.dihapus) { try { const r = await w.recognize(b.blob, {}, { text: true, blocks: true }); ocr = (r.data.text || '').replace(/\s+\n/g, '\n').trim(); status = 'ok';
      const semuaKata = r.data.words?.length ? r.data.words : (r.data.blocks || []).flatMap(bl => (bl.paragraphs || []).flatMap(pa => (pa.lines || []).flatMap(li => li.words || [])));
      const kata = semuaKata.filter(k => k.text.trim()).map(k => [k.text, k.bbox.x0, k.bbox.y0, k.bbox.x1, k.bbox.y1]); await D.ubah('baca', id, v => { v.kata = kata; }); } catch (e) { console.error(e); } }
  const y = await D.ubah('teks', id, v => { v.ocr = ocr; v.status = status; }); if (!y) return;
  if (S.layar === 'acara' && S.param.id === y.acara) tandaiThumb(id, status);
}
async function jalankanOcr() {
  if (S.ocrJalan) return; S.ocrJalan = true; S.ocrGagalNet = false;
  try {
    let antre = (await D.indeks('teks', 'status', 'antre')).map(t => t.id);
    S.ocrTotal = antre.length; S.ocrSelesai = 0; gambarOcrInfo(); if (!antre.length) return;
    await muatSkrip(CONFIG.TESS);
    const n = Math.min((navigator.hardwareConcurrency || 2) >= 4 ? 2 : 1, antre.length);
    tessWorkers ??= []; while (tessWorkers.length < n) tessWorkers.push(await Tesseract.createWorker(['ind', 'eng']));
    const proses = new Set();
    const jalan = async w => { while (antre.length) { const id = antre.shift(); proses.add(id); await bacaSatu(w, id); proses.delete(id); S.ocrSelesai++; gambarOcrInfo();
      if (!antre.length) { const baru = (await D.indeks('teks', 'status', 'antre')).map(t => t.id).filter(x => !antre.includes(x) && !proses.has(x)); antre.push(...baru); S.ocrTotal += baru.length; } } };
    await Promise.all(tessWorkers.slice(0, n).map(jalan));
  } catch (e) { console.error(e); S.ocrGagalNet = true; }
  finally { S.ocrJalan = false; gambarOcrInfo(); }
}
function tandaiThumb(id, st) { const b = $(`[data-foto="${id}"]`); if (b && st === 'ok' && !$('.tanda', b)) b.insertAdjacentHTML('beforeend', `<span class="tanda">${ik('cek')}</span>`); }
function gambarOcrInfo() {
  const el = $('#ocrInfo'); if (!el) return;
  if (S.ocrJalan && S.ocrTotal) { const n = Math.min(S.ocrTotal, S.ocrSelesai + 1); el.innerHTML = `<div class="info baris" role="status">${PUTAR}<div class="isi"><b>Sedang membaca teks di foto (${n} dari ${S.ocrTotal})…</b><div class="batang"><i style="width:${Math.round(S.ocrSelesai / S.ocrTotal * 100)}%"></i></div></div></div>`; }
  else if (S.ocrGagalNet) el.innerHTML = `<div class="info" style="background:var(--kuning);color:var(--teks)">Teks foto belum bisa dibaca. Pembaca teks perlu internet <b>sekali saja</b> untuk dipasang. Sambungkan internet, lalu buka catatan ini lagi.</div>`;
  else el.innerHTML = '';
}

/* --- catatan baru + cegah dobel --- */
const kata = s => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(w => w.length > 2);
function mirip(a, b) { const x = kata(a), y = new Set(kata(b)); if (!x.length || !y.size) return false; const sama = x.filter(w => y.has(w)).length; return sama / Math.min(x.length, y.size) >= .6; }
L.baru = async () => { const g = S.gen;
  const ac = await ambilAcara(), nFoto = S.berkasTunda?.length || 0;
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk">
  <div class="baris"><button class="ikonbtn" aria-label="Batal" id="btl">${ik('tutup')}</button><h1 style="font-size:1.4rem">Catatan baru</h1></div>
  ${nFoto ? `<div class="info">${nFoto} foto siap disimpan. Beri judul acaranya dulu, atau pilih catatan yang sudah ada.</div>` : ''}
  <div><label class="f" for="jdl">Judul acara</label><input class="f" id="jdl" maxlength="${CONFIG.MAKS_JUDUL}" placeholder="Misalnya: Seminar Pajak UMKM" autocomplete="off"></div>
  <div id="dobel"></div>
  ${nFoto ? '' : `<div><label class="f" for="umumB">Catatan umum (boleh kosong)</label><textarea class="f" id="umumB" rows="3" maxlength="${CONFIG.MAKS_UMUM}" placeholder="Siapa narasumbernya, intinya apa…"></textarea><div class="hitung" hidden></div></div>`}
  <button class="btn lebar" id="simpanB">Simpan</button>
  ${ac.length ? `<div class="label">Atau tambahkan ke catatan terakhir</div>${ac.slice(0, 3).map(a => `<button class="opsi" data-ke-acara="${a.id}"><span class="isi"><span class="tebal" style="display:block">${esc(a.judul)}</span><span class="kecil redup">${fTgl(a.tgl)} · ${a.jmlFoto || 0} foto</span></span>${ik('pindah')}</button>`).join('')}` : ''}</div>`;
  rapikanKetik($('#app'));
  const keAcara = id => { const f = S.berkasTunda; S.berkasTunda = null; if (f?.length) tambahFoto(id, f); else ke('acara', { id }); };
  $('#btl').onclick = () => { S.berkasTunda = null; history.back(); };
  $$('[data-ke-acara]').forEach(b => b.onclick = () => keAcara(b.dataset.keAcara));
  let abaikan = new Set(), tunda;
  $('#jdl').oninput = () => { clearTimeout(tunda); tunda = setTimeout(() => {
    if (!$('#jdl')) return; const v = $('#jdl').value.trim(), m = v.length > 3 ? ac.filter(a => !abaikan.has(a.id) && mirip(v, a.judul)).slice(0, 2) : [];
    $('#dobel').innerHTML = m.length ? `<div class="peringatan tumpuk" role="alert" style="gap:10px"><div class="baris" style="align-items:flex-start">${ik('ide')}<div><b>Sepertinya sudah ada catatan yang mirip.</b> Mau ditambahkan ke sana saja?</div></div>
      ${m.map(a => `<div class="kartu" style="padding:10px 14px"><div class="tebal">${esc(a.judul)}</div><div class="kecil redup">${fTgl(a.tgl)} · ${a.jmlFoto || 0} foto</div><button class="btn lebar" style="margin-top:8px" data-ya="${a.id}">Ya, tambahkan ke sana</button></div>`).join('')}
      <button class="btn polos lebar" id="tdk">Tidak, buat catatan baru</button></div>` : '';
    $$('[data-ya]').forEach(b => b.onclick = () => keAcara(b.dataset.ya));
    $('#tdk') && ($('#tdk').onclick = () => { m.forEach(a => abaikan.add(a.id)); $('#dobel').innerHTML = ''; });
  }, 300); };
  $('#simpanB').onclick = async e => {
    const j = $('#jdl').value.trim(); if (!j) { $('#jdl').focus(); return kartu('Judul acara belum diisi.', 'gagal'); }
    const now = new Date().toISOString(), a = { id: uid(), judul: j, umum: $('#umumB')?.value || '', tgl: tgl(), dibuat: now, diubah: now, jmlFoto: 0, sampul: '' };
    await aksi(e.currentTarget, 'Menyimpan…', 'Catatan tersimpan', () => D.simpan('acara', a)); hapusCache('acara');
    history.replaceState({ layar: 'catatan', param: {} }, ''); keAcara(a.id);
  };
  setTimeout(() => $('#jdl')?.focus(), 300);
};

/* --- tombol + --- */
$('#fab').onclick = () => {
  const o = (id, warna, w2, ikon, t, s) => `<button class="opsi" id="${id}"><span class="kotakikon" style="width:52px;height:52px;background:var(--${warna}-muda);color:var(--${w2})">${ik(ikon)}</span><span><span class="tebal" style="display:block">${t}</span><span class="kecil redup">${s}</span></span></button>`;
  lembar(`<h2>Mau menambah apa?</h2>${o('pKam', 'ungu', 'ungu-tua', 'kamera', 'Foto dari Kamera', 'Langsung foto slide presentasi')}${o('pGal', 'toska', 'toska', 'galeri', 'Ambil dari Galeri', 'Pilih banyak foto sekaligus')}${o('pTulis', 'pink', 'pink', 'pensil', 'Tulis Catatan', 'Ketik catatan sendiri')}${o('pTJ', 'ungu', 'ungu-tua', 'tugas', 'Tugas atau Jadwal', 'Supaya tidak lupa')}`);
  $('#pKam').onclick = () => { tutupLapis(); S.target = null; $('#fKamera').click(); };
  $('#pGal').onclick = () => { tutupLapis(); S.target = null; $('#fGaleri').click(); };
  $('#pTulis').onclick = () => ke('baru');
  $('#pTJ').onclick = () => lembar(`<h2>Mau menambah apa?</h2><button class="opsi" data-ke="tugas">${ik('tugas')}<span class="tebal">Tugas</span></button><button class="opsi" data-ke="jadwal">${ik('jadwal')}<span class="tebal">Jadwal / janji temu</span></button>`);
};

/* --- cari --- */
// cocok di AWAL kata saja: "tuhan" ketemu di "Tuhan/Tuhanku", tidak di "kebutuhan"
const kunciDari = q => q.toLowerCase().split(/\s+/).filter(x => x.length > 1);
const reAwal = kunci => new RegExp('(^|[^\\p{L}\\p{N}])(' + kunci.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'giu');
const adaAwal = (s, kunci) => !!s && kunci.every(k => reAwal([k]).test(s));
const tandaiHtml = (s, kunci) => esc(s).replace(reAwal(kunci.map(esc)), (m, a, b) => `${a}<mark>${b}</mark>`);
function potong(teks, q) { const kunci = kunciDari(q), m = reAwal(kunci).exec(teks); if (!m) return esc(teks.slice(0, 90)); const i = m.index + m[1].length;
  const a = Math.max(0, i - 40), s = teks.slice(a, i + 80); return (a ? '…' : '') + tandaiHtml(s, kunci) + '…'; }
// riwayat cari: maksimal 5 kata terakhir, satu baris saja
async function simpanRiwayat(v) { v = (v || '').trim(); if (v.length < 2) return; const r = ((await D.set('riwayatCari')) || []).filter(x => x.toLowerCase() !== v.toLowerCase()); r.unshift(v); await D.aturSet('riwayatCari', r.slice(0, 5)); }
async function cariJalan(v, el) {
  const q = v.trim().toLowerCase();
  if (q.length < 2) { el.innerHTML = '<div class="redup kecil">Ketik minimal 2 huruf.</div>'; return; }
  el.innerHTML = `<div class="baris redup">${PUTAR} Mencari…</div>`;
  const [ac, teks, tg, jd] = await Promise.all([ambilAcara(), D.semua('teks'), ambilTugas(), ambilJadwal()]);
  const am = Object.fromEntries(ac.map(a => [a.id, a])), kunciQ = kunciDari(q), cocok = s => adaAwal(s, kunciQ);
  const rFoto = teks.filter(t => am[t.acara] && (cocok(t.ocr) || cocok(t.ket))).slice(0, 30);
  const rAc = ac.filter(a => cocok(a.judul) || cocok(a.umum)).slice(0, 30);
  const rTg = tg.filter(t => cocok(t.judul)).slice(0, 20), rJd = jd.filter(j => cocok(j.judul) || cocok(j.siapa) || cocok(j.catatan)).slice(0, 20);
  const n = rFoto.length + rAc.length + rTg.length + rJd.length;
  if (!n) { el.innerHTML = `<div class="kosong">Tidak ketemu untuk “${esc(v)}”. Coba kata lain.</div>`; return; }
  const batasArsip = tgl(new Date(Date.now() - 365 * 864e5));
  el.innerHTML = `<div class="redup kecil">Ketemu <b style="color:var(--teks)">${n} hasil</b> untuk “${esc(v)}”</div>
  ${rFoto.length ? `<div class="label">Di foto slide</div>${rFoto.map(t => `<button class="acara" style="flex-direction:row;align-items:center" data-hfoto="${t.id}" data-ac="${t.acara}"><img class="mini" style="width:84px;flex:none" data-mini="${t.id}" alt=""><span class="isi"><span class="tebal" style="display:block">${esc(am[t.acara].judul)}</span><span class="kecil">${potong(cocok(t.ket) ? t.ket : t.ocr, q)}</span></span></button>`).join('')}` : ''}
  ${rAc.length ? `<div class="label">Catatan</div>${rAc.map(a => `<button class="acara" data-ke="acara" data-id="${a.id}"><span class="tebal">${potong(a.judul, q)}</span>${cocok(a.umum) ? `<span class="kecil">${potong(a.umum, q)}</span>` : ''}<span class="kecil redup">${fTgl(a.tgl)}${a.tgl < batasArsip ? ' · Arsip ' + a.tgl.slice(0, 4) : ''}</span></button>`).join('')}` : ''}
  ${rTg.length ? `<div class="label">Tugas</div>${rTg.map(t => `<button class="acara" data-ke="tugas"><span class="tebal">${potong(t.judul, q)}</span><span class="kecil redup">${t.selesai ? 'Selesai' : 'Belum selesai'}</span></button>`).join('')}` : ''}
  ${rJd.length ? `<div class="label">Jadwal</div>${rJd.map(j => `<button class="acara" data-ke="jadwal"><span class="tebal">${potong(j.judul, q)}</span><span class="kecil redup">${fTgl(j.waktu)} ${fJam(j.waktu)}${j.siapa ? ' · ' + esc(j.siapa) : ''}</span></button>`).join('')}` : ''}`;
  isiMini(el);
  $$('[data-hfoto]', el).forEach(b => b.onclick = async () => { simpanRiwayat(v); const fs = (await D.indeks('foto', 'acara', b.dataset.ac)).filter(f => !f.dihapus).sort((x, y) => x.sesi.localeCompare(y.sesi) || x.urut - y.urut); bukaFoto(b.dataset.hfoto, fs.map(f => f.id), v.trim(), true); });
}

/* --- tugas --- */
L.tugas = async () => { const g = S.gen;
  const tg = await ambilTugas(), h = tgl();
  const belum = tg.filter(t => !t.selesai).sort((a, b) => (a.batas || '9999').localeCompare(b.batas || '9999')), sudah = tg.filter(t => t.selesai).sort((a, b) => (b.selesaiPada || '').localeCompare(a.selesaiPada || '')).slice(0, 30);
  const baris = t => { const lewat = !t.selesai && t.batas && t.batas < h;
    return `<div class="kartu baris ${t.selesai ? 'selesai' : ''}" style="padding:10px 8px 10px 12px;${lewat ? 'border-color:#F5C9C9' : ''}${t.selesai ? ';background:transparent' : ''}"><button class="cek ${t.selesai ? 'ya' : ''}" data-cek="${t.id}" role="checkbox" aria-checked="${!!t.selesai}" aria-label="Tandai selesai: ${esc(t.judul)}">${t.selesai ? ik('cek') : ''}</button>
    <div class="isi"><div class="judul tebal">${esc(t.judul)}</div><div class="kecil ${lewat ? 'lewat' : 'redup'}">${t.selesai ? 'Selesai' : lewat ? `Lewat ${Math.round((dariTgl(h) - dariTgl(t.batas)) / 864e5)} hari · ${fTgl(t.batas)}` : t.batas ? (t.batas === h ? 'Batas: hari ini' : 'Batas: ' + fTgl(t.batas)) : 'Tanpa batas waktu'}</div></div>
    <button class="titik" data-opt="${t.id}" aria-label="Pilihan tugas">${TITIK}</button></div>`; };
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk"><div class="baris antara"><h1>Tugas</h1><span class="redup kecil"><b style="color:var(--teks)">${belum.length}</b> belum · ${tg.length - belum.length} selesai</span></div>
  <div class="kartu tumpuk" style="gap:10px"><label class="f" for="tBaru" style="margin:0">Tugas baru</label><input class="f" id="tBaru" maxlength="200" placeholder="Misalnya: telepon Bu Ratna">
  <div class="baris"><label class="isi"><span class="kecil redup">Batas waktu (boleh kosong)</span><input class="f" type="date" id="tBatas"></label><button class="btn" id="tSimpan" style="align-self:flex-end">Simpan</button></div></div>
  ${belum.length ? belum.map(baris).join('') : kosong('tugas', 'Tidak ada tugas yang menunggu.')}
  ${sudah.length ? `<div class="label">Sudah selesai</div>${sudah.map(baris).join('')}` : ''}</div>`;
  $('#tSimpan').onclick = async e => { const j = $('#tBaru').value.trim(); if (!j) { $('#tBaru').focus(); return kartu('Tugas belum diisi.', 'gagal'); }
    await aksi(e.currentTarget, 'Menyimpan tugas…', 'Tugas tersimpan', () => D.simpan('tugas', { id: uid(), judul: j, batas: $('#tBatas').value || '', selesai: 0, dibuat: new Date().toISOString() })); hapusCache('tugas'); gambarNav(); L.tugas(); };
  $$('[data-cek]').forEach(b => b.onclick = async () => { const t = await D.ambil('tugas', b.dataset.cek); t.selesai = t.selesai ? 0 : 1; t.selesaiPada = t.selesai ? new Date().toISOString() : '';
    try { await D.simpan('tugas', t); hapusCache('tugas'); kartu(t.selesai ? 'Tugas selesai' : 'Tugas dibuka lagi', 'ok'); gambarNav(); L.tugas(); } catch { kartu('Gagal menyimpan. Coba lagi.', 'gagal'); } });
  $$('[data-opt]').forEach(b => b.onclick = () => opsiData('tugas', b.dataset.opt));
};
async function opsiData(toko, id) {
  const x = await D.ambil(toko, id); const jd = toko === 'jadwal';
  lembar(`<h2>${esc(x.judul)}</h2><button class="opsi" id="oU">${ik('pensil')}<span class="tebal">Ubah</span></button><button class="opsi merah" id="oH">${ik('sampah')}<span class="tebal">Hapus</span></button>`);
  $('#oH').onclick = async () => { if (!await tanya('Hapus?', 'Masuk Tempat Sampah selama 30 hari.', 'Ya, hapus', true)) return;
    await aksi(null, 'Menghapus…', 'Masuk Tempat Sampah', async () => { x.dihapus = Date.now(); await D.simpan(toko, x); }); hapusCache(toko); gambarNav(); L[toko](); };
  $('#oU').onclick = () => {
    lembar(`<h2>Ubah ${jd ? 'jadwal' : 'tugas'}</h2><label class="f" for="uJ">Judul</label><input class="f" id="uJ" maxlength="200" value="${esc(x.judul)}">
    ${jd ? `<label class="f" for="uS">Dengan siapa</label><input class="f" id="uS" maxlength="120" value="${esc(x.siapa)}"><label class="f" for="uW">Tanggal & jam</label><input class="f" type="datetime-local" id="uW" value="${esc(x.waktu)}"><label class="f" for="uC">Catatan</label><textarea class="f" id="uC" rows="2" maxlength="2000">${esc(x.catatan)}</textarea>`
      : `<label class="f" for="uB">Batas waktu (boleh kosong)</label><input class="f" type="date" id="uB" value="${esc(x.batas)}">`}
    <button class="btn lebar" id="uSim">Simpan</button>`); rapikanKetik($('#lapis'));
    $('#uSim').onclick = async e => { const j = $('#uJ').value.trim(); if (!j) return kartu('Judul belum diisi.', 'gagal'); if (jd && !$('#uW').value) return kartu('Tanggal & jam belum diisi.', 'gagal');
      Object.assign(x, jd ? { judul: j, siapa: $('#uS').value.trim(), waktu: $('#uW').value, catatan: $('#uC').value } : { judul: j, batas: $('#uB').value || '' });
      await aksi(e.currentTarget, 'Menyimpan…', 'Tersimpan', () => D.simpan(toko, x)); hapusCache(toko); tutupLapis(); gambarNav(); L[toko](); };
  };
}

/* --- jadwal --- */
const sekarangLokal = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
L.jadwal = async () => { const g = S.gen;
  const jd = await ambilJadwal(), h = tgl(), now = new Date(), awal = new Date(now); awal.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const minggu = Array.from({ length: 7 }, (_, k) => { const d = new Date(awal); d.setDate(awal.getDate() + k); return d; });
  const ada = new Set(jd.map(j => j.waktu.slice(0, 10)));
  const hariIni = jd.filter(j => j.waktu.slice(0, 10) === h), datang = jd.filter(j => j.waktu.slice(0, 10) > h).slice(0, 30), lalu = jd.filter(j => j.waktu.slice(0, 10) < h).reverse().slice(0, 10);
  const lewatJam = j => new Date(j.waktu) <= new Date(), kartuJ = (j, tombol) => `<div class="kartu tumpuk" style="gap:10px;${j.waktu.slice(0, 10) === h && lewatJam(j) ? 'opacity:.55' : ''}"><div class="baris" style="align-items:flex-start"><div style="width:68px;flex:none;text-align:center;padding:6px 0;border-radius:12px;background:var(--toska-muda);color:var(--toska)"><div class="kecil tebal">${j.waktu.slice(0, 10) === h ? 'Hari ini' : esc(fTgl(j.waktu).split(', ')[1])}</div><div class="tebal">${fJam(j.waktu)}</div></div>
    <div class="isi"><div class="tebal">${esc(j.judul)}</div>${j.waktu.slice(0, 10) === h ? `<div class="kecil tebal" style="color:var(${lewatJam(j) ? '--redup' : '--toska'})">${sisaWaktu(j.waktu)}</div>` : ''}${j.siapa ? `<div class="kecil">Dengan <b>${esc(j.siapa)}</b></div>` : ''}${j.catatan ? `<div class="kecil redup" style="white-space:pre-wrap">${esc(j.catatan)}</div>` : ''}</div><button class="titik" data-opt="${j.id}" aria-label="Pilihan jadwal">${TITIK}</button></div></div>`;
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk"><div class="baris antara"><h1>Jadwal</h1><span class="redup kecil">${BULAN[now.getMonth()]} ${now.getFullYear()}</span></div>
  <div class="hari">${minggu.map(d => `<div class="${tgl(d) === h ? 'ini' : ''}">${HARI[d.getDay()].slice(0, 3)}<b>${d.getDate()}</b>${ada.has(tgl(d)) ? '<div class="titikhari"></div>' : ''}</div>`).join('')}</div>
  <div class="kartu tumpuk" style="gap:10px;border:2px dashed var(--ungu-garis)"><div class="tebal" style="color:var(--ungu-tua)">Jadwal baru</div>
  <input class="f" id="jJ" maxlength="200" placeholder="Judul, misalnya: makan siang" aria-label="Judul"><input class="f" id="jS" maxlength="120" placeholder="Dengan siapa?" aria-label="Dengan siapa">
  <input class="f" type="datetime-local" id="jW" value="${sekarangLokal()}" aria-label="Tanggal dan jam"><textarea class="f" id="jC" rows="1" maxlength="2000" placeholder="Catatan singkat (boleh kosong)" aria-label="Catatan"></textarea><button class="btn" id="jSim">Simpan</button></div>
  <div class="label">Hari ini</div>${hariIni.length ? hariIni.map(j => kartuJ(j, true)).join('') : '<div class="redup kecil">Tidak ada jadwal hari ini.</div>'}
  <div class="label">Akan datang</div>${datang.length ? datang.map(j => kartuJ(j, true)).join('') : (jd.length ? '<div class="redup kecil">Belum ada.</div>' : kosong('jadwal', 'Belum ada jadwal.'))}
  ${lalu.length ? `<details><summary class="label" style="min-height:44px;display:flex;align-items:center">Sudah lewat (${lalu.length})</summary><div class="tumpuk">${lalu.map(j => kartuJ(j, false)).join('')}</div></details>` : ''}</div>`;
  rapikanKetik($('#app'));
  $('#jSim').onclick = async e => { const j = $('#jJ').value.trim(), w = $('#jW').value; if (!j) { $('#jJ').focus(); return kartu('Judul belum diisi.', 'gagal'); } if (!w) return kartu('Tanggal & jam belum diisi.', 'gagal');
    const x = { id: uid(), judul: j, siapa: $('#jS').value.trim(), waktu: w, catatan: $('#jC').value, dibuat: new Date().toISOString() };
    await aksi(e.currentTarget, 'Menyimpan jadwal…', 'Jadwal tersimpan', () => D.simpan('jadwal', x)); hapusCache('jadwal'); gambarNav(); await L.jadwal(); };
  $$('[data-opt]').forEach(b => b.onclick = () => opsiData('jadwal', b.dataset.opt));
};
function unduh(blob, nama = blob.name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

/* --- pengaturan --- */
L.atur = async () => { const g = S.gen;
  const [huruf, gelap, pin, menit, bk] = await Promise.all([D.set('huruf'), D.set('gelap'), D.set('pin'), D.set('kunciMenit'), D.set('backup')]);
  let ukuran = ''; try { const e = await navigator.storage?.estimate?.(); if (e) ukuran = `Terpakai sekitar ${(e.usage / 1048576).toFixed(0)} MB di HP ini.`; } catch {}
  const hariBk = bk ? Math.floor((Date.now() - new Date(bk)) / 864e5) : null, m = menit ?? 5;
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk"><h1>Pengaturan</h1>
  <div class="label">Tampilan</div><div class="kartu tumpuk" style="gap:10px"><div class="tebal">Ukuran huruf</div>
  <div class="pilih3">${[['normal', 'Normal'], ['besar', 'Besar'], ['sangat', 'Sangat Besar']].map(([k, t]) => `<button class="chip ${(huruf || 'besar') === k ? 'aktif' : ''}" data-uk="${k}" aria-pressed="${(huruf || 'besar') === k}">${t}</button>`).join('')}</div>
  <div class="baris antara"><span class="tebal">Mode gelap</span><button class="saklar" role="switch" aria-checked="${!!gelap}" aria-label="Mode gelap" id="sGelap"></button></div></div>
  <div class="label">Keamanan</div><div class="kartu tumpuk" style="gap:10px"><div class="baris antara"><span class="tebal">Kunci dengan PIN 4 angka</span><button class="saklar" role="switch" aria-checked="${!!pin}" aria-label="Kunci PIN" id="sPin"></button></div>
  ${pin ? `<div class="kecil redup">Kunci otomatis setelah ditinggal</div><div class="pilih3">${[[0, 'Langsung'], [1, '1 menit'], [5, '5 menit'], [15, '15 menit'], [30, '30 menit'], [60, '1 jam']].map(([k, t]) => `<button class="chip ${m === k ? 'aktif' : ''}" data-menit="${k}" aria-pressed="${m === k}">${t}</button>`).join('')}</div><button class="btn polos" id="gPin">Ganti PIN</button>` : ''}
  <div class="kecil redup">PIN hanya mencegah orang lain mengintip. Kalau lupa PIN, aplikasi hanya bisa dibuka dengan Pulihkan dari backup.</div></div>
  <div class="label">Cadangan data</div><div class="kartu tumpuk" style="gap:10px"><div class="kecil">Backup terakhir: <b style="color:var(${hariBk === null || hariBk >= 7 ? '--merah' : '--toska'})">${hariBk === null ? 'belum pernah' : hariBk === 0 ? 'hari ini' : fTgl(bk.slice(0, 10)) + ` (${hariBk} hari lalu)`}</b></div>
  <div class="grid2"><button class="btn" id="bBk">${ik("unduh")}Backup</button><button class="btn garis" id="bPl">${ik('unggah')}Pulihkan</button></div>
  <div class="kecil redup">Backup membuat satu file. Simpan ke Google Drive atau kirim ke WhatsApp sendiri. Pulihkan dipakai saat ganti HP. ${ukuran}</div></div>
  <div class="kartu" style="padding:0"><button class="opsi" style="border:0" data-ke="sampah">${ik('sampah')}<span class="isi tebal">Tempat Sampah</span></button><div style="height:1px;background:var(--garis);margin:0 14px"></div><button class="opsi merah" style="border:0" id="bHapus">${ik('awas')}<span class="tebal">Hapus semua data</span></button></div>
  <div class="kecil redup" style="text-align:center">Catatanku versi ${CONFIG.VERSI} · Dibuat oleh Vira</div></div>`;
  $$("[data-uk]").forEach(b => b.onclick = async () => { await D.aturSet("huruf", b.dataset.uk); terapkanTampilan(); L.atur(); });
  $('#sGelap').onclick = () => gantiTema().then(L.atur);
  $('#sPin').onclick = async () => { if (pin) { if (await tanya('Matikan kunci PIN?', 'Aplikasi akan langsung terbuka tanpa PIN.', 'Ya, matikan')) { await D.aturSet('pin', null); kartu('Kunci PIN dimatikan', 'ok'); L.atur(); } } else buatPin(); };
  $('#gPin') && ($('#gPin').onclick = buatPin);
  $$('[data-menit]').forEach(b => b.onclick = async () => { await D.aturSet('kunciMenit', +b.dataset.menit); kartu('Tersimpan', 'ok'); L.atur(); });
  $('#bBk').onclick = e => backup(e.currentTarget); $('#bPl').onclick = () => $('#fPulih').click();
  $('#bHapus').onclick = hapusSemua;
};
async function gantiTema() { const g = !(await D.set('gelap')); await D.aturSet('gelap', g); terapkanTampilan(); if (S.layar === 'beranda') L.beranda(); }
async function terapkanTampilan() { const [h, g] = await Promise.all([D.set('huruf'), D.set('gelap')]); const r = document.documentElement; r.dataset.huruf = h || 'besar'; r.dataset.tema = g ? 'gelap' : 'terang'; $('meta[name=theme-color]').content = g ? '#1C1724' : '#FBF6F3'; }

/* --- PIN (PBKDF2 + garam acak; 5x salah = jeda 30 detik) --- */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hashPin(pin, garam) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(garam), iterations: 150000, hash: 'SHA-256' }, k, 256)); }
function papanPin(judul, sub, selesai, extra = '') {
  let isi = '';
  const el = document.createElement('div'); el.className = 'kunci'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  const gambar = () => { el.innerHTML = `<img src="./img/ikon-192.png" alt="" style="width:72px;height:72px;border-radius:18px"><h2 style="font-size:1.3rem">${esc(judul)}</h2><div class="redup kecil" id="pSub">${esc(sub)}</div><div class="titikpin" aria-label="${isi.length} dari 4 angka">${[0, 1, 2, 3].map(i => `<i class="${i < isi.length ? 'isi' : ''}"></i>`).join('')}</div>
    <div class="papan">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<span></span><button data-n="0">0</button><button data-h aria-label="Hapus angka">${ik('kembali')}</button></div>${extra}`;
    $$('[data-n]', el).forEach(b => b.onclick = () => { if (isi.length < 4) { isi += b.dataset.n; gambar(); if (isi.length === 4) setTimeout(async () => { const v = isi; isi = ''; const pesan = await selesai(v); if (pesan) { sub = pesan; } gambar(); }, 120); } });
    $('[data-h]', el).onclick = () => { isi = isi.slice(0, -1); gambar(); };
    $('#lupa', el) && ($('#lupa', el).onclick = () => { el.remove(); lupaPin(); });
    $('#bBatal', el) && ($('#bBatal', el).onclick = () => el.remove());
  };
  gambar(); document.body.append(el); return el;
}
function buatPin() {
  let pertama = null; tutupLapis();
  const el = papanPin('Buat PIN baru', 'Masukkan 4 angka', async v => {
    if (!pertama) { pertama = v; return 'Ulangi PIN yang sama'; }
    if (v !== pertama) { pertama = null; return 'PIN tidak sama. Masukkan 4 angka lagi.'; }
    const garam = hex(crypto.getRandomValues(new Uint8Array(16)));
    await D.aturSet('pin', { garam, hash: await hashPin(v, garam) }); await D.aturSet('salahPin', 0); el.remove(); kartu('Kunci PIN aktif', 'ok'); L.atur();
  }, '<button class="btn polos" id="bBatal">Batal</button>');
}
let terkunci = false;
async function kunci() {
  const pin = await D.set('pin'); if (!pin || terkunci) return; terkunci = true;
  const el = papanPin('Masukkan PIN', 'Catatanku terkunci', async v => {
    const sampai = (await D.set('kunciSampai')) || 0; if (Date.now() < sampai) return `Terlalu banyak salah. Tunggu ${Math.ceil((sampai - Date.now()) / 1000)} detik.`;
    if (await hashPin(v, pin.garam) === pin.hash) { await D.aturSet('salahPin', 0); terkunci = false; el.remove(); return; }
    const n = ((await D.set('salahPin')) || 0) + 1; await D.aturSet('salahPin', n);
    if (n >= 5) { await D.aturSet('kunciSampai', Date.now() + 30000); await D.aturSet('salahPin', 0); return 'Salah 5 kali. Tunggu 30 detik.'; }
    return `PIN salah. Sisa ${5 - n} kali coba.`;
  }, '<button class="btn polos" id="lupa" style="border:0;background:none;color:var(--ungu-tua)">Lupa PIN?</button>');
}
async function lupaPin() {
  terkunci = false;
  const el = document.createElement('div'); el.className = 'kunci';
  el.innerHTML = `<h2>Lupa PIN</h2><div class="redup" style="text-align:center;max-width:420px">Satu-satunya cara: <b>Pulihkan dari file backup</b>. Semua data di HP ini akan <b>diganti</b> dengan isi backup, dan PIN dimatikan. Catatan yang dibuat setelah backup terakhir akan hilang.</div><button class="btn" id="lpPl">Pilih file backup</button><button class="btn polos" id="lpBt">Kembali, coba PIN lagi</button>`;
  document.body.append(el);
  $('#lpBt', el).onclick = () => { el.remove(); kunci(); };
  $('#lpPl', el).onclick = () => { S.lupaPin = el; $('#fPulih').click(); };
}
let tinggal = 0;
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) { tinggal = Date.now(); return; }
  const m = (await D.set('kunciMenit')) ?? 5; if (tinggal && Date.now() - tinggal >= m * 60000) kunci();
  gambarNav(); if (S.layar === 'beranda' && !$('#qB')?.value) L.beranda();
});

/* --- backup & pulihkan: satu file, foto tidak diubah jadi teks raksasa --- */
const MAGIC = 'CATATANKU1\n';
async function backup(btn) {
  await aksi(btn, 'Menyiapkan cadangan…', 'Cadangan siap disimpan', async () => {
    const data = {}, bagian = []; let off = 0;
    for (const s of ['acara', 'teks', 'tugas', 'jadwal']) data[s] = await D.semua(s);
    const foto = await D.semua('foto'); data.foto = foto.map(({ mini, ...m }) => { bagian.push(mini); const r = { ...m, o: off, n: mini.size, t: mini.type }; off += mini.size; return r; });
    data.baca = [];
    for (const f of foto) { const b = await D.ambil('baca', f.id); if (b) { bagian.push(b.blob); data.baca.push({ id: b.id, kata: b.kata, o: off, n: b.blob.size, t: b.blob.type }); off += b.blob.size; } }
    const kepala = new TextEncoder().encode(JSON.stringify({ versi: 1, dibuat: new Date().toISOString(), data }));
    const file = new File([MAGIC, String(kepala.length).padStart(12, '0'), kepala, ...bagian], `Catatanku-backup-${tgl()}.catatanku`, { type: 'application/octet-stream' });
    let terkirim = false;
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Backup Catatanku' }); terkirim = true; } catch (e) { if (e.name === 'AbortError') throw new Error('batal'); } }
    if (!terkirim) unduh(file);
    await D.aturSet('backup', new Date().toISOString());
  }).catch(() => {});
  if (S.layar === 'atur') L.atur(); else if (S.layar === 'beranda') L.beranda();
}
$('#fPulih').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  const dariLupa = S.lupaPin; S.lupaPin = null;
  if (!dariLupa && !await tanya('Pulihkan dari backup?', `Semua data di HP ini akan <b>diganti</b> dengan isi file <b>${esc(file.name)}</b>. Data sekarang yang belum di-backup akan hilang.`, 'Ya, pulihkan', true)) return;
  try {
    await aksi(null, 'Memulihkan data…', 'Data berhasil dipulihkan', () => pulihkan(file, !!dariLupa));
    dariLupa?.remove(); terkunci = false; S.cache = {}; await terapkanTampilan(); ke('beranda');
  } catch (err) { kartu(err.message === 'format' ? 'File ini bukan backup Catatanku.' : 'Gagal memulihkan. Data lama tetap aman.', 'gagal'); }
};
async function pulihkan(file, matikanPin) {
  const awal = await file.slice(0, MAGIC.length + 12).text();
  if (!awal.startsWith(MAGIC)) throw new Error('format');
  const pj = +awal.slice(MAGIC.length), mulai = MAGIC.length + 12 + pj;
  const { data } = JSON.parse(await file.slice(MAGIC.length + 12, mulai).text());
  if (!data || !Array.isArray(data.acara)) throw new Error('format');
  const potongB = x => file.slice(mulai + x.o, mulai + x.o + x.n, x.t);
  // tulis lengkap ke laci BARU dulu; laci lama baru diganti setelah semuanya cocok
  const nama = 'catatanku-' + Date.now(), baru = await bukaDB(nama);
  const tulisKe = (s, rows) => new Promise((ok, no) => { const t = baru.transaction(s, 'readwrite'); rows.forEach(r => t.objectStore(s).put(r)); t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); });
  try {
    for (const s of ['acara', 'teks', 'tugas', 'jadwal']) await tulisKe(s, data[s] || []);
    for (let i = 0; i < data.foto.length; i += 50) await tulisKe('foto', data.foto.slice(i, i + 50).map(({ o, n, t, ...m }) => ({ ...m, mini: potongB({ o, n, t }) })));
    for (let i = 0; i < data.baca.length; i += 20) await tulisKe('baca', data.baca.slice(i, i + 20).map(x => ({ id: x.id, blob: potongB(x), ...(x.kata ? { kata: x.kata } : {}) })));
    const lama = await new Promise(ok => { const t = db.transaction('set'), st = t.objectStore('set'), r = {}; st.openCursor().onsuccess = e => { const c = e.target.result; if (c) { r[c.key] = c.value; c.continue(); } else ok(r); }; });
    if (matikanPin) delete lama.pin; delete lama.salahPin; delete lama.kunciSampai;
    await new Promise((ok, no) => { const t = baru.transaction('set', 'readwrite'); Object.entries(lama).forEach(([k, v]) => t.objectStore('set').put(v, k)); t.objectStore('set').put(new Date().toISOString(), 'backup'); t.oncomplete = ok; t.onerror = () => no(t.error); });
    // cocokkan jumlah
    for (const s of ['acara', 'teks', 'tugas', 'jadwal', 'foto', 'baca']) { const n = await req(baru.transaction(s).objectStore(s).count()); if (n !== (data[s] || []).length) throw new Error('jumlah ' + s); }
  } catch (e) { baru.close(); indexedDB.deleteDatabase(nama); throw e; }
  const namaLama = namaDB(); db.close(); localStorage.setItem('ck-db', nama); db = baru; indexedDB.deleteDatabase(namaLama);
}
async function hapusSemua() {
  lembar(`<h2 style="color:var(--merah)">Hapus semua data?</h2><div class="redup">Semua catatan, foto, tugas, dan jadwal di HP ini akan hilang <b>selamanya</b>. Pastikan sudah backup. Ketik <b>HAPUS</b> untuk melanjutkan.</div><input class="f" id="kHapus" autocomplete="off" aria-label="Ketik HAPUS"><button class="btn bahaya lebar" id="yHapus">Hapus semua</button><button class="btn polos lebar" data-tutup>Batal</button>`);
  $$('#lapis [data-tutup]').forEach(b => b.onclick = tutupLapis);
  $('#yHapus').onclick = async e => { if ($('#kHapus').value.trim() !== 'HAPUS') return kartu('Ketik HAPUS dengan huruf besar.', 'gagal');
    await aksi(e.currentTarget, 'Menghapus semua data…', 'Semua data terhapus', async () => { const lama = namaDB(), nama = 'catatanku-' + Date.now(), baru = await bukaDB(nama); const g = await D.set('gelap'), h = await D.set('huruf'); await new Promise(ok => { const t = baru.transaction('set', 'readwrite'); t.objectStore('set').put(g, 'gelap'); t.objectStore('set').put(h, 'huruf'); t.oncomplete = ok; }); localStorage.setItem('ck-db', nama); const old = db; db = baru; old.close(); indexedDB.deleteDatabase(lama); S.cache = {}; });
    tutupLapis(); await terapkanTampilan(); ke('beranda'); };
}

/* --- tempat sampah (30 hari) --- */
L.sampah = async () => { const g = S.gen;
  const [ac, fo, tg, jd] = await Promise.all([D.semua('acara'), D.semua('foto'), D.semua('tugas'), D.semua('jadwal')]);
  const am = Object.fromEntries(ac.map(a => [a.id, a]));
  const isi = [...ac.filter(a => a.dihapus).map(a => ['acara', a, 'Catatan', a.judul]), ...fo.filter(f => f.dihapus && am[f.acara] && !am[f.acara].dihapus).map(f => ['foto', f, 'Foto dari', am[f.acara].judul]),
    ...tg.filter(t => t.dihapus).map(t => ['tugas', t, 'Tugas', t.judul]), ...jd.filter(j => j.dihapus).map(j => ['jadwal', j, 'Jadwal', j.judul])].sort((a, b) => b[1].dihapus - a[1].dihapus);
  if (g !== S.gen) return; $('#app').innerHTML = `<div class="tumpuk"><div class="baris"><button class="ikonbtn" aria-label="Kembali" id="kmb">${ik('kembali')}</button><h1 style="font-size:1.4rem">Tempat Sampah</h1></div>
  <div class="kecil redup">Isi Tempat Sampah terhapus selamanya setelah 30 hari.</div>
  ${isi.length ? isi.map(([s, x, jenis, judul], i) => `<div class="kartu baris"><div class="isi"><div class="kecil redup">${jenis}</div><div class="tebal">${esc(judul)}</div><div class="kecil redup">Sisa ${Math.max(0, 30 - Math.floor((Date.now() - x.dihapus) / 864e5))} hari</div></div><button class="btn polos" data-kem="${i}" style="min-height:46px">${ik('kembalikan')}Kembalikan</button></div>`).join('') : '<div class="kosong">Tempat Sampah kosong.</div>'}</div>`;
  $('#kmb').onclick = () => history.back();
  $$('[data-kem]').forEach(b => b.onclick = async () => { const [s, x] = isi[+b.dataset.kem];
    await aksi(b, 'Mengembalikan…', 'Sudah dikembalikan', async () => { delete x.dihapus; const list = [[s, x]];
      if (s === 'foto') { const a = await D.ambil('acara', x.acara); a.jmlFoto = (a.jmlFoto || 0) + 1; a.sampul ||= x.id; list.push(['acara', a]); }
      await D.tulis(list); }); S.cache = {}; gambarNav(); L.sampah(); });
};
async function bersihkanSampah() {
  const batas = Date.now() - 30 * 864e5, hapus = [];
  const [ac, fo, tg, jd] = await Promise.all([D.semua('acara'), D.semua('foto'), D.semua('tugas'), D.semua('jadwal')]);
  const acHapus = new Set(ac.filter(a => a.dihapus && a.dihapus < batas).map(a => a.id));
  acHapus.forEach(id => hapus.push(['acara', null, id, 1]));
  fo.filter(f => acHapus.has(f.acara) || (f.dihapus && f.dihapus < batas)).forEach(f => hapus.push(['foto', null, f.id, 1], ['baca', null, f.id, 1], ['teks', null, f.id, 1]));
  [['tugas', tg], ['jadwal', jd]].forEach(([s, r]) => r.filter(x => x.dihapus && x.dihapus < batas).forEach(x => hapus.push([s, null, x.id, 1])));
  if (hapus.length) await D.tulis(hapus);
}

/* ---------- mulai ---------- */
(async function mulai() {
  try { db = await bukaDB(namaDB()); }
  catch (e) { $('#app').innerHTML = '<div class="kartu" style="margin-top:40px">Aplikasi tidak bisa membuka penyimpanan HP. Tutup aplikasi lalu buka lagi. Kalau masih gagal, pastikan memori HP tidak penuh.</div>'; return; }
  await terapkanTampilan();
  navigator.storage?.persist?.();
  history.replaceState({ layar: 'beranda', param: {} }, '');
  await ke('beranda', {}, false);
  kunci();
  bersihkanSampah().catch(console.error);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.error);
  setTimeout(() => jalankanOcr(), 1500);
  window.addEventListener('online', () => jalankanOcr());
  setInterval(() => { if (document.hidden) return; gambarNav(); const a = document.activeElement;
    if ($('#lapis').innerHTML || a?.matches?.('input,textarea') || $('#qB')?.value) return; if (S.layar === 'beranda') L.beranda(); else if (S.layar === 'jadwal') L.jadwal(); }, 60000);
})();
