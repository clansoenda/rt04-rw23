/**
 * supabase-backend.js
 * Backend utama berbasis Supabase (PostgreSQL + Supabase Auth + RLS)
 * dengan penyimpanan file foto tetap di Google Drive 15 GB (via GAS Upload Bridge).
 */
(function () {
  'use strict';

  const SUPABASE_URL = window.SUPABASE_URL || 'https://qvwgfgetpetslmezqxez.supabase.co';
  const SUPABASE_KEY = window.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_kTGgBhYyOt4CKPDlyTZRIA_mRjsi45M';
  const EDGE_AUTH_URL = SUPABASE_URL + '/functions/v1/admin-auth';

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('Supabase JS SDK belum termuat.');
    return;
  }

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'rt04_rw23_supabase_auth'
    }
  });
  window.sbClient = sb;

  const DAFTAR_PERAN_INTI = ['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris', 'Bendahara'];
  const DAFTAR_PERAN = ['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris', 'Bendahara', 'CCTV'];
  const NAMA_BULAN = [
    '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  // ============================================================
  // UTILITAS UMUM
  // ============================================================
  function keAngka(v) {
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    const s = String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, '');
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  }

  function keBoolean(v) {
    if (typeof v === 'boolean') return v;
    const s = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
    return ['true', '1', 'ya', 'iya', 'yes', 'y', 'setuju', 'aktif'].indexOf(s) > -1;
  }

  function normWa(raw) {
    const d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.indexOf('0') === 0) return '62' + d.substring(1);
    if (d.indexOf('8') === 0) return '62' + d;
    return d;
  }

  function normKodeWilayah(k) {
    const s = String(k === undefined || k === null ? '' : k).trim();
    if (!s) return '';
    if (/^\d+$/.test(s)) return String(parseInt(s, 10));
    return s.toUpperCase();
  }

  function buatId(prefix) {
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    const ts = Date.now().toString(36).toUpperCase();
    return (prefix || 'ID') + '-' + ts + rand;
  }

  // Database menyimpan jam UTC; tampilkan sebagai jam WIB "2027-01-01 03:46:05"
  function waktuWib(iso) {
    const d = new Date(iso || '');
    if (!iso || isNaN(d)) return iso || '';
    return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().substring(0, 19).replace('T', ' ');
  }

  function tanggalHariIni() {
    const now = new Date();
    const jkt = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const y = jkt.getFullYear();
    const m = String(jkt.getMonth() + 1).padStart(2, '0');
    const d = String(jkt.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function periodeSekarang() {
    return tanggalHariIni().substring(0, 7);
  }

  function formatRupiah(n) {
    const num = Math.round(keAngka(n));
    const neg = num < 0;
    const abs = Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-Rp' : 'Rp') + abs;
  }

  function formatPeriodeIndo(periode) {
    const parts = String(periode || '').substring(0, 7).split('-');
    if (parts.length !== 2) return periode || '-';
    const idx = parseInt(parts[1], 10);
    return (NAMA_BULAN[idx] || parts[1]) + ' ' + parts[0];
  }

  // Excel menyimpan tanggal sebagai angka hari (mis. 38261). Ubah ke YYYY-MM-DD; yang tidak dikenali dibiarkan apa adanya.
  function rapikanTanggal(nilai) {
    const s = String(nilai === undefined || nilai === null ? '' : nilai).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
    if (/^\d{5}(\.\d+)?$/.test(s)) {
      return new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(s)) * 86400000).toISOString().substring(0, 10);
    }
    const m = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
    if (m) {
      const iso = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
      const d = new Date(iso + 'T00:00:00Z');
      if (!isNaN(d.getTime()) && d.toISOString().substring(0, 10) === iso) return iso;
    }
    return s;
  }

  function hitungUsia(tglLahir) {
    const s = String(tglLahir || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
    const lahir = new Date(s.substring(0, 10) + 'T00:00:00');
    if (isNaN(lahir.getTime())) return null;
    const skrg = new Date();
    let u = skrg.getFullYear() - lahir.getFullYear();
    const m = skrg.getMonth() - lahir.getMonth();
    if (m < 0 || (m === 0 && skrg.getDate() < lahir.getDate())) u--;
    return u >= 0 ? u : null;
  }

  function bandingkanTeksAlami(a, b) {
    const sa = String(a || '').trim().toUpperCase();
    const sb = String(b || '').trim().toUpperCase();
    const pa = sa.match(/\d+|[^\d]+/g) || [];
    const pb = sb.match(/\d+|[^\d]+/g) || [];
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      if (pa[i] === undefined) return -1;
      if (pb[i] === undefined) return 1;
      const na = /^\d+$/.test(pa[i]) ? parseInt(pa[i], 10) : null;
      const nb = /^\d+$/.test(pb[i]) ? parseInt(pb[i], 10) : null;
      if (na !== null && nb !== null) {
        if (na !== nb) return na - nb;
      } else if (pa[i] !== pb[i]) {
        return pa[i] < pb[i] ? -1 : 1;
      }
    }
    return 0;
  }

  // Urutan dalam satu keluarga: kepala keluarga, istri/suami, anak (tertua dulu), lalu lainnya
  function bobotHubungan(hubungan) {
    const h = String(hubungan || '').toLowerCase();
    if (h.indexOf('kepala keluarga') > -1) return 1;
    if (h.indexOf('istri') > -1 || h.indexOf('suami') > -1) return 2;
    if (h.indexOf('anak') > -1) return 3;
    return 4;
  }

  function bandingkanAnggotaKeluarga(a, b) {
    const selisih = bobotHubungan(a.hubunganKeluarga) - bobotHubungan(b.hubunganKeluarga);
    if (selisih !== 0) return selisih;
    const la = /^\d{4}-\d{2}-\d{2}$/.test(a.tanggalLahir) ? a.tanggalLahir : '9999';
    const lb = /^\d{4}-\d{2}-\d{2}$/.test(b.tanggalLahir) ? b.tanggalLahir : '9999';
    if (la !== lb) return la < lb ? -1 : 1;
    return String(a.nama || '').localeCompare(String(b.nama || ''));
  }

  function bandingkanBlokNoRumah(a, b) {
    const cmpBlok = bandingkanTeksAlami(a.blok, b.blok);
    if (cmpBlok !== 0) return cmpBlok;
    const cmpNo = bandingkanTeksAlami(
      String(a.noRumah || a.no_rumah || '').replace(/^#/, ''),
      String(b.noRumah || b.no_rumah || '').replace(/^#/, '')
    );
    if (cmpNo !== 0) return cmpNo;
    return String(a.kepalaKeluarga || a.kepala_keluarga || '').localeCompare(
      String(b.kepalaKeluarga || b.kepala_keluarga || '')
    );
  }

  function ekstrakIdDrive(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    let m = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return m[1];
    m = s.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return m[1];
    return '';
  }

  function bentukCdnDrive(url, fileId) {
    const s = String(url || '').trim();
    if (s.indexOf('data:image/') === 0) return s;
    const fid = String(fileId || ekstrakIdDrive(s) || '').trim();
    if (fid) return 'https://lh3.googleusercontent.com/d/' + fid + '=w1000';
    return s;
  }

  // ============================================================
  // SESI & OTORISASI SUPABASE AUTH (PROTECTED ROUTES)
  // ============================================================
  async function ambilSesiPengurus() {
    const { data: sessionData } = await sb.auth.getSession();
    const session = sessionData && sessionData.session;
    if (!session || !session.user) return null;

    const { data: profil } = await sb
      .from('profil_pengurus')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (!profil || !profil.status_aktif) return null;
    return {
      id: profil.user_id,
      username: profil.username,
      nama: profil.nama,
      peran: profil.peran,
      rt: profil.rt || '04',
      rw: profil.rw || '23',
      noWa: profil.no_wa || '',
      accessToken: session.access_token
    };
  }

  function adalahPeranPengurusInti(sesi) {
    return Boolean(sesi && DAFTAR_PERAN_INTI.indexOf(sesi.peran) > -1);
  }

  async function wajibPengurus(peranDiizinkan) {
    const u = await ambilSesiPengurus();
    if (!u) {
      throw new Error('Sesi berakhir atau belum login. Silakan masuk terlebih dahulu.');
    }
    const daftarValid = (Array.isArray(peranDiizinkan) && peranDiizinkan.length > 0)
      ? peranDiizinkan
      : DAFTAR_PERAN_INTI;
    if (daftarValid.indexOf(u.peran) === -1) {
      throw new Error('Peran Anda (' + u.peran + ') hanya memiliki izin akses pantauan Live CCTV.');
    }
    return u;
  }

  // Nama, peran, dan waktu ditimpa oleh server (pemicu di tabel log_aktivitas), jadi tidak bisa dipalsukan dari sini
  async function simpanLog(user, aksi, modul, idEntitas, ringkasan) {
    const { error } = await sb.from('log_aktivitas').insert({
      id_pengguna: user.id || '',
      nama_pengguna: user.nama || '',
      peran: user.peran || '',
      aksi: aksi,
      modul: modul,
      id_entitas: String(idEntitas || ''),
      ringkasan: String(ringkasan || '')
    });
    if (error) throw new Error(error.message);
  }

  async function catatLog(user, aksi, modul, idEntitas, ringkasan) {
    if (!user) return;
    try {
      await simpanLog(user, aksi, modul, idEntitas, ringkasan);
    } catch (e) {
      console.warn('Log aktivitas gagal disimpan:', e && e.message);
    }
  }

  // "D1 #07 Hendri" agar log mudah dibaca
  async function labelRumah(idKeluarga) {
    const { data: k } = await sb.from('keluarga').select('*').eq('id', idKeluarga).maybeSingle();
    if (!k) return String(idKeluarga || '');
    return [k.blok, '#' + String(k.no_rumah || '').replace(/^#/, ''), k.kepala_keluarga].filter(Boolean).join(' ');
  }

  // Unduhan data: pengurus harus memasukkan username dan kata sandinya lagi, lalu unduhan dicatat di log.
  // Kata sandi diperiksa lewat koneksi terpisah supaya sesi yang sedang dipakai tidak berubah.
  async function pastikanIzinUnduh(user, izin) {
    const masuk = String((izin && izin.username) || '').trim().toLowerCase();
    const sandi = String((izin && izin.password) || '');
    if (!masuk || !sandi) throw new Error('Masukkan username dan kata sandi untuk mengunduh.');
    const { data: s } = await sb.auth.getSession();
    const email = s && s.session && s.session.user && s.session.user.email;
    if (!email) throw new Error('Sesi berakhir. Silakan masuk kembali.');

    const wa = normWa(masuk);
    const akunSama = masuk === String(user.username || '').toLowerCase() || masuk === email.toLowerCase() ||
      (/^[\d+\s-]{9,}$/.test(masuk) && wa === normWa(user.noWa));
    let sah = false;
    if (akunSama) {
      const pemeriksa = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'rt04_periksa_sandi' }
      });
      const { data, error } = await pemeriksa.auth.signInWithPassword({ email: email, password: sandi });
      sah = Boolean(!error && data && data.user && data.user.id === user.id);
      if (sah) await pemeriksa.auth.signOut({ scope: 'local' }).catch(function () {});
      else if (error && error.status !== 400) throw new Error('Kata sandi belum bisa diperiksa: ' + error.message);
    }
    if (!sah) {
      await catatLog(user, 'UNDUH_DITOLAK', 'Unduhan', '', 'Konfirmasi unduhan gagal: username atau kata sandi salah');
      throw new Error('Username atau kata sandi salah. Gunakan akun yang sedang login (' + user.nama + ').');
    }
  }

  // Tanpa catatan di log, berkas tidak diberikan
  async function catatUnduhan(user, aksi, idEntitas, ringkasan) {
    try {
      await simpanLog(user, aksi, 'Unduhan', idEntitas, ringkasan);
    } catch (e) {
      throw new Error('Unduhan dibatalkan karena tidak bisa dicatat di log: ' + e.message);
    }
  }

  // ============================================================
  // JEMBATAN PENYIMPANAN FOTO KE GOOGLE DRIVE 15 GB
  // ============================================================
  async function panggilGasBridge(action, payload, gasTokenOverride) {
    if (!window.GAS_API_URL) {
      throw new Error('URL Jembatan Google Drive belum dikonfigurasi.');
    }
    const resp = await fetch(window.GAS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        token: gasTokenOverride || sessionStorage.getItem('rt04_gas_bridge_token') || '',
        action: action,
        payload: payload || {}
      })
    });
    if (!resp.ok) throw new Error('Jembatan Google Drive merespons status ' + resp.status);
    const json = await resp.json();
    if (!json || !json.ok) {
      throw new Error((json && json.error) || 'Gagal menghubungi jembatan Google Drive.');
    }
    return json.data;
  }

  async function unggahFotoKeDrive(base64, namaFile, mimeType, subFolder, tagihan) {
    if (!base64) return { fileId: '', urlDrive: '', cdnUrl: '' };
    const sesi = await ambilSesiPengurus();
    const accessToken = sesi ? sesi.accessToken : '';
    try {
      return await panggilGasBridge('drive.unggahFoto', {
        base64: base64,
        namaFile: namaFile,
        mimeType: mimeType || 'image/jpeg',
        subFolder: subFolder,
        idTagihan: tagihan ? tagihan.idTagihan : '',
        idKeluarga: tagihan ? tagihan.idKeluarga : '',
        supabaseAccessToken: accessToken
      });
    } catch (errBridge) {
      // Fallback mulus jika Code.gs di Google Apps Script belum sempat di-deploy ulang oleh Admin:
      // untuk GaleriKegiatan gunakan galeri.simpan apabila sesi GAS tersedia
      const gasToken = sessionStorage.getItem('rt04_gas_bridge_token') || '';
      if (subFolder === 'GaleriKegiatan' && gasToken && String(errBridge.message || '').indexOf('tidak dikenali') > -1) {
        await panggilGasBridge('galeri.simpan', {
          judul: 'Upload Bridge',
          kategori: 'Lainnya',
          tanggal: tanggalHariIni(),
          daftarFoto: [{ base64: base64, namaFile: namaFile, mimeType: mimeType }]
        }, gasToken);
        const daftar = await panggilGasBridge('galeri.daftar', {}, gasToken);
        const terbaru = (daftar && daftar.foto && daftar.foto[0]) || null;
        if (terbaru) {
          return {
            fileId: terbaru.driveFileId || '',
            urlDrive: terbaru.fotoSrc || '',
            cdnUrl: bentukCdnDrive(terbaru.fotoSrc, terbaru.driveFileId)
          };
        }
      }
      throw new Error(
        'Gagal mengunggah foto ke Google Drive: ' + errBridge.message +
        (String(errBridge.message || '').indexOf('tidak dikenali') > -1
          ? ' (Salin Code.gs terbaru ke Google Apps Script lalu Deploy 1 kali untuk mengaktifkan Jembatan Foto Drive).'
          : '')
      );
    }
  }

  // ============================================================
  // PENGATURAN & IDENTITAS
  // ============================================================
  async function bacaPengaturanMap() {
    const { data, error } = await sb.from('pengaturan').select('kunci, nilai');
    if (error) throw new Error(error.message);
    const map = {};
    (data || []).forEach(function (r) { map[r.kunci] = r.nilai; });
    return map;
  }

  async function simpanPengaturanMap(entries, oleh) {
    const rows = Object.keys(entries).map(function (k) {
      return {
        kunci: k,
        nilai: String(entries[k] === undefined || entries[k] === null ? '' : entries[k]),
        diperbarui_pada: new Date().toISOString(),
        diperbarui_oleh: oleh || ''
      };
    });
    if (!rows.length) return;
    const { error } = await sb.from('pengaturan').upsert(rows, { onConflict: 'kunci' });
    if (error) throw new Error(error.message);
  }

  async function ambilIdentitasPublik() {
    const p = await bacaPengaturanMap();
    return {
      namaAplikasi: 'RT04/RW23',
      versi: '2.0-Supabase',
      namaRt: p.nama_rt || 'RT 04',
      namaRw: p.nama_rw || 'RW 23',
      kodeRt: p.kode_rt || '04',
      kodeRw: p.kode_rw || '23',
      kelurahan: p.kelurahan || 'Buliang',
      kecamatan: p.kecamatan || 'Batu Aji',
      kota: p.kota || 'Kota Batam - Prov. Kepri',
      alamatSekretariat: p.alamat_sekretariat || '',
      logoUrl: p.logo_url ? bentukCdnDrive(p.logo_url) : ''
    };
  }

  // ============================================================
  // EKSPOR EXCEL GAYA SAP LANGSUNG DI BROWSER (INSTAN < 0.1 DETIK)
  // ============================================================
  function buatXlsxGayaSapBase64(namaSheet, rows, cfg) {
    const X = window.XLSXStyle || window.XLSX;
    if (!X || !X.utils) return '';

    const cols = (rows[0] && rows[0].length) || 1;
    const aoa = [
      ['  ' + String(cfg.judul || namaSheet).toUpperCase()],
      ['  ' + String(cfg.subjudul || '')],
      []
    ].concat(rows);
    if (cfg.footer) {
      aoa.push(['  ' + cfg.footer]);
    }

    const ws = X.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: cols - 1 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: cols - 1 } }
    ];
    if (cfg.footer) {
      const fRow = aoa.length - 1;
      ws['!merges'].push({ s: { r: fRow, c: 0 }, e: { r: fRow, c: cols - 1 } });
    }

    // Lebar kolom otomatis
    const colWidths = [];
    for (let c = 0; c < cols; c++) {
      let maxLen = 10;
      for (let r = 3; r < 3 + rows.length; r++) {
        const val = aoa[r] && aoa[r][c] !== undefined ? String(aoa[r][c]) : '';
        if (val.length > maxLen) maxLen = val.length;
      }
      colWidths.push({ wch: Math.min(42, Math.max(8, maxLen + 4)) });
    }
    ws['!cols'] = colWidths;

    // Terapkan warna & border SAP jika XLSX mendukung cell style
    const borderThin = {
      top: { style: 'thin', color: { rgb: 'D5DEE8' } },
      bottom: { style: 'thin', color: { rgb: 'D5DEE8' } },
      left: { style: 'thin', color: { rgb: 'D5DEE8' } },
      right: { style: 'thin', color: { rgb: 'D5DEE8' } }
    };

    function setStyle(r, c, s) {
      const ref = X.utils.encode_cell({ r: r, c: c });
      if (!ws[ref]) ws[ref] = { t: 's', v: '' };
      ws[ref].s = s;
    }

    for (let c = 0; c < cols; c++) {
      setStyle(0, c, {
        fill: { fgColor: { rgb: '0F2942' } },
        font: { name: 'Calibri', sz: 13, bold: true, color: { rgb: 'FFFFFF' } },
        alignment: { vertical: 'center', horizontal: 'left' }
      });
      setStyle(1, c, {
        fill: { fgColor: { rgb: 'E8F0F8' } },
        font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '1E3A5F' } },
        alignment: { vertical: 'center', horizontal: 'left' }
      });
      setStyle(3, c, {
        fill: { fgColor: { rgb: '1B365D' } },
        font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
        alignment: { vertical: 'center', horizontal: 'center', wrapText: true },
        border: borderThin
      });
    }

    const dataCount = rows.length - 1;
    const batasTransaksi = typeof cfg.jumlahBarisTransaksi === 'number' ? cfg.jumlahBarisTransaksi : dataCount;
    const tengahSet = {};
    (cfg.kolomTengah || []).forEach(function (x) { tengahSet[x] = true; });
    const kananSet = {};
    (cfg.kolomKanan || []).forEach(function (x) { kananSet[x] = true; });
    const rupiahSet = {};
    (cfg.kolomRupiah || []).forEach(function (x) { rupiahSet[x] = true; });

    for (let r = 0; r < dataCount; r++) {
      const rowData = rows[r + 1];
      const sheetRow = 4 + r;
      const kosong = rowData.every(function (v) { return String(v === undefined || v === null ? '' : v).trim() === ''; });
      const ringkasan = r > batasTransaksi;
      const totalAkhir = ringkasan && r === dataCount - 1;
      const zebra = kosong ? 'FFFFFF' : (totalAkhir ? 'DBEAFE' : (ringkasan ? (r % 2 === 0 ? 'F8FAFC' : 'EFF6FF') : (r % 2 === 0 ? 'FFFFFF' : 'F2F6FA')));

      for (let c = 0; c < cols; c++) {
        const colNum = c + 1;
        const valStr = String(rowData[c] === undefined || rowData[c] === null ? '' : rowData[c]).trim();
        let bg = zebra;
        let fc = totalAkhir ? '0F2942' : '1F2937';
        let bold = ringkasan || totalAkhir || ((cfg.kolomTebal || []).indexOf(colNum) > -1);

        if (!ringkasan && !kosong) {
          if (cfg.kolomPerangkat === colNum && valStr === 'Ya') { bg = 'DBEAFE'; fc = '1D4ED8'; bold = true; }
          else if (cfg.kolomSetujuWa === colNum && valStr === 'Ya') { bg = 'ECFDF5'; fc = '047857'; bold = true; }
          else if (cfg.kolomJenisKas === colNum) {
            if (valStr === 'Pemasukan') { bg = 'DCFCE7'; fc = '166534'; bold = true; }
            else if (valStr === 'Pengeluaran') { bg = 'FEE2E2'; fc = '991B1B'; bold = true; }
          } else if (cfg.kolomStatus === colNum) {
            if (valStr === 'Aktif') { bg = 'DCFCE7'; fc = '166534'; bold = true; }
            else if (valStr === 'Rumah Kosong') { bg = 'F3F4F6'; fc = '4B5563'; bold = true; }
            else if (valStr === 'Pindah') { bg = 'FEE2E2'; fc = '991B1B'; bold = true; }
          }
        }

        const ref = X.utils.encode_cell({ r: sheetRow, c: c });
        if (ws[ref] && rupiahSet[colNum] && typeof rowData[c] === 'number') {
          ws[ref].z = '"Rp"#,##0;-"Rp"#,##0;"Rp"0';
        }
        setStyle(sheetRow, c, {
          fill: { fgColor: { rgb: bg } },
          font: { name: 'Calibri', sz: 10, bold: bold, color: { rgb: fc } },
          alignment: {
            vertical: 'center',
            horizontal: kananSet[colNum] ? 'right' : (tengahSet[colNum] ? 'center' : 'left')
          },
          border: kosong ? {} : borderThin
        });
      }
    }

    if (cfg.footer) {
      const fRow = aoa.length - 1;
      for (let c = 0; c < cols; c++) {
        setStyle(fRow, c, {
          fill: { fgColor: { rgb: 'E2E8F0' } },
          font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '0F2942' } },
          alignment: { vertical: 'center', horizontal: 'left' },
          border: borderThin
        });
      }
    }

    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, namaSheet || 'Laporan');
    return X.write(wb, { bookType: 'xlsx', type: 'base64' });
  }

  // ============================================================
  // LOGIKA STATUS TAGIHAN & REKAP SETOR RW
  // ============================================================
  function hitungStatusTagihan(t, hariIni) {
    const sisa = keAngka(t.sisa);
    if (sisa <= 0 || t.status === 'Lunas') return 'Lunas';
    if (t.status === 'Menunggu Verifikasi') return 'Menunggu Verifikasi';
    const jatuhTempo = t.jatuh_tempo || (String(t.periode || '').substring(0, 7) + '-10');
    return hariIni > jatuhTempo ? 'Menunggak' : 'Belum Bayar';
  }

  // ============================================================
  // DATA UNTUK PENGUNJUNG: hanya lewat fungsi publik tanpa nama warga
  // ============================================================
  async function panggilRpc(nama, argumen) {
    const { data, error } = await sb.rpc(nama, argumen || {});
    if (error) throw new Error(error.message);
    return data;
  }

  async function bacaTagihanUntukHitungan(pengurusInti) {
    if (!pengurusInti) return (await panggilRpc('tagihan_anonim')) || [];
    const { data, error } = await sb.from('tagihan').select('*');
    if (error) throw new Error(error.message);
    return data || [];
  }

  function bentukInfoQris(p) {
    return {
      qrisUrl: p.qris_url || '',
      qrisImageSrc: p.qris_url ? bentukCdnDrive(p.qris_url) : '',
      namaMerchant: p.qris_nama_merchant || 'QRIS Resmi RT 04 / RW 23',
      catatan: p.qris_catatan || 'Setelah transfer/scan QRIS, unggah bukti pembayaran agar Bendahara dapat mencocokkan mutasi.'
    };
  }

  async function daftarRumahPublik() {
    const rumah = ((await panggilRpc('rumah_publik')) || []).map(function (k) {
      return {
        id: k.id, blok: k.blok || '', noRumah: k.no_rumah || '', alamat: k.alamat || '',
        rt: k.rt || '04', rw: k.rw || '23',
        kepalaKeluarga: k.kepala_keluarga || '', statusAktif: 'Aktif', perangkatRt: false, anggota: []
      };
    });
    return rumah.sort(bandingkanBlokNoRumah);
  }

  async function hitungRekapSetorRwInternal(filter) {
    const pengurusInti = adalahPeranPengurusInti(await ambilSesiPengurus());
    const p = await bacaPengaturanMap();
    const saldoLama = keAngka(p.saldo_awal_kas || 0);
    const tarifSetorRw = p.tarif_setor_rw !== undefined && p.tarif_setor_rw !== '' ? keAngka(p.tarif_setor_rw) : 18500;
    const tarifHonorPenagih = p.tarif_honor_penagih !== undefined && p.tarif_honor_penagih !== '' ? keAngka(p.tarif_honor_penagih) : 1500;
    const periodeFilter = String((filter && filter.periode) || '').trim();
    const tahunFilter = String((filter && filter.tahun) || '').trim();

    const [{ data: jenisList }, tagihanList, { data: kkList }] = await Promise.all([
      sb.from('jenis_iuran').select('*'),
      bacaTagihanUntukHitungan(pengurusInti),
      pengurusInti ? sb.from('keluarga').select('id, blok, no_rumah, kepala_keluarga') : { data: [] }
    ]);

    const kkMap = {};
    (kkList || []).forEach(function (k) { kkMap[k.id] = k; });

    const jenisKeamanan = {};
    (jenisList || []).forEach(function (j) {
      if (String(j.kategori || '').toLowerCase().indexOf('keamanan') > -1 ||
          String(j.nama || '').toLowerCase().indexOf('keamanan') > -1) {
        jenisKeamanan[j.id] = true;
      }
    });

    const lunasKeamanan = (tagihanList || []).filter(function (t) {
      const adalahKeamanan = jenisKeamanan[t.id_jenis_iuran] || String(t.nama_iuran || '').toLowerCase().indexOf('keamanan') > -1;
      if (!adalahKeamanan) return false;
      const lunas = t.status === 'Lunas' || (keAngka(t.nominal) > 0 && keAngka(t.sisa) <= 0);
      if (!lunas) return false;
      const per = String(t.periode || '').substring(0, 7);
      if (periodeFilter && per !== periodeFilter) return false;
      if (tahunFilter && per.indexOf(tahunFilter) !== 0) return false;
      return true;
    });

    const rekapPerPeriodeMap = {};
    let totalIuranKeamanan = 0;

      // Hitung seluruh tagihan keamanan per periode untuk d.bulanan (lunas vs total tagihan)
      const bulananMap = {};
      (tagihanList || []).forEach(function (t) {
        const adalahKeamanan = jenisKeamanan[t.id_jenis_iuran] || String(t.nama_iuran || '').toLowerCase().indexOf('keamanan') > -1;
        if (!adalahKeamanan) return;
        const per = String(t.periode || '').substring(0, 7);
        if (periodeFilter && per !== periodeFilter) return;
        if (tahunFilter && per.indexOf(tahunFilter) !== 0) return;
        if (!bulananMap[per]) {
          bulananMap[per] = { periode: per, rumahLunas: 0, jumlahTagihan: 0, iuranKeamanan: 0, setorRw: 0, honorPenagih: 0, sisaBersih: 0 };
        }
        bulananMap[per].jumlahTagihan += 1;
      });

      const rincianRumah = lunasKeamanan.map(function (t) {
        const kk = kkMap[t.id_keluarga] || {};
        const per = String(t.periode || '').substring(0, 7);
        const nom = keAngka(t.terbayar) > 0 ? keAngka(t.terbayar) : keAngka(t.nominal);
        totalIuranKeamanan += nom;
        if (!rekapPerPeriodeMap[per]) {
          rekapPerPeriodeMap[per] = { periode: per, jumlahRumah: 0, iuranKeamanan: 0, setorRw: 0, honorPenagih: 0, kasBersihPeriode: 0 };
        }
        rekapPerPeriodeMap[per].jumlahRumah += 1;
        rekapPerPeriodeMap[per].iuranKeamanan += nom;
        rekapPerPeriodeMap[per].setorRw += tarifSetorRw;
        rekapPerPeriodeMap[per].honorPenagih += tarifHonorPenagih;
        rekapPerPeriodeMap[per].kasBersihPeriode += (nom - tarifSetorRw - tarifHonorPenagih);

        if (bulananMap[per]) {
          bulananMap[per].rumahLunas += 1;
          bulananMap[per].iuranKeamanan += nom;
          bulananMap[per].setorRw += tarifSetorRw;
          bulananMap[per].honorPenagih += tarifHonorPenagih;
          bulananMap[per].sisaBersih += (nom - tarifSetorRw - tarifHonorPenagih);
        }
        return {
          idTagihan: t.id,
          periode: per,
          blok: kk.blok || '',
          noRumah: kk.no_rumah || '-',
          kepalaKeluarga: kk.kepala_keluarga || '-',
          namaIuran: t.nama_iuran,
          nominalIuran: nom,
          setorRw: tarifSetorRw,
          honorPenagih: tarifHonorPenagih,
          sisaKasRt: nom - tarifSetorRw - tarifHonorPenagih
        };
      });

      rincianRumah.sort(bandingkanBlokNoRumah);
      const rekapPerPeriode = Object.keys(rekapPerPeriodeMap).sort().reverse().map(function (k) { return rekapPerPeriodeMap[k]; });
      const bulanan = Object.keys(bulananMap).sort().reverse().map(function (k) { return bulananMap[k]; });
      const jumlahTagihanKeamanan = bulanan.reduce(function (acc, b) { return acc + b.jumlahTagihan; }, 0);
      const jumlahRumahLunas = lunasKeamanan.length;
      const totalSetorRw = jumlahRumahLunas * tarifSetorRw;
      const totalHonorPenagih = jumlahRumahLunas * tarifHonorPenagih;
      const saldoKas = (totalIuranKeamanan + saldoLama) - (totalSetorRw + totalHonorPenagih);

      return {
        periodeFilter: periodeFilter,
        tarifSetorRw: tarifSetorRw,
        tarifHonorPenagih: tarifHonorPenagih,
        jumlahRumahLunas: jumlahRumahLunas,
        estimasiPenuhSetorRw: Math.max(jumlahTagihanKeamanan, jumlahRumahLunas) * tarifSetorRw,
        estimasiPenuhHonor: Math.max(jumlahTagihanKeamanan, jumlahRumahLunas) * tarifHonorPenagih,
        iuranKeamanan: totalIuranKeamanan,
        saldoLama: saldoLama,
        setorRw: totalSetorRw,
        honorPenagih: totalHonorPenagih,
        totalPotongan: totalSetorRw + totalHonorPenagih,
        saldoKas: saldoKas,
        bulanan: bulanan,
        rekapPerPeriode: rekapPerPeriode,
        rincianRumah: rincianRumah
      };
  }

  // ============================================================
  // HANDLER UTAMA SEMUA ENDPOINT API
  // ============================================================
  const handlers = {
    'publik.identitas': async function () {
      return await ambilIdentitasPublik();
    },

    'auth.login': async function (payload) {
      const identifier = String(payload.identifier || '').trim();
      const password = String(payload.password || '');
      if (!identifier || !password) throw new Error('Username/Nomor WA dan kata sandi wajib diisi.');

      // Panggil Edge Function admin-auth untuk resolve username/WA -> email & auto-migrasi akun GAS pada login pertama
      const prepResp = await fetch(EDGE_AUTH_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_KEY
        },
        body: JSON.stringify({
          action: 'prepare_login',
          identifier: identifier,
          password: password,
          gasApiUrl: window.GAS_API_URL || ''
        })
      });
      const prep = await prepResp.json();
      if (!prep || !prep.ok || !prep.email) {
        throw new Error((prep && prep.error) || 'Akun tidak ditemukan atau kata sandi salah.');
      }
      if (prep.gasToken) {
        sessionStorage.setItem('rt04_gas_bridge_token', prep.gasToken);
      }

      const { data, error } = await sb.auth.signInWithPassword({
        email: prep.email,
        password: password
      });
      if (error || !data || !data.session) {
        throw new Error((error && error.message) || 'Kata sandi tidak sesuai.');
      }

      const pengurus = await ambilSesiPengurus();
      if (!pengurus) {
        await sb.auth.signOut();
        throw new Error('Profil pengurus tidak ditemukan atau sedang nonaktif.');
      }

      await sb.from('profil_pengurus')
        .update({ login_terakhir: new Date().toISOString() })
        .eq('user_id', pengurus.id);

      await catatLog(pengurus, 'LOGIN', 'Akun', pengurus.id, 'Masuk ke aplikasi');
      return {
        token: data.session.access_token,
        pengguna: pengurus
      };
    },

    'auth.me': async function () {
      const pengurus = await ambilSesiPengurus();
      if (!pengurus) throw new Error('Sesi berakhir.');
      const identitas = await ambilIdentitasPublik();
      return { pengguna: pengurus, identitas: identitas };
    },

    'auth.logout': async function () {
      await catatLog(await ambilSesiPengurus().catch(function () { return null; }), 'LOGOUT', 'Akun', '', 'Keluar dari aplikasi');
      sessionStorage.removeItem('rt04_gas_bridge_token');
      await sb.auth.signOut();
      return { ok: true };
    },

    'auth.ubahSandi': async function (payload) {
      const pengurus = await wajibPengurus(DAFTAR_PERAN);
      const { data: userRes } = await sb.auth.getUser();
      const email = userRes && userRes.user && userRes.user.email;
      if (!email) throw new Error('Email sesi tidak ditemukan.');

      const cek = await sb.auth.signInWithPassword({
        email: email,
        password: String(payload.passwordLama || '')
      });
      if (cek.error) throw new Error('Kata sandi lama tidak sesuai.');

      const baru = String(payload.passwordBaru || '');
      if (baru.length < 6) throw new Error('Kata sandi baru minimal 6 karakter.');
      const { error } = await sb.auth.updateUser({ password: baru });
      if (error) throw new Error(error.message);
      await catatLog(pengurus, 'UBAH_SANDI', 'Akun', pengurus.id, 'Mengganti kata sandi sendiri');
      return { pesan: 'Kata sandi berhasil diperbarui.' };
    },

    // ============================================================
    // MODUL 1 — DASHBOARD
    // ============================================================
    'dashboard.ringkasan': async function () {
      const hariIni = tanggalHariIni();
      const perIni = periodeSekarang();
      const pengurusInti = adalahPeranPengurusInti(await ambilSesiPengurus());
      const [p, { data: kkList }, { data: wargaList }, statistik, tagihanList, { data: kasList }, { data: pgmList }, { data: agdList }, rekapRw] = await Promise.all([
        bacaPengaturanMap(),
        pengurusInti ? sb.from('keluarga').select('*') : { data: [] },
        pengurusInti ? sb.from('warga').select('*') : { data: [] },
        pengurusInti ? null : panggilRpc('statistik_publik'),
        bacaTagihanUntukHitungan(pengurusInti),
        sb.from('kas').select('*'),
        sb.from('pengumuman').select('*').order('dibuat_pada', { ascending: false }).limit(5),
        sb.from('agenda').select('*').gte('tanggal', hariIni).order('tanggal', { ascending: true }).limit(5),
        hitungRekapSetorRwInternal({})
      ]);

      const kkMap = {};
      (kkList || []).forEach(function (k) { kkMap[k.id] = k; });
      const kkAktif = (kkList || []).filter(function (k) { return k.status_aktif === 'Aktif'; });
      const wrgAktif = (wargaList || []).filter(function (w) { return w.status_aktif === 'Aktif'; });
      const jumlah = statistik || {
        kk_aktif: kkAktif.length,
        warga_aktif: wrgAktif.length,
        laki: wrgAktif.filter(function (w) { return w.jenis_kelamin === 'L'; }).length,
        perempuan: wrgAktif.filter(function (w) { return w.jenis_kelamin === 'P'; }).length
      };

      let iuranLunas = 0;
      let iuranBelumBayar = 0;
      let iuranMenunggak = 0;
      let nominalTunggakan = 0;

      (tagihanList || []).forEach(function (t) {
        const kk = kkMap[t.id_keluarga];
        const perangkatRt = pengurusInti ? (kk && kk.perangkat_rt) : t.perangkat_rt;
        if (perangkatRt && keAngka(t.sisa) > 0 && t.status !== 'Lunas') return;
        const st = hitungStatusTagihan(t, hariIni);
        if (String(t.periode || '').substring(0, 7) === perIni) {
          if (st === 'Lunas') iuranLunas++;
          else if (st === 'Menunggak') iuranMenunggak++;
          else iuranBelumBayar++;
        }
        if (st === 'Menunggak') nominalTunggakan += keAngka(t.sisa);
      });

      const saldoAwal = keAngka(p.saldo_awal_kas || 0) + keAngka(p.kas_uang_lama || 0);
      let totalIn = 0;
      let totalOut = 0;
      const kasByPeriode = {};

      (kasList || []).forEach(function (k) {
        const nom = keAngka(k.nominal);
        const per = String(k.tanggal || '').substring(0, 7);
        if (!kasByPeriode[per]) kasByPeriode[per] = { pemasukan: 0, pengeluaran: 0 };
        if (k.jenis === 'Pemasukan') { totalIn += nom; kasByPeriode[per].pemasukan += nom; }
        else { totalOut += nom; kasByPeriode[per].pengeluaran += nom; }
      });

      const grafikKas = [];
      const skrg = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(skrg.getFullYear(), skrg.getMonth() - i, 1);
        const ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        const bucket = kasByPeriode[ym] || { pemasukan: 0, pengeluaran: 0 };
        grafikKas.push({
          periode: ym,
          label: (NAMA_BULAN[d.getMonth() + 1] || ym).substring(0, 3) + ' ' + String(d.getFullYear()).substring(2),
          pemasukan: bucket.pemasukan,
          pengeluaran: bucket.pengeluaran
        });
      }

      const saldoKotor = saldoAwal + totalIn - totalOut;
      const saldoBersih = saldoKotor - rekapRw.setorRw - rekapRw.honorPenagih;

      const agendaMapped = (agdList || []).map(function (a) {
        return {
          id: a.id,
          judul: a.judul,
          kategori: a.kategori,
          tanggal: a.tanggal,
          waktuMulai: a.waktu_mulai || '',
          lokasi: a.lokasi || ''
        };
      });

      return {
        periode: perIni,
        ringkasan: {
          periodeIni: perIni,
          jumlahKk: jumlah.kk_aktif,
          totalKeluargaAktif: jumlah.kk_aktif,
          targetTotalRumah: keAngka(p.total_rumah || 97),
          jumlahWarga: jumlah.warga_aktif,
          totalWargaAktif: jumlah.warga_aktif,
          wargaLaki: jumlah.laki,
          wargaPerempuan: jumlah.perempuan,
          saldoKas: saldoBersih,
          kasUangLama: keAngka(p.kas_uang_lama || 0),
          iuranKeamanan: rekapRw.iuranKeamanan,
          iuranLunas: iuranLunas,
          iuranSebagian: 0,
          iuranBelumBayar: iuranBelumBayar,
          iuranMenunggak: iuranMenunggak,
          nominalTunggakan: nominalTunggakan,
          totalTunggakanNominal: nominalTunggakan,
          setorRw: rekapRw.setorRw,
          honorPenagih: rekapRw.honorPenagih
        },
        grafikKas: grafikKas,
        pengumumanTerbaru: pgmList || [],
        agendaTerdekat: agendaMapped,
        agendaMendatang: agendaMapped
      };
    },

    // ============================================================
    // MODUL 2 — DATA WARGA
    // ============================================================
    'warga.penghuniRumah': async function (payload) {
      const rows = await panggilRpc('penghuni_rumah', { p_id_keluarga: String((payload && payload.idKeluarga) || '') });
      return (rows || []).map(function (w) {
        return { nama: w.nama || '', hubunganKeluarga: w.hubungan || 'Anggota' };
      });
    },

    'warga.daftar': async function (filter) {
      const sesi = await ambilSesiPengurus();
      const q = String((filter && filter.cari) || '').trim().toLowerCase();
      const statusFilter = String((filter && filter.status) || '').trim();

      if (!adalahPeranPengurusInti(sesi)) {
        // Pengunjung & peran CCTV: rumah dan nama kepala keluarga; anggota dimuat per rumah
        let listPublik = await daftarRumahPublik();
        if (q) {
          listPublik = listPublik.filter(function (k) {
            // "E1.1", "e1 01", dan "E1 #01" dianggap sama
            const kode = (k.blok + '.' + k.noRumah.replace(/^[#\s0]+/, '')).toLowerCase();
            const qKode = q.replace(/[\s.#-]+0*/g, '.');
            return kode === qKode || kode.indexOf(qKode) === 0 ||
              (k.blok + ' ' + k.noRumah).toLowerCase().indexOf(q) > -1 ||
              k.kepalaKeluarga.toLowerCase().indexOf(q) > -1 ||
              k.alamat.toLowerCase().indexOf(q) > -1;
          });
        }
        return { modePublik: true, keluarga: listPublik, warga: [], bolehEdit: false };
      }

      const [{ data: kkRows, error: errKk }, { data: wrgRows, error: errWrg }] = await Promise.all([
        sb.from('keluarga').select('*'),
        sb.from('warga').select('*')
      ]);
      if (errKk) throw new Error(errKk.message);
      if (errWrg) throw new Error(errWrg.message);

      // Mode Pengurus Terautentikasi: ambil pula data sensitif dari tabel *_pribadi
      const [{ data: kkPrib, error: errKkPrib }, { data: wrgPrib, error: errWrgPrib }] = await Promise.all([
        sb.from('keluarga_pribadi').select('*'),
        sb.from('warga_pribadi').select('*')
      ]);
      // Jangan tampilkan data setengah jadi: formulir akan kosong dan menghapus NIK/tanggal lahir saat disimpan
      if (errKkPrib) throw new Error(errKkPrib.message);
      if (errWrgPrib) throw new Error(errWrgPrib.message);
      const kkPribMap = {};
      (kkPrib || []).forEach(function (p) { kkPribMap[p.id_keluarga] = p; });
      const wrgPribMap = {};
      (wrgPrib || []).forEach(function (p) { wrgPribMap[p.id_warga] = p; });

      let keluargaList = (kkRows || []).map(function (k) {
        const pr = kkPribMap[k.id] || {};
        return {
          id: k.id,
          noKk: pr.no_kk || '',
          kepalaKeluarga: k.kepala_keluarga || '',
          alamat: k.alamat || '',
          noRumah: k.no_rumah || '',
          blok: k.blok || '',
          rt: k.rt || '04',
          rw: k.rw || '23',
          noWa: pr.no_wa || '',
          setujuWhatsApp: Boolean(k.setuju_whatsapp),
          perangkatRt: Boolean(k.perangkat_rt),
          statusAktif: k.status_aktif || 'Aktif',
          tanggalMasuk: k.tanggal_masuk || '',
          tanggalPindah: k.tanggal_pindah || '',
          catatan: k.catatan || ''
        };
      });

      let wargaList = (wrgRows || []).map(function (w) {
        const pr = wrgPribMap[w.id] || {};
        return {
          id: w.id,
          idKeluarga: w.id_keluarga,
          nik: pr.nik || '',
          nama: w.nama || '',
          jenisKelamin: w.jenis_kelamin || 'L',
          tanggalLahir: rapikanTanggal(pr.tanggal_lahir),
          usia: hitungUsia(rapikanTanggal(pr.tanggal_lahir)),
          hubunganKeluarga: w.hubungan_keluarga || 'Anggota',
          noWa: pr.no_wa || '',
          setujuWhatsApp: Boolean(w.setuju_whatsapp),
          rt: w.rt || '04',
          rw: w.rw || '23',
          statusAktif: w.status_aktif || 'Aktif',
          tanggalMasuk: w.tanggal_masuk || '',
          tanggalPindah: w.tanggal_pindah || ''
        };
      });

      if (statusFilter) {
        keluargaList = keluargaList.filter(function (k) { return k.statusAktif === statusFilter; });
        wargaList = wargaList.filter(function (w) { return w.statusAktif === statusFilter; });
      }
      if (q) {
        const kkCocok = {};
        wargaList.forEach(function (w) {
          if (w.nama.toLowerCase().indexOf(q) > -1 || w.nik.toLowerCase().indexOf(q) > -1) {
            kkCocok[w.idKeluarga] = true;
          }
        });
        keluargaList = keluargaList.filter(function (k) {
          return k.kepalaKeluarga.toLowerCase().indexOf(q) > -1 ||
            k.noRumah.toLowerCase().indexOf(q) > -1 ||
            k.blok.toLowerCase().indexOf(q) > -1 ||
            k.alamat.toLowerCase().indexOf(q) > -1 ||
            k.noKk.toLowerCase().indexOf(q) > -1 ||
            Boolean(kkCocok[k.id]);
        });
        const idKkSet = {};
        keluargaList.forEach(function (k) { idKkSet[k.id] = true; });
        wargaList = wargaList.filter(function (w) {
          return idKkSet[w.idKeluarga] || w.nama.toLowerCase().indexOf(q) > -1;
        });
      }

      keluargaList.sort(bandingkanBlokNoRumah);
      const urutanRumah = {};
      (kkRows || []).slice().sort(bandingkanBlokNoRumah).forEach(function (k, i) { urutanRumah[k.id] = i; });
      wargaList.sort(function (a, b) {
        if (a.idKeluarga !== b.idKeluarga) return (urutanRumah[a.idKeluarga] || 0) - (urutanRumah[b.idKeluarga] || 0);
        return bandingkanAnggotaKeluarga(a, b);
      });
      const bolehEdit = ['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris'].indexOf(sesi.peran) > -1;
      return { modePublik: false, keluarga: keluargaList, warga: wargaList, bolehEdit: bolehEdit };
    },

    'warga.simpanKeluarga': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const nama = String((data && data.kepalaKeluarga) || '').trim();
      if (!nama) throw new Error('Nama kepala keluarga wajib diisi.');

      const now = new Date().toISOString();
      const idKk = data.id ? String(data.id) : buatId('KK');
      const statusAktif = data.statusAktif || 'Aktif';
      const perangkatRt = keBoolean(data.perangkatRt);

      const rowKk = {
        id: idKk,
        kepala_keluarga: nama,
        blok: String(data.blok || '').trim(),
        no_rumah: String(data.noRumah || '').trim(),
        alamat: String(data.alamat || '').trim(),
        rt: String(data.rt || '04').trim(),
        rw: String(data.rw || '23').trim(),
        setuju_whatsapp: keBoolean(data.setujuWhatsApp),
        perangkat_rt: perangkatRt,
        status_aktif: statusAktif,
        tanggal_masuk: data.tanggalMasuk || tanggalHariIni(),
        tanggal_pindah: statusAktif === 'Pindah' ? (data.tanggalPindah || tanggalHariIni()) : '',
        catatan: String(data.catatan || '').trim(),
        diperbarui_pada: now
      };

      const { data: kkLama } = data.id
        ? await sb.from('keluarga').select('kepala_keluarga').eq('id', idKk).maybeSingle()
        : { data: null };
      const { error } = await sb.from('keluarga').upsert(rowKk, { onConflict: 'id' });
      if (error) throw new Error(error.message);

      // Nama kepala keluarga juga tersimpan di daftar anggota: samakan keduanya
      if (kkLama && kkLama.kepala_keluarga && kkLama.kepala_keluarga !== nama) {
        const { error: galatNama } = await sb.from('warga').update({ nama: nama })
          .eq('id_keluarga', idKk).eq('nama', kkLama.kepala_keluarga);
        if (galatNama) throw new Error('Data keluarga tersimpan, tetapi nama di daftar anggota gagal diubah: ' + galatNama.message);
      }

      await sb.from('keluarga_pribadi').upsert({
        id_keluarga: idKk,
        no_kk: String(data.noKk || '').trim(),
        no_wa: normWa(data.noWa)
      }, { onConflict: 'id_keluarga' });

      // Jika tambah baru, buat pula baris Kepala Keluarga di tabel warga
      if (!data.id && data.buatAnggotaKepala !== false) {
        const idWrg = buatId('WRG');
        await sb.from('warga').insert({
          id: idWrg,
          id_keluarga: idKk,
          nama: nama,
          jenis_kelamin: data.jenisKelaminKepala || 'L',
          hubungan_keluarga: 'Kepala Keluarga',
          setuju_whatsapp: rowKk.setuju_whatsapp,
          rt: rowKk.rt,
          rw: rowKk.rw,
          status_aktif: statusAktif,
          tanggal_masuk: rowKk.tanggal_masuk
        });
        await sb.from('warga_pribadi').upsert({
          id_warga: idWrg,
          nik: String(data.nikKepala || '').trim(),
          tanggal_lahir: data.tanggalLahirKepala || '',
          no_wa: normWa(data.noWa)
        });
      }

      // Jika ditandai Perangkat RT (bebas iuran), bersihkan tagihan belum bayar miliknya
      if (perangkatRt) {
        await sb.from('tagihan')
          .delete()
          .eq('id_keluarga', idKk)
          .lte('terbayar', 0)
          .neq('status', 'Lunas');
      }

      await catatLog(user, data.id ? 'UBAH_KELUARGA' : 'TAMBAH_KELUARGA', 'Warga', idKk, 'Menyimpan KK ' + nama);
      return { id: idKk };
    },

    'warga.simpanWarga': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const nama = String((data && data.nama) || '').trim();
      if (!nama || !data.idKeluarga) throw new Error('Keluarga dan nama warga wajib diisi.');

      const idWrg = data.id ? String(data.id) : buatId('WRG');
      const statusAktif = data.statusAktif || 'Aktif';
      const { data: wargaLama } = data.id
        ? await sb.from('warga').select('nama').eq('id', idWrg).maybeSingle()
        : { data: null };
      const { error } = await sb.from('warga').upsert({
        id: idWrg,
        id_keluarga: String(data.idKeluarga),
        nama: nama,
        jenis_kelamin: data.jenisKelamin || 'L',
        hubungan_keluarga: data.hubunganKeluarga || 'Anggota',
        setuju_whatsapp: keBoolean(data.setujuWhatsApp),
        rt: String(data.rt || '04').trim(),
        rw: String(data.rw || '23').trim(),
        status_aktif: statusAktif,
        tanggal_pindah: statusAktif === 'Pindah' ? tanggalHariIni() : '',
        diperbarui_pada: new Date().toISOString()
      }, { onConflict: 'id' });
      if (error) throw new Error(error.message);

      const { error: galatPribadi } = await sb.from('warga_pribadi').upsert({
        id_warga: idWrg,
        nik: String(data.nik || '').trim(),
        tanggal_lahir: rapikanTanggal(data.tanggalLahir),
        no_wa: normWa(data.noWa)
      }, { onConflict: 'id_warga' });
      if (galatPribadi) throw new Error('Nama tersimpan, tetapi NIK, tanggal lahir, dan No WA gagal disimpan: ' + galatPribadi.message);

      // Bila yang diganti namanya adalah kepala keluarga, kolom Kepala Keluarga ikut berubah
      if (wargaLama && wargaLama.nama && wargaLama.nama !== nama) {
        const { error: galatKepala } = await sb.from('keluarga').update({ kepala_keluarga: nama })
          .eq('id', String(data.idKeluarga)).eq('kepala_keluarga', wargaLama.nama);
        if (galatKepala) throw new Error('Data warga tersimpan, tetapi kolom Kepala Keluarga gagal diubah: ' + galatKepala.message);
      }

      await catatLog(user, data.id ? 'UBAH_WARGA' : 'TAMBAH_WARGA', 'Warga', idWrg, 'Menyimpan warga ' + nama);
      return { id: idWrg };
    },

    'warga.arsipkanKeluarga': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const tgl = payload.tanggalPindah || tanggalHariIni();
      const rumah = await labelRumah(payload.idKeluarga);
      const { error } = await sb.from('keluarga').update({
        status_aktif: 'Pindah',
        tanggal_pindah: tgl,
        catatan: String(payload.alasan || 'Pindah').trim(),
        diperbarui_pada: new Date().toISOString()
      }).eq('id', payload.idKeluarga);
      if (error) throw new Error(error.message);
      await sb.from('warga').update({ status_aktif: 'Pindah', tanggal_pindah: tgl }).eq('id_keluarga', payload.idKeluarga);
      await catatLog(user, 'ARSIP_KELUARGA', 'Warga', payload.idKeluarga, 'Menandai pindah: ' + rumah);
      return { ok: true };
    },

    'warga.hapusKeluarga': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const rumah = await labelRumah(payload.idKeluarga);
      const { error } = await sb.from('keluarga').delete().eq('id', payload.idKeluarga);
      if (error) throw new Error(error.message);
      await catatLog(user, 'HAPUS_KELUARGA', 'Warga', payload.idKeluarga, 'Menghapus KK beserta anggota: ' + rumah);
      return { pesan: 'Data keluarga beserta anggotanya telah dihapus.' };
    },

    'warga.hapusWarga': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const { data: w } = await sb.from('warga').select('*').eq('id', payload.idWarga).maybeSingle();
      const rumah = w ? await labelRumah(w.id_keluarga) : '';
      const { error } = await sb.from('warga').delete().eq('id', payload.idWarga);
      if (error) throw new Error(error.message);
      await catatLog(user, 'HAPUS_WARGA', 'Warga', payload.idWarga, 'Menghapus warga ' + (w ? w.nama + ' (' + rumah + ')' : payload.idWarga));
      return { pesan: 'Data warga berhasil dihapus.' };
    },

    'warga.persetujuanWa': async function (payload) {
      await wajibPengurus();
      return { ok: true, setujuWhatsApp: keBoolean(payload && payload.setuju) };
    },

    // payload.periksa = true: hanya menghitung apa yang akan berubah, tanpa menyimpan
    'warga.imporExcel': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const rows = payload && payload.rows;
      if (!Array.isArray(rows) || rows.length < 2) {
        throw new Error('Gunakan unggah file Excel (.xlsx) yang memiliki minimal 1 baris data.');
      }

      // ---------- 1. Baca isi file ----------
      const bakuHeader = function (h) { return String(h || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
      // File hasil ekspor punya baris judul di atas header
      const barisHeader = rows.slice(0, 15).findIndex(function (r) {
        const h = (r || []).map(bakuHeader);
        return h.indexOf('kepalakeluarga') > -1 || h.indexOf('namakepalakeluarga') > -1 || h.indexOf('nama') > -1;
      });
      if (barisHeader < 0) throw new Error('Kolom header "kepalaKeluarga" tidak ditemukan.');
      const headers = rows[barisHeader].map(bakuHeader);
      const kolom = function () {
        for (let i = 0; i < arguments.length; i++) {
          const n = headers.indexOf(arguments[i]);
          if (n > -1) return n;
        }
        return -1;
      };
      let iSetuju = kolom('setujuwhatsapp', 'setujuwa', 'persetujuanwa');
      if (iSetuju < 0) iSetuju = headers.findIndex(function (h) { return h.indexOf('setuju') > -1 && h.indexOf('wa') > -1; });
      let iPerangkat = kolom('perangkatrt', 'perangkat', 'bebasiuran');
      if (iPerangkat < 0) iPerangkat = headers.findIndex(function (h) { return h.indexOf('perangkat') > -1; });
      const K = {
        namaKk: kolom('kepalakeluarga', 'namakepalakeluarga', 'nama'), namaWarga: kolom('namawarga'),
        blok: kolom('blok'), no: kolom('norumah'), alamat: kolom('alamat'), rt: kolom('rt'), rw: kolom('rw'),
        noKk: kolom('nokk'), nik: kolom('nonik', 'nik'), wa: kolom('nowa'), hub: kolom('hubungan'),
        jk: kolom('jk', 'jeniskelamin'), lahir: kolom('tanggallahir'), status: kolom('status', 'statusaktif'),
        setuju: iSetuju, perangkat: iPerangkat
      };

      const kunciRumah = function (blok, no) {
        const b = String(blok || '').toUpperCase().replace(/BLOK/, '').replace(/\s/g, '');
        const n = String(no || '').toUpperCase().replace(/[#\s]/g, '').replace(/^0+/, '');
        return b && n ? b + '|' + n : '';
      };
      const bakuNama = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
      const nikSah = function (s) { return /^\d{16}$/.test(String(s || '')); };
      const adalahKepala = function (h) { return String(h || '').trim().toLowerCase() === 'kepala keluarga'; };

      const orangFile = [];
      const masalah = [];
      for (let r = barisHeader + 1; r < rows.length; r++) {
        const row = rows[r] || [];
        const sel = function (i) {
          const s = i > -1 && row[i] !== undefined && row[i] !== null ? String(row[i]).trim() : '';
          return s;
        };
        const isi = function (i) { const s = sel(i); return s === '-' ? '' : s; };
        const namaKk = sel(K.namaKk);
        if (!namaKk) {
          if (sel(K.namaWarga)) masalah.push('Baris ' + (r + 1) + ': kolom Kepala Keluarga kosong.');
          continue;
        }
        const kunci = kunciRumah(sel(K.blok), sel(K.no));
        if (!kunci) {
          masalah.push('Baris ' + (r + 1) + ': Blok atau No Rumah kosong.');
          continue;
        }
        const st = sel(K.status);
        const nama = sel(K.namaWarga) || namaKk;
        let hub = sel(K.hub);
        if (!hub && (K.hub < 0 || bakuNama(nama) === bakuNama(namaKk))) hub = 'Kepala Keluarga';
        orangFile.push({
          baris: r + 1, kunci: kunci, blok: sel(K.blok), no: sel(K.no), namaKk: namaKk, nama: nama, hub: hub,
          alamat: isi(K.alamat), rt: isi(K.rt), rw: isi(K.rw), noKk: isi(K.noKk), nik: isi(K.nik), wa: normWa(isi(K.wa)),
          jk: isi(K.jk).toUpperCase().charAt(0), lahir: K.lahir > -1 ? rapikanTanggal(isi(K.lahir)) : '',
          status: !st || st === '-' ? '' : (/kosong/i.test(st) ? 'Rumah Kosong' : (/pindah/i.test(st) ? 'Pindah' : 'Aktif')),
          setuju: isi(K.setuju) ? keBoolean(isi(K.setuju)) : null,
          perangkat: isi(K.perangkat) ? keBoolean(isi(K.perangkat)) : null
        });
      }

      // ---------- 2. Baca data yang sudah ada ----------
      const hasilBaca = await Promise.all(['keluarga', 'warga', 'keluarga_pribadi', 'warga_pribadi'].map(function (t) {
        return sb.from(t).select('*');
      }));
      // Tanpa data lama, semua orang akan dianggap baru dan tersimpan dobel
      hasilBaca.forEach(function (h) {
        if (h.error || !h.data) throw new Error('Data lama gagal dibaca, impor dibatalkan. ' + (h.error ? h.error.message : ''));
      });
      const kkLama = {};
      hasilBaca[0].data.forEach(function (k) {
        const q = kunciRumah(k.blok, k.no_rumah);
        if (q && (!kkLama[q] || (kkLama[q].status_aktif === 'Pindah' && k.status_aktif !== 'Pindah'))) kkLama[q] = k;
      });
      const kkPrib = {};
      hasilBaca[2].data.forEach(function (p) { kkPrib[p.id_keluarga] = p; });
      const wrgPrib = {};
      hasilBaca[3].data.forEach(function (p) { wrgPrib[p.id_warga] = p; });

      // ---------- 3. Cocokkan per rumah ----------
      const perRumah = {};
      orangFile.forEach(function (o) { (perRumah[o.kunci] = perRumah[o.kunci] || []).push(o); });

      const simpanKk = [], simpanKkPrib = [], simpanWrg = [], simpanWrgPrib = [], idPindah = [], idPerangkat = [];
      const ringkas = { rumahBaru: [], orangBaru: [], gantiNama: [], dipindahkan: [], tidakAdaDiExcel: [] };
      let ditambah = 0;
      let diperbarui = 0;

      Object.keys(perRumah).forEach(function (kunci) {
        const grup = perRumah[kunci];
        const rumah = grup[0].blok.toUpperCase() + ' #' + grup[0].no.replace(/^#/, '');
        const lama = kkLama[kunci] || null;
        const idKk = lama ? lama.id : buatId('KK');
        const sisa = hasilBaca[1].data.filter(function (w) { return w.id_keluarga === idKk; });
        sisa.sort(function (a, b) { return (a.status_aktif === 'Aktif' ? 0 : 1) - (b.status_aktif === 'Aktif' ? 0 : 1); });

        const cocokkan = function (kunciFile, kunciLama, harusUnik) {
          grup.forEach(function (o) {
            const q = kunciFile(o);
            if (o.lama || !q) return;
            const calon = sisa.filter(function (w) { return kunciLama(w) === q; });
            if (!calon.length) return;
            if (harusUnik && (calon.length > 1 || grup.filter(function (x) { return kunciFile(x) === q; }).length > 1)) return;
            o.lama = calon[0];
            sisa.splice(sisa.indexOf(calon[0]), 1);
          });
        };
        const pr = function (w) { return wrgPrib[w.id] || {}; };
        // Satu NIK yang dipakai beberapa anggota tidak dipakai sebagai patokan
        cocokkan(function (o) { return nikSah(o.nik) ? o.nik : ''; }, function (w) { return String(pr(w).nik || '').trim(); }, true);
        cocokkan(function (o) { return bakuNama(o.nama); }, function (w) { return bakuNama(w.nama); }, false);
        // Nama dan NIK berubah, tetapi hubungan dan tanggal lahir masih sama: orang yang sama
        cocokkan(
          function (o) { return /^\d{4}-\d{2}-\d{2}$/.test(o.lahir) && o.hub ? o.hub.toLowerCase() + '|' + o.lahir : ''; },
          function (w) { return String(w.hubungan_keluarga || '').toLowerCase() + '|' + rapikanTanggal(pr(w).tanggal_lahir); }, true
        );

        grup.forEach(function (o) {
          if (!o.hub && o.lama) o.hub = o.lama.hubungan_keluarga || '';
          if (!o.hub) masalah.push('Baris ' + o.baris + ' (' + rumah + ', ' + o.nama + '): kolom Hubungan kosong.');
        });
        const kepala = grup.filter(function (o) { return adalahKepala(o.hub) && o.status !== 'Pindah'; });
        if (kepala.length > 1) {
          masalah.push(rumah + ': ada ' + kepala.length + ' kepala keluarga di Excel (' + kepala.map(function (o) { return o.nama; }).join(', ') + ').');
        }
        const namaDilihat = {};
        grup.forEach(function (o) {
          const q = bakuNama(o.nama);
          if (q && namaDilihat[q]) masalah.push('Baris ' + o.baris + ' (' + rumah + '): ' + o.nama + ' tertulis dua kali.');
          namaDilihat[q] = true;
        });

        const utama = kepala[0] || grup.find(function (o) { return o.status !== 'Pindah'; }) || grup[0];
        // Status "Pindah" milik satu anggota tidak boleh mengubah status rumahnya
        const adaStatus = [utama].concat(grup).find(function (o) { return o.status && o.status !== 'Pindah'; });
        const semuaPindah = grup.every(function (o) { return o.status === 'Pindah'; });
        const statusRumah = adaStatus ? adaStatus.status : (semuaPindah ? 'Pindah' : (lama ? lama.status_aktif : 'Aktif'));
        const pilih = function (f, cadangan) {
          if (utama[f] !== null && utama[f] !== '') return utama[f];
          const o = grup.find(function (x) { return x[f] !== null && x[f] !== ''; });
          return o ? o[f] : cadangan;
        };
        const setujuRumah = Boolean(pilih('setuju', lama ? lama.setuju_whatsapp : false));
        const perangkatRumah = Boolean(pilih('perangkat', lama ? lama.perangkat_rt : false));
        const rt = pilih('rt', (lama && lama.rt) || '04');
        const rw = pilih('rw', (lama && lama.rw) || '23');

        simpanKk.push({
          id: idKk,
          kepala_keluarga: kepala[0] ? kepala[0].nama : utama.namaKk,
          blok: lama ? lama.blok : utama.blok,
          no_rumah: lama ? lama.no_rumah : utama.no,
          alamat: pilih('alamat', (lama && lama.alamat) || ''),
          rt: rt,
          rw: rw,
          setuju_whatsapp: setujuRumah,
          perangkat_rt: perangkatRumah,
          status_aktif: statusRumah,
          diperbarui_pada: new Date().toISOString()
        });
        const kkP = kkPrib[idKk] || {};
        simpanKkPrib.push({ id_keluarga: idKk, no_kk: pilih('noKk', kkP.no_kk || ''), no_wa: pilih('wa', kkP.no_wa || '') });
        if (perangkatRumah) idPerangkat.push(idKk);
        if (lama) diperbarui++; else { ditambah++; ringkas.rumahBaru.push(rumah); }
        if (statusRumah === 'Rumah Kosong') return;

        grup.forEach(function (o) {
          const w = o.lama;
          const p = w ? pr(w) : {};
          const id = w ? w.id : buatId('WRG');
          const nik = o.nik || p.nik || '';
          // Kolom JK kosong: pakai data lama, lalu NIK (tanggal lahir perempuan ditambah 40), lalu hubungan
          const jk = o.jk === 'P' || o.jk === 'L' ? o.jk
            : ((w && w.jenis_kelamin) || (nikSah(nik) ? (Number(nik.substring(6, 8)) > 40 ? 'P' : 'L') : (/istri/i.test(o.hub) ? 'P' : 'L')));
          if (!w) ringkas.orangBaru.push(rumah + ' ' + o.nama + ' (' + o.hub + ')');
          else if (String(w.nama).trim() !== o.nama) ringkas.gantiNama.push(rumah + ' ' + w.nama + ' → ' + o.nama);
          simpanWrg.push({
            id: id,
            id_keluarga: idKk,
            nama: o.nama,
            jenis_kelamin: jk,
            hubungan_keluarga: o.hub,
            setuju_whatsapp: o.setuju !== null ? o.setuju : (w ? Boolean(w.setuju_whatsapp) : setujuRumah),
            rt: rt,
            rw: rw,
            status_aktif: o.status === 'Pindah' ? 'Pindah' : statusRumah
          });
          simpanWrgPrib.push({
            id_warga: id, nik: nik, tanggal_lahir: o.lahir || rapikanTanggal(p.tanggal_lahir), no_wa: o.wa || p.no_wa || ''
          });
        });

        // Kepala keluarga aktif yang lama tidak ada lagi di Excel: penghuninya berganti, yang lama ditandai Pindah
        const aktifTersisa = sisa.filter(function (w) { return w.status_aktif === 'Aktif'; });
        const berganti = kepala.length === 1 && aktifTersisa.some(function (w) { return adalahKepala(w.hubungan_keluarga); });
        aktifTersisa.forEach(function (w) {
          const teks = rumah + ' ' + w.nama + ' (' + w.hubungan_keluarga + ')';
          if (berganti) { idPindah.push(w.id); ringkas.dipindahkan.push(teks); } else ringkas.tidakAdaDiExcel.push(teks);
        });
      });

      if (masalah.length) {
        throw new Error('Impor dibatalkan, tidak ada data yang berubah. Perbaiki dulu di Excel:\n' +
          masalah.slice(0, 8).join('\n') + (masalah.length > 8 ? '\n… dan ' + (masalah.length - 8) + ' lainnya.' : ''));
      }
      if (!simpanKk.length) throw new Error('Tidak ada baris data yang bisa diimpor.');

      const hasil = { ditambah: ditambah, diperbarui: diperbarui, gagal: [], ringkas: ringkas };
      if (payload.periksa) return hasil;

      // ---------- 4. Simpan ----------
      const wajibBerhasil = async function (kueri) {
        const h = await kueri;
        if (h.error) throw new Error('Impor berhenti di tengah: ' + h.error.message + ' Ulangi impor dengan file yang sama.');
      };
      await wajibBerhasil(sb.from('keluarga').upsert(simpanKk, { onConflict: 'id' }));
      await wajibBerhasil(sb.from('keluarga_pribadi').upsert(simpanKkPrib, { onConflict: 'id_keluarga' }));
      if (idPindah.length) {
        await wajibBerhasil(sb.from('warga').update({ status_aktif: 'Pindah', tanggal_pindah: tanggalHariIni() }).in('id', idPindah));
      }
      if (simpanWrg.length) {
        await wajibBerhasil(sb.from('warga').upsert(simpanWrg, { onConflict: 'id' }));
        await wajibBerhasil(sb.from('warga_pribadi').upsert(simpanWrgPrib, { onConflict: 'id_warga' }));
      }
      if (idPerangkat.length) {
        await wajibBerhasil(sb.from('tagihan').delete().in('id_keluarga', idPerangkat).lte('terbayar', 0).neq('status', 'Lunas'));
      }
      await catatLog(user, 'IMPOR_WARGA', 'Warga', '', 'Impor Excel: ' + simpanKk.length + ' rumah, ' +
        ringkas.orangBaru.length + ' orang baru, ' + idPindah.length + ' ditandai pindah');
      return hasil;
    },

    'warga.eksporExcel': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      await pastikanIzinUnduh(user, payload && payload.izin);
      const data = await handlers['warga.daftar']({});
      const p = await bacaPengaturanMap();
      const namaRt = p.nama_rt || 'RT 04';
      const namaRw = p.nama_rw || 'RW 23';

      const wargaByKk = {};
      data.warga.forEach(function (w) {
        if (!wargaByKk[w.idKeluarga]) wargaByKk[w.idKeluarga] = [];
        wargaByKk[w.idKeluarga].push(w);
      });

      const header = [
        'No', 'Blok', 'No_Rumah', 'Kepala_Keluarga', 'No_KK', 'No_NIK',
        'Nama_Warga', 'JK', 'Tanggal_Lahir', 'Hubungan', 'Alamat',
        'RT', 'RW', 'No_WA', 'Setuju_WA', 'Perangkat_RT', 'Status', 'ID_KK'
      ];
      const rows = [header];
      let nomor = 1;

      data.keluarga.forEach(function (kk) {
        const anggota = (wargaByKk[kk.id] || []).slice().sort(bandingkanAnggotaKeluarga);
        if (anggota.length) {
          anggota.forEach(function (w) {
            rows.push([
              nomor++, kk.blok, kk.noRumah, kk.kepalaKeluarga, String(kk.noKk || ''), String(w.nik || ''),
              w.nama, w.jenisKelamin, w.tanggalLahir, w.hubunganKeluarga, kk.alamat,
              kk.rt, kk.rw, String(w.noWa || kk.noWa || ''), w.setujuWhatsApp ? 'Ya' : 'Tidak',
              kk.perangkatRt ? 'Ya' : 'Tidak', w.statusAktif || kk.statusAktif, kk.id
            ]);
          });
        } else {
          rows.push([
            nomor++, kk.blok, kk.noRumah, kk.kepalaKeluarga, String(kk.noKk || ''), '',
            kk.statusAktif === 'Rumah Kosong' ? 'Rumah Kosong' : kk.kepalaKeluarga, '', '',
            kk.statusAktif === 'Rumah Kosong' ? '-' : 'Kepala Keluarga', kk.alamat,
            kk.rt, kk.rw, String(kk.noWa || ''), kk.setujuWhatsApp ? 'Ya' : 'Tidak',
            kk.perangkatRt ? 'Ya' : 'Tidak', kk.statusAktif, kk.id
          ]);
        }
      });

      const kkAktif = data.keluarga.filter(function (k) { return k.statusAktif === 'Aktif'; }).length;
      const kkKosong = data.keluarga.filter(function (k) { return k.statusAktif === 'Rumah Kosong'; }).length;
      const kkPerangkat = data.keluarga.filter(function (k) { return k.statusAktif === 'Aktif' && k.perangkatRt; }).length;
      const wrgAktif = data.warga.filter(function (w) { return w.statusAktif === 'Aktif'; }).length;

      const xlsxBase64 = buatXlsxGayaSapBase64('Data Warga', rows, {
        judul: 'LAPORAN DATA WARGA — ' + namaRt + ' / ' + namaRw + ' RINDANG GARDEN',
        subjudul: 'Tanggal Cetak: ' + tanggalHariIni() + '  |  Dicetak Oleh: ' + user.nama +
          '  |  KK Aktif: ' + kkAktif + '  |  Rumah Kosong: ' + kkKosong + '  |  Perangkat RT: ' + kkPerangkat + '  |  Warga Aktif: ' + wrgAktif + ' Jiwa',
        footer: 'TOTAL RINGKASAN:  ' + data.keluarga.length + ' Rumah / KK  •  ' + (rows.length - 1) + ' Baris Data Warga',
        kolomTengah: [1, 2, 3, 8, 9, 12, 13, 15, 16, 17],
        kolomTebal: [2, 3, 4],
        kolomSetujuWa: 15,
        kolomPerangkat: 16,
        kolomStatus: 17
      });

      await catatUnduhan(user, 'UNDUH_EXCEL_WARGA', '', 'Mengunduh Excel Data Warga: ' + data.keluarga.length + ' rumah, ' +
        data.warga.length + ' orang (memuat NIK dan No KK)');
      return {
        namaFile: 'Laporan-Data-Warga-' + tanggalHariIni() + '.xlsx',
        xlsxBase64: xlsxBase64,
        rows: rows
      };
    },

    // ============================================================
    // MODUL 3 — IURAN & QRIS
    // ============================================================
    'iuran.daftarJenis': async function () {
      const { data, error } = await sb.from('jenis_iuran').select('*').order('dibuat_pada', { ascending: true });
      if (error) throw new Error(error.message);
      return (data || []).map(function (j) {
        return {
          id: j.id,
          nama: j.nama,
          kategori: j.kategori,
          nominalDefault: keAngka(j.nominal_default),
          rt: j.rt || '04',
          rw: j.rw || '23',
          wajibBulanan: Boolean(j.wajib_bulanan),
          aktif: Boolean(j.aktif),
          keterangan: j.keterangan || ''
        };
      });
    },

    'iuran.simpanJenis': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Bendahara']);
      const nama = String((data && data.nama) || '').trim();
      if (!nama) throw new Error('Nama jenis iuran wajib diisi.');
      const id = data.id ? String(data.id) : buatId('JNS');
      const { error } = await sb.from('jenis_iuran').upsert({
        id: id,
        nama: nama,
        kategori: data.kategori || 'Keamanan',
        nominal_default: keAngka(data.nominalDefault),
        rt: String(data.rt || '04').trim(),
        rw: String(data.rw || '23').trim(),
        wajib_bulanan: keBoolean(data.wajibBulanan),
        aktif: data.aktif !== false,
        keterangan: String(data.keterangan || '').trim()
      }, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      await catatLog(user, 'SIMPAN_JENIS_IURAN', 'Iuran', id, 'Menyimpan jenis iuran ' + nama);
      return { id: id };
    },

    'iuran.hapusJenis': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Bendahara']);
      const { error } = await sb.from('jenis_iuran').delete().eq('id', payload.idJenis);
      if (error) throw new Error('Jenis iuran tidak dapat dihapus karena masih memiliki data tagihan terkait.');
      await catatLog(user, 'HAPUS_JENIS_IURAN', 'Iuran', payload.idJenis, 'Menghapus jenis iuran');
      return { pesan: 'Jenis iuran berhasil dihapus.' };
    },

    'iuran.generateBulanan': async function (params) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Bendahara']);
      const periode = String((params && params.periode) || periodeSekarang()).trim();
      if (!/^\d{4}-\d{2}$/.test(periode)) throw new Error('Format periode harus YYYY-MM.');

      const [{ data: semuaKk }, { data: semuaJenis }, { data: tagihanAda }] = await Promise.all([
        sb.from('keluarga').select('*').eq('status_aktif', 'Aktif'),
        sb.from('jenis_iuran').select('*').eq('aktif', true).eq('wajib_bulanan', true),
        sb.from('tagihan').select('id_keluarga, id_jenis_iuran, periode').eq('periode', periode)
      ]);

      if (!semuaKk || !semuaKk.length) throw new Error('Tidak ada Kepala Keluarga berstatus Aktif.');
      if (!semuaJenis || !semuaJenis.length) throw new Error('Tidak ada Jenis Iuran Aktif yang diset Bulanan Otomatis.');

      const kunciAda = {};
      (tagihanAda || []).forEach(function (t) {
        kunciAda[t.id_keluarga + '|' + t.id_jenis_iuran + '|' + t.periode] = true;
      });

      const jatuhTempo = periode + '-10';
      const statusAwal = tanggalHariIni() > jatuhTempo ? 'Menunggak' : 'Belum Bayar';
      const barisBaru = [];
      let dilewati = 0;
      let dilewatiPerangkat = 0;

      semuaKk.forEach(function (kk) {
        if (kk.perangkat_rt) {
          dilewatiPerangkat++;
          return;
        }
        semuaJenis.forEach(function (ji) {
          const jiRt = normKodeWilayah(ji.rt);
          const kkRt = normKodeWilayah(kk.rt);
          if (jiRt && kkRt && jiRt !== kkRt) return;
          const key = kk.id + '|' + ji.id + '|' + periode;
          if (kunciAda[key]) { dilewati++; return; }
          const nom = keAngka(ji.nominal_default);
          barisBaru.push({
            id: buatId('TGH'),
            id_keluarga: kk.id,
            id_jenis_iuran: ji.id,
            nama_iuran: ji.nama,
            periode: periode,
            nominal: nom,
            terbayar: 0,
            sisa: nom,
            jatuh_tempo: jatuhTempo,
            status: statusAwal,
            rt: kk.rt || '04',
            rw: kk.rw || '23'
          });
        });
      });

      if (barisBaru.length > 0) {
        const { error } = await sb.from('tagihan').insert(barisBaru);
        if (error) throw new Error(error.message);
      }

      await catatLog(user, 'GENERATE_TAGIHAN', 'Iuran', periode, 'Membuat ' + barisBaru.length + ' tagihan');
      return { periode: periode, dibuat: barisBaru.length, dilewati: dilewati, dilewatiPerangkat: dilewatiPerangkat };
    },

    'iuran.perbaruiTunggakan': async function () {
      await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Bendahara']);
      const hariIni = tanggalHariIni();
      const { data: belum } = await sb.from('tagihan').select('id, jatuh_tempo').eq('status', 'Belum Bayar');
      const lewat = (belum || []).filter(function (t) { return t.jatuh_tempo && hariIni > t.jatuh_tempo; }).map(function (t) { return t.id; });
      if (lewat.length > 0) {
        await sb.from('tagihan').update({ status: 'Menunggak', diperbarui_pada: new Date().toISOString() }).in('id', lewat);
      }
      return { diperbaruiKeMenunggak: lewat.length };
    },

    'iuran.daftarTagihan': async function (filter) {
      const sesi = await ambilSesiPengurus();
      const periode = String((filter && filter.periode) || '').trim();
      const status = String((filter && filter.status) || '').trim();
      const cari = String((filter && filter.cari) || '').trim().toLowerCase();
      const hariIni = tanggalHariIni();

      const pengurusInti = adalahPeranPengurusInti(sesi);
      if (!pengurusInti) {
        // Pengunjung: tidak ada daftar tagihan. Tagihan dimuat per rumah lewat iuran.tagihanRumah.
        const [pPublik, rumah, anonim] = await Promise.all([
          bacaPengaturanMap(), daftarRumahPublik(), panggilRpc('tagihan_anonim')
        ]);
        const periodeAda = {};
        (anonim || []).forEach(function (t) {
          if (!t.perangkat_rt && keAngka(t.sisa) > 0 && ['Lunas', 'Menunggu Verifikasi'].indexOf(t.status) === -1) {
            periodeAda[String(t.periode || '').substring(0, 7)] = true;
          }
        });
        return {
          modePublik: true,
          rumahPublik: rumah,
          periodePublik: Object.keys(periodeAda).filter(Boolean).sort(),
          tagihan: [],
          belumLunasPerKk: {},
          pembayaran: [],
          infoQris: bentukInfoQris(pPublik),
          izinkanBayarSebagian: keBoolean(pPublik.izinkan_bayar_sebagian),
          bolehLihatRiwayat: false,
          bolehKelola: false
        };
      }
      const queries = [
        bacaPengaturanMap(),
        sb.from('keluarga').select('*'),
        sb.from('tagihan').select('*')
      ];
      if (pengurusInti) {
        queries.push(sb.from('pembayaran').select('*').order('dibuat_pada', { ascending: false }));
        queries.push(sb.from('keluarga_pribadi').select('*'));
      }

      const results = await Promise.all(queries);
      const p = results[0];
      const kkList = results[1].data || [];
      const rawTagihan = results[2].data || [];
      const rawPembayaran = pengurusInti ? (results[3].data || []) : [];
      const kkPribList = pengurusInti ? (results[4].data || []) : [];

      const kkMap = {};
      kkList.forEach(function (k) { kkMap[k.id] = k; });
      const kkPribMap = {};
      kkPribList.forEach(function (pr) { kkPribMap[pr.id_keluarga] = pr; });

      const menungguMap = {};
      rawPembayaran.forEach(function (b) {
        if (b.status_verifikasi === 'Menunggu Verifikasi') menungguMap[b.id_tagihan] = true;
      });

      let tagihan = rawTagihan.filter(function (t) {
        const kk = kkMap[t.id_keluarga];
        if (kk && kk.perangkat_rt && keAngka(t.sisa) > 0 && t.status !== 'Lunas') return false;
        return true;
      }).map(function (t) {
        const st = menungguMap[t.id] ? 'Menunggu Verifikasi' : hitungStatusTagihan(t, hariIni);
        return Object.assign({}, t, { statusAktual: st });
      });

      const belumLunasPerKk = {};
      tagihan.forEach(function (t) {
        const sisaVal = keAngka(t.sisa);
        if (t.statusAktual === 'Lunas' || sisaVal <= 0) return;
        const kk = kkMap[t.id_keluarga] || {};
        if (!belumLunasPerKk[t.id_keluarga]) belumLunasPerKk[t.id_keluarga] = [];
        belumLunasPerKk[t.id_keluarga].push({
          id: t.id,
          idKeluarga: t.id_keluarga,
          kepalaKeluarga: kk.kepala_keluarga || '-',
          blok: kk.blok || '',
          noRumah: kk.no_rumah || '-',
          namaIuran: t.nama_iuran,
          periode: String(t.periode || '').substring(0, 7),
          nominal: keAngka(t.nominal),
          terbayar: keAngka(t.terbayar),
          sisa: sisaVal,
          status: t.statusAktual
        });
      });
      Object.keys(belumLunasPerKk).forEach(function (idKk) {
        belumLunasPerKk[idKk].sort(function (a, b) { return a.periode.localeCompare(b.periode); });
      });

      if (periode) {
        tagihan = tagihan.filter(function (t) { return String(t.periode || '').substring(0, 7) === periode.substring(0, 7); });
      }
      if (status) {
        tagihan = tagihan.filter(function (t) { return t.statusAktual === status; });
      }

      let hasil = tagihan.map(function (t) {
        const kk = kkMap[t.id_keluarga] || {};
        const pr = kkPribMap[t.id_keluarga] || {};
        return {
          id: t.id,
          idKeluarga: t.id_keluarga,
          kepalaKeluarga: kk.kepala_keluarga || '-',
          blok: kk.blok || '',
          noRumah: kk.no_rumah || '-',
          noWa: sesi ? (pr.no_wa || '') : '',
          setujuWhatsApp: Boolean(kk.setuju_whatsapp),
          idJenisIuran: t.id_jenis_iuran,
          namaIuran: t.nama_iuran,
          periode: t.periode,
          nominal: keAngka(t.nominal),
          terbayar: keAngka(t.terbayar),
          sisa: keAngka(t.sisa),
          jatuhTempo: t.jatuh_tempo,
          status: t.statusAktual,
          rt: t.rt || '04',
          rw: t.rw || '23'
        };
      });

      hasil.sort(bandingkanBlokNoRumah);
      if (cari) {
        hasil = hasil.filter(function (x) {
          return x.kepalaKeluarga.toLowerCase().indexOf(cari) > -1 ||
            x.noRumah.toLowerCase().indexOf(cari) > -1 ||
            x.blok.toLowerCase().indexOf(cari) > -1 ||
            x.namaIuran.toLowerCase().indexOf(cari) > -1;
        });
      }

      const pembayaran = rawPembayaran.map(function (b) {
        const kk = kkMap[b.id_keluarga] || {};
        return {
          id: b.id,
          idTagihan: b.id_tagihan,
          idKeluarga: b.id_keluarga,
          kepalaKeluarga: kk.kepala_keluarga || '-',
          noRumah: (kk.blok ? (kk.blok + ' ') : '') + (kk.no_rumah || '-'),
          periode: b.periode,
          nominalBayar: keAngka(b.nominal_bayar),
          metode: b.metode,
          referensiTransaksi: b.referensi_transaksi || '',
          buktiUrl: b.bukti_url || '',
          catatanWarga: b.catatan_warga || '',
          statusVerifikasi: b.status_verifikasi,
          catatanBendahara: b.catatan_bendahara || '',
          diverifikasiOleh: b.diverifikasi_oleh || '',
          diverifikasiPada: waktuWib(b.diverifikasi_pada),
          dibuatPada: waktuWib(b.dibuat_pada)
        };
      });

      return {
        tagihan: hasil,
        belumLunasPerKk: belumLunasPerKk,
        pembayaran: pembayaran,
        infoQris: bentukInfoQris(p),
        izinkanBayarSebagian: keBoolean(p.izinkan_bayar_sebagian),
        bolehLihatRiwayat: Boolean(sesi),
        bolehKelola: Boolean(sesi && ['Administrator', 'Ketua RW', 'Ketua RT', 'Bendahara'].indexOf(sesi.peran) > -1)
      };
    },

    'iuran.tagihanRumah': async function (payload) {
      const hariIni = tanggalHariIni();
      const rows = await panggilRpc('tagihan_rumah', { p_id_keluarga: String((payload && payload.idKeluarga) || '') });
      return (rows || []).map(function (t) {
        return {
          id: t.id,
          idKeluarga: t.id_keluarga,
          namaIuran: t.nama_iuran,
          periode: String(t.periode || '').substring(0, 7),
          nominal: keAngka(t.nominal),
          terbayar: keAngka(t.terbayar),
          sisa: keAngka(t.sisa),
          status: hitungStatusTagihan(t, hariIni)
        };
      });
    },

    'iuran.kirimKonfirmasi': async function (data) {
      if (!data || !data.idTagihan) throw new Error('Pilih tagihan terlebih dahulu.');
      const nominal = keAngka(data.nominalBayar);
      if (nominal <= 0) throw new Error('Nominal pembayaran harus lebih dari Rp0.');
      if (!data.buktiBase64) throw new Error('Bukti pembayaran wajib diunggah.');
      const catatan = String(data.catatanWarga || '').trim();
      if (!catatan) throw new Error('Catatan pembayaran wajib diisi.');

      // Unggah bukti transfer ke Google Drive (folder BuktiPembayaran)
      const up = await unggahFotoKeDrive(
        data.buktiBase64,
        data.buktiNamaFile || ('bukti-' + (data.periodeBayar || tanggalHariIni()) + '.jpg'),
        data.buktiMimeType || 'image/jpeg',
        'BuktiPembayaran',
        { idTagihan: String(data.idTagihan), idKeluarga: String(data.idKeluarga || '') }
      );

      // Status, sisa tagihan, dan nominal diperiksa ulang di database
      const t = await panggilRpc('kirim_konfirmasi_bayar', {
        p_id_tagihan: String(data.idTagihan),
        p_nominal: nominal,
        p_metode: data.metode || 'QRIS',
        p_referensi: String(data.referensiTransaksi || '').trim(),
        p_bukti_url: up.urlDrive || up.cdnUrl || '',
        p_catatan: catatan
      });
      const idByr = t.id;
      const p = await bacaPengaturanMap();

      const labelRumah = (t.blok ? (t.blok + ' ') : '') + (t.no_rumah || '-');
      const pesanWa =
        '*KONFIRMASI PEMBAYARAN IURAN ' + (p.nama_rt || 'RT 04') + '*\n\n' +
        'ID Konfirmasi: ' + idByr + '\n' +
        'Rumah: ' + labelRumah + '\n' +
        'Jenis Iuran: ' + t.nama_iuran + ' (' + formatPeriodeIndo(t.periode) + ')\n' +
        'Nominal: ' + formatRupiah(nominal) + '\n' +
        'Catatan: ' + catatan + '\n\n' +
        'Bukti pembayaran telah diunggah melalui Portal Digital RT04/RW23. Mohon verifikasi Bendahara. Terima kasih.';

      const waBendahara = normWa(p.wa_bendahara || '');
      const waUrl = waBendahara
        ? ('https://wa.me/' + waBendahara + '?text=' + encodeURIComponent(pesanWa))
        : ('https://wa.me/?text=' + encodeURIComponent(pesanWa));

      return {
        id: idByr,
        waBendahara: waBendahara,
        waKonfirmasiUrl: waUrl
      };
    },

    'iuran.detailPembayaran': async function (payload) {
      const sesi = await wajibPengurus();
      const { data: b, error } = await sb.from('pembayaran').select('*').eq('id', payload.idPembayaran).single();
      if (error || !b) throw new Error('Data pembayaran tidak ditemukan.');

      const [{ data: t }, { data: kk }, { data: pr }] = await Promise.all([
        sb.from('tagihan').select('*').eq('id', b.id_tagihan).maybeSingle(),
        sb.from('keluarga').select('*').eq('id', b.id_keluarga).maybeSingle(),
        sb.from('keluarga_pribadi').select('*').eq('id_keluarga', b.id_keluarga).maybeSingle()
      ]);

      let buktiSrc = '';
      if (b.bukti_url) {
        const fid = ekstrakIdDrive(b.bukti_url);
        if (fid && window.GAS_API_URL) {
          try {
            const resImg = await panggilGasBridge('drive.ambilGambar', { fileId: fid, supabaseAccessToken: sesi.accessToken });
            buktiSrc = (resImg && resImg.dataUrl) || bentukCdnDrive(b.bukti_url, fid);
          } catch (_e) {
            buktiSrc = bentukCdnDrive(b.bukti_url, fid);
          }
        } else {
          buktiSrc = bentukCdnDrive(b.bukti_url);
        }
      }

      return {
        id: b.id,
        idTagihan: b.id_tagihan,
        idKeluarga: b.id_keluarga,
        kepalaKeluarga: (kk && kk.kepala_keluarga) || '-',
        noRumah: kk ? ((kk.blok ? (kk.blok + ' ') : '') + (kk.no_rumah || '-')) : '-',
        alamat: (kk && kk.alamat) || '',
        noWa: (pr && pr.no_wa) || '',
        namaIuran: (t && t.nama_iuran) || 'Keamanan',
        periode: b.periode,
        nominalTagihan: t ? keAngka(t.nominal) : keAngka(b.nominal_bayar),
        terbayarTagihan: t ? keAngka(t.terbayar) : 0,
        sisaTagihan: t ? keAngka(t.sisa) : 0,
        statusTagihan: t ? t.status : '-',
        nominalBayar: keAngka(b.nominal_bayar),
        metode: b.metode,
        referensiTransaksi: b.referensi_transaksi || '',
        catatanWarga: b.catatan_warga || '',
        buktiUrl: b.bukti_url || '',
        buktiImageSrc: buktiSrc,
        statusVerifikasi: b.status_verifikasi,
        catatanBendahara: b.catatan_bendahara || '',
        diverifikasiOleh: b.diverifikasi_oleh || '',
        diverifikasiPada: waktuWib(b.diverifikasi_pada),
        idKas: b.id_kas || '',
        dibuatPada: waktuWib(b.dibuat_pada),
        bolehVerifikasi: ['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW'].indexOf(sesi.peran) > -1
      };
    },

    'iuran.verifikasi': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      const keputusan = String((payload && payload.keputusan) || '');
      if (['Disetujui', 'Ditolak'].indexOf(keputusan) === -1) throw new Error('Keputusan verifikasi tidak dikenali.');
      const setujui = keputusan === 'Disetujui';
      const { data: b, error: errB } = await sb.from('pembayaran').select('*').eq('id', payload.idPembayaran).single();
      if (errB || !b) throw new Error('Data pembayaran tidak ditemukan.');
      if (b.status_verifikasi !== 'Menunggu Verifikasi') throw new Error('Pembayaran ini sudah diverifikasi sebelumnya.');

      const { data: t, error: errT } = await sb.from('tagihan').select('*').eq('id', b.id_tagihan).single();
      if (errT || !t) throw new Error('Tagihan terkait tidak ditemukan.');

      const now = new Date().toISOString();
      if (!setujui) {
        const { error: errTolak } = await sb.from('pembayaran').update({
          status_verifikasi: 'Ditolak',
          catatan_bendahara: String(payload.catatanBendahara || 'Ditolak oleh Bendahara'),
          diverifikasi_oleh: user.nama,
          diverifikasi_pada: now
        }).eq('id', b.id);
        if (errTolak) throw new Error(errTolak.message);

        const stPulih = tanggalHariIni() > (t.jatuh_tempo || (t.periode + '-10')) ? 'Menunggak' : 'Belum Bayar';
        const { error: errPulih } = await sb.from('tagihan').update({
          status: keAngka(t.sisa) <= 0 ? 'Lunas' : stPulih,
          diperbarui_pada: now
        }).eq('id', t.id);
        if (errPulih) throw new Error(errPulih.message);

        await catatLog(user, 'TOLAK_PEMBAYARAN', 'Iuran', b.id, 'Menolak pembayaran ' + formatRupiah(b.nominal_bayar) + ' dari ' + (await labelRumah(b.id_keluarga)));
        return { statusVerifikasi: 'Ditolak' };
      }

      const [{ data: kk }, { data: pr }] = await Promise.all([
        sb.from('keluarga').select('*').eq('id', b.id_keluarga).maybeSingle(),
        sb.from('keluarga_pribadi').select('*').eq('id_keluarga', b.id_keluarga).maybeSingle()
      ]);

      const nomBayar = keAngka(b.nominal_bayar);
      const terbayarBaru = keAngka(t.terbayar) + nomBayar;
      const sisaBaru = Math.max(0, keAngka(t.nominal) - terbayarBaru);
      const statusTagihanBaru = sisaBaru <= 0 ? 'Lunas' : (tanggalHariIni() > (t.jatuh_tempo || (t.periode + '-10')) ? 'Menunggak' : 'Belum Bayar');

      let idKas = b.id_kas || '';
      if (!idKas) {
        idKas = buatId('KAS');
        const labelRumah = kk ? ((kk.blok ? ('Blok ' + kk.blok + ' ') : '') + 'No. ' + (kk.no_rumah || '-')) : '';
        const { error: errKas } = await sb.from('kas').insert({
          id: idKas,
          tanggal: tanggalHariIni(),
          jenis: 'Pemasukan',
          kategori: t.nama_iuran || 'Keamanan',
          keterangan: (t.nama_iuran || 'Iuran') + ' (' + formatPeriodeIndo(t.periode) + ')' + (labelRumah ? (' — ' + labelRumah) : ''),
          nominal: nomBayar,
          rt: t.rt || '04',
          rw: t.rw || '23',
          bukti_url: b.bukti_url || '',
          id_referensi: b.id,
          dicatat_oleh: user.nama
        });
        if (errKas) throw new Error('Gagal mencatat ke kas: ' + errKas.message);
      }

      const hasilSimpan = await Promise.all([
        sb.from('pembayaran').update({
          status_verifikasi: 'Disetujui',
          catatan_bendahara: String(payload.catatanBendahara || 'Disetujui & dicatat ke Kas'),
          diverifikasi_oleh: user.nama,
          diverifikasi_pada: now,
          id_kas: idKas
        }).eq('id', b.id),
        sb.from('tagihan').update({
          terbayar: terbayarBaru,
          sisa: sisaBaru,
          status: statusTagihanBaru,
          diperbarui_pada: now
        }).eq('id', t.id)
      ]);
      const gagalSimpan = hasilSimpan.find(function (r) { return r.error; });
      if (gagalSimpan) throw new Error('Kas sudah tercatat (' + idKas + '), tetapi status gagal disimpan: ' + gagalSimpan.error.message);

      const noWaWarga = normWa((pr && pr.no_wa) || '');
      const pesanLunas =
        '*BUKTI VERIFIKASI PEMBAYARAN IURAN RT 04 / RW 23*\n\n' +
        'Terima kasih Bapak/Ibu *' + ((kk && kk.kepala_keluarga) || 'Warga') + '*,\n' +
        'Pembayaran iuran Anda telah *DIVERIFIKASI & LUNAS*:\n\n' +
        '• Jenis: ' + t.nama_iuran + '\n' +
        '• Periode: ' + formatPeriodeIndo(t.periode) + '\n' +
        '• Nominal: ' + formatRupiah(nomBayar) + '\n' +
        '• Status: *' + statusTagihanBaru.toUpperCase() + '*\n' +
        '• Diverifikasi oleh: ' + user.nama + '\n\n' +
        '— Pengurus RT 04 / RW 23 Rindang Garden';

      const waLunasUrl = noWaWarga
        ? ('https://wa.me/' + noWaWarga + '?text=' + encodeURIComponent(pesanLunas))
        : '';

      await catatLog(user, 'VERIFIKASI_PEMBAYARAN', 'Iuran', b.id, 'Menyetujui pembayaran ' + formatRupiah(b.nominal_bayar) + ' dari ' + (await labelRumah(b.id_keluarga)));
      return {
        statusVerifikasi: 'Disetujui',
        statusTagihan: statusTagihanBaru,
        idKas: idKas,
        namaPembayar: (kk && kk.kepala_keluarga) || '',
        waPembayar: noWaWarga,
        waKonfirmasiLunasUrl: waLunasUrl
      };
    },

    'iuran.catatTunai': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      const { data: t, error } = await sb.from('tagihan').select('*').eq('id', payload.idTagihan).single();
      if (error || !t) throw new Error('Tagihan tidak ditemukan.');
      const nom = keAngka(payload.nominalBayar);
      if (nom <= 0) throw new Error('Nominal harus lebih dari 0.');

      const { data: kk } = await sb.from('keluarga').select('*').eq('id', t.id_keluarga).maybeSingle();
      const idByr = buatId('BYR');
      const idKas = buatId('KAS');
      const now = new Date().toISOString();
      const terbayarBaru = keAngka(t.terbayar) + nom;
      const sisaBaru = Math.max(0, keAngka(t.nominal) - terbayarBaru);
      const stBaru = sisaBaru <= 0 ? 'Lunas' : 'Belum Bayar';

      await sb.from('kas').insert({
        id: idKas,
        tanggal: tanggalHariIni(),
        jenis: 'Pemasukan',
        kategori: t.nama_iuran || 'Keamanan',
        keterangan: (t.nama_iuran || 'Iuran') + ' Tunai (' + formatPeriodeIndo(t.periode) + ')' + (kk ? (' — ' + (kk.blok ? ('Blok ' + kk.blok + ' ') : '') + 'No. ' + (kk.no_rumah || '-')) : ''),
        nominal: nom,
        rt: t.rt || '04',
        rw: t.rw || '23',
        id_referensi: idByr,
        dicatat_oleh: user.nama
      });

      await sb.from('pembayaran').insert({
        id: idByr,
        id_tagihan: t.id,
        id_keluarga: t.id_keluarga,
        periode: t.periode,
        nominal_bayar: nom,
        metode: 'Tunai',
        catatan_warga: String(payload.catatan || 'Diterima tunai'),
        status_verifikasi: 'Disetujui',
        diverifikasi_oleh: user.nama,
        diverifikasi_pada: now,
        id_kas: idKas
      });

      await sb.from('tagihan').update({
        terbayar: terbayarBaru,
        sisa: sisaBaru,
        status: stBaru,
        diperbarui_pada: now
      }).eq('id', t.id);

      await catatLog(user, 'BAYAR_TUNAI', 'Iuran', idByr, 'Mencatat iuran tunai ' + formatRupiah(nom) + ' dari ' + (await labelRumah(t.id_keluarga)) + ', ' + formatPeriodeIndo(t.periode));
      return { statusTagihan: stBaru, idKas: idKas };
    },

    // ============================================================
    // MODUL 4 — PENGINGAT WHATSAPP
    // ============================================================
    'wa.daftar': async function (filter) {
      await wajibPengurus();
      const per = String((filter && filter.periode) || '').trim();
      const hanyaMenunggak = Boolean(filter && filter.hanyaMenunggak);
      const [tagihanRes, p, { data: riwayatRows }, { data: kkList }] = await Promise.all([
        handlers['iuran.daftarTagihan']({ periode: per }),
        bacaPengaturanMap(),
        sb.from('riwayat_wa').select('*').order('waktu', { ascending: false }).limit(60),
        sb.from('keluarga').select('id, kepala_keluarga, blok, no_rumah')
      ]);

      const kkMap = {};
      (kkList || []).forEach(function (k) { kkMap[k.id] = k; });
      const riwayatTerakhirByTagihan = {};
      (riwayatRows || []).forEach(function (r) {
        if (r.id_tagihan && !riwayatTerakhirByTagihan[r.id_tagihan]) {
          riwayatTerakhirByTagihan[r.id_tagihan] = r.status + ' (' + String(r.waktu || '').substring(0, 10) + ')';
        }
      });

      const daftar = tagihanRes.tagihan.filter(function (t) {
        if (t.status === 'Lunas' || t.sisa <= 0) return false;
        if (hanyaMenunggak && t.status !== 'Menunggak') return false;
        return true;
      }).map(function (t) {
        const labelRumah = (t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-');
        const pesan = 'Yth. Bapak/Ibu *' + t.kepalaKeluarga + '* (' + labelRumah + '),\n\n' +
          'Pengingat ramah iuran *' + t.namaIuran + '* periode *' + formatPeriodeIndo(t.periode) + '* sebesar *' + formatRupiah(t.sisa) + '*.\n' +
          'Pembayaran dapat dilakukan via QRIS di Portal Digital ' + (p.nama_rt || 'RT 04') + '. Terima kasih.';
        const waClean = normWa(t.noWa);
        return {
          idTagihan: t.id,
          idKeluarga: t.idKeluarga,
          kepalaKeluarga: t.kepalaKeluarga,
          blok: t.blok,
          noRumah: labelRumah,
          noWa: t.noWa,
          setujuWhatsApp: t.setujuWhatsApp,
          namaIuran: t.namaIuran,
          periode: formatPeriodeIndo(t.periode),
          periodeRaw: t.periode,
          sisa: t.sisa,
          statusTagihan: t.status,
          statusTerakhir: riwayatTerakhirByTagihan[t.id] || 'Belum pernah dikirim',
          waUrl: waClean ? ('https://wa.me/' + waClean + '?text=' + encodeURIComponent(pesan)) : ''
        };
      });

      const riwayat = (riwayatRows || []).map(function (r) {
        const kk = kkMap[r.id_keluarga] || {};
        return {
          id: r.id,
          dibuatPada: r.waktu || '',
          namaPenerima: kk.kepala_keluarga || '-',
          noWa: r.no_wa || '-',
          mode: r.jenis_kirim || 'Manual',
          status: r.status || '-',
          pesanRingkas: r.pesan_ringkas || ''
        };
      });

      const statusCloudObj = {
        siap: false,
        templateNama: p.wa_template_nama || '',
        jedaHari: keAngka(p.wa_jeda_pengingat_hari || 7),
        alasanBelumSiap: 'Menggunakan pengiriman WhatsApp manual 1-klik (gratis tanpa biaya Cloud API).'
      };

      return {
        periode: per || periodeSekarang(),
        daftar: daftar,
        riwayat: riwayat,
        statusCloudApi: statusCloudObj,
        statusCloud: statusCloudObj
      };
    },

    'wa.catatManual': async function (payload) {
      const user = await wajibPengurus();
      await sb.from('riwayat_wa').insert({
        id: buatId('WA'),
        id_keluarga: String(payload.idKeluarga || ''),
        id_tagihan: String(payload.idTagihan || ''),
        periode: String(payload.periode || ''),
        no_wa: normWa(payload.noWa),
        jenis_kirim: 'Manual',
        status: 'Tautan Dibuka',
        pesan_ringkas: 'Pengingat manual dibuka oleh ' + user.nama,
        oleh: user.nama
      });
      return { ok: true };
    },

    'wa.simpanKredensial': async function (data) {
      const user = await wajibPengurus(['Administrator']);
      const rows = [];
      if (data.phoneNumberId !== undefined) rows.push({ kunci: 'wa_cloud_phone_number_id', nilai: String(data.phoneNumberId || ''), diperbarui_oleh: user.nama });
      if (data.accessToken) rows.push({ kunci: 'wa_cloud_access_token', nilai: String(data.accessToken), diperbarui_oleh: user.nama });
      if (rows.length) await sb.from('pengaturan_rahasia').upsert(rows, { onConflict: 'kunci' });
      return { pesan: 'Kredensial WhatsApp Cloud API disimpan di tabel terenkripsi Admin.' };
    },

    'wa.jalankanOtomatis': async function () {
      await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      return { terkirim: 0, dilewati: 0, pesan: 'Gunakan tombol Kirim Pengingat manual 1-klik.' };
    },

    // ============================================================
    // MODUL 5 — KAS RT/RW & SETOR RW
    // ============================================================
    'kas.laporan': async function (filter) {
      const sesi = await ambilSesiPengurus();
      const mode = String((filter && filter.mode) || 'bulanan');
      const periode = String((filter && filter.periode) || periodeSekarang()).substring(0, 7);
      const tahun = String((filter && filter.tahun) || periode.substring(0, 4));

      const [p, { data: semuaKas }] = await Promise.all([
        bacaPengaturanMap(),
        sb.from('kas').select('*').order('tanggal', { ascending: true })
      ]);

      const kasUangLama = keAngka(p.kas_uang_lama || 0);
      const saldoAwalDasar = keAngka(p.saldo_awal_kas || 0) + kasUangLama;

      let sebelumIn = 0;
      let sebelumOut = 0;
      const transaksiPeriode = [];

      (semuaKas || []).forEach(function (k) {
        const tgl = String(k.tanggal || '');
        const nom = keAngka(k.nominal);
        if (mode === 'bulanan') {
          const ym = tgl.substring(0, 7);
          if (ym < periode) {
            if (k.jenis === 'Pemasukan') sebelumIn += nom; else sebelumOut += nom;
          } else if (ym === periode) {
            transaksiPeriode.push(k);
          }
        } else if (mode === 'tahunan') {
          const y = tgl.substring(0, 4);
          if (y < tahun) {
            if (k.jenis === 'Pemasukan') sebelumIn += nom; else sebelumOut += nom;
          } else if (y === tahun) {
            transaksiPeriode.push(k);
          }
        } else {
          transaksiPeriode.push(k);
        }
      });

      const saldoAwal = mode === 'semua' ? saldoAwalDasar : (saldoAwalDasar + sebelumIn - sebelumOut);
      let totalIn = 0;
      let totalOut = 0;
      const kategoriMap = {};

      const transaksiFormatted = transaksiPeriode.slice().reverse().map(function (k) {
        const nom = keAngka(k.nominal);
        if (k.jenis === 'Pemasukan') totalIn += nom; else totalOut += nom;
        const keyKat = k.jenis + '|' + (k.kategori || 'Lainnya');
        if (!kategoriMap[keyKat]) kategoriMap[keyKat] = { jenis: k.jenis, kategori: k.kategori || 'Lainnya', total: 0, jumlah: 0, jumlahTransaksi: 0 };
        kategoriMap[keyKat].total += nom;
        kategoriMap[keyKat].jumlah += 1;
        kategoriMap[keyKat].jumlahTransaksi += 1;
        return {
          id: k.id,
          tanggal: k.tanggal,
          jenis: k.jenis,
          kategori: k.kategori,
          keterangan: k.keterangan,
          nominal: nom,
          rt: k.rt || '04',
          rw: k.rw || '23',
          buktiUrl: k.bukti_url || '',
          dicatatOleh: k.dicatat_oleh || ''
        };
      });

      const filterRw = mode === 'bulanan' ? { periode: periode } : (mode === 'tahunan' ? { tahun: tahun } : {});
      const rekapRwPeriode = await hitungRekapSetorRwInternal(filterRw);
      const rekapRwTotal = mode === 'semua' ? rekapRwPeriode : await hitungRekapSetorRwInternal({});

      const saldoAkhir = saldoAwal + totalIn - totalOut;
      const saldoKasBersih = saldoAkhir - rekapRwTotal.setorRw - rekapRwTotal.honorPenagih;

      return {
        mode: mode,
        periode: mode === 'bulanan' ? periode : (mode === 'tahunan' ? tahun : 'Semua'),
        kasUangLama: kasUangLama,
        saldoAwal: saldoAwal,
        totalPemasukan: totalIn,
        totalPengeluaran: totalOut,
        saldoAkhir: saldoAkhir,
        setorRw: rekapRwPeriode.setorRw,
        honorPenagih: rekapRwPeriode.honorPenagih,
        jumlahRumahLunas: rekapRwPeriode.jumlahRumahLunas,
        tarifSetorRw: rekapRwPeriode.tarifSetorRw,
        tarifHonorPenagih: rekapRwPeriode.tarifHonorPenagih,
        totalPotonganRwPenagih: rekapRwTotal.setorRw + rekapRwTotal.honorPenagih,
        saldoKasBersih: saldoKasBersih,
        rekapKategori: Object.keys(kategoriMap).map(function (x) { return kategoriMap[x]; }),
        transaksi: transaksiFormatted,
        bolehCatat: Boolean(sesi && ['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW'].indexOf(sesi.peran) > -1)
      };
    },

    'kas.tambah': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      const nom = keAngka(data.nominal);
      if (nom <= 0) throw new Error('Nominal harus lebih dari Rp0.');
      let buktiUrl = '';
      if (data.buktiBase64) {
        const up = await unggahFotoKeDrive(data.buktiBase64, 'bukti-kas-' + Date.now() + '.jpg', data.buktiMimeType, 'Pengaturan');
        buktiUrl = up.cdnUrl || up.urlDrive || '';
      }
      const id = buatId('KAS');
      const { error } = await sb.from('kas').insert({
        id: id,
        tanggal: data.tanggal || tanggalHariIni(),
        jenis: data.jenis === 'Pengeluaran' ? 'Pengeluaran' : 'Pemasukan',
        kategori: String(data.kategori || 'Operasional').trim(),
        keterangan: String(data.keterangan || '').trim(),
        nominal: nom,
        rt: String(data.rt || '04'),
        rw: String(data.rw || '23'),
        bukti_url: buktiUrl,
        dicatat_oleh: user.nama
      });
      if (error) throw new Error(error.message);
      await catatLog(user, 'TAMBAH_KAS', 'Kas', id, 'Mencatat ' + data.jenis + ' ' + formatRupiah(nom) + (data.keterangan ? ': ' + String(data.keterangan).trim() : ''));
      return { id: id };
    },

    'kas.simpanUangLama': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      await simpanPengaturanMap({ kas_uang_lama: keAngka(payload.nominal) }, user.nama);
      await catatLog(user, 'UBAH_KAS_LAMA', 'Kas', '', 'Mengubah kas uang lama menjadi ' + formatRupiah(payload.nominal));
      return { ok: true };
    },

    'setorrw.rekap': async function (filter) {
      const user = await wajibPengurus();
      const r = await hitungRekapSetorRwInternal(filter || {});
      r.bolehEdit = ['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW'].indexOf(user.peran) > -1;
      return r;
    },

    'setorrw.simpanTarif': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Bendahara', 'Ketua RT', 'Ketua RW']);
      await simpanPengaturanMap({
        tarif_setor_rw: keAngka(data.tarifSetorRw),
        tarif_honor_penagih: keAngka(data.tarifHonorPenagih),
        saldo_awal_kas: keAngka(data.saldoLama)
      }, user.nama);
      await catatLog(user, 'UBAH_TARIF', 'Kas', '', 'Mengubah tarif setor RW ' + formatRupiah(data.tarifSetorRw) + ', honor ' + formatRupiah(data.tarifHonorPenagih) + ', saldo awal ' + formatRupiah(data.saldoLama));
      return { ok: true };
    },

    'kas.eksporExcel': async function (filter) {
      const user = await wajibPengurus();
      await pastikanIzinUnduh(user, filter && filter.izin);
      const lap = await handlers['kas.laporan'](filter || {});
      const p = await bacaPengaturanMap();
      const labelPeriode = /^\d{4}-\d{2}$/.test(lap.periode) ? formatPeriodeIndo(lap.periode) : lap.periode;

      const header = ['No', 'Tanggal', 'Jenis', 'Kategori', 'Keterangan', 'Nominal (Rp)', 'Dicatat Oleh'];
      const rows = [header];
      lap.transaksi.forEach(function (t, i) {
        rows.push([i + 1, t.tanggal, t.jenis, t.kategori, t.keterangan, keAngka(t.nominal), t.dicatatOleh || '-']);
      });
      rows.push(['', '', '', '', '', '', '']);
      rows.push(['', '', '', '', 'Kas Uang Lama', keAngka(lap.kasUangLama), '']);
      rows.push(['', '', '', '', 'Saldo Awal Periode', keAngka(lap.saldoAwal), '']);
      rows.push(['', '', '', '', 'Total Pemasukan', keAngka(lap.totalPemasukan), '']);
      rows.push(['', '', '', '', 'Total Pengeluaran', keAngka(lap.totalPengeluaran), '']);
      rows.push(['', '', '', '', 'Setor ke RW (' + lap.jumlahRumahLunas + ' rumah)', keAngka(lap.setorRw), '']);
      rows.push(['', '', '', '', 'Honor Penagih (' + lap.jumlahRumahLunas + ' rumah)', keAngka(lap.honorPenagih), '']);
      rows.push(['', '', '', '', 'TOTAL SALDO KAS BERSIH', keAngka(lap.saldoKasBersih), '']);

      const xlsxBase64 = buatXlsxGayaSapBase64('Laporan Kas', rows, {
        judul: 'LAPORAN KAS ' + (p.nama_rt || 'RT 04') + ' / ' + (p.nama_rw || 'RW 23') + ' RINDANG GARDEN — ' + String(labelPeriode).toUpperCase(),
        subjudul: 'Periode: ' + labelPeriode + '  |  Dicetak pada: ' + tanggalHariIni() + '  |  Transaksi: ' + lap.transaksi.length +
          '  |  Pemasukan: ' + formatRupiah(lap.totalPemasukan) + '  |  Pengeluaran: ' + formatRupiah(lap.totalPengeluaran) + '  |  Saldo Kas Bersih: ' + formatRupiah(lap.saldoKasBersih),
        footer: 'RINGKASAN KAS (' + labelPeriode + '):  Saldo Kas Bersih ' + formatRupiah(lap.saldoKasBersih),
        jumlahBarisTransaksi: lap.transaksi.length,
        kolomTengah: [1, 2, 3],
        kolomKanan: [6],
        kolomRupiah: [6],
        kolomTebal: [4, 6],
        kolomJenisKas: 3
      });

      await catatUnduhan(user, 'UNDUH_EXCEL_KAS', lap.periode, 'Mengunduh Excel Laporan Kas ' + labelPeriode + ': ' + lap.transaksi.length + ' transaksi');
      return {
        namaFile: 'Laporan-Kas-' + lap.periode + '.xlsx',
        xlsxBase64: xlsxBase64,
        rows: rows
      };
    },

    'kas.eksporPdf': async function (filter) {
      const user = await wajibPengurus();
      await pastikanIzinUnduh(user, filter && filter.izin);
      const lap = await handlers['kas.laporan'](filter || {});
      const p = await bacaPengaturanMap();
      const labelPeriode = /^\d{4}-\d{2}$/.test(lap.periode) ? formatPeriodeIndo(lap.periode) : lap.periode;

      const rowsHtml = lap.transaksi.map(function (t, i) {
        return '<tr style="background:' + (i % 2 === 0 ? '#ffffff' : '#f2f6fa') + ';">' +
          '<td style="text-align:center;">' + (i + 1) + '</td>' +
          '<td style="text-align:center;">' + t.tanggal + '</td>' +
          '<td style="text-align:center;font-weight:bold;color:' + (t.jenis === 'Pemasukan' ? '#166534' : '#991b1b') + ';">' + t.jenis + '</td>' +
          '<td>' + t.kategori + '</td>' +
          '<td>' + t.keterangan + '</td>' +
          '<td style="text-align:right;font-weight:bold;">' + formatRupiah(t.nominal) + '</td>' +
          '</tr>';
      }).join('');

      const htmlCetak = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Laporan Kas ' + labelPeriode + '</title>' +
        '<style>body{font-family:Calibri,Arial,sans-serif;font-size:12px;color:#1f2937;padding:24px;}' +
        '.kop{background:#0f2942;color:#fff;padding:14px 18px;border-radius:8px 8px 0 0;}' +
        '.sub{background:#e8f0f8;color:#1e3a5f;padding:8px 18px;margin-bottom:14px;border-radius:0 0 8px 8px;font-size:11px;}' +
        'table{width:100%;border-collapse:collapse;margin-top:8px;}th{background:#1b365d;color:#fff;padding:8px;border:1px solid #cbd5e1;}' +
        'td{padding:7px 8px;border:1px solid #d5dee8;}.sum{margin-top:14px;max-width:360px;margin-left:auto;}</style></head><body>' +
        '<div class="kop"><h2 style="margin:0;font-size:16px;">LAPORAN KAS ' + (p.nama_rt || 'RT 04') + ' / ' + (p.nama_rw || 'RW 23') + ' RINDANG GARDEN</h2></div>' +
        '<div class="sub">Periode: <strong>' + labelPeriode + '</strong> &bull; Tanggal Cetak: ' + tanggalHariIni() + '</div>' +
        '<table><thead><tr><th>No</th><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Keterangan</th><th>Nominal</th></tr></thead><tbody>' +
        (rowsHtml || '<tr><td colspan="6" style="text-align:center;">Belum ada transaksi pada periode ini.</td></tr>') +
        '</tbody></table>' +
        '<table class="sum"><tbody>' +
        '<tr><td>Saldo Awal Periode</td><td style="text-align:right;">' + formatRupiah(lap.saldoAwal) + '</td></tr>' +
        '<tr><td>Total Pemasukan</td><td style="text-align:right;">' + formatRupiah(lap.totalPemasukan) + '</td></tr>' +
        '<tr><td>Total Pengeluaran</td><td style="text-align:right;">' + formatRupiah(lap.totalPengeluaran) + '</td></tr>' +
        '<tr><td>Setor ke RW (' + lap.jumlahRumahLunas + ' rumah)</td><td style="text-align:right;">-' + formatRupiah(lap.setorRw) + '</td></tr>' +
        '<tr><td>Honor Penagih (' + lap.jumlahRumahLunas + ' rumah)</td><td style="text-align:right;">-' + formatRupiah(lap.honorPenagih) + '</td></tr>' +
        '<tr style="background:#dbeafe;font-weight:bold;"><td>TOTAL SALDO KAS BERSIH</td><td style="text-align:right;">' + formatRupiah(lap.saldoKasBersih) + '</td></tr>' +
        '</tbody></table></body></html>';

      await catatUnduhan(user, 'UNDUH_PDF_KAS', lap.periode, 'Mencetak / PDF Laporan Kas ' + labelPeriode + ': ' + lap.transaksi.length + ' transaksi');
      return {
        namaFile: 'Laporan-Kas-' + lap.periode + '.pdf',
        htmlCetak: htmlCetak
      };
    },

    // ============================================================
    // MODUL 7 — INFORMASI, AGENDA & GALERI PHOTO (FOTO DI GOOGLE DRIVE)
    // ============================================================
    'info.daftar': async function () {
      const sesi = await ambilSesiPengurus();
      const [p, { data: pgmList }, { data: agdList }] = await Promise.all([
        bacaPengaturanMap(),
        sb.from('pengumuman').select('*').order('pinned', { ascending: false }).order('dibuat_pada', { ascending: false }),
        sb.from('agenda').select('*').order('tanggal', { ascending: true })
      ]);

      const labelRt = String(p.nama_rt || 'RT04').replace(/\s+/g, '');
      const waGrupUrl = p.wa_grup_url || 'https://chat.whatsapp.com/0sbDNfLkFNyFJrIWzLNMKI?mode=gi_t';

      const pengumuman = (pgmList || []).map(function (x) {
        const teks = '*' + x.judul + '*\n\n' + x.isi + '\n\n— Info ' + labelRt;
        return {
          id: x.id,
          judul: x.judul,
          isi: x.isi,
          kategori: x.kategori,
          rt: x.rt || '04',
          rw: x.rw || '23',
          pinned: Boolean(x.pinned),
          dibuatOleh: x.dibuat_oleh || '',
          dibuatPada: String(x.dibuat_pada || '').substring(0, 10),
          waShareText: teks,
          waShareUrl: 'https://wa.me/?text=' + encodeURIComponent(teks)
        };
      });

      const agenda = (agdList || []).map(function (a) {
        let penutup = String(a.deskripsi || '').trim();
        if (!penutup) penutup = 'Undangan Bagi Seluruh Warga ' + labelRt;
        else if (penutup.toUpperCase().indexOf('RT') === -1) penutup += ' ' + labelRt;
        const teks = '*Agenda: ' + a.judul + '*\n' +
          'Tanggal: ' + a.tanggal + '\n' +
          'Waktu: ' + (a.waktu_mulai || '-') + (a.waktu_selesai ? ' - ' + a.waktu_selesai : '') + ' WIB\n' +
          'Lokasi: ' + (a.lokasi || '-') + '\n\n' +
          penutup;
        return {
          id: a.id,
          judul: a.judul,
          kategori: a.kategori,
          tanggal: a.tanggal,
          waktuMulai: a.waktu_mulai || '',
          waktuSelesai: a.waktu_selesai || '',
          lokasi: a.lokasi || '',
          deskripsi: a.deskripsi || '',
          rt: a.rt || '04',
          rw: a.rw || '23',
          dibuatOleh: a.dibuat_oleh || '',
          waShareText: teks,
          waShareUrl: 'https://wa.me/?text=' + encodeURIComponent(teks)
        };
      });

      const pengurusInti = adalahPeranPengurusInti(sesi);
      return {
        pengumuman: pengumuman,
        agenda: agenda,
        waGrupUrl: pengurusInti ? waGrupUrl : '',
        bolehKirimWa: pengurusInti,
        bolehKelola: Boolean(pengurusInti && ['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris'].indexOf(sesi.peran) > -1)
      };
    },

    'info.simpanPengumuman': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const id = data.id ? String(data.id) : buatId('PGM');
      const { error } = await sb.from('pengumuman').upsert({
        id: id,
        judul: String(data.judul || '').trim(),
        isi: String(data.isi || '').trim(),
        kategori: data.kategori || 'Umum',
        pinned: keBoolean(data.pinned),
        dibuat_oleh: user.nama,
        diperbarui_pada: new Date().toISOString()
      }, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      await catatLog(user, data.id ? 'UBAH_PENGUMUMAN' : 'TAMBAH_PENGUMUMAN', 'Informasi', id, (data.id ? 'Mengubah' : 'Membuat') + ' pengumuman: ' + String(data.judul || '').trim());
      return { id: id };
    },

    'info.hapusPengumuman': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const { data: lama } = await sb.from('pengumuman').select('*').eq('id', payload.id).maybeSingle();
      const { error } = await sb.from('pengumuman').delete().eq('id', payload.id);
      if (error) throw new Error(error.message);
      await catatLog(user, 'HAPUS_PENGUMUMAN', 'Informasi', payload.id, 'Menghapus pengumuman: ' + ((lama && lama.judul) || payload.id));
      return { ok: true };
    },

    'info.simpanAgenda': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const id = data.id ? String(data.id) : buatId('AGD');
      const { error } = await sb.from('agenda').upsert({
        id: id,
        judul: String(data.judul || '').trim(),
        kategori: data.kategori || 'Kegiatan Warga',
        tanggal: String(data.tanggal || '').trim(),
        waktu_mulai: String(data.waktuMulai || '').trim(),
        waktu_selesai: String(data.waktuSelesai || '').trim(),
        lokasi: String(data.lokasi || '').trim(),
        deskripsi: String(data.deskripsi || '').trim(),
        dibuat_oleh: user.nama
      }, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      await catatLog(user, data.id ? 'UBAH_AGENDA' : 'TAMBAH_AGENDA', 'Informasi', id, (data.id ? 'Mengubah' : 'Membuat') + ' agenda: ' + String(data.judul || '').trim());
      return { id: id };
    },

    'info.hapusAgenda': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT', 'Sekretaris']);
      const { data: lama } = await sb.from('agenda').select('*').eq('id', payload.id).maybeSingle();
      const { error } = await sb.from('agenda').delete().eq('id', payload.id);
      if (error) throw new Error(error.message);
      await catatLog(user, 'HAPUS_AGENDA', 'Informasi', payload.id, 'Menghapus agenda: ' + ((lama && lama.judul) || payload.id));
      return { ok: true };
    },

    'galeri.daftar': async function (filter) {
      const sesi = await ambilSesiPengurus();
      const q = String((filter && filter.cari) || '').trim().toLowerCase();
      const kat = String((filter && filter.kategori) || '').trim();

      const { data, error } = await sb
        .from('galeri_foto')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('dibuat_pada', { ascending: false });
      if (error) throw new Error(error.message);

      let list = (data || []).map(function (item) {
        const fid = item.drive_file_id || ekstrakIdDrive(item.foto_url);
        return {
          id: item.id,
          judul: item.judul,
          kategori: item.kategori || 'Kegiatan Warga',
          tanggal: item.tanggal || '',
          keterangan: item.keterangan || '',
          fotoSrc: bentukCdnDrive(item.foto_url, fid),
          driveFileId: fid,
          rt: item.rt || '04',
          rw: item.rw || '23',
          dibuatOleh: item.dibuat_oleh || ''
        };
      });

      if (kat) list = list.filter(function (x) { return x.kategori === kat; });
      if (q) {
        list = list.filter(function (x) {
          return x.judul.toLowerCase().indexOf(q) > -1 ||
            x.keterangan.toLowerCase().indexOf(q) > -1 ||
            x.kategori.toLowerCase().indexOf(q) > -1;
        });
      }

      return { foto: list, bolehKelola: adalahPeranPengurusInti(sesi) };
    },

    'galeri.ambilGambar': async function (payload) {
      const { data: item } = await sb.from('galeri_foto').select('*').eq('id', payload.id).maybeSingle();
      if (!item) throw new Error('Foto tidak ditemukan.');
      const fid = item.drive_file_id || ekstrakIdDrive(item.foto_url);
      if (fid && window.GAS_API_URL) {
        const res = await panggilGasBridge('drive.ambilGambar', { fileId: fid });
        return { id: item.id, dataUrl: res.dataUrl };
      }
      return { id: item.id, dataUrl: item.foto_url };
    },

    'galeri.simpan': async function (data) {
      const user = await wajibPengurus();
      const judul = String((data && data.judul) || '').trim();
      if (!judul) throw new Error('Judul kegiatan wajib diisi.');
      const kategori = String(data.kategori || 'Kegiatan Warga').trim();
      const tanggal = String(data.tanggal || tanggalHariIni()).trim();
      const keterangan = String(data.keterangan || '').trim();

      if (data.id) {
        const patch = {
          judul: judul,
          kategori: kategori,
          tanggal: tanggal,
          keterangan: keterangan
        };
        if (data.fotoBase64) {
          const up = await unggahFotoKeDrive(data.fotoBase64, data.namaFile, data.mimeType, 'GaleriKegiatan');
          patch.foto_url = up.cdnUrl || up.urlDrive;
          patch.drive_file_id = up.fileId || '';
        } else if (data.fotoUrl) {
          patch.foto_url = data.fotoUrl;
          patch.drive_file_id = ekstrakIdDrive(data.fotoUrl);
        }
        const { error } = await sb.from('galeri_foto').update(patch).eq('id', data.id);
        if (error) throw new Error(error.message);
        return { disimpan: 1, id: data.id };
      }

      const daftarFile = Array.isArray(data.daftarFoto) && data.daftarFoto.length > 0
        ? data.daftarFoto
        : (data.fotoBase64 ? [{ base64: data.fotoBase64, namaFile: data.namaFile, mimeType: data.mimeType }] : []);

      const barisBaru = [];
      if (daftarFile.length > 0) {
        for (let i = 0; i < daftarFile.length; i++) {
          const f = daftarFile[i];
          const up = await unggahFotoKeDrive(
            f.base64,
            f.namaFile || ('kegiatan-' + tanggal + '-' + (i + 1) + '.jpg'),
            f.mimeType || 'image/jpeg',
            'GaleriKegiatan'
          );
          barisBaru.push({
            id: buatId('FTO'),
            judul: judul,
            kategori: kategori,
            tanggal: tanggal,
            keterangan: keterangan,
            foto_url: up.cdnUrl || up.urlDrive,
            drive_file_id: up.fileId || '',
            dibuat_oleh: user.nama
          });
        }
      } else if (data.fotoUrl) {
        const fid = ekstrakIdDrive(data.fotoUrl);
        barisBaru.push({
          id: buatId('FTO'),
          judul: judul,
          kategori: kategori,
          tanggal: tanggal,
          keterangan: keterangan,
          foto_url: bentukCdnDrive(data.fotoUrl, fid),
          drive_file_id: fid,
          dibuat_oleh: user.nama
        });
      } else {
        throw new Error('Pilih minimal 1 foto kegiatan atau isi tautan foto.');
      }

      const { error } = await sb.from('galeri_foto').insert(barisBaru);
      if (error) throw new Error(error.message);
      await catatLog(user, 'TAMBAH_FOTO', 'Galeri', judul, 'Mengunggah ' + barisBaru.length + ' foto ke Google Drive & Supabase');
      return { disimpan: barisBaru.length };
    },

    'galeri.hapus': async function (payload) {
      const user = await wajibPengurus();
      const { error } = await sb.from('galeri_foto').delete().eq('id', payload.id);
      if (error) throw new Error(error.message);
      await catatLog(user, 'HAPUS_FOTO', 'Galeri', payload.id, 'Menghapus foto kegiatan');
      return { ok: true };
    },

    // ============================================================
    // PENGATURAN, AKUN PENGGURUS & MIGRASI 1-KLIK DARI GOOGLE SHEETS
    // ============================================================
    'log.daftar': async function (filter) {
      await wajibPengurus();
      const f = filter || {};
      const PER_HALAMAN = 50;
      const mulai = Math.max(0, Number(f.mulai) || 0);
      let q = sb.from('log_aktivitas').select('*').order('waktu', { ascending: false });
      // ilike tanpa tanda % = sama persis tanpa membedakan huruf besar/kecil (catatan lama ada yang "WARGA")
      if (f.modul) q = q.ilike('modul', String(f.modul));
      if (/^\d{4}-\d{2}-\d{2}$/.test(f.dari || '')) q = q.gte('waktu', f.dari + 'T00:00:00+07:00');
      if (/^\d{4}-\d{2}-\d{2}$/.test(f.sampai || '')) q = q.lte('waktu', f.sampai + 'T23:59:59.999+07:00');
      const cari = String(f.cari || '').replace(/[%_*,()"\\]/g, ' ').trim();
      if (cari) q = q.or('ringkasan.ilike."%' + cari + '%",nama_pengguna.ilike."%' + cari + '%"');
      const { data, error } = await q.range(mulai, mulai + PER_HALAMAN);
      if (error) throw new Error(error.message);
      return {
        masihAda: data.length > PER_HALAMAN,
        log: data.slice(0, PER_HALAMAN).map(function (l) {
          return {
            waktu: waktuWib(l.waktu), nama: l.nama_pengguna || '-', peran: l.peran || '',
            aksi: l.aksi || '', modul: l.modul || '', ringkasan: l.ringkasan || ''
          };
        })
      };
    },

    'pengaturan.ambil': async function () {
      const user = await wajibPengurus();
      const [p, { data: listPengurus }, { data: listLog }] = await Promise.all([
        bacaPengaturanMap(),
        sb.from('profil_pengurus').select('*').order('dibuat_pada', { ascending: true }),
        sb.from('log_aktivitas').select('*').order('waktu', { ascending: false }).limit(40)
      ]);

      return {
        pengaturan: p,
        statusWaCloud: { siap: false },
        pengguna: user.peran === 'Administrator' ? (listPengurus || []).map(function (u) {
          return {
            id: u.user_id,
            username: u.username,
            noWa: u.no_wa || '',
            nama: u.nama,
            peran: u.peran,
            rt: u.rt || '04',
            rw: u.rw || '23',
            idKeluarga: '',
            statusAktif: Boolean(u.status_aktif)
          };
        }) : [],
        aktivitas: listLog || [],
        daftarPeran: DAFTAR_PERAN,
        bolehEditPengaturan: ['Administrator', 'Ketua RW', 'Ketua RT'].indexOf(user.peran) > -1,
        bolehKelolaPengguna: user.peran === 'Administrator',
        roadmapModul10: [
          { kode: 'SUPABASE', nama: 'Database Supabase PostgreSQL + RLS', status: 'Aktif (Region Singapore)', catatan: 'Seluruh data teks berjalan instan di Supabase; penyimpanan foto tetap di Google Drive 15 GB.' },
          { kode: 'AUTH', nama: 'Supabase Auth & Protected Routes', status: 'Aktif (JWT + RLS)', catatan: 'Data pribadi NIK, No KK, No WA, dan bukti transfer terlindungi khusus Pengurus.' }
        ]
      };
    },

    'pengaturan.simpan': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT']);
      const patch = {
        nama_rt: data.nama_rt || 'RT 04',
        nama_rw: data.nama_rw || 'RW 23',
        kelurahan: data.kelurahan || '',
        kota: data.kota || '',
        qris_nama_merchant: data.qris_nama_merchant || '',
        wa_bendahara: normWa(data.wa_bendahara || ''),
        izinkan_bayar_sebagian: String(data.izinkan_bayar_sebagian || 'false'),
        wa_mode_otomatis: String(data.wa_mode_otomatis || 'false'),
        wa_jeda_pengingat_hari: String(data.wa_jeda_pengingat_hari || '7'),
        wa_template_nama: data.wa_template_nama || '',
        saldo_awal_kas: String(keAngka(data.saldo_awal_kas || 0))
      };

      if (data.logoBase64) {
        const upLogo = await unggahFotoKeDrive(data.logoBase64, 'logo-rt04.png', data.logoMimeType, 'Pengaturan');
        patch.logo_url = upLogo.cdnUrl || upLogo.urlDrive;
      }
      if (data.qrisBase64) {
        const upQris = await unggahFotoKeDrive(data.qrisBase64, 'qris-resmi-rt04.png', data.qrisMimeType, 'Pengaturan');
        patch.qris_url = upQris.cdnUrl || upQris.urlDrive;
      }

      await simpanPengaturanMap(patch, user.nama);
      await catatLog(user, 'UBAH_PENGATURAN', 'Pengaturan', 'SISTEM', 'Memperbarui pengaturan aplikasi');
      return { ok: true };
    },

    'pengaturan.simpanPengguna': async function (data) {
      const user = await wajibPengurus(['Administrator']);
      const kirim = async function (id, password, statusAktif) {
        const resp = await fetch(EDGE_AUTH_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + user.accessToken
          },
          body: JSON.stringify({
            action: 'upsert_pengguna',
            pengguna: {
              id: id,
              username: data.username,
              nama: data.nama,
              peran: data.peran,
              noWa: data.noWa,
              rt: data.rt || '04',
              rw: data.rw || '23',
              password: password,
              statusAktif: statusAktif
            }
          })
        });
        const hasil = await resp.json();
        if (!hasil || !hasil.ok) throw new Error((hasil && hasil.error) || 'Gagal menyimpan akun pengurus.');
        return hasil;
      };

      const sandi = data.password || data.passwordBaru || '';
      const aktif = data.statusAktif !== false;
      // Edge Function versi lama diam-diam mengubah peran CCTV menjadi Sekretaris. Karena itu akun CCTV
      // disimpan nonaktif dulu, dan baru diaktifkan setelah server memastikan perannya benar CCTV.
      const cctv = data.peran === 'CCTV';
      const json = await kirim(data.id || '', sandi, cctv ? false : aktif);
      if (cctv) {
        if (json.peran !== 'CCTV') {
          throw new Error('Server belum mendukung peran CCTV, jadi akun ini disimpan NONAKTIF. Perbarui Supabase (migrasi peran CCTV dan Edge Function admin-auth), lalu simpan ulang akun ini.');
        }
        if (aktif) await kirim(json.id, '', true);
      }
      await catatLog(user, data.id ? 'UBAH_AKUN' : 'TAMBAH_AKUN', 'Akun', json.id,
        (data.id ? 'Mengubah akun ' : 'Membuat akun ') + data.username + ' (' + data.peran + ', ' + (aktif ? 'aktif' : 'nonaktif') + ')' +
        (data.id && sandi ? ', kata sandi diganti' : ''));
      return { id: json.id };
    },

    'pengaturan.backup': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT']);
      await pastikanIzinUnduh(user, payload && payload.izin);
      // Unduh cadangan JSON lengkap seluruh tabel Supabase secara lokal
      const [pengaturan, keluarga, keluargaPribadi, warga, wargaPribadi, jenisIuran, tagihan, pembayaran, kas, pengumuman, agenda, galeri] = await Promise.all([
        sb.from('pengaturan').select('*'),
        sb.from('keluarga').select('*'),
        sb.from('keluarga_pribadi').select('*'),
        sb.from('warga').select('*'),
        sb.from('warga_pribadi').select('*'),
        sb.from('jenis_iuran').select('*'),
        sb.from('tagihan').select('*'),
        sb.from('pembayaran').select('*'),
        sb.from('kas').select('*'),
        sb.from('pengumuman').select('*'),
        sb.from('agenda').select('*'),
        sb.from('galeri_foto').select('*')
      ]);
      const dump = {
        dibuatPada: new Date().toISOString(),
        pengaturan: pengaturan.data || [],
        keluarga: keluarga.data || [],
        keluarga_pribadi: keluargaPribadi.data || [],
        warga: warga.data || [],
        warga_pribadi: wargaPribadi.data || [],
        jenis_iuran: jenisIuran.data || [],
        tagihan: tagihan.data || [],
        pembayaran: pembayaran.data || [],
        kas: kas.data || [],
        pengumuman: pengumuman.data || [],
        agenda: agenda.data || [],
        galeri_foto: galeri.data || []
      };
      await catatUnduhan(user, 'UNDUH_CADANGAN', '', 'Mengunduh cadangan seluruh data (memuat NIK dan No KK)');
      const nama = 'Backup-Supabase-RT04-RW23-' + tanggalHariIni() + '.json';
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = nama;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 5000);
      return { nama: nama, url: '' };
    },

    // ============================================================
    // AKSES LIVE CCTV LINGKUNGAN (IN-APP MONITOR KHUSUS PENGURUS)
    // ============================================================
    'cctv.ambil': async function () {
      const user = await wajibPengurus(DAFTAR_PERAN);
      const p = await bacaPengaturanMap();
      let kamera = [];
      try {
        kamera = JSON.parse(p.cctv_kamera_json || '[]');
      } catch (e) {
        kamera = [];
      }
      if (!Array.isArray(kamera)) kamera = [];
      // Pastikan ke-8 kamera aktif DVR (CH 1 s.d. CH 8) tersedia lengkap
      const mapCh = {};
      kamera.forEach(function (k) {
        const no = Number(k && k.ch);
        if (no >= 1) mapCh[no] = k;
      });
      for (let i = 1; i <= 8; i++) {
        if (!mapCh[i]) {
          kamera.push({ ch: i, kode: 'ch' + i, nama: 'Kamera ' + i, url: '' });
        }
      }
      kamera.sort(function (a, b) { return (Number(a.ch) || 0) - (Number(b.ch) || 0); });

      let gw = String(p.cctv_gateway_url || '').trim().replace(/\/+$/, '');
      if (!gw ||
          gw.indexOf('arcade-proposed-reserves-shared.trycloudflare.com') > -1 ||
          gw.indexOf('gaming-tuner-doing-compensation.trycloudflare.com') > -1) {
        gw = 'https://acrobat-outsourcing-flex-lbs.trycloudflare.com';
      }

      const bolehEdit = ['Administrator', 'Ketua RW', 'Ketua RT'].indexOf(user.peran) > -1;
      return {
        nama: p.cctv_nama || 'cctv rt04',
        merk: p.cctv_merk || 'Hikvision',
        nomorSeri: bolehEdit ? (p.cctv_sn || '') : '',
        username: bolehEdit ? (p.cctv_user || 'admin') : '',
        password: bolehEdit ? (p.cctv_pass || '') : '',
        gatewayUrl: gw,
        streamUrl: p.cctv_stream_url || '',
        kamera: kamera,
        catatan: p.cctv_catatan || 'Pantauan Keamanan Lingkungan RT 04 / RW 23 Rindang Garden (8 CCTV Aktif)',
        bolehRekaman: adalahPeranPengurusInti(user),
        bolehEdit: bolehEdit
      };
    },

    'cctv.simpan': async function (data) {
      const user = await wajibPengurus(['Administrator', 'Ketua RW', 'Ketua RT']);
      const kameraInput = Array.isArray(data && data.kamera) ? data.kamera : [];
      const kameraBersih = kameraInput
        .map(function (k, idx) {
          const chNum = Number(k.ch) || (idx + 1);
          return {
            ch: chNum,
            kode: String(k.kode || ('ch' + chNum)).trim(),
            nama: String(k.nama || ('Kamera ' + chNum)).trim(),
            url: String(k.url || '').trim()
          };
        })
        .filter(function (k) { return k.nama !== ''; });

      const patch = {
        cctv_nama: String((data && data.nama) || 'cctv rt04').trim(),
        cctv_merk: String((data && data.merk) || 'Hikvision').trim(),
        cctv_sn: String((data && data.nomorSeri) || '').trim(),
        cctv_user: String((data && data.username) || 'admin').trim(),
        cctv_gateway_url: String((data && data.gatewayUrl) || '').trim().replace(/\/+$/, ''),
        cctv_stream_url: String((data && data.streamUrl) || '').trim(),
        cctv_catatan: String((data && data.catatan) || '').trim()
      };
      if (kameraBersih.length) {
        patch.cctv_kamera_json = JSON.stringify(kameraBersih);
      }
      if (data && typeof data.password === 'string' && data.password.trim() !== '') {
        patch.cctv_pass = data.password.trim();
      }
      await simpanPengaturanMap(patch, user.nama);
      await catatLog(user, 'UBAH_CCTV', 'CCTV', 'SISTEM', 'Memperbarui konfigurasi live stream & channel CCTV');
      return { ok: true };
    },

    // ============================================================
    // MIGRASI 1-KLIK SELURUH DATA GOOGLE SHEETS -> SUPABASE
    // (Bekerja langsung dengan GAS live tanpa harus deploy GAS dulu!)
    // ============================================================
    'supabase.migrasiDariSheets': async function (payload) {
      const user = await wajibPengurus(['Administrator', 'Ketua RT', 'Ketua RW']);
      if (!window.GAS_API_URL) throw new Error('URL Google Apps Script tidak ditemukan.');

      let gasToken = sessionStorage.getItem('rt04_gas_bridge_token') || '';
      if (!gasToken && payload && payload.gasPassword) {
        const loginRes = await panggilGasBridge('auth.login', {
          identifier: payload.gasUsername || user.username || 'admin',
          password: payload.gasPassword
        }, '');
        gasToken = (loginRes && loginRes.token) || '';
        if (gasToken) sessionStorage.setItem('rt04_gas_bridge_token', gasToken);
      }

      // Coba migrasi.eksporSemua (jika Code.gs baru sudah dideploy), jika belum fallback ke endpoint standar yang sudah live!
      let paket = null;
      try {
        paket = await panggilGasBridge('migrasi.eksporSemua', { supabaseAccessToken: user.accessToken }, gasToken);
      } catch (_e) {
        if (!gasToken) {
          throw new Error('BUTUH_LOGIN_GAS');
        }
        const [setRes, wrgRes, jnsRes, tghRes, kasRes, infRes] = await Promise.all([
          panggilGasBridge('pengaturan.ambil', {}, gasToken),
          panggilGasBridge('warga.daftar', {}, gasToken),
          panggilGasBridge('iuran.daftarJenis', {}, gasToken),
          panggilGasBridge('iuran.daftarTagihan', { periode: '', status: '', cari: '' }, gasToken),
          panggilGasBridge('kas.laporan', { mode: 'semua' }, gasToken),
          panggilGasBridge('info.daftar', {}, gasToken)
        ]);
        let galRes = { foto: [] };
        try { galRes = await panggilGasBridge('galeri.daftar', {}, gasToken); } catch (_eg) {}
        paket = {
          pengaturan: (setRes && setRes.pengaturan) || {},
          keluarga: (wrgRes && wrgRes.keluarga) || [],
          warga: (wrgRes && wrgRes.warga) || [],
          jenisIuran: jnsRes || [],
          tagihan: (tghRes && tghRes.tagihan) || [],
          pembayaran: (tghRes && tghRes.pembayaran) || [],
          kas: (kasRes && kasRes.transaksi) || [],
          pengumuman: (infRes && infRes.pengumuman) || [],
          agenda: (infRes && infRes.agenda) || [],
          galeri: (galRes && galRes.foto) || []
        };
      }

      // 1. Pengaturan (kecualikan token rahasia ke tabel pengaturan_rahasia)
      const pMap = paket.pengaturan || {};
      const pPublik = {};
      Object.keys(pMap).forEach(function (k) {
        if (k.indexOf('token') > -1 || k.indexOf('secret') > -1) return;
        pPublik[k] = pMap[k];
      });
      await simpanPengaturanMap(pPublik, user.nama);

      // 2. Keluarga & Keluarga Pribadi
      const kkRows = (paket.keluarga || []).map(function (k) {
        return {
          id: String(k.id),
          kepala_keluarga: String(k.kepalaKeluarga || ''),
          blok: String(k.blok || ''),
          no_rumah: String(k.noRumah || ''),
          alamat: String(k.alamat || ''),
          rt: String(k.rt || '04'),
          rw: String(k.rw || '23'),
          setuju_whatsapp: keBoolean(k.setujuWhatsApp),
          perangkat_rt: keBoolean(k.perangkatRt),
          status_aktif: String(k.statusAktif || 'Aktif'),
          tanggal_masuk: String(k.tanggalMasuk || ''),
          tanggal_pindah: String(k.tanggalPindah || ''),
          catatan: String(k.catatan || '')
        };
      });
      if (kkRows.length) {
        const { error } = await sb.from('keluarga').upsert(kkRows, { onConflict: 'id' });
        if (error) throw new Error('Migrasi keluarga: ' + error.message);
        const kkPribRows = (paket.keluarga || []).map(function (k) {
          return { id_keluarga: String(k.id), no_kk: String(k.noKk || ''), no_wa: normWa(k.noWa) };
        });
        await sb.from('keluarga_pribadi').upsert(kkPribRows, { onConflict: 'id_keluarga' });
      }

      const kkIdValid = {};
      kkRows.forEach(function (k) { kkIdValid[k.id] = true; });

      // 3. Warga & Warga Pribadi
      const wrgSource = (paket.warga || []).filter(function (w) { return kkIdValid[w.idKeluarga]; });
      if (wrgSource.length) {
        const wrgRows = wrgSource.map(function (w) {
          return {
            id: String(w.id),
            id_keluarga: String(w.idKeluarga),
            nama: String(w.nama || ''),
            jenis_kelamin: String(w.jenisKelamin || 'L'),
            hubungan_keluarga: String(w.hubunganKeluarga || 'Anggota'),
            setuju_whatsapp: keBoolean(w.setujuWhatsApp),
            rt: String(w.rt || '04'),
            rw: String(w.rw || '23'),
            status_aktif: String(w.statusAktif || 'Aktif'),
            tanggal_masuk: String(w.tanggalMasuk || ''),
            tanggal_pindah: String(w.tanggalPindah || '')
          };
        });
        const { error } = await sb.from('warga').upsert(wrgRows, { onConflict: 'id' });
        if (error) throw new Error('Migrasi warga: ' + error.message);
        const wrgPribRows = wrgSource.map(function (w) {
          return { id_warga: String(w.id), nik: String(w.nik || ''), tanggal_lahir: String(w.tanggalLahir || ''), no_wa: normWa(w.noWa) };
        });
        await sb.from('warga_pribadi').upsert(wrgPribRows, { onConflict: 'id_warga' });
      }

      // 4. Jenis Iuran
      const jnsRows = (paket.jenisIuran || []).map(function (j) {
        return {
          id: String(j.id),
          nama: String(j.nama || 'Keamanan'),
          kategori: String(j.kategori || 'Keamanan'),
          nominal_default: keAngka(j.nominalDefault),
          rt: String(j.rt || '04'),
          rw: String(j.rw || '23'),
          wajib_bulanan: keBoolean(j.wajibBulanan),
          aktif: keBoolean(j.aktif),
          keterangan: String(j.keterangan || '')
        };
      });
      if (jnsRows.length) {
        await sb.from('jenis_iuran').upsert(jnsRows, { onConflict: 'id' });
      }
      const jnsValid = {};
      jnsRows.forEach(function (j) { jnsValid[j.id] = true; });
      jnsValid['JNS-KEAMANAN'] = true;

      // 5. Tagihan
      const tghSource = (paket.tagihan || []).filter(function (t) { return kkIdValid[t.idKeluarga]; });
      const tghValid = {};
      if (tghSource.length) {
        const tghRows = tghSource.map(function (t) {
          tghValid[t.id] = true;
          const idJns = jnsValid[t.idJenisIuran] ? String(t.idJenisIuran) : 'JNS-KEAMANAN';
          return {
            id: String(t.id),
            id_keluarga: String(t.idKeluarga),
            id_jenis_iuran: idJns,
            nama_iuran: String(t.namaIuran || 'Keamanan'),
            periode: String(t.periode || '').substring(0, 7),
            nominal: keAngka(t.nominal),
            terbayar: keAngka(t.terbayar),
            sisa: keAngka(t.sisa),
            jatuh_tempo: String(t.jatuhTempo || ''),
            status: String(t.status || 'Belum Bayar'),
            rt: String(t.rt || '04'),
            rw: String(t.rw || '23')
          };
        });
        await sb.from('tagihan').upsert(tghRows, { onConflict: 'id' });
      }

      // 6. Pembayaran
      const byrSource = (paket.pembayaran || []).filter(function (b) { return kkIdValid[b.idKeluarga] && tghValid[b.idTagihan]; });
      if (byrSource.length) {
        const byrRows = byrSource.map(function (b) {
          return {
            id: String(b.id),
            id_tagihan: String(b.idTagihan),
            id_keluarga: String(b.idKeluarga),
            periode: String(b.periode || '').substring(0, 7),
            nominal_bayar: keAngka(b.nominalBayar),
            metode: String(b.metode || 'QRIS'),
            referensi_transaksi: String(b.referensiTransaksi || ''),
            bukti_url: String(b.buktiUrl || ''),
            catatan_warga: String(b.catatanWarga || ''),
            status_verifikasi: String(b.statusVerifikasi || 'Disetujui'),
            catatan_bendahara: String(b.catatanBendahara || ''),
            diverifikasi_oleh: String(b.diverifikasiOleh || ''),
            diverifikasi_pada: String(b.diverifikasiPada || ''),
            id_kas: String(b.idKas || '')
          };
        });
        await sb.from('pembayaran').upsert(byrRows, { onConflict: 'id' });
      }

      // 7. Kas
      const kasRows = (paket.kas || []).map(function (k) {
        return {
          id: String(k.id),
          tanggal: String(k.tanggal || tanggalHariIni()),
          jenis: k.jenis === 'Pengeluaran' ? 'Pengeluaran' : 'Pemasukan',
          kategori: String(k.kategori || ''),
          keterangan: String(k.keterangan || ''),
          nominal: keAngka(k.nominal),
          rt: String(k.rt || '04'),
          rw: String(k.rw || '23'),
          bukti_url: String(k.buktiUrl || ''),
          id_referensi: String(k.idReferensi || ''),
          dicatat_oleh: String(k.dicatatOleh || '')
        };
      });
      if (kasRows.length) await sb.from('kas').upsert(kasRows, { onConflict: 'id' });

      // 8. Pengumuman, Agenda & Galeri Foto
      const pgmRows = (paket.pengumuman || []).map(function (g) {
        return {
          id: String(g.id),
          judul: String(g.judul || ''),
          isi: String(g.isi || ''),
          kategori: String(g.kategori || 'Umum'),
          rt: String(g.rt || '04'),
          rw: String(g.rw || '23'),
          pinned: keBoolean(g.pinned),
          dibuat_oleh: String(g.dibuatOleh || '')
        };
      });
      if (pgmRows.length) await sb.from('pengumuman').upsert(pgmRows, { onConflict: 'id' });

      const agdRows = (paket.agenda || []).map(function (a) {
        return {
          id: String(a.id),
          judul: String(a.judul || ''),
          kategori: String(a.kategori || 'Kegiatan Warga'),
          tanggal: String(a.tanggal || tanggalHariIni()),
          waktu_mulai: String(a.waktuMulai || ''),
          waktu_selesai: String(a.waktuSelesai || ''),
          lokasi: String(a.lokasi || ''),
          deskripsi: String(a.deskripsi || ''),
          rt: String(a.rt || '04'),
          rw: String(a.rw || '23'),
          dibuat_oleh: String(a.dibuatOleh || '')
        };
      });
      if (agdRows.length) await sb.from('agenda').upsert(agdRows, { onConflict: 'id' });

      const galRows = (paket.galeri || []).map(function (f) {
        const rawUrl = f.fotoUrl || f.fotoSrc || '';
        const fid = f.driveFileId || ekstrakIdDrive(rawUrl);
        return {
          id: String(f.id),
          judul: String(f.judul || ''),
          kategori: String(f.kategori || 'Kegiatan Warga'),
          tanggal: String(f.tanggal || ''),
          keterangan: String(f.keterangan || ''),
          foto_url: bentukCdnDrive(rawUrl, fid),
          drive_file_id: fid,
          rt: String(f.rt || '04'),
          rw: String(f.rw || '23'),
          dibuat_oleh: String(f.dibuatOleh || '')
        };
      });
      if (galRows.length) await sb.from('galeri_foto').upsert(galRows, { onConflict: 'id' });

      await catatLog(user, 'MIGRASI_SHEETS', 'Pengaturan', 'SUPABASE', 'Menyalin data Google Sheets ke Supabase');
      return {
        keluarga: kkRows.length,
        warga: wrgSource.length,
        tagihan: tghSource.length,
        kas: kasRows.length,
        galeri: galRows.length
      };
    }
  };

  window.SUPABASE_API_HANDLER = async function (action, payload) {
    if (['surat.', 'pengaduan.', 'inventaris.'].some(function (p) { return String(action || '').indexOf(p) === 0; })) {
      throw new Error('Modul ini sedang dinonaktifkan sementara.');
    }
    const fn = handlers[action];
    if (!fn) {
      throw new Error('Aksi API belum didukung di Supabase: ' + action);
    }
    return await fn(payload || {});
  };
})();
