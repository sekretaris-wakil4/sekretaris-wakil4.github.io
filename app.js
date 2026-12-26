/* =====================================================================
   LAPOR WAKIL IV — Aplikasi utama (tidak perlu diubah).
   Pengaturan ada di config.js
   ===================================================================== */
(() => {
'use strict';

const CFG = Object.assign({ API_URL: '', POLL_DETIK: 15, LOKASI: [], ASET: [], POSISI_SPANDUK: [], UNIT: [] }, window.LW4_CONFIG || {});
const DEMO = !String(CFG.API_URL || '').trim();
const VERSI_APP = '2.2.0';
// Pengawas punya halaman & aplikasi sendiri (pengawas.html), terpisah dari aplikasi biasa.
const AWAS = !!window.LW4_AWAS;
const SESI = AWAS ? 'lw4p_sesi' : 'lw4_sesi';
const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');
const toastRoot = document.getElementById('toast-root');

/* ------------------------------------------------------------------ util */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const pad = (n) => String(n).padStart(2, '0');
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const toDate = (s) => typeof s === 'number' ? new Date(s) : new Date(String(s).length === 10 ? s + 'T00:00:00' : s);
function fmtTgl(s) { if (!s) return '-'; const d = toDate(s); return isNaN(d) ? String(s) : `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; }
function fmtWaktu(s) { const d = toDate(s); return isNaN(d) ? '-' : `${fmtTgl(s)}, ${pad(d.getHours())}.${pad(d.getMinutes())}`; }
function ago(s) {
  const m = Math.floor((Date.now() - toDate(s)) / 60000);
  if (isNaN(m)) return '';
  if (m < 1) return 'baru saja';
  if (m < 60) return m + ' menit lalu';
  const h = Math.floor(m / 60); if (h < 24) return h + ' jam lalu';
  const d = Math.floor(h / 24); return d < 7 ? d + ' hari lalu' : fmtTgl(s);
}
const today = (plus = 0) => { const d = new Date(Date.now() + plus * 864e5); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const normHp = (v) => { let d = String(v || '').replace(/\D/g, ''); if (d.startsWith('62')) d = '0' + d.slice(2); else if (d.startsWith('8')) d = '0' + d; return d; };
const waLink = (hp) => { let n = String(hp || '').replace(/\D/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); return n ? 'https://wa.me/' + n : ''; };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const save = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/* ----------------------------------------------------------------- ikon */
const ICONS = {
  home: ['M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
  list: ['M9 4H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2', 'M9 2h6v4H9z', 'M9 12h6', 'M9 16h4'],
  user: ['c12,8,4', 'M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1'],
  wrench: ['M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'],
  box: ['M21 8l-9-5-9 5v8l9 5 9-5z', 'M3 8l9 5 9-5', 'M12 13v8'],
  banner: ['M3 4h18v10H3z', 'M6 14v7', 'M18 14v7', 'M7 8h10', 'M7 11h6'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  camera: ['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z', 'c12,13,3'],
  pin: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z', 'c12,10,3'],
  cal: ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M16 2v4', 'M8 2v4', 'M3 10h18'],
  back: ['M15 18l-6-6 6-6'],
  chev: ['M9 18l6-6-6-6'],
  check: ['M20 6L9 17l-5-5'],
  x: ['M18 6L6 18', 'M6 6l12 12'],
  alert: ['M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z', 'M12 9v4', 'M12 17h.01'],
  refresh: ['M21 12a9 9 0 1 1-3-6.7L21 8', 'M21 3v5h-5'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
  clock: ['c12,12,10', 'M12 6v6l4 2'],
  info: ['c12,12,10', 'M12 16v-4', 'M12 8h.01'],
  phone: ['M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z'],
  send: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
  swap: ['M17 3l4 4-4 4', 'M21 7H7', 'M7 21l-4-4 4-4', 'M3 17h14'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'],
  grad: ['M22 10L12 5 2 10l10 5 10-5z', 'M6 12v5c3 3 9 3 12 0v-5'],
  book: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  briefcase: ['M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z', 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'],
  image: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'c9,9,2', 'M21 15l-5-5L5 21'],
  table: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M3 9h18', 'M3 15h18', 'M9 3v18']
};
function ic(n, cls = '') {
  const parts = (ICONS[n] || []).map((d) => {
    if (d[0] === 'c') { const [x, y, r] = d.slice(1).split(','); return `<circle cx="${x}" cy="${y}" r="${r}"/>`; }
    return `<path d="${d}"/>`;
  }).join('');
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${parts}</svg>`;
}

/* ------------------------------------------------------------ konstanta */
const KAT = {
  DARURAT: { label: 'Darurat / Bencana', short: 'Darurat', cls: 'red', rank: 0, icon: 'alert', emoji: '🔴' },
  SEGERA: { label: 'Segera Diperbaiki', short: 'Segera', cls: 'amber', rank: 1, icon: 'clock', emoji: '🟠' },
  DITUNDA: { label: 'Bisa Ditunda', short: 'Ditunda', cls: 'green', rank: 2, icon: 'check', emoji: '🟢' }
};
const STATUS = {
  kerusakan: ['Baru', 'Diproses', 'Selesai'],
  peminjaman: ['Menunggu', 'Disetujui', 'Ditolak', 'Dikembalikan'],
  spanduk: ['Menunggu', 'Disetujui', 'Ditolak', 'Terpasang', 'Dilepas']
};
const STATUS_CLS = { Baru: 'red', Diproses: 'blue', Selesai: 'green', Menunggu: 'amber', Disetujui: 'green', Ditolak: 'gray', Dikembalikan: 'gray', Terpasang: 'blue', Dilepas: 'gray' };
const JENIS = {
  kerusakan: { label: 'Laporan Kerusakan', icon: 'wrench' },
  peminjaman: { label: 'Peminjaman Aset', icon: 'box' },
  spanduk: { label: 'Pemasangan Spanduk', icon: 'banner' }
};
const STATUS_PENGGUNA = [['Mahasiswa', 'grad'], ['Dosen', 'book'], ['Pegawai', 'briefcase']];
function idPerangkat() {
  let id = null;
  try { id = localStorage.getItem('lw4_perangkat'); } catch (e) { /* abaikan */ }
  if (!id) {
    id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
    try { localStorage.setItem('lw4_perangkat', id); } catch (e) { /* abaikan */ }
  }
  return id;
}
const UKURAN_SPANDUK = ['1 x 3 m', '1 x 4 m', '1 x 5 m', '1 x 6 m', 'Roll banner 60 x 160 cm', 'Baliho besar', 'Lainnya'];

/* Salinan aturan dari Code.gs. Hanya dipakai mode demo & halaman daftar golongan; yang menentukan adalah server. */
/* ===================================================== PENGGOLONGAN OTOMATIS
   Pelapor TIDAK memilih golongan. Aplikasi membaca tulisan laporan lalu mencocokkannya
   dengan daftar di bawah, berurutan:
     1. DARURAT  2. RINGAN_JELAS  3. SEGERA  4. RINGAN (perabot)  5. tidak dikenal → SEGERA
   Boleh ditambah: tulis kata/frasa huruf kecil, pisahkan dengan koma.                */
const ATURAN_GOLONGAN = {
  // Mengancam keselamatan jiwa atau bangunan
  DARURAT: [
    'kebakaran', 'terbakar', 'gosong', 'hangus', 'api', 'berapi', 'asap', 'berasap',
    'korsleting', 'korslet', 'konslet', 'konsleting', 'arus pendek', 'percikan', 'kesetrum', 'nyetrum', 'menyetrum', 'setrum', 'tersetrum', 'tersengat', 'sengatan',
    'kabel terkelupas', 'kabel terbuka', 'kabel putus', 'kabel menjuntai', 'kabel telanjang', 'tiang listrik miring',
    'banjir', 'kebanjiran', 'gas bocor', 'bocor gas', 'kebocoran gas', 'bau gas', 'meledak', 'ledakan',
    'runtuh', 'ambruk', 'rubuh', 'ambles', 'amblas', 'longsor', 'pohon tumbang', 'pohon roboh', 'tembok roboh', 'dinding roboh', 'pagar roboh', 'tiang roboh', 'atap roboh', 'plafon roboh',
    'atap jebol', 'plafon jebol', 'tembok jebol', 'dinding jebol', 'lantai jebol', 'plafon jatuh', 'atap jatuh', 'retak besar', 'hampir roboh', 'mau roboh',
    'gempa', 'tersambar petir', 'terluka', 'luka', 'korban', 'terjebak', 'terkurung',
    'listrik padam total', 'listrik mati total', 'air mati total'
  ],
  // Kerusakan tampilan / kecil, walau bendanya penting (contoh: "cat pintu mengelupas")
  RINGAN_JELAS: [
    'cat', 'mengelupas', 'ngelupas', 'kusam', 'pudar', 'luntur', 'noda', 'bernoda', 'lecet', 'baret', 'tergores', 'coretan', 'dicoret', 'berdebu', 'kotor', 'berkarat', 'karatan',
    'berdecit', 'berisik', 'longgar', 'kendor', 'kurang rapi',
    'keramik', 'ubin', 'pintu lemari', 'kunci lemari', 'pintu rak', 'pintu loker', 'kunci loker', 'pintu laci', 'kunci laci'
  ],
  // Mengganggu kegiatan belajar, ibadah, kerja, atau kebutuhan harian
  SEGERA: [
    'bocor', 'kebocoran', 'rembes', 'merembes', 'air mati', 'air tidak', 'air kecil', 'pompa', 'mesin air', 'sanyo', 'toren', 'tandon', 'tangki', 'pipa', 'keran', 'kran', 'shower',
    'toilet', 'wc', 'kloset', 'closet', 'kamar mandi', 'wastafel', 'mampet', 'tersumbat', 'meluap', 'tergenang', 'genangan', 'septic tank', 'saluran', 'selokan', 'got', 'tempat wudhu', 'tempat wudu',
    'listrik', 'mati lampu', 'padam', 'lampu', 'stop kontak', 'stopkontak', 'colokan', 'saklar', 'sakelar', 'mcb', 'sekring', 'genset', 'kabel',
    'ac', 'kipas', 'exhaust', 'dispenser', 'kulkas', 'kompor', 'rice cooker', 'mesin cuci',
    'pintu', 'kunci', 'gembok', 'engsel', 'gagang', 'handle', 'jendela', 'kaca', 'pagar', 'gerbang', 'teralis',
    'atap', 'genteng', 'seng', 'plafon', 'tangga', 'railing', 'licin', 'roboh', 'jebol', 'retak',
    'proyektor', 'infocus', 'lcd', 'layar', 'sound', 'speaker', 'toa', 'mic', 'mikrofon', 'microphone', 'amplifier',
    'wifi', 'wi-fi', 'internet', 'jaringan', 'router', 'komputer', 'laptop', 'printer', 'cctv', 'kamera', 'apar', 'alat pemadam'
  ],
  // Perabot dan perlengkapan yang masih ada penggantinya
  RINGAN: [
    'kursi', 'bangku', 'meja', 'sofa', 'lemari', 'rak', 'loker', 'laci', 'ranjang', 'dipan', 'kasur', 'bantal', 'karpet', 'sajadah', 'gorden', 'tirai', 'hordeng',
    'papan tulis', 'whiteboard', 'papan pengumuman', 'papan nama', 'mading', 'mimbar', 'podium', 'jam', 'cermin', 'gantungan', 'jemuran', 'tempat sampah', 'tong sampah',
    'taman', 'rumput', 'pot', 'spanduk', 'banner', 'stiker', 'dinding', 'tembok', 'lantai', 'sapu', 'ember', 'gayung', 'keset'
  ]
};
function cariKata(teks, daftar, longgar) {
  for (let i = 0; i < daftar.length; i++) {
    const pola = daftar[i].replace(/ /g, longgar ? '\\s+(?:[a-z0-9]+\\s+){0,2}' : '\\s+'); // longgar: "atap aula jebol" = "atap jebol"
    if (new RegExp('(^|[^a-z])' + pola + '(nya)?([^a-z]|$)').test(teks)) return daftar[i];
  }
  return '';
}
/** Mengembalikan { kategori: 'DARURAT'|'SEGERA'|'DITUNDA', dasar: penjelasan singkat }. */
function golongkan(barang, deskripsi) {
  const rapi = function (s) {
    return String(s || '').toLowerCase().replace(/\s+/g, ' ')
      .replace(/pemadam (kebakaran|api)/g, 'alat pemadam')   // APAR bukan kebakaran
      .replace(/(^|[^a-z])(tidak|tdk|gak|ga|nggak|enggak|belum|tanpa)( ada| sampai| sampe)? (korban|terluka|luka|api|asap|kebakaran|terbakar|korslet|konslet|korsleting|banjir|setrum|nyetrum|bocor)(?=[^a-z]|$)/g, '$1');
  };
  const b = rapi(barang), d = rapi(deskripsi);
  let k = cariKata(b + ' . ' + d, ATURAN_GOLONGAN.DARURAT, true);
  if (k) return { kategori: 'DARURAT', dasar: 'Ada kata "' + k + '"' };
  const bagian = [b, d];
  for (let i = 0; i < 2; i++) {
    if ((k = cariKata(bagian[i], ATURAN_GOLONGAN.RINGAN_JELAS))) return { kategori: 'DITUNDA', dasar: 'Ada kata "' + k + '"' };
    if ((k = cariKata(bagian[i], ATURAN_GOLONGAN.SEGERA))) return { kategori: 'SEGERA', dasar: 'Ada kata "' + k + '"' };
    if ((k = cariKata(bagian[i], ATURAN_GOLONGAN.RINGAN))) return { kategori: 'DITUNDA', dasar: 'Ada kata "' + k + '"' };
  }
  return { kategori: 'SEGERA', dasar: 'Kata belum dikenal, mohon dicek' };
}

/* ----------------------------------------------- batas waktu penanganan */
let BATAS = { DARURAT: 24, SEGERA: 72, DITUNDA: 168 }; // jam; nilai resmi dikirim server
const teksBatas = (k) => `${Math.max(1, Math.round(BATAS[k] / 24))} x 24 jam`;
const tenggatMs = (x) => (x.tenggat ? toDate(x.tenggat).getTime() : toDate(x.waktu).getTime() + (BATAS[x.kategori] || 72) * 36e5);
const lewat = (x) => x.status !== 'Selesai' && Date.now() > tenggatMs(x);
const tanpaAlasan = (x) => lewat(x) && !x.alasan;
const ditegur = (x) => !!x.teguranPada && x.status !== 'Selesai' && !(x.alasanPada && toDate(x.alasanPada) > toDate(x.teguranPada));
const tepatWaktu = (x) => x.status === 'Selesai' && toDate(x.selesaiPada || x.diupdate).getTime() <= tenggatMs(x);
function lama(ms) { const j = Math.max(1, Math.round(Math.abs(ms) / 36e5)); return j < 48 ? j + ' jam' : Math.round(j / 24) + ' hari'; }
function garisBatas(x) {
  if (x.status === 'Selesai') return '';
  const a = toDate(x.waktu).getTime(), p = Math.min(100, Math.max(4, (Date.now() - a) / Math.max(1, tenggatMs(x) - a) * 100));
  return `<div class="garis ${p >= 100 ? 'habis' : p >= 75 ? 'dekat' : ''}"><i style="width:${p.toFixed(0)}%"></i></div>`;
}
const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const hariIni = () => { const d = new Date(); return `${HARI[d.getDay()]}, ${fmtTgl(d.getTime())}`; };
const kerangka = () => '<div class="skel"></div>'.repeat(3);
function badgeBatas(x) {
  if (x.status === 'Selesai') return `<span class="badge ${tepatWaktu(x) ? 'green' : 'gray'}">${tepatWaktu(x) ? 'Tepat waktu' : 'Selesai terlambat'}</span>`;
  const s = tenggatMs(x) - Date.now();
  return s < 0 ? `<span class="badge late">${ic('alert')}Lewat ${lama(s)}</span>` : `<span class="badge ${s < 864e5 / 4 ? 'amber' : 'gray'}">${ic('clock')}Sisa ${lama(s)}</span>`;
}

/* ================================================================ DEMO ==
   Dipakai bila API_URL di config.js masih kosong. Data hanya di perangkat ini. */
const Demo = (() => {
  const KEY = 'lw4_demo_db2';
  const KODE = 'WAKIL4';
  const uid = (p) => p + '-' + Date.now().toString(36).toUpperCase().slice(-4) + Math.random().toString(36).slice(2, 4).toUpperCase();
  const iso = (menitLalu = 0) => new Date(Date.now() - menitLalu * 60000).toISOString();
  function seed() {
    const u = { id: 'U-DEMO1', nama: 'Ahmad Fauzi', hp: '081234567890', unit: 'Mahasiswa', username: 'ahmad', password: 'demo123', peran: 'pengguna' };
    const w = { id: 'U-DEMO2', nama: 'Ustadz Hasan (Wakil IV)', hp: '081200000000', unit: 'Wakil IV', username: 'wakil4', password: 'demo123', peran: 'wakil' };
    const base = { pelaporId: u.id, pelaporNama: u.nama, pelaporHp: u.hp, unit: u.unit, fotoUrl: '', petugas: '' };
    const p = { id: 'U-DEMO3', nama: 'Ustadz Mudir', hp: '', unit: 'Mudir STAI As-Sunnah', username: 'mudir', password: 'demo123', peran: 'pengawas' };
    return {
      versi: 1, users: [u, w, p], sesi: {},
      kerusakan: [
        Object.assign({}, base, { id: 'K-7Q2M', waktu: iso(12), barang: 'Kabel stop kontak terkelupas', deskripsi: 'Kabel di bawah meja dosen terkelupas, keluar percikan saat dicolok.', lokasi: 'Gedung Kuliah Utama · Ruang 2.3', dampak: 'bahaya', kategori: 'DARURAT', kategoriOtomatis: 'DARURAT', status: 'Baru', catatan: '', diupdate: iso(12) }),
        Object.assign({}, base, { id: 'K-5HT8', waktu: iso(95), barang: 'Keran tempat wudhu bocor', deskripsi: 'Air terus mengalir walau keran ditutup.', lokasi: 'Toilet / Tempat Wudhu · Masjid', dampak: 'ganggu', kategori: 'SEGERA', kategoriOtomatis: 'SEGERA', status: 'Diproses', catatan: 'Teknisi dijadwalkan sore ini.', diupdate: iso(30), petugas: 'Ustadz Hasan (Wakil IV)' }),
        Object.assign({}, base, { id: 'K-2LP0', waktu: iso(60 * 26), barang: 'Cat dinding mengelupas', deskripsi: 'Dinding dekat rak buku sebelah timur.', lokasi: 'Perpustakaan', dampak: 'ringan', kategori: 'DITUNDA', kategoriOtomatis: 'DITUNDA', status: 'Baru', catatan: '', diupdate: iso(60 * 26) })
      ],
      peminjaman: [
        { id: 'P-8D1K', waktu: iso(40), pemohonId: u.id, nama: u.nama, hp: u.hp, unit: 'BEM / Organisasi Mahasiswa', aset: 'Sound system', jumlah: 1, keperluan: 'Kajian umum pekanan di aula', tglPinjam: today(1), tglKembali: today(1), status: 'Menunggu', catatan: '', diupdate: iso(40), petugas: '' }
      ],
      spanduk: [
        { id: 'S-3VB6', waktu: iso(180), pemohonId: u.id, nama: u.nama, hp: u.hp, unit: 'Prodi Hukum Ekonomi Syariah', judul: 'Seminar Nasional Ekonomi Syariah', ukuran: '1 x 4 m', posisi: 'Gerbang utama', tglPasang: today(2), tglLepas: today(9), fotoUrl: '', status: 'Menunggu', catatan: '', diupdate: iso(180), petugas: '' }
      ]
    };
  }
  const db = () => { let d = load(KEY); if (!d) { d = seed(); save(KEY, d); } return d; };
  const pub = (u) => ({ id: u.id, nama: u.nama, hp: u.hp, unit: u.unit, username: u.username, peran: u.peran, sheetUrl: '' });
  const ok = (data) => ({ ok: true, data });
  const err = (error, code) => ({ ok: false, error, code });

  async function call(b) {
    await new Promise((r) => setTimeout(r, 200));
    const d = db();
    const simpan = () => { d.versi++; try { save(KEY, d); } catch (e) { throw new Error('Penyimpanan demo penuh. Buka Profil → Reset data demo.'); } };
    const masuk = (u) => { const t = uid('T'); d.sesi[t] = u.id; save(KEY, d); return ok({ token: t, user: pub(u) }); };
    const un = String(b.username || '').trim().toLowerCase();

    if (b.action === 'register') {
      if (!b.nama || !un || !b.password) return err('Lengkapi data pendaftaran.');
      if (d.users.some((u) => u.username === un)) return err('Username sudah dipakai, coba yang lain.');
      if (b.peran === 'wakil' && String(b.kodeAkses || '').trim().toUpperCase() !== KODE) return err('Kode akses Wakil IV salah.');
      if (b.peran === 'pengawas' && String(b.kodeAkses || '').trim().toUpperCase() !== 'PENGAWAS') return err('Kode akses Pengawas salah.');
      const u = { id: uid('U'), nama: String(b.nama).trim(), hp: b.hp || '', unit: b.unit || '', username: un, password: b.password, peran: ['wakil', 'pengawas'].includes(b.peran) ? b.peran : 'pengguna' };
      d.users.push(u); return masuk(u);
    }
    if (b.action === 'login') {
      const u = d.users.find((x) => x.username === un && x.password && x.password === b.password);
      if (!u) return err('Username atau kata sandi salah.');
      if (b.mode === 'wakil' && u.peran !== 'wakil') return err('Akun ini bukan anggota Wakil IV. Silakan pilih mode Pengguna.');
      if (b.mode === 'pengawas' && u.peran !== 'pengawas') return err('Akun ini bukan akun Pengawas.');
      return masuk(u);
    }
    if (b.action === 'masukPengguna') {
      const nama = String(b.nama || '').trim(), dev = String(b.perangkat || '');
      if (nama.length < 3) return err('Tulis nama lengkap Anda.');
      if (!STATUS_PENGGUNA.some(([s]) => s === b.status)) return err('Pilih: Mahasiswa, Dosen, atau Pegawai.');
      let u = d.users.find((x) => x.peran === 'pengguna' && x.username === 'dev:' + dev);
      if (u) { u.nama = nama; u.unit = b.status; }
      else { u = { id: uid('U'), nama, hp: '', unit: b.status, username: 'dev:' + dev, password: '', peran: 'pengguna' }; d.users.push(u); }
      return masuk(u);
    }
    if (b.action === 'logout') { delete d.sesi[b.token]; save(KEY, d); return ok(true); }

    const me = d.users.find((u) => u.id === d.sesi[b.token]);
    if (!me) return err('Sesi berakhir, silakan masuk lagi.', 'AUTH');
    const now = new Date().toISOString();
    const isWakil = me.peran === 'wakil', isAwas = me.peran === 'pengawas', isStaf = isWakil || isAwas;
    const catat = (it, oleh, t) => { it.riwayat = JSON.stringify([...riwayatDari(it), { w: now, o: oleh, t }]); };

    switch (b.action) {
      case 'kirimKerusakan': {
        const g = golongkan(b.barang, b.deskripsi), kat = g.kategori;
        const r = { id: uid('K'), waktu: now, pelaporId: me.id, pelaporNama: me.nama, pelaporHp: me.hp, unit: me.unit, barang: b.barang, deskripsi: b.deskripsi || '', lokasi: b.lokasi, dasar: g.dasar, tenggat: new Date(Date.now() + BATAS[kat] * 36e5).toISOString(), kategori: kat, kategoriOtomatis: kat, status: 'Baru', fotoUrl: b.foto ? 'data:image/jpeg;base64,' + b.foto : '', catatan: '', diupdate: now, petugas: '' };
        catat(r, me.nama, 'Laporan masuk, digolongkan ' + KAT[kat].label);
        d.kerusakan.unshift(r); simpan(); return ok(r);
      }
      case 'kirimPinjam': {
        const r = { id: uid('P'), waktu: now, pemohonId: me.id, nama: b.nama, hp: b.hp, unit: b.unit, aset: b.aset, jumlah: Number(b.jumlah) || 1, keperluan: b.keperluan, tglPinjam: b.tglPinjam, tglKembali: b.tglKembali, status: 'Menunggu', catatan: '', diupdate: now, petugas: '' };
        d.peminjaman.unshift(r); simpan(); return ok(r);
      }
      case 'kirimSpanduk': {
        const r = { id: uid('S'), waktu: now, pemohonId: me.id, nama: b.nama, hp: b.hp, unit: b.unit, judul: b.judul, ukuran: b.ukuran, posisi: b.posisi, tglPasang: b.tglPasang, tglLepas: b.tglLepas, fotoUrl: b.foto ? 'data:image/jpeg;base64,' + b.foto : '', status: 'Menunggu', catatan: '', diupdate: now, petugas: '' };
        d.spanduk.unshift(r); simpan(); return ok(r);
      }
      case 'milikSaya':
        return ok({ kerusakan: d.kerusakan.filter((x) => x.pelaporId === me.id), peminjaman: d.peminjaman.filter((x) => x.pemohonId === me.id), spanduk: d.spanduk.filter((x) => x.pemohonId === me.id) });
      case 'cekVersi':
        if (!isStaf) return err('Khusus anggota Wakil IV dan Pengawas.');
        return ok({ versi: d.versi });
      case 'semuaData':
        if (!isStaf) return err('Khusus anggota Wakil IV dan Pengawas.');
        return ok({ versi: d.versi, kerusakan: d.kerusakan, peminjaman: d.peminjaman, spanduk: d.spanduk });
      case 'perbarui': {
        if (!isWakil) return err('Khusus anggota Wakil IV.');
        const it = (d[b.jenis] || []).find((x) => x.id === b.id);
        if (!it) return err('Data tidak ditemukan.');
        if (b.jenis === 'kerusakan') {
          if (KAT[b.kategori] && b.kategori !== it.kategori) {
            it.tenggat = new Date(tenggatMs(it) + (BATAS[b.kategori] - BATAS[it.kategori]) * 36e5).toISOString();
            catat(it, me.nama, `Golongan diubah: ${KAT[it.kategori].label} → ${KAT[b.kategori].label}`); it.kategori = b.kategori;
          }
          if (b.status !== it.status) { catat(it, me.nama, `Status: ${it.status} → ${b.status}`); it.selesaiPada = b.status === 'Selesai' ? now : ''; }
          if (b.alasan !== undefined && b.alasan !== (it.alasan || '')) { it.alasan = b.alasan; it.alasanPada = b.alasan ? now : ''; catat(it, me.nama, 'Alasan: ' + b.alasan); }
        }
        if (STATUS[b.jenis].includes(b.status)) it.status = b.status;
        it.catatan = String(b.catatan || '');
        it.diupdate = now; it.petugas = me.nama;
        simpan(); return ok(it);
      }
      case 'tegur': {
        if (!isAwas) return err('Khusus Pengawas.');
        const it = d.kerusakan.find((x) => x.id === b.id);
        if (!it || !lewat(it)) return err('Laporan ini belum lewat batas waktu atau sudah selesai.');
        it.teguran = b.pesan; it.teguranPada = now; catat(it, me.nama + ' (Pengawas)', 'Teguran: ' + b.pesan);
        simpan(); return ok(it);
      }
    }
    return err('Aksi tidak dikenal.');
  }
  return { call, reset: () => localStorage.removeItem(KEY) };
})();

/* ================================================================= API */
let S = load(SESI) || {}; // { token, user, mode }

async function api(action, data = {}) {
  const body = Object.assign({ action, token: S.token || '' }, data);
  let j;
  if (DEMO) {
    try { j = await Demo.call(body); } catch (e) { j = { ok: false, error: e.message }; }
  } else {
    let res;
    try {
      res = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' });
    } catch (e) { throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'); }
    try { j = await res.json(); } catch (e) { throw new Error('Server memberi jawaban tidak dikenal. Pastikan URL Web App benar dan aksesnya "Anyone".'); }
  }
  if (!j || !j.ok) {
    if (j && j.code === 'AUTH' && action !== 'login') logout(true);
    throw new Error((j && j.error) || 'Terjadi kesalahan, coba lagi.');
  }
  return j.data;
}

const riwayatDari = (x) => { try { return JSON.parse(x.riwayat || '[]'); } catch (e) { return []; } };

/* =============================================================== STATE */
const st = {
  view: null,
  auth: { tab: 'masuk', role: 'pengguna', vals: {} },
  data: { kerusakan: [], peminjaman: [], spanduk: [] }, // panel Wakil IV
  my: { kerusakan: [], peminjaman: [], spanduk: [] },   // milik pengguna
  myLoaded: false, loaded: false, versi: null, online: true, lastSync: null, dirty: false,
  tab: 'kerusakan',
  filter: { kerusakan: 'aktif', peminjaman: 'menunggu', spanduk: 'menunggu' },
  rFilter: 'semua', aFilter: 'lewat',
  awas: AWAS,
  form: {}, edit: {}, lastResult: null,
  unseen: new Set(),
  qr: null
};
const tagJenis = (arr, j) => (arr || []).map((x) => Object.assign(x, { _jenis: j }));
const home = () => ({ wakil: 'panel', pengawas: 'awas' }[S.mode] || 'beranda');
const staf = () => S.mode === 'wakil' || S.mode === 'pengawas';
const allMine = () => ['kerusakan', 'peminjaman', 'spanduk'].flatMap((k) => st.my[k]).sort((a, b) => toDate(b.waktu) - toDate(a.waktu));

/* ============================================================ ROUTER */
const ROUTES = {
  pengguna: ['beranda', 'lapor', 'pinjam', 'spanduk', 'riwayat', 'profil', 'sukses'],
  wakil: ['panel', 'profil'],
  pengawas: ['awas', 'profil']
};
function go(v) { if (location.hash.slice(1) !== v) location.hash = v; else render(); }
window.addEventListener('hashchange', render);

let animT = null;
function animMasuk() { app.classList.remove('masuk'); void app.offsetWidth; app.classList.add('masuk'); clearTimeout(animT); animT = setTimeout(() => app.classList.remove('masuk'), 900); }
function render() {
  closeSheet(true);
  if (!S.token) { const b = st.view !== 'auth'; st.view = 'auth'; vAuth(); if (b) animMasuk(); return; }
  const allowed = ROUTES[S.mode] || ROUTES.pengguna;
  let v = location.hash.slice(1);
  if (!allowed.includes(v)) v = allowed[0];
  const changed = st.view !== v;
  st.view = v;
  ({ beranda: vBeranda, lapor: vLapor, pinjam: vPinjam, spanduk: vSpanduk, riwayat: vRiwayat, profil: vProfil, sukses: vSukses, panel: vPanel, awas: vAwas })[v]();
  if (changed) { window.scrollTo(0, 0); animMasuk(); }
}

/* ======================================================= KOMPONEN UI */
const topbar = (title, backTo, right = '') => `
  <div class="topbar">
    <button class="icon-btn" data-act="go" data-v="${backTo || home()}" aria-label="Kembali">${ic('back')}</button>
    <h2>${title}</h2><span style="margin-left:auto">${right}</span>
  </div>`;
const field = (label, inner, { hint = '', opt = false } = {}) => `
  <div class="field"><label>${label}${opt ? ' <span class="opt">(opsional)</span>' : ''}</label>${inner}${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
const datalist = (id, items) => `<datalist id="${id}">${(items || []).map((x) => `<option value="${esc(x)}">`).join('')}</datalist>`;
const options = (items, sel) => (items || []).map((x) => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
const empty = (icon, text) => `<div class="empty">${ic(icon)}${text}</div>`;

function navUser(on) {
  const items = [['beranda', 'home', 'Beranda'], ['riwayat', 'list', 'Riwayat'], ['profil', 'user', 'Profil']];
  return `<nav class="nav">${items.map(([v, i, l]) => `<button class="${on === v ? 'on' : ''}" data-act="go" data-v="${v}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
}
function navAwas(on) {
  const n = st.data.kerusakan.filter(tanpaAlasan).length;
  return `<nav class="nav">
    <button class="${on === 'awas' ? 'on' : ''}" data-act="go" data-v="awas">${ic('shield')}<span>Pengawasan</span>${n ? `<span class="count">${n}</span>` : ''}</button>
    <button class="${on === 'profil' ? 'on' : ''}" data-act="go" data-v="profil">${ic('user')}<span>Profil</span></button>
  </nav>`;
}
function navWakil(on) {
  const n = st.unseen.size;
  return `<nav class="nav">
    <button class="${on === 'panel' ? 'on' : ''}" data-act="go" data-v="panel">${ic('list')}<span>Laporan</span>${n ? `<span class="count">${n}</span>` : ''}</button>
    <button class="${on === 'profil' ? 'on' : ''}" data-act="go" data-v="profil">${ic('user')}<span>Profil</span></button>
  </nav>`;
}

function fotoTag(x, cls = '') {
  if (!x.fotoUrl) return '';
  const alt = x.fotoId ? `https://lh3.googleusercontent.com/d/${esc(x.fotoId)}=w1000` : '';
  return `<img class="${cls}" src="${esc(x.fotoUrl)}" data-alt="${alt}" alt="Foto" loading="lazy" onerror="if(this.dataset.alt&&this.src!==this.dataset.alt){this.src=this.dataset.alt}else{this.remove()}">`;
}

function itemCard(x, wakil = false) {
  const j = x._jenis;
  let title, mIcon, mText, bar = 'bar-gray';
  const badges = [];
  if (j === 'kerusakan') {
    const k = KAT[x.kategori] || KAT.SEGERA;
    title = x.barang; mIcon = 'pin'; mText = x.lokasi;
    badges.push(`<span class="badge ${k.cls}">${k.label}</span>`);
    bar = x.status === 'Selesai' ? 'bar-gray' : 'bar-' + k.cls;
  } else if (j === 'peminjaman') {
    title = x.aset + (Number(x.jumlah) > 1 ? ' × ' + x.jumlah : ''); mIcon = 'cal';
    mText = x.tglPinjam === x.tglKembali ? fmtTgl(x.tglPinjam) : `${fmtTgl(x.tglPinjam)} – ${fmtTgl(x.tglKembali)}`;
    bar = x.status === 'Menunggu' ? 'bar-amber' : x.status === 'Disetujui' ? 'bar-green' : 'bar-gray';
  } else {
    title = x.judul; mIcon = 'pin'; mText = `${x.posisi} · ${fmtTgl(x.tglPasang)}`;
    bar = x.status === 'Menunggu' ? 'bar-amber' : ['Disetujui', 'Terpasang'].includes(x.status) ? 'bar-green' : 'bar-gray';
  }
  badges.push(`<span class="badge ${STATUS_CLS[x.status] || 'gray'}">${esc(x.status)}</span>`);
  if (wakil && j === 'kerusakan') {
    badges.push(badgeBatas(x));
    if (ditegur(x)) badges.push('<span class="badge late">Ditegur pengawas</span>');
    if (lewat(x)) { bar = 'bar-red'; if (S.mode === 'pengawas') badges.push(`<span class="badge ${x.alasan ? 'blue' : 'red'}">${x.alasan ? 'Ada alasan' : 'Belum ada alasan'}</span>`); }
  }
  if (wakil && st.unseen.has(x.id)) badges.unshift('<span class="badge new">BARU</span>');
  const thumb = `<div class="thumb t-${j === 'kerusakan' ? (KAT[x.kategori] || KAT.SEGERA).cls : j === 'spanduk' ? 'gold' : 'green'}">${x.fotoUrl ? fotoTag(x) : ''}${ic(JENIS[j].icon)}</div>`;
  const who = wakil ? `<div class="meta">${ic('user')} ${esc(x.pelaporNama || x.nama)}${x.unit ? ' · ' + esc(x.unit) : ''}</div>` : '';
  return `<div class="item ${bar}" role="button" tabindex="0" data-act="detail" data-j="${j}" data-id="${esc(x.id)}">
    ${thumb}
    <div class="item-body">
      <h5>${esc(title)}</h5>
      <div class="meta">${ic(mIcon)} ${esc(mText)}</div>
      ${who}
      <div class="meta">${ic('clock')} ${ago(x.waktu)}${wakil ? '' : ' · ' + JENIS[j].label}</div>
      <div class="badges">${badges.join('')}</div>
      ${wakil && j === 'kerusakan' ? garisBatas(x) : ''}
    </div>
  </div>`;
}

// Hanya muncul di HP yang pernah membuka link khusus pengawas. Orang lain tidak melihatnya.
const hpPengawas = () => { try { return !AWAS && localStorage.getItem('lw4_awas') === '1'; } catch (e) { return false; } };
const IKON = AWAS ? 'pengawas-192.png' : 'icons/icon-192.png';
const NAMA_APP = AWAS ? 'Pengawas Wakil IV' : 'aplikasi';
function installBanner() {
  if (isStandalone()) return '';
  const android = /android/i.test(navigator.userAgent);
  const apk = !AWAS && CFG.APK_URL && android ? `<a class="btn btn-ghost btn-sm" href="${esc(CFG.APK_URL)}" download>${ic('download')} APK</a>` : '';
  if (deferredPrompt) {
    return `<div class="install-banner"><img src="${IKON}" alt=""><div><b>Pasang ${NAMA_APP} di HP</b>Satu ketukan, langsung muncul di layar HP.${AWAS ? '' : ' Lain kali lapor lebih cepat.'}</div><div class="ib-btns"><button class="btn btn-gold btn-sm" data-act="install">Pasang</button>${apk}</div></div>`;
  }
  if (apk) {
    return `<div class="install-banner"><img src="${IKON}" alt=""><div><b>Unduh aplikasi Android</b>Pasang file APK LAPOR WAKIL IV di HP Anda.</div><div class="ib-btns">${apk.replace('btn-ghost', 'btn-gold')}</div></div>`;
  }
  if (isIOS()) {
    return `<div class="install-banner"><img src="${IKON}" alt=""><div><b>Pasang di iPhone</b>Ketuk tombol <b style="display:inline">Bagikan</b> di Safari, lalu pilih <b style="display:inline">Tambah ke Layar Utama</b>.</div></div>`;
  }
  if (AWAS && android) {
    return `<div class="install-banner"><img src="${IKON}" alt=""><div><b>Pasang aplikasi Pengawas</b>Buka halaman ini di Chrome, ketuk titik tiga di kanan atas, lalu <b style="display:inline">Tambahkan ke layar utama</b>. Kalau aplikasi Lapor Wakil IV biasa sudah terpasang, hapus dulu, lalu muat ulang halaman ini.</div></div>`;
  }
  return '';
}
function perbaruiInstall() { document.querySelectorAll('#install-slot').forEach((el) => { el.innerHTML = installBanner(); }); }

/* ================================================================ AUTH */
function formPengguna(v) {
  return `
    ${field('Nama lengkap', `<input class="input" name="nama" value="${esc(v.nama)}" autocomplete="name" maxlength="100" placeholder="Contoh: Ahmad Fauzi">`)}
    <div class="field"><label>Saya adalah</label>
      <div class="status-pick">${STATUS_PENGGUNA.map(([s, icon]) => `
        <label class="sp ${v.status === s ? 'on' : ''}"><input type="radio" name="status" value="${s}" ${v.status === s ? 'checked' : ''}><span class="spi">${ic(icon)}</span><b>${s}</b></label>`).join('')}
      </div>
    </div>
    <button class="btn btn-primary" type="submit">${st.qr ? ic('send') + ' Masuk &amp; Lapor Sekarang' : 'Masuk'}</button>`;
}
function vAuthAwas() {
  const v = st.auth.vals, reg = st.auth.tab === 'daftar';
  app.innerHTML = `
  <div class="auth">
    <div class="auth-brand">
      <img src="icons/logo-kampus.png" alt="Logo STAI As-Sunnah">
      <h1>PENGAWAS</h1>
      <p>Pemantauan perbaikan aset · STAI As-Sunnah</p>
    </div>
    <div class="seg">
      <button type="button" class="${!reg ? 'on' : ''}" data-act="auth-tab" data-v="masuk">Masuk</button>
      <button type="button" class="${reg ? 'on' : ''}" data-act="auth-tab" data-v="daftar">Daftar</button>
    </div>
    <form id="f-auth" class="card" novalidate autocomplete="on">
      ${reg ? `
        ${field('Nama lengkap', `<input class="input" name="nama" value="${esc(v.nama)}" autocomplete="name" maxlength="100">`)}
        ${field('Jabatan', `<select class="input" name="unit">${options(['Ketua Wakil IV', 'Mudir STAI As-Sunnah'], v.unit)}</select>`)}` : ''}
      ${field('Username', `<input class="input" name="username" value="${esc(v.username)}" autocomplete="username" autocapitalize="none" placeholder="contoh: mudir">`)}
      ${field('Kata sandi', `<input class="input" type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? 'Minimal 6 karakter' : 'Kata sandi Anda'}">`)}
      ${reg ? field('Kode akses Pengawas', `<input class="input" name="kodeAkses" value="${esc(v.kodeAkses)}" inputmode="numeric" autocomplete="off">`, { hint: 'Kode ini berbeda dari kode akses tim Wakil IV.' }) : ''}
      <button class="btn btn-primary" type="submit">${reg ? 'Buat akun Pengawas' : 'Masuk sebagai Pengawas'}</button>
    </form>
    <div id="install-slot">${installBanner()}</div>
    <p class="foot">${isStandalone() ? '' : '<button class="link-btn" data-act="keluar-awas">Bukan pengawas? Buka halaman biasa</button><br>'}v${VERSI_APP}</p>
  </div>`;
}
function vAuth() {
  if (st.awas && !st.qr) return vAuthAwas();
  const a = st.auth, v = a.vals, qr = !!st.qr, W = !qr && a.role === 'wakil', reg = W && a.tab === 'daftar';
  const lok = qr && st.qr.lokasi;
  const role = (k, icon, t, d, extra = '') => `
    <button type="button" class="role ${extra} ${a.role === k ? 'on' : ''}" data-act="role" data-v="${k}">
      <span class="ri">${ic(icon)}</span><b>${t}</b><small>${d}</small>
    </button>`;
  app.innerHTML = `
  <div class="auth">
    <div class="auth-brand ${qr ? 'compact' : ''}">
      <img src="icons/logo-kampus.png" alt="Logo STAI As-Sunnah">
      <h1>LAPOR WAKIL IV</h1>
      <p>Layanan Sarana &amp; Prasarana · STAI As-Sunnah</p>
    </div>
    ${qr ? `<div class="qr-banner">${ic('wrench')}<div><b>Lapor kerusakan${lok ? ' di ' + esc(lok) : ''}</b><small>Tulis nama, pilih status, lalu langsung lapor. Tanpa daftar, tanpa kata sandi.</small></div></div>` : `
    <div class="roles">
      ${role('pengguna', 'user', 'Pengguna', 'Cukup nama &amp; status')}
      ${role('wakil', 'shield', 'Anggota Wakil IV', 'Pantau &amp; tindak lanjuti laporan', 'gold')}
    </div>`}
    ${W ? `<div class="seg">
      <button type="button" class="${!reg ? 'on' : ''}" data-act="auth-tab" data-v="masuk">Masuk</button>
      <button type="button" class="${reg ? 'on' : ''}" data-act="auth-tab" data-v="daftar">Daftar</button>
    </div>` : ''}
    <form id="f-auth" class="card" novalidate autocomplete="on">
      ${!W ? formPengguna(v) : `
        ${reg ? `
          ${field('Nama lengkap', `<input class="input" name="nama" value="${esc(v.nama)}" autocomplete="name" placeholder="Nama sesuai identitas kampus">`)}
          ${field('Unit / bagian', `<select class="input" name="unit">${options(['Wakil IV', ...CFG.UNIT], v.unit)}</select>`)}
          ${field('No. WhatsApp', `<input class="input" name="hp" value="${esc(v.hp)}" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx">`)}
        ` : ''}
        ${field('Username', `<input class="input" name="username" value="${esc(v.username)}" autocomplete="username" autocapitalize="none" placeholder="contoh: ahmad.fauzi">`)}
        ${field('Kata sandi', `<input class="input" type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? 'Minimal 6 karakter' : 'Kata sandi Anda'}">`)}
        ${reg ? field('Email Google (Gmail)', `<input class="input" type="email" name="email" value="${esc(v.email)}" autocomplete="email" autocapitalize="none" placeholder="nama@gmail.com">`, { hint: 'Spreadsheet laporan otomatis dibagikan ke email ini.' }) : ''}
        ${reg ? field('Kode akses Wakil IV', `<input class="input" name="kodeAkses" value="${esc(v.kodeAkses)}" inputmode="text" autocapitalize="characters" placeholder="Diberikan oleh pimpinan Wakil IV">`, { hint: 'Hanya anggota tim Wakil IV yang memiliki kode ini.' }) : ''}
        <button class="btn btn-gold" type="submit">${reg ? 'Buat akun' : 'Masuk'} sebagai Anggota Wakil IV</button>
      `}
    </form>
    ${!qr && hpPengawas() ? `<a class="btn btn-ghost" style="margin-top:12px;text-decoration:none" href="pengawas.html">${ic('shield')} Masuk sebagai Pengawas</a>` : ''}
    <div id="install-slot">${installBanner()}</div>
    ${DEMO ? `<div class="demo-note">${ic('info')}<div><b>Mode demo</b> — data hanya tersimpan di perangkat ini sampai aplikasi dihubungkan ke Google Sheets. Akun Wakil IV contoh: <b>wakil4 / demo123</b>, kode akses saat daftar: <b>WAKIL4</b>.</div></div>` : ''}
    <p class="foot">Wakil IV · STAI As-Sunnah · v${VERSI_APP}</p>
  </div>`;
}
function keepAuthVals() {
  const f = document.getElementById('f-auth');
  if (f) Object.assign(st.auth.vals, Object.fromEntries([...new FormData(f)].filter(([k]) => k !== 'password')));
}
async function submitAuth(form, btn) {
  const f = Object.fromEntries(new FormData(form));
  const role = st.qr ? 'pengguna' : st.awas ? 'pengawas' : st.auth.role, reg = role !== 'pengguna' && st.auth.tab === 'daftar';
  try {
    if (role === 'pengguna') {
      const nama = String(f.nama || '').trim();
      if (nama.length < 3) throw new Error('Tulis nama lengkap Anda.');
      if (!STATUS_PENGGUNA.some(([s]) => s === f.status)) throw new Error('Pilih: Mahasiswa, Dosen, atau Pegawai.');
      return await withBtn(btn, 'Masuk…', async () => {
        const r = await api('masukPengguna', { nama, status: f.status, perangkat: idPerangkat() });
        S = { token: r.token, user: r.user, mode: 'pengguna' };
        save(SESI, S); st.auth.vals = {}; resetData();
        toast(`Ahlan wa sahlan, ${firstName(r.user.nama)}!`, 'ok');
        if (!bukaLaporDariQR()) go(home());
        startPolling();
      });
    }
    if (reg) {
      if (!f.nama?.trim()) throw new Error('Nama lengkap wajib diisi.');
      if (!/^[a-z0-9._-]{3,30}$/i.test(f.username || '')) throw new Error('Username 3–30 karakter: huruf, angka, titik, atau garis bawah.');
      if ((f.password || '').length < 6) throw new Error('Kata sandi minimal 6 karakter.');
      if (role === 'wakil' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email || '')) throw new Error('Isi email Google (Gmail) yang valid.');
      if (role === 'wakil' && !f.kodeAkses?.trim()) throw new Error('Kode akses Wakil IV wajib diisi.');
      if (role === 'pengawas' && !f.kodeAkses?.trim()) throw new Error('Kode akses Pengawas wajib diisi.');
    } else if (!f.username || !f.password) throw new Error('Isi username dan kata sandi.');
    await withBtn(btn, reg ? 'Membuat akun…' : 'Masuk…', async () => {
      const r = await api(reg ? 'register' : 'login', reg ? Object.assign({}, f, { peran: role }) : { username: f.username, password: f.password, mode: role });
      S = { token: r.token, user: r.user, mode: role };
      save(SESI, S);
      st.auth.vals = {};
      resetData();
      toast(`Ahlan wa sahlan, ${firstName(r.user.nama)}!`, 'ok');
      go(home());
      startPolling();
    });
  } catch (e) { toast(e.message, 'red'); }
}
async function logout(silent) {
  if (!silent && S.token) {
    await hapusPush();
    try { await api('logout'); } catch (e) { /* abaikan */ }
  }
  try { (await caches.open('lw4-cfg')).delete(CFG_URL()); } catch (e) { /* abaikan */ }
  S = {}; localStorage.removeItem(SESI);
  stopPolling(); resetData();
  if (silent) toast('Sesi Anda berakhir. Silakan masuk lagi.', 'red');
  history.replaceState(null, '', location.pathname);
  render();
}
function resetData() {
  st.data = { kerusakan: [], peminjaman: [], spanduk: [] }; st.my = { kerusakan: [], peminjaman: [], spanduk: [] };
  st.loaded = false; st.myLoaded = false; st.versi = null; st.unseen.clear(); st.form = {};
}

/* ============================================================ PENGGUNA */
function vBeranda() {
  const u = S.user, recent = allMine().slice(0, 3);
  app.innerHTML = `
  <header class="hero">
    <div class="hero-top">
      <div class="brand"><img src="icons/icon-192.png" alt=""><div><b>LAPOR WAKIL IV</b><small>STAI As-Sunnah</small></div></div>
      <button class="icon-btn" data-act="go" data-v="profil" aria-label="Profil">${ic('user')}</button>
    </div>
    <h1>Assalamu'alaikum, ${esc(firstName(u.nama))}</h1>
    <p>${hariIni()} · Ada yang bisa kami bantu?</p>
  </header>
  <main class="page lift">
    <button class="feature primary" data-act="go" data-v="lapor">
      <span class="fi">${ic('wrench')}</span>
      <span><span class="tag-prio">PRIORITAS · RESPON CEPAT</span><span class="ft">Lapor Kerusakan Aset</span><span class="fd">Foto, lokasi, kirim. Tim Wakil IV langsung menerima notifikasi.</span></span>
      ${ic('chev', 'chev')}
    </button>
    <div class="grid2">
      <button class="feature tile" data-act="go" data-v="pinjam"><span class="fi">${ic('box')}</span><span><span class="ft">Pinjam Aset</span><span class="fd">Proyektor, sound, kursi, tenda, dan lainnya</span></span></button>
      <button class="feature tile gold" data-act="go" data-v="spanduk"><span class="fi">${ic('banner')}</span><span><span class="ft">Pasang Spanduk</span><span class="fd">Ajukan izin &amp; posisi pemasangan</span></span></button>
    </div>
    <div id="install-slot">${installBanner()}</div>
    <div class="sec-title"><h4>Pengajuan terakhir</h4>${recent.length ? '<button class="link-btn" data-act="go" data-v="riwayat">Lihat semua</button>' : ''}</div>
    <div class="list" id="my-list">${myListHtml(recent)}</div>
  </main>
  ${navUser('beranda')}`;
}
function myListHtml(items) {
  if (!st.myLoaded) return kerangka();
  return items.length ? items.map((x) => itemCard(x)).join('') : empty('list', 'Belum ada pengajuan.<br>Laporan dan pengajuan Anda akan muncul di sini.');
}
function refreshMyList() {
  const el = document.getElementById('my-list'); if (!el) return;
  if (st.view === 'beranda') el.innerHTML = myListHtml(allMine().slice(0, 3));
  if (st.view === 'riwayat') el.innerHTML = myListHtml(riwayatItems());
}

/* ---- Lapor kerusakan ---- */
function vLapor() {
  const f = st.form.lapor || (st.form.lapor = { barang: '', deskripsi: '', lokasi: '', foto: '', prev: '' });
  app.innerHTML = `
  ${topbar('Lapor Kerusakan', 'beranda')}
  <main class="page nonav">
    <form id="f-lapor" novalidate>
      <div class="card">
        <p class="card-title">1 · Foto kerusakan</p>
        <div class="photo-box static" id="photo-lapor">${photoInner(f.prev, 'Belum ada foto', 'Ambil foto langsung, atau pilih foto yang sudah ada di galeri', true)}</div>
        <div class="photo-btns">
          <label class="btn btn-ghost">${ic('camera')} Ambil foto<input type="file" accept="image/*" capture="environment" data-photo="lapor" aria-label="Ambil foto dengan kamera" hidden></label>
          <label class="btn btn-ghost">${ic('image')} Pilih dari galeri<input type="file" accept="image/*" data-photo="lapor" aria-label="Pilih foto dari galeri" hidden></label>
        </div>
      </div>
      <div class="card">
        <p class="card-title">2 · Detail kerusakan</p>
        ${field('Apa yang rusak?', `<input class="input" name="barang" value="${esc(f.barang)}" maxlength="120" placeholder="Contoh: AC mati, kabel terkelupas, kaca pecah">`)}
        ${field('Keterangan tambahan', `<textarea class="input" name="deskripsi" maxlength="600" placeholder="Jelaskan singkat kondisinya">${esc(f.deskripsi)}</textarea>`, { opt: true })}
        ${field('Lokasi', `<input class="input" name="lokasi" list="dl-lokasi" value="${esc(f.lokasi)}" maxlength="150" placeholder="Pilih atau ketik lokasi">`, { hint: 'Tambahkan ruang/lantai bila perlu, misal: Gedung Kuliah Utama · Ruang 2.3' })}
      </div>
      <div class="auto-cls">${ic('info')}<div style="font-size:13px;line-height:1.45">Cukup tulis kerusakannya dengan jelas. Tingkat kerusakan ditentukan otomatis oleh aplikasi.</div></div>
      <div class="sticky-cta"><button class="btn btn-primary" type="submit">${ic('send')} Kirim Laporan</button></div>
    </form>
  </main>
  ${datalist('dl-lokasi', CFG.LOKASI)}`;
}
function photoInner(prev, title, sub, statis) {
  return prev
    ? `<img src="${prev}" alt="Pratinjau foto">${statis ? '' : '<span class="change">Ganti foto</span>'}`
    : `<div>${ic('camera')}<b>${title}</b><small>${sub}</small></div>`;
}
async function submitLapor(form, btn) {
  const f = st.form.lapor;
  try {
    if (!f.foto) throw new Error('Tambahkan foto kerusakan terlebih dahulu.');
    if (!f.barang.trim()) throw new Error('Isi apa yang rusak.');
    if (!f.lokasi.trim()) throw new Error('Isi lokasi kerusakan.');
    await withBtn(btn, 'Mengirim laporan…', async () => {
      const r = await api('kirimKerusakan', { barang: f.barang.trim(), deskripsi: f.deskripsi.trim(), lokasi: f.lokasi.trim(), foto: f.foto });
      st.lastResult = { jenis: 'kerusakan', item: r };
      st.form.lapor = null;
      refreshMine(false);
      go('sukses');
    });
  } catch (e) { toast(e.message, 'red'); }
}

/* ---- Pinjam aset ---- */
function vPinjam() {
  const u = S.user;
  const f = st.form.pinjam || (st.form.pinjam = { aset: '', jumlah: 1, nama: u.nama, unit: u.unit, hp: u.hp, keperluan: '', tglPinjam: today(1), tglKembali: today(1) });
  app.innerHTML = `
  ${topbar('Pinjam Aset', 'beranda')}
  <main class="page nonav">
    <form id="f-pinjam" novalidate>
      <div class="card">
        <p class="card-title">Aset yang dipinjam</p>
        <div class="row2" style="grid-template-columns:1fr 92px">
          ${field('Nama aset', `<input class="input" name="aset" list="dl-aset" value="${esc(f.aset)}" maxlength="100" placeholder="Pilih atau ketik">`)}
          ${field('Jumlah', `<input class="input" name="jumlah" type="number" min="1" max="999" inputmode="numeric" value="${esc(f.jumlah)}">`)}
        </div>
        ${field('Keperluan', `<textarea class="input" name="keperluan" maxlength="400" placeholder="Contoh: Kajian umum pekanan di aula">${esc(f.keperluan)}</textarea>`)}
      </div>
      <div class="card">
        <p class="card-title">Waktu peminjaman</p>
        <div class="row2">
          ${field('Tanggal pinjam', `<input class="input" type="date" name="tglPinjam" min="${today()}" value="${esc(f.tglPinjam)}">`)}
          ${field('Tanggal kembali', `<input class="input" type="date" name="tglKembali" min="${today()}" value="${esc(f.tglKembali)}">`)}
        </div>
      </div>
      <div class="card">
        <p class="card-title">Data peminjam</p>
        ${field('Nama peminjam', `<input class="input" name="nama" value="${esc(f.nama)}" maxlength="100">`)}
        ${field('Unit / lembaga', `<input class="input" name="unit" list="dl-unit" value="${esc(f.unit)}" maxlength="100">`)}
        ${field('No. WhatsApp', `<input class="input" name="hp" inputmode="tel" value="${esc(f.hp)}" maxlength="20">`)}
      </div>
      <div class="sticky-cta"><button class="btn btn-primary" type="submit">${ic('send')} Ajukan Peminjaman</button></div>
    </form>
  </main>
  ${datalist('dl-aset', CFG.ASET)}${datalist('dl-unit', CFG.UNIT)}`;
}
async function submitPinjam(form, btn) {
  const f = st.form.pinjam;
  try {
    if (!f.aset.trim()) throw new Error('Isi nama aset yang dipinjam.');
    if (!(Number(f.jumlah) >= 1)) throw new Error('Jumlah minimal 1.');
    if (!f.keperluan.trim()) throw new Error('Isi keperluan peminjaman.');
    if (!f.tglPinjam || !f.tglKembali) throw new Error('Isi tanggal pinjam dan kembali.');
    if (f.tglKembali < f.tglPinjam) throw new Error('Tanggal kembali tidak boleh sebelum tanggal pinjam.');
    if (!f.nama.trim()) throw new Error('Isi nama peminjam.');
    await withBtn(btn, 'Mengirim…', async () => {
      const r = await api('kirimPinjam', Object.assign({}, f, { jumlah: Number(f.jumlah) }));
      st.lastResult = { jenis: 'peminjaman', item: r };
      st.form.pinjam = null; refreshMine(false); go('sukses');
    });
  } catch (e) { toast(e.message, 'red'); }
}

/* ---- Pasang spanduk ---- */
function vSpanduk() {
  const u = S.user;
  const f = st.form.spanduk || (st.form.spanduk = { nama: u.nama, unit: u.unit, hp: u.hp, judul: '', ukuran: UKURAN_SPANDUK[1], posisi: '', tglPasang: today(1), tglLepas: today(8), foto: '', prev: '' });
  app.innerHTML = `
  ${topbar('Pasang Spanduk', 'beranda')}
  <main class="page nonav">
    <form id="f-spanduk" novalidate>
      <div class="card">
        <p class="card-title">Spanduk</p>
        ${field('Isi / judul spanduk', `<input class="input" name="judul" value="${esc(f.judul)}" maxlength="150" placeholder="Contoh: Seminar Nasional Ekonomi Syariah">`)}
        ${field('Ukuran', `<select class="input" name="ukuran">${options(UKURAN_SPANDUK, f.ukuran)}</select>`)}
        ${field('Posisi pemasangan', `<input class="input" name="posisi" list="dl-posisi" value="${esc(f.posisi)}" maxlength="150" placeholder="Pilih atau ketik lokasi">`)}
        ${field('Desain spanduk', `<label class="photo-box" id="photo-spanduk" style="min-height:120px">${photoInner(f.prev, 'Unggah desain', 'Gambar JPG/PNG')}<input type="file" accept="image/*" data-photo="spanduk" aria-label="Desain spanduk"></label>`, { opt: true })}
      </div>
      <div class="card">
        <p class="card-title">Masa pemasangan</p>
        <div class="row2">
          ${field('Tanggal pasang', `<input class="input" type="date" name="tglPasang" min="${today()}" value="${esc(f.tglPasang)}">`)}
          ${field('Tanggal dilepas', `<input class="input" type="date" name="tglLepas" min="${today()}" value="${esc(f.tglLepas)}">`)}
        </div>
      </div>
      <div class="card">
        <p class="card-title">Pengaju</p>
        ${field('Nama pengaju', `<input class="input" name="nama" value="${esc(f.nama)}" maxlength="100">`)}
        ${field('Unit / panitia', `<input class="input" name="unit" list="dl-unit" value="${esc(f.unit)}" maxlength="100">`)}
        ${field('No. WhatsApp', `<input class="input" name="hp" inputmode="tel" value="${esc(f.hp)}" maxlength="20">`)}
      </div>
      <div class="sticky-cta"><button class="btn btn-primary" type="submit">${ic('send')} Ajukan Pemasangan</button></div>
    </form>
  </main>
  ${datalist('dl-posisi', CFG.POSISI_SPANDUK)}${datalist('dl-unit', CFG.UNIT)}`;
}
async function submitSpanduk(form, btn) {
  const f = st.form.spanduk;
  try {
    if (!f.judul.trim()) throw new Error('Isi judul / isi spanduk.');
    if (!f.posisi.trim()) throw new Error('Isi posisi pemasangan.');
    if (!f.tglPasang || !f.tglLepas) throw new Error('Isi tanggal pasang dan dilepas.');
    if (f.tglLepas < f.tglPasang) throw new Error('Tanggal dilepas tidak boleh sebelum tanggal pasang.');
    if (!f.nama.trim()) throw new Error('Isi nama pengaju.');
    await withBtn(btn, 'Mengirim…', async () => {
      const data = Object.assign({}, f); delete data.prev;
      const r = await api('kirimSpanduk', data);
      st.lastResult = { jenis: 'spanduk', item: r };
      st.form.spanduk = null; refreshMine(false); go('sukses');
    });
  } catch (e) { toast(e.message, 'red'); }
}

/* ---- Sukses ---- */
function vSukses() {
  const r = st.lastResult;
  if (!r) return go('beranda');
  const x = r.item, j = r.jenis;
  let judul, pesan, rows;
  if (j === 'kerusakan') {
    const k = KAT[x.kategori];
    judul = 'Laporan terkirim';
    pesan = 'Tim Wakil IV sudah menerima notifikasi dan akan segera menindaklanjuti.';
    rows = [['Nomor laporan', esc(x.id)], ['Kerusakan', esc(x.barang)], ['Lokasi', esc(x.lokasi)], ['Golongan', `<span class="badge ${k.cls}">${k.label}</span>`]];
  } else if (j === 'peminjaman') {
    judul = 'Pengajuan terkirim';
    pesan = 'Pengajuan peminjaman Anda menunggu persetujuan Wakil IV. Statusnya bisa dipantau di Riwayat.';
    rows = [['Nomor', esc(x.id)], ['Aset', `${esc(x.aset)} × ${esc(x.jumlah)}`], ['Tanggal', `${fmtTgl(x.tglPinjam)} – ${fmtTgl(x.tglKembali)}`]];
  } else {
    judul = 'Pengajuan terkirim';
    pesan = 'Pengajuan pemasangan spanduk Anda menunggu persetujuan Wakil IV.';
    rows = [['Nomor', esc(x.id)], ['Spanduk', esc(x.judul)], ['Posisi', esc(x.posisi)], ['Masa pasang', `${fmtTgl(x.tglPasang)} – ${fmtTgl(x.tglLepas)}`]];
  }
  app.innerHTML = `
  ${topbar('Terkirim', 'beranda')}
  <main class="page nonav">
    <div class="success"><div class="big">${ic('check')}</div><h2>${judul}</h2><p>${pesan}</p></div>
    <div class="info">${rows.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <div class="btn-row">
      <button class="btn btn-ghost" data-act="go" data-v="riwayat">Lihat riwayat</button>
      <button class="btn btn-primary" data-act="go" data-v="beranda">Ke beranda</button>
    </div>
    <div id="install-slot">${installBanner()}</div>
  </main>`;
}

/* ---- Riwayat ---- */
function riwayatItems() { return st.rFilter === 'semua' ? allMine() : st.my[st.rFilter].slice().sort((a, b) => toDate(b.waktu) - toDate(a.waktu)); }
function vRiwayat() {
  const chips = [['semua', 'Semua'], ['kerusakan', 'Kerusakan'], ['peminjaman', 'Peminjaman'], ['spanduk', 'Spanduk']];
  app.innerHTML = `
  ${topbar('Riwayat Pengajuan', 'beranda', `<button class="icon-btn" data-act="refresh" aria-label="Muat ulang">${ic('refresh')}</button>`)}
  <main class="page">
    <div class="chips">${chips.map(([v, l]) => `<button class="chip ${st.rFilter === v ? 'on' : ''}" data-act="rchip" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="list" id="my-list">${myListHtml(riwayatItems())}</div>
  </main>
  ${navUser('riwayat')}`;
}

/* ---- Profil (dua mode) ---- */
function vProfil() {
  const u = S.user, W = S.mode === 'wakil', P = S.mode === 'pengawas';
  const perm = notifPerm();
  const permTxt = { granted: 'Aktif', denied: 'Diblokir', default: 'Belum aktif', unsupported: 'Tidak didukung' }[perm];
  app.innerHTML = `
  ${topbar('Profil', home())}
  <main class="page">
    <div class="card profile">
      <div class="avatar" style="${W ? '' : 'background:var(--g700)'}">${esc(initials(u.nama))}</div>
      <div style="min-width:0">
        <b style="font-size:17px;display:block">${esc(u.nama)}</b>
        <div class="meta">${/^(hp|dev):/.test(String(u.username || '')) ? esc(u.unit || 'Pengguna') : esc(u.unit || '-') + ' · @' + esc(u.username)}</div>
        <div class="badges"><span class="badge ${W || P ? 'gold' : 'green'}">${P ? 'Mode Pengawas' : W ? 'Mode Anggota Wakil IV' : 'Mode Pengguna'}</span></div>
      </div>
    </div>
    <div id="install-slot">${installBanner()}</div>
    <div class="sec-title"><h4>Pengaturan</h4></div>
    <div class="menu">
      <button data-act="notif">${ic('bell')} Notifikasi <small>${permTxt}</small></button>
      ${W ? `<button data-act="sheet">${ic('table')} Buka Spreadsheet Laporan</button>` : ''}
      ${W || P ? `<button data-act="aturan">${ic('list')} Daftar golongan &amp; batas waktu</button>` : ''}
      ${['wakil', 'pengawas'].includes(u.peran) ? `<button data-act="switch-mode">${ic('swap')} Beralih ke ${W || P ? 'Mode Pengguna' : u.peran === 'wakil' ? 'Mode Wakil IV' : 'Mode Pengawas'}</button>` : ''}
      ${hpPengawas() ? `<button data-act="ke-awas">${ic('shield')} Buka Mode Pengawas</button>` : ''}
      ${DEMO ? `<button data-act="reset-demo">${ic('trash')} Reset data demo</button>` : ''}
      <button class="danger" data-act="logout">${ic('logout')} Keluar</button>
    </div>
    <p class="foot">LAPOR WAKIL IV v${VERSI_APP} · ${DEMO ? 'Mode demo' : 'Terhubung ke server'}</p>
  </main>
  ${P ? navAwas('profil') : W ? navWakil('profil') : navUser('profil')}`;
}

/* ============================================================ WAKIL IV */
const FILTERS = {
  kerusakan: [['aktif', 'Belum selesai'], ['lewat', 'Lewat batas'], ['DARURAT', 'Darurat'], ['SEGERA', 'Segera'], ['DITUNDA', 'Ditunda'], ['Selesai', 'Selesai'], ['semua', 'Semua']],
  peminjaman: [['menunggu', 'Menunggu'], ['Disetujui', 'Disetujui'], ['Dikembalikan', 'Dikembalikan'], ['Ditolak', 'Ditolak'], ['semua', 'Semua']],
  spanduk: [['menunggu', 'Menunggu'], ['Disetujui', 'Disetujui'], ['Terpasang', 'Terpasang'], ['Dilepas', 'Dilepas'], ['Ditolak', 'Ditolak'], ['semua', 'Semua']]
};
function panelItems(tab, f) {
  let arr = st.data[tab].slice();
  if (tab === 'kerusakan') {
    if (f === 'aktif') arr = arr.filter((x) => x.status !== 'Selesai');
    else if (f === 'lewat') return arr.filter(lewat).sort((a, b) => tenggatMs(a) - tenggatMs(b));
    else if (KAT[f]) arr = arr.filter((x) => x.kategori === f && x.status !== 'Selesai');
    else if (f === 'Selesai') arr = arr.filter((x) => x.status === 'Selesai');
    return arr.sort((a, b) => (f === 'aktif' ? (KAT[a.kategori]?.rank ?? 1) - (KAT[b.kategori]?.rank ?? 1) : 0) || toDate(b.waktu) - toDate(a.waktu));
  }
  if (f === 'menunggu') arr = arr.filter((x) => x.status === 'Menunggu');
  else if (f !== 'semua') arr = arr.filter((x) => x.status === f);
  return arr.sort((a, b) => toDate(b.waktu) - toDate(a.waktu));
}
function liveText() {
  if (!st.loaded) return 'Menghubungkan…';
  if (!st.online) return 'Koneksi terputus · mencoba lagi';
  const d = st.lastSync;
  return `Langsung · diperbarui ${d ? pad(d.getHours()) + '.' + pad(d.getMinutes()) + '.' + pad(d.getSeconds()) : ''}`;
}
function updateLive() {
  const el = document.getElementById('live');
  if (el) { el.className = 'live' + (st.online ? '' : ' off'); el.innerHTML = '<i></i>' + liveText(); }
}
function vPanel() {
  const d = st.data;
  const aktif = d.kerusakan.filter((x) => x.status !== 'Selesai');
  const c = { DARURAT: 0, SEGERA: 0, DITUNDA: 0 };
  aktif.forEach((x) => { if (c[x.kategori] !== undefined) c[x.kategori]++; });
  const pW = d.peminjaman.filter((x) => x.status === 'Menunggu').length;
  const sW = d.spanduk.filter((x) => x.status === 'Menunggu').length;
  const counts = { kerusakan: aktif.length, peminjaman: pW, spanduk: sW };
  const stat = (k) => `<button class="stat ${KAT[k].cls}" data-act="filter" data-t="kerusakan" data-f="${k}"><small><i style="background:var(--${KAT[k].cls === 'green' ? 'g600' : KAT[k].cls})"></i>${KAT[k].short}</small><b>${c[k]}</b></button>`;
  const nLewat = aktif.filter(lewat).length, tegur = aktif.filter(ditegur);
  const list = panelItems(st.tab, st.filter[st.tab]);
  app.innerHTML = `
  <header class="hero">
    <div class="hero-top">
      <div class="brand"><img src="icons/icon-192.png" alt=""><div><b>PANEL WAKIL IV</b><small>${esc(S.user.nama)}</small></div></div>
      <div style="display:flex;gap:8px">
        <button class="icon-btn" data-act="refresh" aria-label="Muat ulang">${ic('refresh')}</button>
        <button class="icon-btn" data-act="notif" aria-label="Notifikasi">${ic('bell')}${notifPerm() !== 'granted' ? '<span class="dot"></span>' : ''}</button>
      </div>
    </div>
    <h1>Pusat Laporan Aset</h1>
    <p><span id="live" class="live ${st.online ? '' : 'off'}"><i></i>${liveText()}</span></p>
  </header>
  <main class="page lift">
    <div class="stats">${stat('DARURAT')}${stat('SEGERA')}${stat('DITUNDA')}</div>
    <div class="stats2">
      <button class="mini" data-act="filter" data-t="peminjaman" data-f="menunggu"><span class="fi">${ic('box')}</span><span><b>${pW}</b><small>Peminjaman menunggu</small></span></button>
      <button class="mini gold" data-act="filter" data-t="spanduk" data-f="menunggu"><span class="fi">${ic('banner')}</span><span><b>${sW}</b><small>Spanduk menunggu</small></span></button>
    </div>
    ${tegur.length ? `<div class="alert-bar" style="margin-top:12px" data-act="detail" data-j="kerusakan" data-id="${esc(tegur[0].id)}">${ic('alert')}<span style="flex:1">Teguran pengawas${tegur.length > 1 ? ` (${tegur.length})` : ''}: ${esc(tegur[0].barang)}. Ketuk untuk memberi alasan.</span>${ic('chev')}</div>` : ''}
    ${nLewat ? `<div class="alert-bar soft" style="margin-top:12px" data-act="filter" data-t="kerusakan" data-f="lewat">${ic('clock')}<span style="flex:1">${nLewat} laporan lewat batas waktu</span>${ic('chev')}</div>` : ''}
    ${c.DARURAT ? `<div class="alert-bar lembut" style="margin-top:10px" data-act="filter" data-t="kerusakan" data-f="DARURAT">${ic('alert')}<span style="flex:1">${c.DARURAT} laporan darurat belum selesai ditangani</span>${ic('chev')}</div>` : ''}
    ${notifPerm() === 'default' ? `<div class="demo-note" style="margin-top:12px">${ic('bell')}<div style="flex:1"><b>Aktifkan notifikasi</b> agar HP berbunyi saat ada laporan baru, walau aplikasi sedang ditutup.</div><button class="btn btn-gold btn-sm" data-act="notif">Aktifkan</button></div>` : ''}
    ${sheetLink()}
    <div class="tabs" id="tabs">
      ${Object.keys(JENIS).map((t) => `<button class="${st.tab === t ? 'on' : ''}" data-act="tab" data-v="${t}">${{ kerusakan: 'Kerusakan', peminjaman: 'Peminjaman', spanduk: 'Spanduk' }[t]}<span class="n">${counts[t]}</span></button>`).join('')}
    </div>
    <div class="chips">${FILTERS[st.tab].map(([v, l]) => `<button class="chip ${st.filter[st.tab] === v ? 'on' : ''}" data-act="chip" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="list">${!st.loaded ? kerangka() : list.length ? list.map((x) => itemCard(x, true)).join('') : empty('check', 'Tidak ada data pada filter ini.')}</div>
  </main>
  ${navWakil('panel')}`;
}

/* ============================================================ PENGAWAS */
const A_FILTER = [['lewat', 'Lewat batas'], ['jalan', 'Masih dalam batas'], ['selesai', 'Selesai'], ['semua', 'Semua']];
function awasItems(f) {
  const arr = st.data.kerusakan.slice();
  if (f === 'lewat') return arr.filter(lewat).sort((a, b) => (a.alasan ? 1 : 0) - (b.alasan ? 1 : 0) || tenggatMs(a) - tenggatMs(b));
  if (f === 'jalan') return arr.filter((x) => x.status !== 'Selesai' && !lewat(x)).sort((a, b) => tenggatMs(a) - tenggatMs(b));
  return (f === 'selesai' ? arr.filter((x) => x.status === 'Selesai') : arr).sort((a, b) => toDate(b.waktu) - toDate(a.waktu));
}
function vAwas() {
  const k = st.data.kerusakan, nL = awasItems('lewat').length, nJ = awasItems('jalan').length, sel = awasItems('selesai');
  const bisu = k.filter(tanpaAlasan).length, tepat = sel.filter(tepatWaktu).length;
  const list = awasItems(st.aFilter);
  const kosong = { lewat: 'Alhamdulillah, tidak ada laporan yang lewat batas waktu.', jalan: 'Tidak ada laporan yang sedang berjalan.', selesai: 'Belum ada laporan yang selesai.', semua: 'Belum ada laporan.' }[st.aFilter];
  const stat = (f, cls, warna, l, n) => `<button class="stat ${cls}" data-act="achip" data-v="${f}"><small><i style="background:${warna}"></i>${l}</small><b>${n}</b></button>`;
  const baris = Object.keys(KAT).map((g) => {
    const all = k.filter((x) => x.kategori === g), akt = all.filter((x) => x.status !== 'Selesai');
    return `<tr><td><span class="badge ${KAT[g].cls}">${KAT[g].short}</span></td><td>${teksBatas(g)}</td><td>${akt.length}</td><td class="${akt.some(lewat) ? 'bad' : ''}">${akt.filter(lewat).length}</td></tr>`;
  }).join('');
  app.innerHTML = `
  <header class="hero">
    <div class="hero-top">
      <div class="brand"><img src="${IKON}" alt=""><div><b>PENGAWAS</b><small>${esc(S.user.nama)} · ${esc(S.user.unit)}</small></div></div>
      <div style="display:flex;gap:8px">
        <button class="icon-btn" data-act="refresh" aria-label="Muat ulang">${ic('refresh')}</button>
        <button class="icon-btn" data-act="notif" aria-label="Notifikasi">${ic('bell')}${notifPerm() !== 'granted' ? '<span class="dot"></span>' : ''}</button>
      </div>
    </div>
    <h1>Pemantauan Perbaikan</h1>
    <p><span id="live" class="live ${st.online ? '' : 'off'}"><i></i>${liveText()}</span></p>
  </header>
  <main class="page lift">
    <div class="stats">${stat('lewat', 'red', 'var(--red)', 'Lewat batas', nL)}${stat('jalan', 'amber', 'var(--amber)', 'Berjalan', nJ)}${stat('selesai', 'green', 'var(--g600)', 'Selesai', sel.length)}</div>
    ${bisu ? `<div class="alert-bar" style="margin-top:12px" data-act="achip" data-v="lewat">${ic('alert')}<span style="flex:1">${bisu} laporan lewat batas tanpa alasan dari tim Wakil IV</span>${ic('chev')}</div>` : ''}
    ${notifPerm() === 'default' ? `<div class="demo-note" style="margin-top:12px">${ic('bell')}<div style="flex:1"><b>Aktifkan notifikasi</b> agar HP berbunyi saat ada laporan yang lewat batas waktu.</div><button class="btn btn-gold btn-sm" data-act="notif">Aktifkan</button></div>` : ''}
    <div class="card" style="margin-top:12px">
      <table class="tbl"><thead><tr><th>Golongan</th><th>Batas</th><th>Aktif</th><th>Lewat</th></tr></thead><tbody>${baris}</tbody></table>
      ${sel.length ? `<p class="hint" style="margin-top:10px">Selesai tepat waktu: <b>${tepat} dari ${sel.length}</b> laporan</p><div class="garis baik"><i style="width:${Math.round(tepat / sel.length * 100)}%"></i></div>` : ''}
    </div>
    <div class="chips" id="tabs" style="margin-top:18px">${A_FILTER.map(([v, l]) => `<button class="chip ${st.aFilter === v ? 'on' : ''}" data-act="achip" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="list">${!st.loaded ? kerangka() : list.length ? list.map((x) => itemCard(x, true)).join('') : empty('check', kosong)}</div>
  </main>
  ${navAwas('awas')}`;
}
const gambarPanel = () => (S.mode === 'pengawas' ? vAwas() : vPanel());
async function kirimTegur(btn) {
  const pesan = document.getElementById('teguran')?.value.trim();
  if (!pesan) return toast('Tulis isi teguran.', 'red');
  try {
    await withBtn(btn, 'Mengirim…', async () => {
      const r = await api('tegur', { id: st.edit.id, pesan });
      const i = st.data.kerusakan.findIndex((x) => x.id === r.id);
      if (i > -1) st.data.kerusakan[i] = Object.assign(r, { _jenis: 'kerusakan' });
      st.versi = null; toast('Teguran terkirim ke tim Wakil IV.', 'ok'); closeSheet();
    });
  } catch (e) { toast(e.message, 'red'); }
}
function bukaAturan() {
  const isi = { DARURAT: ATURAN_GOLONGAN.DARURAT, SEGERA: ATURAN_GOLONGAN.SEGERA, DITUNDA: ATURAN_GOLONGAN.RINGAN_JELAS.concat(ATURAN_GOLONGAN.RINGAN) };
  const arti = { DARURAT: 'Mengancam keselamatan orang atau bangunan', SEGERA: 'Mengganggu belajar, ibadah, kerja, atau kebutuhan harian', DITUNDA: 'Kerusakan tampilan, atau perabot yang masih ada penggantinya' };
  tampilSheet('Daftar golongan & batas waktu', Object.keys(KAT).map((k) => `<div class="card"><div class="badges" style="margin:0 0 8px"><span class="badge ${KAT[k].cls}">${KAT[k].label}</span><span class="badge gray">Batas ${teksBatas(k)}</span></div><b style="font-size:14px">${arti[k]}</b><p class="hint">Kata yang dikenali: ${esc(isi[k].join(', '))}</p></div>`).join('') + '<p class="hint" style="margin:12px 4px">Laporan dengan kata yang tidak dikenal masuk golongan Segera agar tetap dicek tim Wakil IV.</p>');
}
function tampilSheet(judul, isi) {
  sheetRoot.innerHTML = `<div class="overlay" data-act="close-sheet"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(judul)}"><div class="grab"></div><div class="sheet-head"><h3>${esc(judul)}</h3><button class="icon-btn" data-act="close-sheet" aria-label="Tutup">${ic('x')}</button></div>${isi}</div></div>`;
  document.body.style.overflow = 'hidden';
}

/* ======================================================= DETAIL (sheet) */
function openDetail(j, id) {
  const W = S.mode === 'wakil', P = S.mode === 'pengawas';
  const x = (W || P ? st.data : st.my)[j].find((i) => i.id === id);
  if (!x) return;
  if (st.unseen.delete(id) && (W || P)) st.dirty = true;
  st.edit = { jenis: j, id, kategori: x.kategori, status: x.status };
  const k = KAT[x.kategori];
  const row = (a, b, raw) => (b || b === 0) ? `<div><span>${a}</span><b>${raw ? b : esc(b)}</b></div>` : '';
  let title, rows;
  if (j === 'kerusakan') {
    title = x.barang;
    rows = row('Golongan', `<span class="badge ${k.cls}">${k.label}</span>`, true) + row('Status', `<span class="badge ${STATUS_CLS[x.status]}">${esc(x.status)}</span>`, true) +
      (W || P ? row('Batas waktu', `${fmtWaktu(tenggatMs(x))} ${badgeBatas(x)}`, true) + row('Dasar golongan', x.dasar) : '') +
      row('Lokasi', x.lokasi) + row('Keterangan', x.deskripsi) +
      row('Pelapor', `${x.pelaporNama}${x.unit ? ' · ' + x.unit : ''}`) + (W ? row('No. HP', x.pelaporHp) : '') + row('Ditangani', x.petugas) + row('Diperbarui', Math.abs(toDate(x.diupdate) - toDate(x.waktu)) > 60000 ? fmtWaktu(x.diupdate) : '');
  } else if (j === 'peminjaman') {
    title = `${x.aset} × ${x.jumlah}`;
    rows = row('Status', `<span class="badge ${STATUS_CLS[x.status]}">${esc(x.status)}</span>`, true) + row('Keperluan', x.keperluan) + row('Tanggal pinjam', fmtTgl(x.tglPinjam)) + row('Tanggal kembali', fmtTgl(x.tglKembali)) +
      row('Peminjam', x.nama) + row('Unit', x.unit) + (W ? row('No. HP', x.hp) : '') + row('Ditangani', x.petugas);
  } else {
    title = x.judul;
    rows = row('Status', `<span class="badge ${STATUS_CLS[x.status]}">${esc(x.status)}</span>`, true) + row('Ukuran', x.ukuran) + row('Posisi', x.posisi) + row('Tanggal pasang', fmtTgl(x.tglPasang)) + row('Tanggal dilepas', fmtTgl(x.tglLepas)) +
      row('Pengaju', x.nama) + row('Unit', x.unit) + (W ? row('No. HP', x.hp) : '') + row('Ditangani', x.petugas);
  }
  const hp = j === 'kerusakan' ? x.pelaporHp : x.hp;
  const wa = waLink(hp);
  const seg = (group, vals, cur, clsOf, labelOf) => `<div class="seg-cls" style="${vals.length === 4 ? 'grid-template-columns:repeat(2,1fr)' : ''}">${vals.map((v) => `<button type="button" class="${clsOf(v)} ${cur === v ? 'on' : ''}" data-act="pick" data-g="${group}" data-v="${v}">${labelOf(v)}</button>`).join('')}</div>`;
  const actions = W ? `
    <div class="card">
      ${j === 'kerusakan' && (x.status !== 'Selesai' || x.alasan) ? `<div class="field"><label>Alasan belum selesai (dibaca pengawas)</label>
        <div class="chips" style="padding-bottom:8px">${['Menunggu sparepart', 'Menunggu tukang', 'Menunggu persetujuan dana', 'Sedang dikerjakan'].map((t) => `<button type="button" class="chip" data-act="isi-alasan" data-v="${t}">${t}</button>`).join('')}</div>
        <textarea class="input" id="alasan" maxlength="500" placeholder="Contoh: Sparepart AC baru datang hari Senin">${esc(x.alasan)}</textarea></div>` : ''}
      ${j === 'kerusakan' ? `<p class="card-title">Golongan kerusakan</p>${seg('kategori', Object.keys(KAT), x.kategori, (v) => KAT[v].cls, (v) => KAT[v].short)}
        <p class="hint">Hasil otomatis: ${esc(KAT[x.kategoriOtomatis]?.label || '-')}. Ubah hanya bila keliru; perubahan tercatat dan terlihat pengawas.</p><div style="height:14px"></div>` : ''}
      <p class="card-title">${j === 'kerusakan' ? 'Status penanganan' : 'Keputusan / status'}</p>
      ${seg('status', STATUS[j], x.status, (v) => STATUS_CLS[v] || 'gray', (v) => v)}
      <div class="field" style="margin-top:14px"><label>Catatan untuk ${j === 'kerusakan' ? 'pelapor' : 'pemohon'}</label><textarea class="input" id="catatan" maxlength="500" placeholder="Contoh: Teknisi datang pukul 14.00">${esc(x.catatan)}</textarea></div>
      <div class="btn-row">
        ${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">${ic('phone')} WhatsApp</a>` : ''}
        <button class="btn btn-primary" data-act="simpan">${ic('check')} Simpan</button>
      </div>
    </div>` : P ? `
      ${lewat(x) ? `<div class="card"><p class="card-title">Tegur tim Wakil IV</p>
        <div class="field"><textarea class="input" id="teguran" maxlength="500">${esc(x.alasan ? '' : `Laporan "${x.barang}" sudah lewat batas waktu. Mohon segera ditangani atau berikan alasannya.`)}</textarea></div>
        <button class="btn btn-danger" data-act="tegur">${ic('send')} Kirim teguran</button></div>` : ''}` : (x.catatan ? `<div class="note-box"><b>Catatan Wakil IV:</b> ${esc(x.catatan)}</div>` : '');
  const rw = riwayatDari(x);
  const internal = (W || P) && j === 'kerusakan' ? `
    ${x.teguran ? `<div class="note-box warn"><b>Teguran pengawas</b> · ${fmtWaktu(x.teguranPada)}<br>${esc(x.teguran)}</div>` : ''}
    ${P ? (x.alasan ? `<div class="note-box"><b>Alasan tim Wakil IV</b> · ${fmtWaktu(x.alasanPada)}<br>${esc(x.alasan)}</div>` : lewat(x) ? '<div class="note-box warn">Belum ada alasan dari tim Wakil IV.</div>' : '') : ''}` : '';
  const jejak = (W || P) && rw.length ? `<div class="card" style="margin-top:12px"><p class="card-title">Riwayat penanganan</p><ol class="jejak">${rw.slice().reverse().map((r) => `<li><b>${esc(r.t)}</b><small>${fmtWaktu(r.w)} · ${esc(r.o)}</small></li>`).join('')}</ol></div>` : '';
  sheetRoot.innerHTML = `
  <div class="overlay" data-act="close-sheet">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Detail">
      <div class="grab"></div>
      <div class="sheet-head">
        <div style="min-width:0"><div class="meta" style="margin:0 0 4px">${JENIS[j].label} · ${esc(x.id)}</div><h3>${esc(title)}</h3><div class="meta">${ic('clock')} ${fmtWaktu(x.waktu)} (${ago(x.waktu)})</div></div>
        <button class="icon-btn" data-act="close-sheet" aria-label="Tutup">${ic('x')}</button>
      </div>
      ${x.fotoUrl ? `<div class="photo">${fotoTag(x)}</div>` : ''}
      ${internal}
      <div class="info">${rows}</div>
      ${actions}
      ${jejak}
    </div>
  </div>`;
  document.body.style.overflow = 'hidden';
}
const sheetOpen = () => !!sheetRoot.firstElementChild;
function closeSheet(silent) {
  if (!sheetOpen()) return;
  sheetRoot.innerHTML = ''; document.body.style.overflow = '';
  if (!silent && ['panel', 'awas'].includes(st.view)) { st.dirty = false; gambarPanel(); }
}
async function simpanEdit(btn) {
  const e = st.edit;
  const catatan = document.getElementById('catatan')?.value || '';
  const alasan = document.getElementById('alasan')?.value.trim();
  try {
    await withBtn(btn, 'Menyimpan…', async () => {
      const r = await api('perbarui', { jenis: e.jenis, id: e.id, kategori: e.kategori, status: e.status, catatan, alasan });
      const arr = st.data[e.jenis]; const i = arr.findIndex((x) => x.id === e.id);
      if (i > -1) arr[i] = Object.assign(r, { _jenis: e.jenis });
      st.versi = null; // paksa sinkron berikutnya
      toast('Perubahan tersimpan.', 'ok');
      closeSheet();
    });
  } catch (err) { toast(err.message, 'red'); }
}

/* ======================================================= SINKRONISASI */
let pollTimer = null;
function stopPolling() { clearInterval(pollTimer); pollTimer = null; }
function startPolling() {
  stopPolling();
  if (!S.token) return;
  if (staf()) {
    syncWakil(true);
    if (notifPerm() === 'granted') aktifkanPush(true);
    pollTimer = setInterval(() => syncWakil(false), Math.max(5, Number(CFG.POLL_DETIK) || 15) * 1000);
  } else {
    refreshMine(true);
    pollTimer = setInterval(() => refreshMine(false), 30000);
  }
}
let syncing = false;
async function syncWakil(first) {
  if (syncing || !staf()) return;
  syncing = true;
  try {
    if (!first && st.versi !== null) {
      const v = await api('cekVersi');
      st.online = true; st.lastSync = new Date();
      if (v.versi === st.versi) { updateLive(); return; }
    }
    const d = await api('semuaData');
    if (d.batas) BATAS = Object.assign({}, BATAS, d.batas);
    const dulu = st.loaded ? new Map(st.data.kerusakan.map((x) => [x.id, x])) : null;
    const prev = st.loaded ? new Set(Object.keys(JENIS).flatMap((k) => st.data[k].map((x) => x.id))) : null;
    st.data = { kerusakan: tagJenis(d.kerusakan, 'kerusakan'), peminjaman: tagJenis(d.peminjaman, 'peminjaman'), spanduk: tagJenis(d.spanduk, 'spanduk') };
    st.versi = d.versi; st.loaded = true; st.online = true; st.lastSync = new Date();
    if (prev) {
      const baru = Object.keys(JENIS).flatMap((k) => st.data[k].filter((x) => !prev.has(x.id)));
      baru.forEach((x) => st.unseen.add(x.id));
      if (S.mode === 'wakil' && baru.length) umumkan(baru);
      st.data.kerusakan.forEach((x) => umumkanPerubahan(x, dulu.get(x.id)));
    }
    if (['panel', 'awas'].includes(st.view) && !sheetOpen()) gambarPanel();
    else { st.dirty = true; updateLive(); }
  } catch (e) {
    st.online = false; updateLive();
    if (first) toast(e.message, 'red');
  } finally { syncing = false; }
}
function umumkanPerubahan(x, dulu) {
  if (!dulu || x.status === 'Selesai') return;
  if (x.notifLewat && x.notifLewat !== dulu.notifLewat) notify(`⏰ Lewat batas waktu: ${x.barang}`, x.alasan ? 'Alasan: ' + x.alasan : x.lokasi + ' · belum ada alasan', true);
  if (S.mode === 'wakil' && x.teguranPada && x.teguranPada !== dulu.teguranPada) notify(`⚠️ Teguran pengawas: ${x.barang}`, x.teguran, true);
  if (S.mode === 'pengawas' && x.alasanPada && x.alasanPada !== dulu.alasanPada) notify(`💬 Alasan Wakil IV: ${x.barang}`, x.alasan, false);
}
function umumkan(baru) {
  const ker = baru.filter((x) => x._jenis === 'kerusakan');
  const darurat = ker.some((x) => x.kategori === 'DARURAT');
  if (baru.length > 3) return notify(`${baru.length} laporan/pengajuan baru`, 'Buka panel Wakil IV untuk melihat detail.', darurat);
  baru.forEach((x) => {
    if (x._jenis === 'kerusakan') {
      const k = KAT[x.kategori] || KAT.SEGERA;
      notify(`${k.emoji} ${k.short.toUpperCase()}: ${x.barang}`, `${x.lokasi} · dilaporkan ${x.pelaporNama}`, x.kategori === 'DARURAT');
    } else if (x._jenis === 'peminjaman') {
      notify(`📦 Pengajuan pinjam: ${x.aset}`, `${x.nama} · ${fmtTgl(x.tglPinjam)}`, false);
    } else {
      notify(`🏳️ Pengajuan spanduk: ${x.judul}`, `${x.nama} · ${x.posisi}`, false);
    }
  });
}
async function refreshMine(first) {
  if (S.mode !== 'pengguna' || !S.token) return;
  try {
    const d = await api('milikSaya');
    const before = new Map(allMine().map((x) => [x.id, x.status]));
    const had = st.myLoaded;
    st.my = { kerusakan: tagJenis(d.kerusakan, 'kerusakan'), peminjaman: tagJenis(d.peminjaman, 'peminjaman'), spanduk: tagJenis(d.spanduk, 'spanduk') };
    st.myLoaded = true;
    if (had) {
      allMine().forEach((x) => {
        const s = before.get(x.id);
        if (s && s !== x.status) {
          const t = x._jenis === 'kerusakan' ? x.barang : x._jenis === 'peminjaman' ? x.aset : x.judul;
          notify(`Status diperbarui: ${x.status}`, `${JENIS[x._jenis].label} · ${t}`, false);
        }
      });
    }
    refreshMyList();
  } catch (e) { if (first) toast(e.message, 'red'); }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !S.token) return;
  if (staf()) syncWakil(false); else refreshMine(false);
});

/* ======================================================== NOTIFIKASI */
function notifPerm() { return 'Notification' in window ? Notification.permission : 'unsupported'; }
async function mintaNotif() {
  unlockAudio();
  const p = notifPerm();
  if (p === 'unsupported') {
    return toast(isIOS() ? 'Di iPhone: pasang aplikasi ke Layar Utama dulu (Bagikan → Tambah ke Layar Utama), lalu buka dari ikon dan aktifkan notifikasi.' : 'Browser ini belum mendukung notifikasi. Gunakan Google Chrome.', 'red', 7000);
  }
  if (p === 'denied') return toast('Notifikasi diblokir. Buka pengaturan situs di browser (ikon gembok) → izinkan Notifikasi.', 'red', 7000);
  if (p === 'granted') { await aktifkanPush(false); notify('Notifikasi sudah aktif ✅', 'Contoh bunyi pemberitahuan laporan baru.', false, true); return; }
  const r = await Notification.requestPermission();
  if (r === 'granted') {
    const push = await aktifkanPush(false);
    notify('Notifikasi aktif ✅', push ? 'HP akan berbunyi saat ada laporan baru, walau aplikasi ditutup.' : 'Anda akan diberi tahu saat ada laporan baru.', false, true);
  }
  render();
}
async function notify(title, body, urgent, forceSystem) {
  toast(`<b>${esc(title)}</b>${esc(body)}`, urgent ? 'red' : '', urgent ? 10000 : 6000, true);
  beep(urgent);
  if (navigator.vibrate) navigator.vibrate(urgent ? [400, 150, 400, 150, 600] : [200, 100, 200]);
  if (notifPerm() === 'granted' && (document.hidden || forceSystem)) {
    const opt = { body, icon: IKON, badge: 'icons/icon-192.png', tag: 'lw4-' + Date.now(), renotify: true, requireInteraction: !!urgent, vibrate: urgent ? [400, 150, 400] : [200] };
    try {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg) await reg.showNotification(title, opt); else new Notification(title, opt);
    } catch (e) { /* abaikan */ }
  }
}
let actx = null;
function unlockAudio() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* abaikan */ }
}
function beep(urgent) {
  if (!actx) return;
  const notes = urgent ? [[880, 0], [660, .22], [880, .44], [660, .66], [880, .88]] : [[784, 0], [1046, .16]];
  notes.forEach(([f, t]) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = urgent ? 'square' : 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, actx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(urgent ? 0.12 : 0.18, actx.currentTime + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
    o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
  });
}

/* ============================== NOTIFIKASI LATAR BELAKANG (Web Push) */
const CFG_URL = () => new URL(AWAS ? '__lw4cfg-pengawas' : '__lw4cfg', location.origin + location.pathname).href;
const b64ToU8 = (s) => { const raw = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, (c) => c.charCodeAt(0)); };
const u8ToB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let SW_P = null;
const daftarSW = () => SW_P || (SW_P = AWAS ? navigator.serviceWorker.register('sw-pengawas.js', { scope: 'pengawas.html' }) : navigator.serviceWorker.register('sw.js'));
async function swSiap() {
  const reg = await daftarSW();
  const w = reg.installing || reg.waiting;
  if (!reg.active && w) await new Promise((ok) => { w.addEventListener('statechange', () => { if (w.state === 'activated') ok(); }); if (w.state === 'activated') ok(); });
  return reg;
}
const pushDidukung = () => !DEMO && 'serviceWorker' in navigator && 'PushManager' in window && /^https?:$/.test(location.protocol);

async function simpanCfgSW() {
  try {
    const c = await caches.open('lw4-cfg');
    const lama = await c.match(CFG_URL()).then((r) => r && r.json()).catch(() => null);
    const sejak = (lama && lama.token === S.token && lama.sejak) || new Date().toISOString();
    await c.put(CFG_URL(), new Response(JSON.stringify({ api: CFG.API_URL, token: S.token, sejak })));
  } catch (e) { /* abaikan */ }
}
async function aktifkanPush(diam) {
  if (!staf() || !pushDidukung() || notifPerm() !== 'granted') return false;
  try {
    const reg = await swSiap();
    const kunci = await api('kunciPush');
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey && u8ToB64(sub.options.applicationServerKey) !== kunci) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(kunci) });
    await api('simpanLangganan', { langganan: sub.toJSON(), perangkat: navigator.userAgent.slice(0, 120) });
    await simpanCfgSW();
    return true;
  } catch (e) {
    if (!diam) toast('Notifikasi saat aplikasi ditutup belum bisa aktif: ' + e.message, 'red', 6000);
    return false;
  }
}
async function hapusPush() {
  if (!pushDidukung()) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await api('hapusLangganan', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
  } catch (e) { /* abaikan */ }
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data === 'lw4-sync' && staf()) { st.versi = null; syncWakil(false); }
  });
}

/* ========================================================= SPREADSHEET */
function sheetLink() {
  return `<button class="sheet-link" data-act="sheet"><span class="fi">${ic('table')}</span><span><b>Spreadsheet Laporan</b><small>Semua laporan tersusun rapi di Google Sheets</small></span>${ic('chev')}</button>`;
}
function bukaSheet() {
  const url = S.user && S.user.sheetUrl;
  if (!url) return toast(DEMO ? 'Spreadsheet tersedia setelah aplikasi dihubungkan ke Google Sheets (lihat panduan).' : 'Link spreadsheet belum tersedia. Coba keluar lalu masuk lagi.', 'red', 5000);
  window.open(url, '_blank', 'noopener');
}

/* ============================================================== TOAST */
function toast(html, cls = '', ms = 3500, raw = false) {
  const t = document.createElement('div');
  t.className = 'toast ' + cls;
  t.innerHTML = `${ic(cls === 'red' ? 'alert' : cls === 'ok' ? 'check' : 'bell')}<div>${raw ? html : esc(html)}</div>`;
  t.onclick = () => t.remove();
  toastRoot.appendChild(t);
  while (toastRoot.children.length > 4) toastRoot.firstElementChild.remove();
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, ms);
}
async function withBtn(btn, text, fn) {
  const html = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin"></span> ${text}`;
  try { return await fn(); } finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = html; } }
}

/* ============================================================= FOTO */
async function kompres(file, max, q) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('File bukan gambar yang valid.')); i.src = url; });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { URL.revokeObjectURL(url); }
}

/* ============================================================ PEMASANGAN */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; perbaruiInstall(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; perbaruiInstall(); toast('Aplikasi terpasang di HP Anda.', 'ok'); });

/* ============================================================== EVENT */
document.addEventListener('click', async (e) => {
  unlockAudio();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'close-sheet') { if (el.classList.contains('overlay') && e.target !== el) return; closeSheet(); return; }
  switch (a) {
    case 'go': go(el.dataset.v); break;
    case 'auth-tab': keepAuthVals(); st.auth.tab = el.dataset.v; vAuth(); break;
    case 'role': keepAuthVals(); st.auth.role = el.dataset.v; delete st.auth.vals.unit; vAuth(); break;
    case 'detail': openDetail(el.dataset.j, el.dataset.id); break;
    case 'tab': st.tab = el.dataset.v; vPanel(); break;
    case 'chip': st.filter[st.tab] = el.dataset.v; vPanel(); break;
    case 'filter':
      st.tab = el.dataset.t; st.filter[st.tab] = el.dataset.f; vPanel();
      document.getElementById('tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'rchip': st.rFilter = el.dataset.v; vRiwayat(); break;
    case 'pick':
      el.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el));
      st.edit[el.dataset.g] = el.dataset.v; break;
    case 'simpan': simpanEdit(el); break;
    case 'achip': st.aFilter = el.dataset.v; vAwas(); break;
    case 'tegur': kirimTegur(el); break;
    case 'aturan': bukaAturan(); break;
    case 'isi-alasan': { const t = document.getElementById('alasan'); t.value = t.value.trim() ? t.value.trim() + '. ' + el.dataset.v : el.dataset.v; t.focus(); break; }
    case 'keluar-awas': try { localStorage.removeItem('lw4_awas'); } catch (err) { /* abaikan */ } location.href = './'; break;
    case 'ke-awas': location.href = 'pengawas.html'; break;
    case 'notif': mintaNotif(); break;
    case 'sheet': bukaSheet(); break;
    case 'install':
      if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; perbaruiInstall(); }
      break;
    case 'refresh':
      toast('Memuat ulang…');
      if (staf()) { st.versi = null; syncWakil(false); } else refreshMine(true);
      break;
    case 'switch-mode':
      S.mode = staf() ? 'pengguna' : S.user.peran; save(SESI, S);
      resetData(); go(home()); startPolling(); break;
    case 'reset-demo':
      if (confirm('Hapus semua data demo di perangkat ini?')) { Demo.reset(); logout(); }
      break;
    case 'logout':
      if (confirm('Keluar dari akun ini?')) logout();
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector('[type="submit"]');
  ({ 'f-auth': submitAuth, 'f-lapor': submitLapor, 'f-pinjam': submitPinjam, 'f-spanduk': submitSpanduk })[form.id]?.(form, btn);
});
document.addEventListener('input', (e) => {
  const form = e.target.form; if (!form || !e.target.name) return;
  if (form.id === 'f-auth' && e.target.name === 'status') {
    form.querySelectorAll('.sp').forEach((c) => c.classList.toggle('on', c.querySelector('input').checked));
    st.auth.vals.status = e.target.value;
    return;
  }
  const key = { 'f-lapor': 'lapor', 'f-pinjam': 'pinjam', 'f-spanduk': 'spanduk' }[form.id];
  if (!key || !st.form[key]) return;
  st.form[key][e.target.name] = e.target.value;
});
document.addEventListener('change', async (e) => {
  const inp = e.target;
  if (inp.name === 'status') inp.dispatchEvent(new Event('input', { bubbles: true }));
  if (!inp.matches('[data-photo]') || !inp.files?.[0]) return;
  const key = inp.dataset.photo, box = inp.closest('.photo-box') || document.getElementById('photo-' + key);
  try {
    const url = await kompres(inp.files[0], DEMO ? 900 : 1280, DEMO ? 0.6 : 0.72);
    st.form[key].prev = url; st.form[key].foto = url.split(',')[1];
    box.querySelector('div, img')?.remove(); box.querySelector('.change')?.remove();
    box.insertAdjacentHTML('afterbegin', `<img src="${url}" alt="Pratinjau foto">${box.classList.contains('static') ? '' : '<span class="change">Ganti foto</span>'}`);
    inp.value = '';
  } catch (err) { toast(err.message, 'red'); }
});

/* ================================================ SCAN QR → LANGSUNG LAPOR */
// QR berisi alamat aplikasi + ?lapor=1&lokasi=Nama%20Lokasi
function bacaQR() {
  const p = new URLSearchParams(location.search);
  if (AWAS) { try { localStorage.setItem('lw4_awas', '1'); } catch (e) { /* abaikan */ } return; }
  if (!p.has('lapor') && !p.has('lokasi')) return;
  st.qr = { lokasi: String(p.get('lokasi') || '').trim().slice(0, 150) };
  st.auth.role = 'pengguna';
  history.replaceState(null, '', location.pathname);
}
function bukaLaporDariQR() {
  if (!st.qr) return false;
  const lokasi = st.qr.lokasi;
  st.qr = null;
  if (S.mode !== 'pengguna') {
    S.mode = 'pengguna'; save(SESI, S); resetData(); startPolling();
    toast('Beralih ke Mode Pengguna untuk melapor. Kembali ke mode semula lewat menu Profil.', 'ok', 6000);
  }
  st.form.lapor = { barang: '', deskripsi: '', lokasi: lokasi || '', foto: '', prev: '' };
  go('lapor');
  return true;
}

/* ============================================================== MULAI */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  daftarSW().catch(() => { /* abaikan */ });
}
bacaQR();
// Sesi pengawas dari versi lama dipindahkan ke halaman pengawas, jadi tidak perlu masuk ulang.
if (!AWAS && S.user && S.user.peran === 'pengawas') {
  if (!load('lw4p_sesi')) save('lw4p_sesi', Object.assign({}, S, { mode: 'pengawas' }));
  try { localStorage.setItem('lw4_awas', '1'); } catch (e) { /* abaikan */ }
  S = {}; localStorage.removeItem(SESI);
  if (!st.qr) { location.replace('pengawas.html'); return; }
}
// Langganan notifikasi lama (di aplikasi biasa) dimatikan supaya pengawas tidak menerima notifikasi dobel.
if (AWAS && S.token && pushDidukung() && !load('lw4_sesi')) (async () => {
  try {
    const lama = (await navigator.serviceWorker.getRegistrations()).find((x) => x.scope === new URL('./', location.href).href);
    const sub = lama && await lama.pushManager.getSubscription();
    if (sub) { await api('hapusLangganan', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
  } catch (e) { /* abaikan */ }
})();
render();
if (S.token) { startPolling(); bukaLaporDariQR(); }

// Perbarui label "x menit lalu" tiap menit
setInterval(() => { if (!sheetOpen() && ['beranda', 'riwayat'].includes(st.view)) refreshMyList(); }, 60000);
})();
