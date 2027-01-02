(function () {
    'use strict';

    function ambilTokenAman() {
      try { return sessionStorage.getItem('rtrw_token') || ''; } catch (e) { return ''; }
    }
    function simpanTokenAman(t) {
      try {
        if (t) sessionStorage.setItem('rtrw_token', t);
        else sessionStorage.removeItem('rtrw_token');
      } catch (e) { }
    }

    const STATE = {
      token: ambilTokenAman(),
      user: { id: 'PUBLIK', nama: 'Warga / Publik', peran: 'Publik', rt: '', rw: '' },
      identitas: window.INITIAL_IDENTITAS || {},
      menuAktif: 'beranda',
      cache: {}
    };

    // Ikon SVG konsisten
    const ICONS = {
      log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6a1 1 0 0 1 1 1v2H8V5a1 1 0 0 1 1-1z"/><path d="M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/><path d="M8 12h8M8 16h5"/></svg>',
      beranda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
      denah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
      dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
      warga: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      iuran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
      whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
      kas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
      setorrw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v11"/><path d="M20 10v11"/><path d="M8 14v3"/><path d="M12 14v3"/><path d="M16 14v3"/></svg>',
      surat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      informasi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
      cctv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7h4a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2h-3l-2.5 2.5H6a3 3 0 0 1-3-3V9a2 2 0 0 1 2-2h11z"/><circle cx="10" cy="11.5" r="2.5"/><path d="M3 18h5l2-2"/></svg>',
      pengaduan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      inventaris: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
      pengaturan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
      lainnya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
    };

    function esc(str) {
      return String(str === undefined || str === null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function rupiah(n) {
      const num = Math.round(Number(n) || 0);
      const neg = num < 0;
      const abs = Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return (neg ? '-Rp' : 'Rp') + abs;
    }

    function periodeIni() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    }

    function formatNamaBulan(periode) {
      const s = String(periode || '').trim().substring(0, 7);
      const parts = s.split('-');
      if (parts.length !== 2) return s || '-';
      const namaBulan = [
        '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const b = parseInt(parts[1], 10);
      return (namaBulan[b] ? (namaBulan[b] + ' ' + parts[0]) : s);
    }

    function renderSelectPeriode(id, nilaiTerpilih, denganSemua) {
      const sekarang = new Date();
      const daftar = [];
      for (let offset = -12; offset <= 12; offset++) {
        const dt = new Date(sekarang.getFullYear(), sekarang.getMonth() + offset, 1);
        const val = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
        daftar.push(val);
      }
      const terpilih = String(nilaiTerpilih || '').trim().substring(0, 7);
      if (terpilih && daftar.indexOf(terpilih) === -1) {
        daftar.unshift(terpilih);
      }
      let html = '<select id="' + esc(id) + '">';
      if (denganSemua) {
        html += '<option value=""' + (!terpilih ? ' selected' : '') + '>Semua Periode</option>';
      }
      html += daftar.map(function (p) {
        return '<option value="' + esc(p) + '"' + (p === terpilih ? ' selected' : '') + '>' + esc(formatNamaBulan(p)) + '</option>';
      }).join('');
      html += '</select>';
      return html;
    }

    function toast(pesan, tipe) {
      const el = document.getElementById('toast');
      el.textContent = pesan;
      el.className = 'toast ' + (tipe || 'success');
      el.classList.remove('hidden');
      clearTimeout(el._timer);
      el._timer = setTimeout(function () { el.classList.add('hidden'); }, 3500);
    }

    function api(action, payload) {
      if (typeof window.SUPABASE_API_HANDLER === 'function') {
        return window.SUPABASE_API_HANDLER(action, payload || {}).catch(function (err) {
          const msg = (err && err.message) ? err.message : String(err || 'Terjadi kesalahan pada server.');
          if (msg.indexOf('Sesi berakhir') > -1 && action !== 'auth.login' && action !== 'auth.me') {
            keluarAplikasi(true);
          }
          throw new Error(msg);
        });
      }

      function tanganiHasil(res, resolve, reject) {
        if (res && res.ok) {
          resolve(res.data);
        } else {
          const msg = (res && res.error) || 'Terjadi kesalahan pada server.';
          if (msg.indexOf('Sesi') > -1 && action !== 'auth.login') {
            keluarAplikasi(true);
          }
          reject(new Error(msg));
        }
      }

      if (window.GAS_API_URL && (typeof google === 'undefined' || !google.script || !google.script.run)) {
        return fetch(window.GAS_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            token: STATE.token || '',
            action: action,
            payload: payload || {}
          })
        }).then(function (resp) {
          if (!resp.ok) throw new Error('Server merespons status ' + resp.status);
          return resp.json();
        }).then(function (res) {
          return new Promise(function (resolve, reject) {
            tanganiHasil(res, resolve, reject);
          });
        }).catch(function (err) {
          throw new Error(err && err.message ? err.message : 'Gagal menghubungi server.');
        });
      }

      return new Promise(function (resolve, reject) {
        google.script.run
          .withSuccessHandler(function (res) { tanganiHasil(res, resolve, reject); })
          .withFailureHandler(function (err) {
            reject(new Error(err && err.message ? err.message : 'Gagal menghubungi server Apps Script.'));
          })
          .apiRequest(STATE.token, action, payload || {});
      });
    }

    function bacaFileBase64(fileInput) {
      return new Promise(function (resolve, reject) {
        if (!fileInput || !fileInput.files || !fileInput.files[0]) {
          resolve(null);
          return;
        }
        const file = fileInput.files[0];
        if (file.size > 3 * 1024 * 1024) {
          reject(new Error('Ukuran file maksimal 3 MB.'));
          return;
        }
        const reader = new FileReader();
        reader.onload = function () {
          resolve({ base64: reader.result, mimeType: file.type || 'image/jpeg', name: file.name });
        };
        reader.onerror = function () { reject(new Error('Gagal membaca file.')); };
        reader.readAsDataURL(file);
      });
    }

    function unduhExcelDariBaris(namaFile, namaSheet, rows) {
      if (typeof XLSX === 'undefined') return false;
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(rows || []);
      XLSX.utils.book_append_sheet(wb, ws, namaSheet || 'Data');
      XLSX.writeFile(wb, namaFile || 'ekspor.xlsx');
      return true;
    }

    function unduhXlsxBase64(base64Str, namaFile) {
      if (!base64Str) return false;
      const bin = atob(base64Str);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = namaFile || 'ekspor.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 5000);
      return true;
    }

    function tampilkanHasilEksporExcel(res, namaSheet) {
      const fileName = res.namaFile || 'ekspor.xlsx';
      const html = '<div class="notice notice-green">File <strong>' + esc(fileName) + '</strong> sedang diunduh. Unduhan ini tercatat di Log Aktivitas.</div>' +
        '<div style="display:grid;gap:8px;">' +
        '<button type="button" class="btn btn-primary btn-block" id="btn-dl-xlsx-now">Belum terunduh? Ketuk di sini</button>' +
        (res.spreadsheetUrl ? '<a href="' + esc(res.spreadsheetUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-block">Buka di Google Spreadsheet</a>' : '') +
        '</div>';
      bukaModal('Ekspor Excel / Spreadsheet', html);
      const unduh = function () {
        if (unduhXlsxBase64(res.xlsxBase64, fileName)) {
          toast('File Excel (.xlsx) sedang diunduh.');
          return;
        }
        if (res.excelUrl) {
          window.open(res.excelUrl, '_blank', 'noopener');
          toast('File Excel (.xlsx) sedang diunduh.');
          return;
        }
        if (unduhExcelDariBaris(fileName, namaSheet, res.rows)) {
          toast('File Excel (.xlsx) sedang diunduh.');
        }
      };
      document.getElementById('btn-dl-xlsx-now').addEventListener('click', unduh);
      unduh();
    }

    // Semua unduhan data meminta username dan kata sandi lagi. jalankan(izin) mengembalikan Promise;
    // bila ditolak, formulir tetap terbuka dengan pesan kesalahannya.
    function mintaIzinUnduh(namaBerkas, jalankan) {
      const html = '<form id="form-izin-unduh">' +
        '<div class="notice">Untuk mengunduh <strong>' + esc(namaBerkas) + '</strong>, masukkan lagi username dan kata sandi akun Anda. Unduhan dicatat di Log Aktivitas.</div>' +
        '<div class="form-group"><label for="izin-user">Username</label><input type="text" id="izin-user" required autocomplete="username" autocapitalize="none"></div>' +
        '<div class="form-group"><label for="izin-sandi">Kata Sandi</label><input type="password" id="izin-sandi" required autocomplete="current-password"></div>' +
        '<div id="izin-galat" class="notice notice-warn" role="alert" style="display:none"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-izin-unduh">Konfirmasi &amp; Unduh</button></form>';
      bukaModal('Konfirmasi Unduhan', html);
      const form = document.getElementById('form-izin-unduh');
      document.getElementById('izin-user').focus();
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const btn = document.getElementById('btn-izin-unduh');
        const galat = document.getElementById('izin-galat');
        const sandi = document.getElementById('izin-sandi');
        if (btn.disabled) return;
        btn.disabled = true;
        btn.textContent = 'Memeriksa...';
        galat.style.display = 'none';
        jalankan({ username: document.getElementById('izin-user').value, password: sandi.value }).catch(function (err) {
          if (!document.body.contains(form)) { toast(err.message, 'error'); return; }
          btn.disabled = false;
          btn.textContent = 'Konfirmasi & Unduh';
          galat.textContent = err.message;
          galat.style.display = '';
          sandi.value = '';
          sandi.focus();
        });
      });
    }

    function badgeStatus(status) {
      const s = String(status || '');
      if (['Lunas', 'Aktif', 'Disetujui', 'Selesai', 'Baik', 'Dikembalikan', 'Permintaan Diterima'].indexOf(s) > -1) {
        return '<span class="badge badge-green">' + esc(s) + '</span>';
      }
      if (['Menunggak', 'Ditolak', 'Rusak', 'Pindah', 'Gagal'].indexOf(s) > -1) {
        return '<span class="badge badge-red">' + esc(s) + '</span>';
      }
      if (['Rumah Kosong'].indexOf(s) > -1) {
        return '<span class="badge badge-gray">' + esc(s) + '</span>';
      }
      if (['Menunggu Verifikasi', 'Diperiksa', 'Diproses', 'Perlu Perbaikan', 'Dipinjam'].indexOf(s) > -1) {
        return '<span class="badge badge-yellow">' + esc(s) + '</span>';
      }
      return '<span class="badge badge-blue">' + esc(s) + '</span>';
    }

    // Modal helpers (dengan kompensasi zoom visualViewport agar popup tidak membesar saat halaman di-zoom)
    function sinkronModalVisualViewport() {
      const backdrop = document.getElementById('modal-backdrop');
      if (!backdrop || backdrop.classList.contains('hidden')) return;
      const box = backdrop.querySelector ? backdrop.querySelector('.modal-box') : null;
      const vv = window.visualViewport;
      if (vv && vv.scale && vv.scale > 1.02 && box) {
        const isKompak = box.classList.contains('modal-kompak');
        const targetPhysW = Math.max(240, Math.min(Math.round(vv.width * vv.scale - 28), isKompak ? 340 : 520));
        const targetPhysMaxH = Math.max(220, Math.round(vv.height * vv.scale * (isKompak ? 0.76 : 0.86)));
        backdrop.style.left = vv.offsetLeft + 'px';
        backdrop.style.top = vv.offsetTop + 'px';
        backdrop.style.width = vv.width + 'px';
        backdrop.style.height = vv.height + 'px';
        backdrop.style.right = 'auto';
        backdrop.style.bottom = 'auto';
        backdrop.style.padding = '0px';
        box.style.width = targetPhysW + 'px';
        box.style.maxWidth = targetPhysW + 'px';
        box.style.maxHeight = targetPhysMaxH + 'px';
        box.style.flexShrink = '0';
        box.style.transform = 'scale(' + (1 / vv.scale).toFixed(4) + ')';
        box.style.transformOrigin = 'center center';
      } else {
        backdrop.style.left = '';
        backdrop.style.top = '';
        backdrop.style.width = '';
        backdrop.style.height = '';
        backdrop.style.right = '';
        backdrop.style.bottom = '';
        backdrop.style.padding = '';
        if (box) {
          box.style.width = '';
          box.style.maxWidth = '';
          box.style.maxHeight = '';
          box.style.flexShrink = '';
          box.style.transform = '';
          box.style.transformOrigin = '';
        }
      }
    }

    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', sinkronModalVisualViewport);
      window.visualViewport.addEventListener('scroll', sinkronModalVisualViewport);
    }

    window.bukaModal = function (judul, htmlBody, opsi) {
      const backdrop = document.getElementById('modal-backdrop');
      const box = backdrop && backdrop.querySelector ? backdrop.querySelector('.modal-box') : null;
      if (box) {
        box.classList.toggle('modal-kompak', Boolean(opsi && opsi.kompak));
      }
      document.getElementById('modal-title').textContent = judul;
      document.getElementById('modal-body').innerHTML = htmlBody;
      backdrop.classList.remove('hidden');
      sinkronModalVisualViewport();
    };
    window.tutupModal = function () {
      const backdrop = document.getElementById('modal-backdrop');
      const box = backdrop && backdrop.querySelector ? backdrop.querySelector('.modal-box') : null;
      backdrop.classList.add('hidden');
      backdrop.style.left = '';
      backdrop.style.top = '';
      backdrop.style.width = '';
      backdrop.style.height = '';
      backdrop.style.right = '';
      backdrop.style.bottom = '';
      backdrop.style.padding = '';
      if (box) {
        box.classList.remove('modal-kompak');
        box.style.width = '';
        box.style.maxWidth = '';
        box.style.maxHeight = '';
        box.style.flexShrink = '';
        box.style.transform = '';
        box.style.transformOrigin = '';
      }
      document.getElementById('modal-body').innerHTML = '';
    };
    window.tutupModalJikaBackdrop = function (e) {
      if (e.target && e.target.id === 'modal-backdrop') tutupModal();
    };

    function terapkanIdentitas(id) {
      STATE.identitas = id || {};
      const rtTxt = String(id.namaRt || 'RT04').replace(/\s+/g, '');
      const rwTxt = String(id.namaRw || 'RW23').replace(/\s+/g, '');
      document.getElementById('sidebar-title').textContent = rtTxt + '/' + rwTxt;

      const kodeRtAngka = String(id.kodeRt || rtTxt.replace(/\D/g, '') || '04').replace(/\D/g, '').padStart(2, '0');
      const logoHtml = id.logoUrl ? '<img src="' + esc(id.logoUrl) + '" alt="Logo">' : esc('RT' + kodeRtAngka);
      document.getElementById('sidebar-logo').innerHTML = logoHtml;
    }

    function adalahModePublik() {
      return !STATE.user || STATE.user.peran === 'Publik';
    }

    function adalahPengurusInti() {
      return !adalahModePublik() && ['Warga', 'CCTV'].indexOf(STATE.user.peran) === -1;
    }

    function bolehAksesMenuCctv() {
      return !adalahModePublik() && STATE.user.peran !== 'Warga';
    }

    function daftarMenuSesuaiPeran(peran) {
      const adalahPublik = !peran || peran === 'Publik';
      const adalahCctv = peran === 'CCTV';
      const pengurusInti = !adalahPublik && peran !== 'Warga' && !adalahCctv;
      const menu = [
        { id: 'beranda', label: 'Beranda', icon: ICONS.beranda },
        { id: 'warga', label: peran === 'Warga' ? 'Data Keluarga' : 'Data Warga', icon: ICONS.warga },
        { id: 'iuran', label: 'Iuran & QRIS', icon: ICONS.iuran }
      ];
      if (pengurusInti) {
        menu.push({ id: 'whatsapp', label: 'WhatsApp', icon: ICONS.whatsapp });
      }
      menu.push({ id: 'kas', label: 'Kas RT/RW', icon: ICONS.kas });
      if (pengurusInti) {
        menu.push({ id: 'setorrw', label: 'Setor RW & Honor', icon: ICONS.setorrw });
      }
      menu.push({ id: 'informasi', label: 'Pengumuman & Agenda', icon: ICONS.informasi });
      // Modul Surat Pengantar, Pengaduan, dan Inventaris dinonaktifkan sementara untuk semua peran
      if (pengurusInti || adalahCctv) {
        menu.push({ id: 'cctv', label: 'CCTV Lingkungan', icon: ICONS.cctv });
      }
      if (pengurusInti) {
        menu.push({ id: 'log', label: 'Log Aktivitas', icon: ICONS.log });
        menu.push({ id: 'pengaturan', label: 'Pengaturan', icon: ICONS.pengaturan });
      }
      return menu;
    }

    function renderSidebarFooter() {
      const footer = document.getElementById('sidebar-footer');
      if (adalahModePublik()) {
        footer.innerHTML =
          '<div class="user-pill">Mode Warga / Publik</div>' +
          '<div class="user-role">Akses tanpa login</div>' +
          '<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="bukaModalLogin()">Masuk Admin / Pengurus</button>';
      } else {
        footer.innerHTML =
          '<div class="user-pill">' + esc(STATE.user.nama) + '</div>' +
          '<div class="user-role">' + esc(STATE.user.peran + (STATE.user.rt ? (' • RT ' + STATE.user.rt) : '')) + '</div>' +
          '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" style="flex:1" onclick="bukaModalUbahSandi()">Ubah Sandi</button>' +
          '<button type="button" class="btn btn-danger btn-sm" onclick="keluarAplikasi()">Keluar</button>' +
          '</div>';
      }
    }

    function renderNavigasi() {
      const peran = STATE.user ? STATE.user.peran : 'Publik';
      const menu = daftarMenuSesuaiPeran(peran);
      const navHtml = menu.map(function (m) {
        const active = STATE.menuAktif === m.id ? ' active' : '';
        return '<button type="button" class="nav-item' + active + '" onclick="bukaHalaman(\'' + m.id + '\')">' +
          m.icon + '<span>' + esc(m.label) + '</span></button>';
      }).join('');
      document.getElementById('sidebar-nav').innerHTML = navHtml;
      renderSidebarFooter();

      // Bottom nav HP: 4 menu utama + tombol Menu
      const utamaHp = menu.slice(0, 4);
      let bottomHtml = utamaHp.map(function (m) {
        const active = STATE.menuAktif === m.id ? ' active' : '';
        return '<button type="button" class="bottom-nav-btn' + active + '" onclick="bukaHalaman(\'' + m.id + '\')">' +
          m.icon + '<span>' + esc(m.label.split(' ')[0]) + '</span></button>';
      }).join('');
      bottomHtml += '<button type="button" class="bottom-nav-btn" onclick="bukaMenuMobileLainnya()">' +
        ICONS.lainnya + '<span>Menu</span></button>';
      document.getElementById('bottom-nav').innerHTML = bottomHtml;
    }

    window.bukaMenuMobileLainnya = function () {
      const peran = STATE.user ? STATE.user.peran : 'Publik';
      const menu = daftarMenuSesuaiPeran(peran);
      const tombolAkun = adalahModePublik()
        ? '<button type="button" class="btn btn-primary" onclick="tutupModal();bukaModalLogin()">Masuk Admin / Pengurus</button>'
        : ('<button type="button" class="btn btn-secondary" onclick="tutupModal();bukaModalUbahSandi()">Ubah Kata Sandi</button>' +
          '<button type="button" class="btn btn-danger" onclick="tutupModal();keluarAplikasi()">Keluar (' + esc(STATE.user.nama) + ')</button>');

      const html = '<div style="display:grid;gap:8px;">' +
        menu.map(function (m) {
          return '<button type="button" class="btn btn-secondary" style="justify-content:flex-start" onclick="tutupModal();bukaHalaman(\'' + m.id + '\')">' +
            '<span style="width:18px;height:18px;display:inline-flex">' + m.icon + '</span> ' + esc(m.label) + '</button>';
        }).join('') +
        '<hr style="border:none;border-top:1px solid #e5e7eb;width:100%">' +
        tombolAkun +
        '</div>';
      bukaModal('Menu Navigasi', html);
    };

    const MENU_HEADER_BANNERS = {
      denah: 'header-denah.jpg',
      warga: 'header-warga.jpg',
      iuran: 'header-iuran.jpg',
      informasi: 'header-informasi.jpg',
      kas: 'header-kas.jpg',
      setorrw: 'header-kas.jpg',
      dashboard: 'header-kas.jpg',
      photo: 'header-photo.jpg',
      cctv: 'header-cctv.jpg',
      pengaturan: 'header-pengaturan.jpg',
      whatsapp: 'header-pengaturan.jpg'
    };

    function renderDesktopTopnav(idMenu) {
      var navWrap = document.getElementById('desktop-topnav');
      var mainArea = document.querySelector('.main-area');
      if (!navWrap && mainArea) {
        navWrap = document.createElement('nav');
        navWrap.id = 'desktop-topnav';
        navWrap.className = 'desktop-topnav';
        mainArea.insertBefore(navWrap, mainArea.firstChild);
      }
      if (!navWrap) return;
      if (idMenu === 'beranda') {
        navWrap.style.display = 'none';
        return;
      }
      navWrap.style.display = '';
      var pengurusInti = adalahPengurusInti();
      var sudahLogin = !adalahModePublik() && STATE.user && STATE.user.peran !== 'Warga';
      var daftar = [
        { id: 'denah', label: 'Denah', icon: ICONS.denah },
        { id: 'warga', label: 'Data Warga', icon: ICONS.warga },
        { id: 'iuran', label: 'Iuran & QRIS', icon: ICONS.iuran },
        { id: 'informasi', label: 'Informasi', icon: ICONS.informasi },
        { id: 'kas', label: 'Kas RT/RW', icon: ICONS.kas },
        { id: 'photo', label: 'Photo', icon: ICONS.photo },
        { id: 'cctv', label: 'CCTV', icon: ICONS.cctv }
      ];
      if (pengurusInti) {
        daftar.push({ id: 'whatsapp', label: 'Pengingat WA', icon: ICONS.whatsapp });
        daftar.push({ id: 'setorrw', label: 'Setor RW', icon: ICONS.setorrw });
        daftar.push({ id: 'log', label: 'Log', icon: ICONS.log });
        daftar.push({ id: 'pengaturan', label: 'Pengaturan', icon: ICONS.pengaturan });
      } else if (!sudahLogin) {
        daftar.push({ id: 'pengaturan', label: 'Pengaturan', icon: ICONS.pengaturan });
      }

      var pillsHtml = daftar.map(function (m) {
        var isAktif = m.id === idMenu;
        var aksi = 'bukaHalaman(\'' + m.id + '\')';
        return '<button type="button" class="dnav-pill' + (isAktif ? ' active' : '') + '" onclick="' + aksi + '">' +
          m.icon + '<span>' + esc(m.label) + '</span></button>';
      }).join('');

      var kananUser = sudahLogin
        ? ('<button type="button" class="dnav-pill dnav-logout" onclick="keluarAplikasi()" title="Keluar sesi">Keluar (' + esc(STATE.user.nama) + ')</button>')
        : '';

      navWrap.innerHTML =
        '<div class="desktop-topnav-inner">' +
        '<button type="button" class="dnav-brand" onclick="bukaHalaman(\'beranda\')">' +
        ICONS.beranda + '<span>Beranda RT04/RW23</span></button>' +
        '<div class="dnav-links">' + pillsHtml + kananUser + '</div>' +
        '</div>';
    }

    function terapkanHeaderMenu(idMenu) {
      var fileBanner = MENU_HEADER_BANNERS[idMenu] || '';
      var bannerWrap = document.getElementById('menu-hero-banner');
      var mainArea = document.querySelector('.main-area');
      if (!bannerWrap && mainArea) {
        bannerWrap = document.createElement('div');
        bannerWrap.id = 'menu-hero-banner';
        bannerWrap.className = 'menu-hero-banner';
        bannerWrap.innerHTML = '<img id="menu-hero-banner-img" src="" alt="RT04 SMART 4.0">';
        var topbarEl = mainArea.querySelector('.topbar');
        if (topbarEl) {
          mainArea.insertBefore(bannerWrap, topbarEl);
        } else {
          mainArea.insertBefore(bannerWrap, mainArea.firstChild);
        }
      }
      if (!bannerWrap) return;
      if (!fileBanner || idMenu === 'beranda') {
        bannerWrap.style.display = 'none';
        return;
      }
      var bannerUrl = window.GAS_API_URL
        ? ('./' + fileBanner)
        : ('https://clansoenda.github.io/rt04-rw23/' + fileBanner);
      var imgEl = document.getElementById('menu-hero-banner-img');
      if (imgEl && imgEl.getAttribute('src') !== bannerUrl) {
        imgEl.setAttribute('src', bannerUrl);
      }
      bannerWrap.style.display = 'block';
    }

    const RUTE_TERPROTEKSI_PENGURUS = ['pengaturan', 'log', 'whatsapp', 'setorrw', 'cctv'];
    let ruteTujuanSetelahLogin = '';

    window.bukaHalaman = function (idMenu, dariPopState) {
      if (['surat', 'pengaduan', 'inventaris'].indexOf(idMenu) > -1) {
        toast('Menu ini sedang dinonaktifkan sementara.', 'error');
        idMenu = 'beranda';
      }
      // Route Guard: pisahkan rute khusus Pengurus Inti vs rute CCTV (boleh Pengurus Inti & peran CCTV)
      if (idMenu === 'cctv' && !bolehAksesMenuCctv()) {
        bukaModalLogin('cctv');
        return;
      }
      if (['pengaturan', 'log', 'whatsapp', 'setorrw'].indexOf(idMenu) > -1) {
        if (adalahModePublik() || STATE.user.peran === 'Warga') {
          bukaModalLogin(idMenu);
          return;
        }
        if (!adalahPengurusInti()) {
          toast('Akun peran CCTV hanya memiliki izin untuk memantau Live CCTV.', 'error');
          idMenu = 'cctv';
        }
      }
      if (!dariPopState && STATE.menuAktif !== idMenu) {
        try { window.history.pushState({ menu: idMenu }, ''); } catch (e) { }
      }
      STATE.menuAktif = idMenu;
      if (idMenu !== 'cctv' && typeof bersihkanPlayerCctv === 'function') bersihkanPlayerCctv();
      document.body.classList.toggle('mode-beranda-penuh', idMenu === 'beranda');
      document.body.classList.toggle('halaman-denah', idMenu === 'denah');
      document.body.classList.toggle('halaman-cctv', idMenu === 'cctv');
      renderDesktopTopnav(idMenu);
      terapkanHeaderMenu(idMenu);
      var backWrap = document.getElementById('floating-back-wrap');
      if (!backWrap) {
        backWrap = document.createElement('div');
        backWrap.id = 'floating-back-wrap';
        backWrap.className = 'floating-back-wrap';
        backWrap.innerHTML =
          '<button type="button" class="btn-floating-back" onclick="bukaHalaman(\'beranda\')">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>' +
          '<span>Kembali ke Beranda</span></button>';
        document.body.appendChild(backWrap);
      }
      backWrap.style.display = idMenu === 'beranda' ? 'none' : 'flex';
      renderNavigasi();
      document.getElementById('topbar-actions').innerHTML = '';
      document.getElementById('main-content').innerHTML = '<div class="card">Memuat data...</div>';

      switch (idMenu) {
        case 'beranda': muatBeranda(); break;
        case 'denah': muatDenah(); break;
        case 'photo': muatGaleriFoto(); break;
        case 'cctv': muatCctv(); break;
        case 'dashboard': muatDashboard(); break;
        case 'warga': muatWarga(); break;
        case 'iuran': muatIuran(); break;
        case 'whatsapp': muatWhatsApp(); break;
        case 'kas': muatKas(); break;
        case 'setorrw': muatSetorRw(); break;
        case 'surat': muatSurat(); break;
        case 'informasi': muatInformasi(); break;
        case 'pengaduan': muatPengaduan(); break;
        case 'inventaris': muatInventaris(); break;
        case 'pengaturan': muatPengaturan(); break;
        case 'log': muatLog(); break;
      }
    };

    // ============================================================
    // BERANDA PORTAL DIGITAL RT 04 RW 23
    // ============================================================
    function muatBeranda() {
      const rtTxt = String(STATE.identitas.namaRt || 'RT 04').trim();
      const rwTxt = String(STATE.identitas.namaRw || 'RW 23').trim();
      document.getElementById('page-title').textContent = 'Beranda';
      document.getElementById('page-subtitle').textContent = 'Portal Digital ' + rtTxt + ' ' + rwTxt + ' — Rindang Garden';
      document.getElementById('topbar-actions').innerHTML = adalahModePublik()
        ? '<button class="btn btn-primary btn-sm" onclick="bukaModalLogin()">Masuk Admin / Pengurus</button>'
        : '';

      const posterUrl = window.GAS_API_URL
        ? './rt.jpeg'
        : 'https://clansoenda.github.io/rt04-rw23/rt.jpeg';
      const adalahAdmin = adalahPengurusInti();
      const adalahUserCctv = !adalahModePublik() && STATE.user.peran === 'CCTV';
      const punyaBarSesi = adalahAdmin || adalahUserCctv;
      const aksiPengaturan = adalahAdmin
        ? "bukaHalaman('pengaturan')"
        : (adalahUserCctv ? "bukaModalLogin('pengaturan')" : 'bukaModalLogin()');

      const adminQuickHtml = adalahAdmin
        ? ('<div class="portal-admin-bar"><div class="portal-admin-quick">' +
          '<button type="button" class="portal-admin-pill" onclick="bukaHalaman(\'whatsapp\')">' + ICONS.whatsapp + '<span>Pengingat WA</span></button>' +
          '<button type="button" class="portal-admin-pill" onclick="bukaHalaman(\'setorrw\')">' + ICONS.setorrw + '<span>Setor RW &amp; Honor</span></button>' +
          '<button type="button" class="portal-admin-pill" onclick="bukaHalaman(\'log\')">' + ICONS.log + '<span>Log Aktivitas</span></button>' +
          '<button type="button" class="portal-admin-pill" onclick="bukaModalUbahSandi()"><span>Ubah Sandi</span></button>' +
          '<button type="button" class="portal-admin-pill" onclick="keluarAplikasi()" style="background:rgba(185,28,28,0.65);border-color:rgba(255,255,255,0.5);"><span>Keluar (' + esc(STATE.user.nama) + ')</span></button>' +
          '</div></div>')
        : (adalahUserCctv
          ? ('<div class="portal-admin-bar"><div class="portal-admin-quick">' +
            '<button type="button" class="portal-admin-pill" onclick="bukaHalaman(\'cctv\')">' + ICONS.cctv + '<span>Buka Live CCTV</span></button>' +
            '<button type="button" class="portal-admin-pill" onclick="bukaModalUbahSandi()"><span>Ubah Sandi</span></button>' +
            '<button type="button" class="portal-admin-pill" onclick="keluarAplikasi()" style="background:rgba(185,28,28,0.65);border-color:rgba(255,255,255,0.5);"><span>Keluar (' + esc(STATE.user.nama) + ')</span></button>' +
            '</div></div>')
          : '');

      const desktopAdminBar = adalahAdmin
        ? ('<div class="dhero-admin-strip">' +
          '<span class="dhero-admin-label">Menu Pengurus (' + esc(STATE.user.nama) + '):</span>' +
          '<button type="button" class="dhero-admin-btn" onclick="bukaHalaman(\'whatsapp\')">' + ICONS.whatsapp + '<span>Pengingat WA</span></button>' +
          '<button type="button" class="dhero-admin-btn" onclick="bukaHalaman(\'setorrw\')">' + ICONS.setorrw + '<span>Setor RW &amp; Honor</span></button>' +
          '<button type="button" class="dhero-admin-btn" onclick="bukaHalaman(\'log\')">' + ICONS.log + '<span>Log Aktivitas</span></button>' +
          '<button type="button" class="dhero-admin-btn" onclick="bukaModalUbahSandi()"><span>Ubah Sandi</span></button>' +
          '<button type="button" class="dhero-admin-btn dhero-admin-danger" onclick="keluarAplikasi()"><span>Keluar</span></button>' +
          '</div>')
        : (adalahUserCctv
          ? ('<div class="dhero-admin-strip">' +
            '<span class="dhero-admin-label">Akses Pantau CCTV (' + esc(STATE.user.nama) + '):</span>' +
            '<button type="button" class="dhero-admin-btn" onclick="bukaHalaman(\'cctv\')">' + ICONS.cctv + '<span>Live CCTV</span></button>' +
            '<button type="button" class="dhero-admin-btn" onclick="bukaModalUbahSandi()"><span>Ubah Sandi</span></button>' +
            '<button type="button" class="dhero-admin-btn dhero-admin-danger" onclick="keluarAplikasi()"><span>Keluar</span></button>' +
            '</div>')
          : '');

      const desktopHeroPanel =
        '<div class="desktop-hero-panel">' +
        '<div class="dhero-top">' +
        '<div class="dhero-badges">' +
        '<span class="dhero-badge-smart">RT04_SMART_4.0</span>' +
        '<span class="dhero-badge-loc">Kel. Buliang, Kec. Batu Aji — Kota Batam</span>' +
        '</div>' +
        '<h1 class="dhero-title">Portal Digital ' + esc(rtTxt) + ' / ' + esc(rwTxt) + ' <span>Rindang Garden</span></h1>' +
        '<p class="dhero-sub">Pusat layanan informasi warga, transparansi kas, pembayaran iuran QRIS, dan dokumentasi kegiatan lingkungan yang tertib &amp; terbuka.</p>' +
        '</div>' +
        '<div class="dhero-grid">' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'denah\')">' +
        '<div class="dhero-icon portal-tile-blue">' + ICONS.denah + '</div>' +
        '<div class="dhero-card-text"><strong>Denah Lokasi</strong><span>Peta blok rumah D1–D2, E1–E3, Masjid &amp; TPQ</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'warga\')">' +
        '<div class="dhero-icon portal-tile-green">' + ICONS.warga + '</div>' +
        '<div class="dhero-card-text"><strong>Data Warga</strong><span>Direktori blok, nomor rumah &amp; kepala keluarga</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'iuran\')">' +
        '<div class="dhero-icon portal-tile-purple">' + ICONS.iuran + '</div>' +
        '<div class="dhero-card-text"><strong>Iuran &amp; QRIS</strong><span>Pembayaran iuran bulanan &amp; unggah bukti QRIS</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'informasi\')">' +
        '<div class="dhero-icon portal-tile-orange">' + ICONS.informasi + '</div>' +
        '<div class="dhero-card-text"><strong>Informasi &amp; Agenda</strong><span>Pengumuman lingkungan &amp; jadwal kegiatan warga</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'kas\')">' +
        '<div class="dhero-icon portal-tile-cyan">' + ICONS.kas + '</div>' +
        '<div class="dhero-card-text"><strong>Kas RT/RW</strong><span>Ringkasan warga, laporan pemasukan &amp; saldo kas</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'photo\')">' +
        '<div class="dhero-icon portal-tile-rose">' + ICONS.photo + '</div>' +
        '<div class="dhero-card-text"><strong>Galeri Photo</strong><span>Album dokumentasi kegiatan &amp; kebersamaan warga</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="bukaHalaman(\'cctv\')">' +
        '<div class="dhero-icon portal-tile-teal">' + ICONS.cctv + '</div>' +
        '<div class="dhero-card-text"><strong>CCTV Lingkungan</strong><span>Live monitor kamera keamanan RT04 langsung di aplikasi</span></div>' +
        '</button>' +
        '<button type="button" class="dhero-card" onclick="' + aksiPengaturan + '">' +
        '<div class="dhero-icon portal-tile-navy">' + ICONS.pengaturan + '</div>' +
        '<div class="dhero-card-text"><strong>' + (adalahAdmin ? 'Pengaturan Sistem &amp; Wilayah' : 'Pengaturan / Masuk Pengurus') + '</strong><span>' + (adalahAdmin ? 'Kelola identitas wilayah, QRIS resmi &amp; akun pengurus' : 'Khusus Administrator, Ketua RT/RW, Sekretaris &amp; Bendahara') + '</span></div>' +
        '</button>' +
        '</div>' +
        desktopAdminBar +
        '<div class="dhero-pillars">' +
        '<span>Data Warga Terkini</span><span>&bull;</span>' +
        '<span>Lingkungan Aman</span><span>&bull;</span>' +
        '<span>Lingkungan Asri &amp; Hijau</span><span>&bull;</span>' +
        '<span>Gotong Royong Bersama</span>' +
        '</div>' +
        '</div>';

      const html =
        '<div class="portal-desktop-shell">' +
        '<div class="portal-home' + (punyaBarSesi ? ' portal-home-admin' : '') + '">' +
        '<div class="portal-canvas">' +
        '<img src="' + esc(posterUrl) + '" alt="Portal Digital RT 04 RW 23 Rindang Garden" class="portal-bg-img">' +
        '<div class="portal-menu-overlay">' +
        '<div class="portal-menu-row-4">' +
        '<button type="button" class="portal-tile portal-tile-blue" onclick="bukaHalaman(\'denah\')">' + ICONS.denah + '<span class="portal-tile-lbl">Denah</span></button>' +
        '<button type="button" class="portal-tile portal-tile-green" onclick="bukaHalaman(\'warga\')">' + ICONS.warga + '<span class="portal-tile-lbl">Data Warga</span></button>' +
        '<button type="button" class="portal-tile portal-tile-purple" onclick="bukaHalaman(\'iuran\')">' + ICONS.iuran + '<span class="portal-tile-lbl">Iuran &amp; QRIS</span></button>' +
        '<button type="button" class="portal-tile portal-tile-orange" onclick="bukaHalaman(\'informasi\')">' + ICONS.informasi + '<span class="portal-tile-lbl">Informasi</span></button>' +
        '</div>' +
        '<div class="portal-menu-row-4">' +
        '<button type="button" class="portal-tile portal-tile-cyan" onclick="bukaHalaman(\'kas\')">' + ICONS.kas + '<span class="portal-tile-lbl">Kas RT/RW</span></button>' +
        '<button type="button" class="portal-tile portal-tile-rose" onclick="bukaHalaman(\'photo\')">' + ICONS.photo + '<span class="portal-tile-lbl">Photo</span></button>' +
        '<button type="button" class="portal-tile portal-tile-teal" onclick="bukaHalaman(\'cctv\')">' + ICONS.cctv + '<span class="portal-tile-lbl">CCTV</span></button>' +
        '<button type="button" class="portal-tile portal-tile-navy" onclick="' + aksiPengaturan + '">' + ICONS.pengaturan + '<span class="portal-tile-lbl">Pengaturan</span></button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        adminQuickHtml +
        '</div>' +
        desktopHeroPanel +
        '</div>';

      document.getElementById('main-content').innerHTML = html;
    }

    // ============================================================
    // DENAH LOKASI PERUMAHAN RINDANG GARDEN RT 04 / RW 23 (INTERAKTIF)
    // ============================================================
    var janjiDataWargaDenah = null;

    // Data warga di memori dipakai ulang paling lama 30 detik, supaya perubahan dari perangkat lain ikut terlihat.
    // wargaWaktu = 0 berarti isinya hasil pencarian (tidak lengkap), jadi tidak boleh dipakai ulang.
    const UMUR_DATA_WARGA_MS = 30000;
    function dataWargaMasihBaru() {
      return Boolean(STATE.cache.warga && Array.isArray(STATE.cache.warga.keluarga) && STATE.cache.warga.keluarga.length > 0 &&
        STATE.cache.wargaWaktu && Date.now() - STATE.cache.wargaWaktu < UMUR_DATA_WARGA_MS);
    }

    function pastikanDataWargaDenah() {
      if (dataWargaMasihBaru()) {
        return Promise.resolve(STATE.cache.warga);
      }
      if (janjiDataWargaDenah) return janjiDataWargaDenah;
      janjiDataWargaDenah = api('warga.daftar', { cari: '', status: '' })
        .then(function (d) {
          STATE.cache.warga = d;
          STATE.cache.wargaWaktu = Date.now();
          janjiDataWargaDenah = null;
          return d;
        })
        .catch(function (err) {
          janjiDataWargaDenah = null;
          throw err;
        });
      return janjiDataWargaDenah;
    }

    function bangunDaftarHotspotDenah() {
      const list = [];
      // Baris atas hijau (18 kavling: D1.1..D1.8 [8 kavling] + D2.1..D2.10 [10 kavling]) — terukur presisi dari Denah HD 1490x2000
      const greenTopCols = [
        [11.28, 15.70], [15.97, 20.00], [20.27, 24.30], [24.56, 28.59], [28.86, 32.95], [33.15, 37.25], [37.45, 41.54], [41.81, 45.70],
        [46.24, 50.20], [50.47, 54.56], [54.83, 58.86], [59.13, 63.22], [63.49, 67.58], [67.85, 71.95], [72.15, 76.24], [76.51, 80.60], [80.87, 84.97], [85.23, 89.26]
      ];
      for (let c = 0; c < 18; c++) {
        const blok = c < 8 ? 'D1' : 'D2';
        const no = c < 8 ? (c + 1) : (c - 7);
        list.push({
          blok: blok,
          no: no,
          kode: blok + '.' + no,
          left: greenTopCols[c][0],
          top: 24.55,
          width: Number((greenTopCols[c][1] - greenTopCols[c][0]).toFixed(2)),
          height: 5.30
        });
      }

      // Baris bawah hijau (19 kavling: D1.17..D1.9 [9 kavling] + D2.20..D2.11 [10 kavling])
      const greenBotCols = [
        [11.28, 14.83], [15.17, 18.72], [18.99, 22.62], [22.89, 26.51], [26.78, 30.40], [30.60, 34.23], [34.50, 38.12], [38.39, 42.01], [42.21, 45.70],
        [46.24, 50.20], [50.47, 54.56], [54.83, 58.86], [59.13, 63.22], [63.49, 67.58], [67.85, 71.95], [72.21, 76.24], [76.51, 80.60], [80.87, 84.97], [85.23, 89.26]
      ];
      for (let c = 0; c < 19; c++) {
        const blok = c < 9 ? 'D1' : 'D2';
        const no = c < 9 ? (17 - c) : (20 - (c - 9));
        list.push({
          blok: blok,
          no: no,
          kode: blok + '.' + no,
          left: greenBotCols[c][0],
          top: 30.10,
          width: Number((greenBotCols[c][1] - greenBotCols[c][0]).toFixed(2)),
          height: 5.50
        });
      }

      // 3 blok biru (E1, E2, E3) masing-masing 2 kolom x 10 baris = 60 kavling (total 97 kavling)
      const blueBlocks = [
        { blok: 'E1', leftCol: [34.30, 39.26], rightCol: [39.80, 44.90] },
        { blok: 'E2', leftCol: [55.10, 60.13], rightCol: [60.74, 65.70] },
        { blok: 'E3', leftCol: [75.97, 81.01], rightCol: [81.54, 86.58] }
      ];
      const blueRows = [
        [42.40, 46.15], [46.45, 50.25], [50.55, 54.35], [54.60, 58.40], [58.70, 62.45],
        [62.75, 66.55], [66.85, 70.65], [70.95, 74.70], [75.00, 78.75], [79.05, 82.85]
      ];
      blueBlocks.forEach(function (b) {
        for (let r = 0; r < 10; r++) {
          const top = blueRows[r][0];
          const height = Number((blueRows[r][1] - blueRows[r][0]).toFixed(2));
          // Kolom kiri: 1..10
          list.push({
            blok: b.blok,
            no: r + 1,
            kode: b.blok + '.' + (r + 1),
            left: b.leftCol[0],
            top: top,
            width: Number((b.leftCol[1] - b.leftCol[0]).toFixed(2)),
            height: height
          });
          // Kolom kanan: 20..11
          list.push({
            blok: b.blok,
            no: 20 - r,
            kode: b.blok + '.' + (20 - r),
            left: b.rightCol[0],
            top: top,
            width: Number((b.rightCol[1] - b.rightCol[0]).toFixed(2)),
            height: height
          });
        }
      });
      return list;
    }

    const HOTSPOT_DENAH = bangunDaftarHotspotDenah();

    function ekstrakNomorDanSubRumah(noRumah) {
      const s = String(noRumah || '').trim().toUpperCase();
      const mNum = s.match(/(\d+)/);
      const num = mNum ? parseInt(mNum[1], 10) : NaN;
      const mSub = s.match(/\d+\s*[-/]?\s*([A-Z]+)$/);
      return { num: num, sub: mSub ? mSub[1] : '' };
    }

    function parseInputKodeDenah(teks) {
      let raw = String(teks || '').trim();
      if (!raw) return null;
      let bersih = raw.toUpperCase()
        .replace(/\bBLOK\b/g, ' ')
        .replace(/\bNOMOR\b|\bNO\.?\b|\bRUMAH\b/g, ' ')
        .replace(/#/g, ' ')
        .trim();
      // Pola seperti E1.1, E1.01, E1-1, E1 1, E3.10A, D1.1-C, E1/04
      const m = bersih.match(/^([DE][123])[\s.\-/]*(\d{1,2})\s*[-.]?\s*([A-Z])?$/);
      if (!m) return null;
      let blok = m[1];
      let no = parseInt(m[2], 10);
      const sub = m[3] || '';
      // Alias tulisan pada gambar denah: D1.0 -> D1.10
      if (blok === 'D1' && no === 0) no = 10;
      return { blok: blok, no: no, sub: sub };
    }

    function sorotHotspotDenah(blok, no) {
      const key = String(blok || '').toUpperCase() + '-' + Number(no);
      const nodes = document.querySelectorAll('.denah-hotspot');
      let targetEl = null;
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].getAttribute('data-key') === key) {
          nodes[i].classList.add('aktif');
          targetEl = nodes[i];
        } else {
          nodes[i].classList.remove('aktif');
        }
      }
      return targetEl;
    }

    var denahZoomState = { scale: 1, tx: 0, ty: 0 };
    var denahAbaiKlikSampai = 0;

    function batasiGeserDenah(scale, tx, ty) {
      const vp = document.getElementById('denah-map-viewport');
      if (!vp || scale <= 1.005) return { scale: 1, tx: 0, ty: 0 };
      const vw = vp.clientWidth || 1;
      const vh = vp.clientHeight || 1;
      const minX = vw - vw * scale;
      const minY = vh - vh * scale;
      return {
        scale: scale,
        tx: Math.min(0, Math.max(minX, tx)),
        ty: Math.min(0, Math.max(minY, ty))
      };
    }

    function terapkanTransformDenah() {
      const vp = document.getElementById('denah-map-viewport');
      const st = document.getElementById('denah-map-stage');
      const lbl = document.getElementById('denah-zoom-label');
      if (!vp || !st) return;
      const z = batasiGeserDenah(denahZoomState.scale, denahZoomState.tx, denahZoomState.ty);
      denahZoomState = z;
      if (z.scale <= 1.005) {
        st.style.transform = '';
        vp.classList.remove('sedang-zoom');
      } else {
        st.style.transform = 'translate3d(' + z.tx.toFixed(1) + 'px,' + z.ty.toFixed(1) + 'px,0) scale(' + z.scale.toFixed(3) + ')';
        vp.classList.add('sedang-zoom');
      }
      if (lbl) lbl.textContent = Math.round(z.scale * 100) + '%';
    }

    window.ubahSkalaDenah = function (delta) {
      const vp = document.getElementById('denah-map-viewport');
      if (!vp) return;
      const oldS = denahZoomState.scale || 1;
      const newS = Math.min(4.5, Math.max(1, Number((oldS + delta).toFixed(2))));
      const cx = (vp.clientWidth || 300) / 2;
      const cy = (vp.clientHeight || 400) / 2;
      const px = (cx - denahZoomState.tx) / oldS;
      const py = (cy - denahZoomState.ty) / oldS;
      denahZoomState = batasiGeserDenah(newS, cx - px * newS, cy - py * newS);
      terapkanTransformDenah();
    };

    window.resetSkalaDenah = function () {
      denahZoomState = { scale: 1, tx: 0, ty: 0 };
      terapkanTransformDenah();
    };

    function pasangZoomInteraktifDenah() {
      const vp = document.getElementById('denah-map-viewport');
      if (!vp || !vp.addEventListener) return;
      denahZoomState = { scale: 1, tx: 0, ty: 0 };

      let modeSentuh = '';
      let pinchDistAwal = 0;
      let pinchSkalaAwal = 1;
      let pinchTitikX = 0;
      let pinchTitikY = 0;
      let panAwalX = 0;
      let panAwalY = 0;
      let panTxAwal = 0;
      let panTyAwal = 0;

      function jarakDuaJari(t0, t1) {
        return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      }

      vp.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) {
          e.preventDefault();
          modeSentuh = 'pinch';
          const rect = vp.getBoundingClientRect();
          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
          pinchDistAwal = Math.max(10, jarakDuaJari(e.touches[0], e.touches[1]));
          pinchSkalaAwal = denahZoomState.scale || 1;
          pinchTitikX = (midX - denahZoomState.tx) / pinchSkalaAwal;
          pinchTitikY = (midY - denahZoomState.ty) / pinchSkalaAwal;
          denahAbaiKlikSampai = Date.now() + 350;
        } else if (e.touches.length === 1 && denahZoomState.scale > 1.01) {
          modeSentuh = 'pan';
          panAwalX = e.touches[0].clientX;
          panAwalY = e.touches[0].clientY;
          panTxAwal = denahZoomState.tx;
          panTyAwal = denahZoomState.ty;
        } else {
          modeSentuh = '';
        }
      }, { passive: false });

      vp.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && modeSentuh === 'pinch') {
          e.preventDefault();
          const rect = vp.getBoundingClientRect();
          const curMidX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
          const curMidY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
          const curDist = Math.max(10, jarakDuaJari(e.touches[0], e.touches[1]));
          const newScale = Math.min(4.5, Math.max(1, pinchSkalaAwal * (curDist / pinchDistAwal)));
          denahZoomState.scale = newScale;
          denahZoomState.tx = curMidX - pinchTitikX * newScale;
          denahZoomState.ty = curMidY - pinchTitikY * newScale;
          denahAbaiKlikSampai = Date.now() + 350;
          terapkanTransformDenah();
        } else if (e.touches.length === 1 && modeSentuh === 'pan' && denahZoomState.scale > 1.01) {
          const dx = e.touches[0].clientX - panAwalX;
          const dy = e.touches[0].clientY - panAwalY;
          if (Math.hypot(dx, dy) > 7) {
            denahAbaiKlikSampai = Date.now() + 320;
          }
          e.preventDefault();
          denahZoomState.tx = panTxAwal + dx;
          denahZoomState.ty = panTyAwal + dy;
          terapkanTransformDenah();
        }
      }, { passive: false });

      vp.addEventListener('touchend', function (e) {
        if (e.touches.length === 0) {
          modeSentuh = '';
        } else if (e.touches.length === 1 && denahZoomState.scale > 1.01) {
          modeSentuh = 'pan';
          panAwalX = e.touches[0].clientX;
          panAwalY = e.touches[0].clientY;
          panTxAwal = denahZoomState.tx;
          panTyAwal = denahZoomState.ty;
        }
      });

      // Dukungan drag mouse di laptop/desktop ketika peta sedang di-zoom
      let mouseDrag = false;
      vp.addEventListener('mousedown', function (e) {
        if (denahZoomState.scale <= 1.01 || e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest('.denah-zoom-controls')) return;
        mouseDrag = true;
        panAwalX = e.clientX;
        panAwalY = e.clientY;
        panTxAwal = denahZoomState.tx;
        panTyAwal = denahZoomState.ty;
      });
      vp.addEventListener('mousemove', function (e) {
        if (!mouseDrag) return;
        const dx = e.clientX - panAwalX;
        const dy = e.clientY - panAwalY;
        if (Math.hypot(dx, dy) > 6) {
          denahAbaiKlikSampai = Date.now() + 250;
        }
        denahZoomState.tx = panTxAwal + dx;
        denahZoomState.ty = panTyAwal + dy;
        terapkanTransformDenah();
      });
      vp.addEventListener('mouseup', function () { mouseDrag = false; });
      vp.addEventListener('mouseleave', function () { mouseDrag = false; });
    }

    window.klikHotspotDenah = function (blok, no) {
      if (Date.now() < denahAbaiKlikSampai) return;
      sorotHotspotDenah(blok, no);
      const inp = document.getElementById('denah-cari-input');
      if (inp) inp.value = blok + '.' + no;
      const saranWrap = document.getElementById('denah-saran-list');
      if (saranWrap) saranWrap.innerHTML = '';

      pastikanDataWargaDenah().then(function (d) {
        const daftar = (d.keluarga || []).filter(function (k) {
          if (String(k.blok || '').trim().toUpperCase() !== String(blok).toUpperCase()) return false;
          const info = ekstrakNomorDanSubRumah(k.noRumah);
          return info.num === Number(no);
        });
        if (!daftar.length) {
          toast('Data warga untuk Blok ' + blok + ' No. #' + String(no).padStart(2, '0') + ' belum tercatat.', 'info');
          return;
        }
        tampilkanModalDaftarKeluarga(daftar);
      }).catch(function (err) {
        toast(err.message || 'Gagal memuat data warga.', 'error');
      });
    };

    window.ketikCariDenah = function (nilai) {
      const wrap = document.getElementById('denah-saran-list');
      if (!wrap) return;
      const q = String(nilai || '').trim();
      if (!q) {
        wrap.innerHTML = '';
        return;
      }
      pastikanDataWargaDenah().then(function (d) {
        const keluarga = d.keluarga || [];
        const parsed = parseInputKodeDenah(q);
        const ql = q.toLowerCase();
        const qUpper = q.toUpperCase().replace(/\s+/g, '');

        const hasil = keluarga.filter(function (k) {
          const blok = String(k.blok || '').trim().toUpperCase();
          const info = ekstrakNomorDanSubRumah(k.noRumah);
          const kodePendek = blok + '.' + (isNaN(info.num) ? '' : info.num) + info.sub;
          const kodePad = blok + '.' + (isNaN(info.num) ? '' : String(info.num).padStart(2, '0')) + info.sub;
          if (parsed) {
            if (blok !== parsed.blok) return false;
            if (parsed.sub) return info.num === parsed.no && info.sub === parsed.sub;
            return info.num === parsed.no || String(info.num).indexOf(String(parsed.no)) === 0;
          }
          if (kodePendek.indexOf(qUpper) === 0 || kodePad.indexOf(qUpper) === 0) return true;
          if ((blok + String(k.noRumah || '').toUpperCase()).replace(/[^A-Z0-9]/g, '').indexOf(qUpper.replace(/[^A-Z0-9]/g, '')) > -1) return true;
          if (String(k.kepalaKeluarga || '').toLowerCase().indexOf(ql) > -1) return true;
          const anggota = d.modePublik
            ? (k.anggota || [])
            : (d.warga || []).filter(function (w) { return String(w.idKeluarga) === String(k.id); });
          return anggota.some(function (a) { return String(a.nama || '').toLowerCase().indexOf(ql) > -1; });
        }).slice(0, 6);

        wrap.innerHTML = hasil.map(function (k) {
          const blok = String(k.blok || '').trim().toUpperCase();
          const info = ekstrakNomorDanSubRumah(k.noRumah);
          const kodeTampil = blok + '.' + (isNaN(info.num) ? k.noRumah : (info.num + (info.sub ? info.sub : '')));
          const namaLabel = k.statusAktif === 'Rumah Kosong' ? 'Rumah Kosong' : k.kepalaKeluarga;
          return '<button type="button" class="denah-saran-chip" onclick="pilihSaranRumahDenah(\'' + esc(k.id) + '\', \'' + esc(blok) + '\', ' + (isNaN(info.num) ? 0 : info.num) + ', \'' + esc(kodeTampil) + '\')">' +
            '<span>' + esc(kodeTampil) + '</span>' + (namaLabel ? (' &bull; <span>' + esc(namaLabel) + '</span>') : '') +
            '</button>';
        }).join('');
      }).catch(function () { });
    };

    window.pilihSaranRumahDenah = function (idKk, blok, no, kodeTampil) {
      const inp = document.getElementById('denah-cari-input');
      if (inp && kodeTampil) inp.value = kodeTampil;
      const wrap = document.getElementById('denah-saran-list');
      if (wrap) wrap.innerHTML = '';
      if (blok && no) {
        const el = sorotHotspotDenah(blok, no);
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      bukaDetailAnggotaKeluarga(idKk);
    };

    window.submitCariRumahDenah = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      const inp = document.getElementById('denah-cari-input');
      const q = inp ? String(inp.value || '').trim() : '';
      if (!q) {
        toast('Ketik kode rumah (misal E1.1) atau nama kepala keluarga terlebih dahulu.', 'info');
        return;
      }
      pastikanDataWargaDenah().then(function (d) {
        const keluarga = d.keluarga || [];
        let parsed = parseInputKodeDenah(q);
        if (parsed) {
          let cocok = keluarga.filter(function (k) {
            if (String(k.blok || '').trim().toUpperCase() !== parsed.blok) return false;
            const info = ekstrakNomorDanSubRumah(k.noRumah);
            if (parsed.sub) return info.num === parsed.no && info.sub === parsed.sub;
            return info.num === parsed.no;
          });
          // Fallback tulisan D1.20 di peta denah yang merujuk ke D2.20
          if (!cocok.length && parsed.blok === 'D1' && parsed.no === 20) {
            parsed = { blok: 'D2', no: 20, sub: '' };
            cocok = keluarga.filter(function (k) {
              return String(k.blok || '').trim().toUpperCase() === 'D2' && ekstrakNomorDanSubRumah(k.noRumah).num === 20;
            });
          }
          if (cocok.length) {
            const el = sorotHotspotDenah(parsed.blok, parsed.no);
            if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const wrap = document.getElementById('denah-saran-list');
            if (wrap) wrap.innerHTML = '';
            tampilkanModalDaftarKeluarga(cocok);
            return;
          }
        }

        // Pencarian berdasarkan nama kepala keluarga atau anggota keluarga
        const ql = q.toLowerCase();
        const cocokNama = keluarga.filter(function (k) {
          if (String(k.kepalaKeluarga || '').toLowerCase().indexOf(ql) > -1) return true;
          const anggota = d.modePublik
            ? (k.anggota || [])
            : (d.warga || []).filter(function (w) { return String(w.idKeluarga) === String(k.id); });
          return anggota.some(function (a) { return String(a.nama || '').toLowerCase().indexOf(ql) > -1; });
        });

        if (cocokNama.length) {
          const utama = cocokNama[0];
          const info = ekstrakNomorDanSubRumah(utama.noRumah);
          if (utama.blok && !isNaN(info.num)) {
            const el = sorotHotspotDenah(utama.blok, info.num);
            if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          const wrap = document.getElementById('denah-saran-list');
          if (wrap) wrap.innerHTML = '';
          tampilkanModalDaftarKeluarga([utama]);
          return;
        }

        toast('Rumah "' + q + '" tidak ditemukan. Contoh penulisan: E1.1, D2.10, E3.10A.', 'error');
      }).catch(function (err) {
        toast(err.message || 'Gagal mencari data warga.', 'error');
      });
    };

    function muatDenah() {
      document.getElementById('page-title').textContent = 'Denah Lokasi';
      document.getElementById('page-subtitle').textContent = 'Ketuk nomor rumah di peta untuk lihat warga';

      const denahUrl = window.GAS_API_URL
        ? './denah-rt04.jpg?v=39'
        : 'https://clansoenda.github.io/rt04-rw23/denah-rt04.jpg?v=39';

      document.getElementById('topbar-actions').innerHTML =
        '<a href="' + esc(denahUrl) + '" download="Denah-RT04-RW23.jpg" target="_blank" rel="noopener" class="btn btn-primary btn-sm denah-btn-unduh">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' +
        '<span>Unduh</span></a>';

      const hotspotHtml = HOTSPOT_DENAH.map(function (h) {
        return '<button type="button" class="denah-hotspot" ' +
          'data-key="' + esc(h.blok + '-' + h.no) + '" ' +
          'title="Klik untuk lihat warga ' + esc(h.kode) + '" ' +
          'aria-label="Lihat warga ' + esc(h.kode) + '" ' +
          'onclick="klikHotspotDenah(\'' + esc(h.blok) + '\', ' + h.no + ')" ' +
          'style="left:' + h.left + '%;top:' + h.top + '%;width:' + h.width + '%;height:' + h.height + '%;"></button>';
      }).join('');

      document.getElementById('main-content').innerHTML =
        '<div class="card denah-card" style="max-width:780px;margin:0 auto;padding:10px 12px 12px;text-align:center;">' +
        '<form class="denah-search-box" onsubmit="submitCariRumahDenah(event)">' +
        '<div class="denah-search-pill">' +
        '<svg class="denah-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
        '<input type="text" id="denah-cari-input" autocomplete="off" placeholder="' + 'Cari rumah / nama (cth: E1.1)...' + '" oninput="ketikCariDenah(this.value)">' +
        '<button type="submit" class="btn btn-primary btn-sm denah-search-submit">Cari</button>' +
        '</div>' +
        '<div id="denah-saran-list" class="denah-saran-list"></div>' +
        '</form>' +
        '<div class="denah-map-viewport" id="denah-map-viewport">' +
        '<div class="denah-zoom-controls">' +
        '<button type="button" class="denah-zoom-btn" onclick="ubahSkalaDenah(0.65)" title="Perbesar denah">+</button>' +
        '<button type="button" class="denah-zoom-btn" onclick="ubahSkalaDenah(-0.65)" title="Perkecil denah">&minus;</button>' +
        '<button type="button" class="denah-zoom-btn denah-zoom-reset" id="denah-zoom-label" onclick="resetSkalaDenah()" title="Reset ukuran denah">100%</button>' +
        '</div>' +
        '<div class="denah-map-stage" id="denah-map-stage">' +
        '<img src="' + esc(denahUrl) + '" alt="Denah Lokasi Perumahan Rindang Garden RT 04 / RW 23" draggable="false">' +
        hotspotHtml +
        '</div>' +
        '</div>' +
        '</div>';

      pasangZoomInteraktifDenah();

      // Muat data warga di latar belakang agar klik pertama langsung instan
      pastikanDataWargaDenah().catch(function () { });
    }

    // ============================================================
    // LIVE MONITOR 8 CCTV LINGKUNGAN RT 04 / RW 23 (NATIVE HP & LAPTOP)
    // ============================================================
    var cctvChannelAktif = 1;
    var cctvJamTimer = null;
    var cctvHlsInstances = [];
    var cctvRtcPlayers = [];
    var janjiMuatHlsJs = null;

    function daftarDefault8Kamera() {
      const list = [];
      for (let i = 1; i <= 8; i++) {
        list.push({ ch: i, kode: 'ch' + i, nama: 'Kamera ' + i, url: '' });
      }
      return list;
    }

    function bersihkanPlayerCctv() {
      tutupLayarPenuhCctv();
      if (cctvJamTimer) {
        clearInterval(cctvJamTimer);
        cctvJamTimer = null;
      }
      if (cctvRtcPlayers && cctvRtcPlayers.length) {
        cctvRtcPlayers.forEach(function (el) {
          try {
            if (el && typeof el.ondisconnect === 'function') el.ondisconnect();
          } catch (e) { }
        });
      }
      cctvRtcPlayers = [];
      if (cctvHlsInstances && cctvHlsInstances.length) {
        cctvHlsInstances.forEach(function (inst) {
          try { if (inst && inst.destroy) inst.destroy(); } catch (e) { }
        });
      }
      cctvHlsInstances = [];
    }

    function muatLibraryHlsJs() {
      if (window.Hls) return Promise.resolve(window.Hls);
      if (janjiMuatHlsJs) return janjiMuatHlsJs;
      janjiMuatHlsJs = new Promise(function (resolve, reject) {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
        s.onload = function () { resolve(window.Hls); };
        s.onerror = function () { janjiMuatHlsJs = null; reject(new Error('Gagal memuat pemutar HLS.')); };
        document.head.appendChild(s);
      });
      return janjiMuatHlsJs;
    }

    function tentukanSumberStreamKamera(d, cam) {
      // 1. Jika kamera punya URL khusus sendiri
      const customUrl = String((cam && cam.url) || '').trim();
      if (customUrl) {
        if (/^wss?:\/\//i.test(customUrl) || /\/api\/ws\?src=/i.test(customUrl)) {
          return { tipe: 'rtc', wsUrl: customUrl, hlsUrl: '' };
        }
        const isHlsOrMp4 = /\.m3u8(\?|$)|\.mp4(\?|$)/i.test(customUrl);
        return { tipe: isHlsOrMp4 ? 'video' : 'iframe', url: customUrl };
      }
      // 2. Gateway go2rtc / Cloudflare HTTPS Tunnel -> First-Party <video-rtc> langsung (tanpa iframe, jalan mulus di Android, iPhone & Laptop!)
      const gw = String((d && d.gatewayUrl) || '').trim().replace(/\/+$/, '');
      if (gw) {
        const srcKode = encodeURIComponent((cam && cam.kode) || ('ch' + ((cam && cam.ch) || 1)));
        const wsBase = gw.indexOf('https://') === 0
          ? ('wss://' + gw.substring(8))
          : (gw.indexOf('http://') === 0 ? ('ws://' + gw.substring(7)) : gw);
        return {
          tipe: 'rtc',
          wsUrl: wsBase + '/api/ws?src=' + srcKode,
          hlsUrl: gw + '/api/stream.m3u8?src=' + srcKode
        };
      }
      // 3. Fallback jika hanya mengisi 1 streamUrl global
      const globalUrl = String((d && d.streamUrl) || '').trim();
      if (globalUrl) {
        const isHlsOrMp4 = /\.m3u8(\?|$)|\.mp4(\?|$)/i.test(globalUrl);
        return { tipe: isHlsOrMp4 ? 'video' : 'iframe', url: globalUrl };
      }
      return null;
    }

    // Status diambil dari video yang benar-benar bergerak, bukan dari ada/tidaknya URL gateway
    var cctvFrameTerakhir = 0;
    var cctvMulaiSambung = 0;
    var cctvDitolak = false;

    // Mode rekaman (khusus Pengurus). Waktu disimpan sebagai "jam dinding WIB" dalam milidetik UTC,
    // supaya hasilnya sama walau zona waktu HP berbeda.
    var cctvMode = 'live';
    var rekaman = { posisi: 0, awal: 0, t0: null, jeda: false, galat: '' };

    function sekarangWib() { return Date.now() + 7 * 3600 * 1000; }
    function teksWaktuWib(ms) { return new Date(ms).toISOString().slice(0, 19); }

    function tampilkanPosisiRekaman() {
      const el = document.getElementById('cctv-posisi');
      if (!el || !rekaman.posisi) return;
      const t = teksWaktuWib(rekaman.posisi);
      el.textContent = t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) + ' ' + t.slice(11);
    }

    function hentikanRekaman(pesan) {
      rekaman.galat = pesan;
      cctvRtcPlayers.forEach(function (el) { if (el.reconnectTID) { clearTimeout(el.reconnectTID); el.reconnectTID = 0; } el.ondisconnect(); });
      tampilkanGalatTiketCctv({ ditolak: true, message: pesan });
    }

    window.gantiModeCctv = function (mode) {
      cctvMode = mode;
      if (mode === 'rekaman' && !rekaman.posisi) rekaman.posisi = Math.floor((sekarangWib() - 3600 * 1000) / 60000) * 60000;
      rekaman.jeda = false;
      renderMonitorCctv();
    };

    window.putarRekamanCctv = function (e) {
      if (e) e.preventDefault();
      const ms = Date.parse(document.getElementById('rek-tanggal').value + 'T' + document.getElementById('rek-jam').value.slice(0, 5) + ':00Z');
      if (isNaN(ms)) return toast('Isi tanggal dan jam rekaman.', 'error');
      if (ms > sekarangWib() - 15000) return toast('Pilih waktu yang sudah lewat.', 'error');
      rekaman.posisi = ms;
      rekaman.jeda = false;
      renderMonitorCctv();
    };

    window.geserRekamanCctv = function (detik) {
      rekaman.posisi = Math.min(rekaman.posisi + detik * 1000, sekarangWib() - 20000);
      rekaman.jeda = false;
      renderMonitorCctv();
    };

    window.jedaRekamanCctv = function () {
      const el = cctvRtcPlayers[0];
      if (!el || rekaman.galat) return;
      rekaman.jeda = !rekaman.jeda;
      const btn = document.getElementById('rek-jeda');
      if (btn) btn.textContent = rekaman.jeda ? 'Lanjut' : 'Jeda';
      if (rekaman.jeda) {
        // Lepas jalur DVR selama jeda, tetapi biarkan gambar terakhir tampil
        el.video.pause();
        if (el.reconnectTID) { clearTimeout(el.reconnectTID); el.reconnectTID = 0; }
        el.wsState = WebSocket.CLOSED;
        if (el.ws) { el.ws.close(); el.ws = null; }
        const pil = document.getElementById('cctv-status');
        if (pil) { pil.className = 'cctv-status sambung'; pil.textContent = 'Dijeda'; }
      } else {
        cctvFrameTerakhir = 0;
        cctvMulaiSambung = Date.now();
        el.onconnect();
      }
    };

    // Dipanggil setiap kali pemutar menyambung: selalu lanjut dari posisi terakhir
    function alamatRekaman(wsLive, ch) {
      rekaman.awal = rekaman.posisi;
      rekaman.t0 = null;
      return wsLive.split('?')[0] + '?src=rekaman&kamera=ch' + Number(ch) + '&mulai=' + teksWaktuWib(rekaman.posisi);
    }

    function pantauVideoRekaman(video) {
      video.addEventListener('loadeddata', function () {
        if (video.isConnected) rekaman.t0 = video.currentTime;
      });
      video.addEventListener('timeupdate', function () {
        // Pemutar lama yang sudah dilepas masih bisa mengirim event; jangan sampai menimpa posisi baru
        if (!video.isConnected || rekaman.t0 === null || rekaman.jeda) return;
        rekaman.posisi = rekaman.awal + Math.max(0, video.currentTime - rekaman.t0) * 1000;
        tampilkanPosisiRekaman();
      });
    }

    function aturStatusCctv(status) {
      const pil = document.getElementById('cctv-status');
      const ov = document.getElementById('cctv-loading-' + cctvChannelAktif);
      if (pil) {
        pil.className = 'cctv-status ' + status;
        pil.textContent = status === 'live' ? (cctvMode === 'rekaman' ? 'Diputar' : 'LIVE') : (status === 'gagal' ? 'Terputus' : 'Menghubungkan');
      }
      if (!ov) return;
      ov.classList.toggle('sembunyi', status === 'live');
      ov.classList.toggle('gagal', status === 'gagal');
    }

    function sembunyikanLoadingLayarCctv(chNum) {
      if (Number(chNum) !== Number(cctvChannelAktif)) return;
      if (cctvMode === 'rekaman' && (rekaman.jeda || rekaman.galat)) return;
      cctvFrameTerakhir = Date.now();
      aturStatusCctv('live');
    }

    // Siaran hanya dibuka untuk akun Pengurus/CCTV: tukar sesi login dengan tiket sekali pakai dari gateway.
    // Token login dikirim lewat header (bukan URL) supaya tidak tercatat di log.
    function ambilTiketCctv(urlSiaran, jenis) {
      const gw = new URL(urlSiaran.replace(/^ws/i, 'http')).origin;
      const sesi = window.sbClient ? window.sbClient.auth.getSession() : Promise.resolve(null);
      return sesi.then(function (r) {
        const s = r && r.data && r.data.session;
        return fetch(gw + '/tiket' + (jenis ? '?jenis=' + jenis : ''), { method: 'POST', headers: { Authorization: 'Bearer ' + ((s && s.access_token) || '') } })
          // Gateway tanpa gerbang menolak preflight, sehingga fetch gagal. Coba sambung langsung;
          // aman, karena gerbang login tetap menolak siaran tanpa tiket.
          .catch(function () { return { status: 404 }; });
      }).then(function (res) {
        if (res.status === 404) return ''; // gateway tanpa gerbang login (mis. mode Wi-Fi lokal)
        return res.json().then(function (j) {
          if (res.ok && j.tiket) return j.tiket;
          const err = new Error(j.error || 'Akses siaran ditolak.');
          err.ditolak = [401, 403, 429].indexOf(res.status) > -1;
          throw err;
        });
      });
    }

    function tampilkanGalatTiketCctv(err) {
      if (!err || !err.ditolak) return;
      cctvDitolak = true;
      const pesan = document.querySelector('#cctv-loading-' + cctvChannelAktif + ' .cctv-pesan-gagal');
      if (pesan) pesan.textContent = err.message;
      aturStatusCctv('gagal');
    }

    // Setiap kali (kembali) menyambung, pemutar meminta tiket baru
    function pakaiTiketCctv(el, wsUrl) {
      const sambung = el.onconnect;
      let meminta = false;
      let urutan = 0;
      el.onconnect = function () {
        if (!el.isConnected || el.ws || el.pc) return false;
        const putarRekaman = cctvMode === 'rekaman';
        if (putarRekaman) {
          if (rekaman.jeda || rekaman.galat) return false;
          if (rekaman.posisi > sekarangWib() - 15000) {
            hentikanRekaman('Rekaman sudah sampai waktu sekarang.');
            return false;
          }
        }
        if (meminta && el.wsState === WebSocket.CONNECTING) return false;
        const nomor = ++urutan; // permintaan lama diabaikan bila pemutar sempat ditutup lalu dibuka lagi
        meminta = true;
        el.wsState = WebSocket.CONNECTING;
        el.connectTS = Date.now();
        ambilTiketCctv(wsUrl, putarRekaman ? 'rekaman' : '').then(function (tiket) {
          if (nomor !== urutan) return;
          meminta = false;
          if (el.wsState !== WebSocket.CONNECTING) return; // pemutar sudah ditutup saat menunggu
          const alamat = putarRekaman ? alamatRekaman(wsUrl, cctvChannelAktif) : wsUrl;
          el.wsURL = alamat + (tiket ? '&tiket=' + encodeURIComponent(tiket) : '');
          sambung.call(el);
          if (putarRekaman && el.ws) {
            const ws = el.ws;
            ws.addEventListener('message', function (ev) {
              if (el.ws !== ws || typeof ev.data !== 'string' || ev.data.indexOf('"error"') === -1) return;
              hentikanRekaman(/DESCRIBE/.test(ev.data) ? 'Tidak ada rekaman pada waktu ini.' : 'Rekaman belum bisa dibuka.');
            });
          }
        }).catch(function (err) {
          if (nomor !== urutan) return;
          meminta = false;
          if (el.wsState !== WebSocket.CONNECTING) return;
          if (err && err.ditolak) return tampilkanGalatTiketCctv(err);
          el.reconnectTID = setTimeout(function () { el.reconnectTID = 0; el.onconnect(); }, 5000);
        });
        return true;
      };
    }

    function pasangPlayerLiveCctvSetelahRender() {
      // 1. Pasang player native <video-rtc> (MSE WebSocket + Native Apple HLS untuk Android, iPhone & Desktop)
      const rtcHolders = document.querySelectorAll ? document.querySelectorAll('[data-rtc-ws]') : [];
      if (rtcHolders && rtcHolders.length) {
        for (let i = 0; i < rtcHolders.length; i++) {
          (function (holder) {
            const wsUrl = holder.getAttribute('data-rtc-ws') || '';
            const hlsUrl = holder.getAttribute('data-rtc-hls') || '';
            const chNum = holder.getAttribute('data-rtc-ch') || '1';
            if (!wsUrl) return;

            if (typeof customElements !== 'undefined' && customElements.get && customElements.get('video-rtc')) {
              const el = document.createElement('video-rtc');
              el.mode = 'mse,hls';
              el.media = 'video';
              // Lepas koneksi saat aplikasi di latar belakang, sambung lagi saat dibuka (hemat kuota & jalur DVR)
              el.background = false;
              el.visibilityCheck = true;
              pakaiTiketCctv(el, wsUrl);
              holder.innerHTML = '';
              holder.appendChild(el);
              cctvRtcPlayers.push(el);

              if (el.video && el.video.addEventListener) {
                el.video.controls = false;
                if (cctvMode === 'rekaman') pantauVideoRekaman(el.video);
                // DVR mengirim gambar 16:9 dalam 960x1080 atau 704x576; tanpa ini gambarnya gepeng
                el.video.addEventListener('loadeddata', function () {
                  el.video.classList.toggle('cctv-lebar', el.video.videoWidth / el.video.videoHeight < 1.5);
                });
                const tandaiHidup = function () { sembunyikanLoadingLayarCctv(chNum); };
                el.video.addEventListener('loadeddata', tandaiHidup);
                el.video.addEventListener('timeupdate', tandaiHidup);
              }
            } else if (hlsUrl && cctvMode === 'live') {
              // Fallback jika customElements tidak tersedia di WebView lama
              ambilTiketCctv(hlsUrl).then(function (tiket) {
                if (!holder.isConnected) return;
                const url = hlsUrl + (tiket ? '&tiket=' + encodeURIComponent(tiket) : '');
                holder.innerHTML = '<video data-ch="' + esc(chNum) + '" data-hls-src="' + esc(url) + '" controls autoplay muted playsinline webkit-playsinline></video>';
                pasangVideoHlsCctv();
              }).catch(tampilkanGalatTiketCctv);
            }
          })(rtcHolders[i]);
        }
      }

      // 2. Pasang <video data-hls-src> (jika memakai URL .m3u8 khusus)
      pasangVideoHlsCctv();
    }

    function pasangVideoHlsCctv() {
      const videos = document.querySelectorAll ? document.querySelectorAll('video[data-hls-src]') : [];
      if (!videos || !videos.length) return;
      for (let i = 0; i < videos.length; i++) {
        (function (vid) {
          const src = vid.getAttribute('data-hls-src') || '';
          const chNum = vid.getAttribute('data-ch') || '1';
          if (!src) return;
          const tandaiHidup = function () { sembunyikanLoadingLayarCctv(chNum); };
          if (vid.addEventListener) {
            vid.addEventListener('loadeddata', tandaiHidup);
            vid.addEventListener('timeupdate', tandaiHidup);
          }
          if (/\.mp4(\?|$)/i.test(src) || (vid.canPlayType && vid.canPlayType('application/vnd.apple.mpegurl'))) {
            vid.src = src;
            try { vid.play(); } catch (e) { }
          } else {
            muatLibraryHlsJs().then(function (HlsLib) {
              if (HlsLib && HlsLib.isSupported()) {
                const hls = new HlsLib({ lowLatencyMode: true });
                hls.loadSource(src);
                hls.attachMedia(vid);
                hls.on(HlsLib.Events.MANIFEST_PARSED, function () {
                  try { vid.play(); } catch (e) { }
                });
                cctvHlsInstances.push(hls);
              } else {
                vid.src = src;
              }
            }).catch(function () { });
          }
        })(videos[i]);
      }
    }

    function mulaiPantauStatusCctv() {
      cctvFrameTerakhir = 0;
      cctvMulaiSambung = Date.now();
      cctvDitolak = false;
      if (typeof setInterval !== 'function') return;
      cctvJamTimer = setInterval(function () {
        if (document.hidden) {
          // Hitung ulang waktu tunggu setelah aplikasi dibuka kembali
          cctvFrameTerakhir = 0;
          cctvMulaiSambung = Date.now();
          if (hdCctv) hdCctv.terakhir = Date.now();
          return;
        }
        pantauHdCctv();
        if (cctvDitolak || (cctvMode === 'rekaman' && rekaman.jeda)) return;
        const now = Date.now();
        if (cctvFrameTerakhir && now - cctvFrameTerakhir < 8000) return;
        if (cctvFrameTerakhir) {
          cctvFrameTerakhir = 0;
          cctvMulaiSambung = now;
        }
        aturStatusCctv(now - cctvMulaiSambung > 25000 ? 'gagal' : 'sambung');
      }, 1000);
    }

    window.pilihChannelCctv = function (chNum) {
      cctvChannelAktif = Number(chNum) || 1;
      renderMonitorCctv();
    };

    // Layar penuh + zoom. Tidak memakai pemutar bawaan <video>, supaya cubit/geser juga jalan di iPhone.
    var ZOOM_CCTV_MAKS = 5;
    var zoomCctv = { z: 1, x: 0, y: 0 };

    function layarCctv() { return document.querySelector('#cctv-monitor-grid .cctv-screen'); }

    function terapkanZoomCctv() {
      const panggung = document.querySelector('.cctv-penuh .cctv-panggung');
      const gambar = panggung && panggung.querySelector('.cctv-gambar');
      if (!gambar) return;
      // Gambar tidak boleh tergeser keluar layar
      const batasX = Math.max(0, (gambar.offsetWidth * zoomCctv.z - panggung.offsetWidth) / 2);
      const batasY = Math.max(0, (gambar.offsetHeight * zoomCctv.z - panggung.offsetHeight) / 2);
      zoomCctv.x = Math.max(-batasX, Math.min(batasX, zoomCctv.x));
      zoomCctv.y = Math.max(-batasY, Math.min(batasY, zoomCctv.y));
      gambar.style.transform = 'translate(' + zoomCctv.x + 'px,' + zoomCctv.y + 'px) scale(' + zoomCctv.z + ')';
    }

    // Live biasa hanya 352x288 supaya cepat dan hemat kuota. Saat di-zoom, siaran resolusi penuh (kuota sekitar
    // 10 kali lipat) dimuat di atasnya, jadi gambar tidak pernah kosong selama HD belum siap atau terputus.
    var hdCctv = null;
    var hdGagal = false;

    function labelHdCctv(teks) {
      const label = document.querySelector('.cctv-mutu');
      if (label) label.textContent = teks;
    }

    function mulaiHdCctv() {
      const holder = document.querySelector('.cctv-penuh .cctv-gambar[data-rtc-ws]');
      if (hdCctv || hdGagal || !holder || cctvMode !== 'live' || typeof customElements === 'undefined' || !customElements.get('video-rtc')) return;
      const wsUrl = holder.getAttribute('data-rtc-ws').replace(/([?&])src=(ch\d+)$/, '$1src=hd&kamera=$2');
      if (wsUrl.indexOf('src=hd') === -1) return;
      const el = document.createElement('video-rtc');
      el.className = 'cctv-hd';
      el.mode = 'mse,hls';
      el.media = 'video';
      el.background = false;
      el.visibilityCheck = true;
      pakaiTiketCctv(el, wsUrl);
      holder.appendChild(el);
      cctvRtcPlayers.push(el);
      hdCctv = { el: el, siap: false, terakhir: Date.now(), tanpaZoom: 0 };
      el.video.controls = false;
      el.video.addEventListener('timeupdate', function () {
        if (!hdCctv || hdCctv.el !== el || el.video.readyState < 2) return;
        hdCctv.terakhir = Date.now();
        if (hdCctv.siap) return;
        hdCctv.siap = true;
        el.video.classList.toggle('cctv-lebar', el.video.videoWidth / el.video.videoHeight < 1.5);
        el.classList.add('siap');
        labelHdCctv('HD');
      });
      labelHdCctv('Memuat gambar tajam...');
    }

    function hentikanHdCctv() {
      if (!hdCctv) return;
      const el = hdCctv.el;
      hdCctv = null;
      labelHdCctv('');
      cctvRtcPlayers = cctvRtcPlayers.filter(function (p) { return p !== el; });
      el.onconnect = function () { return false; };
      if (el.reconnectTID) { clearTimeout(el.reconnectTID); el.reconnectTID = 0; }
      el.ondisconnect();
      el.remove();
    }

    function pantauHdCctv() {
      if (!hdCctv) return;
      // Kembali hemat bila zoom sudah dikembalikan selama 5 detik
      hdCctv.tanpaZoom = zoomCctv.z > 1.05 ? 0 : hdCctv.tanpaZoom + 1;
      if (hdCctv.tanpaZoom >= 5) return hentikanHdCctv();
      const diam = Date.now() - hdCctv.terakhir;
      if (hdCctv.siap && diam > 3000) {
        // HD terputus: tampilkan lagi siaran hemat di bawahnya sambil menunggu sambung ulang
        hdCctv.siap = false;
        hdCctv.el.classList.remove('siap');
        labelHdCctv('Memuat gambar tajam...');
      }
      if (diam > 25000) {
        hentikanHdCctv();
        hdGagal = true; // dicoba lagi saat layar penuh dibuka kembali
        labelHdCctv('Gambar tajam belum tersedia');
      }
    }

    // Titik `dari` pada gambar berpindah ke titik `ke`, sambil diperbesar menjadi z
    function zoomCctvKe(z, dari, ke) {
      z = Math.max(1, Math.min(ZOOM_CCTV_MAKS, z));
      const k = z / zoomCctv.z;
      zoomCctv = { z: z, x: ke.x - (dari.x - zoomCctv.x) * k, y: ke.y - (dari.y - zoomCctv.y) * k };
      terapkanZoomCctv();
      if (z > 1.2) mulaiHdCctv();
    }

    window.ubahZoomCctv = function (kali) {
      zoomCctvKe(zoomCctv.z * kali, { x: 0, y: 0 }, { x: 0, y: 0 });
    };

    function pasangGesturCctv(panggung) {
      if (panggung.dataset.gestur) return;
      panggung.dataset.gestur = '1';
      const jari = new Map();
      let ketuk = null;
      // Posisi terhadap tengah layar; diputar balik bila panggung ditampilkan melintang di HP tegak
      const titik = function (ev) {
        const r = panggung.getBoundingClientRect();
        const x = ev.clientX - r.left - r.width / 2;
        const y = ev.clientY - r.top - r.height / 2;
        const melintang = (r.width < r.height) !== (panggung.offsetWidth < panggung.offsetHeight);
        return melintang ? { x: y, y: -x } : { x: x, y: y };
      };
      const ukur = function () {
        const t = Array.from(jari.values());
        if (t.length < 2) return { x: t[0].x, y: t[0].y, jarak: 0 };
        return { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2, jarak: Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) };
      };
      const aktif = function (ev) { return panggung.closest('.cctv-penuh') && !ev.target.closest('button'); };

      panggung.addEventListener('pointerdown', function (ev) {
        if (!aktif(ev) || jari.size >= 2) return;
        try { panggung.setPointerCapture(ev.pointerId); } catch (e) { }
        const t = titik(ev);
        jari.set(ev.pointerId, t);
        if (jari.size > 1) { ketuk = null; return; }
        // Ketuk dua kali: perbesar di titik itu, atau kembali ke ukuran awal
        const kini = Date.now();
        if (ketuk && kini - ketuk.waktu < 300 && Math.hypot(t.x - ketuk.x, t.y - ketuk.y) < 40) {
          ketuk = null;
          zoomCctvKe(zoomCctv.z > 1.05 ? 1 : 2.5, t, t);
        } else {
          ketuk = { waktu: kini, x: t.x, y: t.y };
        }
      });
      panggung.addEventListener('pointermove', function (ev) {
        if (!jari.has(ev.pointerId)) return;
        const lama = ukur();
        jari.set(ev.pointerId, titik(ev));
        const baru = ukur();
        zoomCctvKe(lama.jarak > 0 ? zoomCctv.z * baru.jarak / lama.jarak : zoomCctv.z, lama, baru);
      });
      const lepas = function (ev) { jari.delete(ev.pointerId); };
      panggung.addEventListener('pointerup', lepas);
      panggung.addEventListener('pointercancel', lepas);
      panggung.addEventListener('wheel', function (ev) {
        if (!aktif(ev)) return;
        ev.preventDefault();
        const t = titik(ev);
        zoomCctvKe(zoomCctv.z * Math.exp(-Math.max(-60, Math.min(60, ev.deltaY)) / 300), t, t);
      }, { passive: false });
    }

    window.layarPenuhMonitorCctv = function () {
      const layar = layarCctv();
      const panggung = layar && layar.querySelector('.cctv-panggung');
      if (!panggung) return;
      zoomCctv = { z: 1, x: 0, y: 0 };
      layar.classList.add('cctv-penuh');
      document.body.classList.add('cctv-terkunci');
      pasangGesturCctv(panggung);
      terapkanZoomCctv();
      // iPhone tidak mendukung ini untuk elemen biasa; di sana layar diisi lewat CSS saja
      const minta = layar.requestFullscreen || layar.webkitRequestFullscreen;
      if (minta) {
        try {
          const janji = minta.call(layar);
          if (janji && janji.catch) janji.catch(function () { });
        } catch (e) { }
      }
    };

    window.tutupLayarPenuhCctv = function () {
      document.body.classList.remove('cctv-terkunci');
      hentikanHdCctv();
      hdGagal = false;
      labelHdCctv('');
      const layar = document.querySelector('.cctv-penuh');
      if (layar) {
        layar.classList.remove('cctv-penuh');
        const gambar = layar.querySelector('.cctv-gambar');
        if (gambar) gambar.style.transform = '';
      }
      const keluar = document.exitFullscreen || document.webkitExitFullscreen;
      if (keluar && (document.fullscreenElement || document.webkitFullscreenElement)) {
        try {
          const janji = keluar.call(document);
          if (janji && janji.catch) janji.catch(function () { });
        } catch (e) { }
      }
    };

    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (nama) {
      document.addEventListener(nama, function () {
        // Tombol kembali Android atau Esc menutup layar penuh bawaan
        if (!document.fullscreenElement && !document.webkitFullscreenElement) tutupLayarPenuhCctv();
      });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && document.querySelector('.cctv-penuh')) tutupLayarPenuhCctv();
    });
    window.addEventListener('resize', terapkanZoomCctv);

    function renderLayarSatuKamera(d, cam) {
      const sumber = tentukanSumberStreamKamera(d, cam);
      let isiLayar = '';
      if (sumber && (sumber.wsUrl || sumber.url)) {
        const loadingOverlay =
          '<div class="cctv-loading-overlay" id="cctv-loading-' + cam.ch + '">' +
          '<div class="cctv-spinner"></div>' +
          '<div class="cctv-pesan-sambung">' + (cctvMode === 'rekaman' ? 'Membuka rekaman...' : 'Menghubungkan kamera...') + '</div>' +
          '<div class="cctv-pesan-gagal">Kamera belum merespons.</div>' +
          '<button type="button" class="cctv-coba-lagi" onclick="renderMonitorCctv()">Coba Lagi</button>' +
          '</div>';
        if (sumber.tipe === 'rtc') {
          isiLayar = loadingOverlay +
            '<div class="cctv-gambar" data-rtc-ch="' + cam.ch + '" data-rtc-ws="' + esc(sumber.wsUrl) + '" data-rtc-hls="' + esc(sumber.hlsUrl || '') + '"></div>';
        } else if (sumber.tipe === 'video') {
          isiLayar = loadingOverlay +
            '<div class="cctv-gambar"><video data-ch="' + cam.ch + '" data-hls-src="' + esc(sumber.url) + '" autoplay muted playsinline webkit-playsinline></video></div>';
        } else {
          isiLayar = '<div class="cctv-gambar"><iframe src="' + esc(sumber.url) + '" allow="autoplay; fullscreen" allowfullscreen></iframe></div>';
        }
      } else {
        isiLayar =
          '<div class="cctv-standby-box">' +
          '<div class="cctv-standby-icon">' + ICONS.cctv + '</div>' +
          '<div>Siaran kamera belum dihubungkan.</div>' +
          (d.bolehEdit
            ? '<button type="button" class="btn btn-primary btn-sm" style="margin-top:4px;" onclick="bukaModalEditCctv()">Hubungkan Live Stream</button>'
            : '') +
          '</div>';
      }

      return '<div class="cctv-screen"><div class="cctv-panggung">' +
        isiLayar +
        '<button type="button" class="cctv-tutup" onclick="tutupLayarPenuhCctv()" aria-label="Tutup layar penuh">&times;</button>' +
        '<div class="cctv-mutu" role="status"></div>' +
        '<div class="cctv-zoom">' +
        '<button type="button" onclick="ubahZoomCctv(1/1.5)" aria-label="Perkecil">&minus;</button>' +
        '<button type="button" onclick="ubahZoomCctv(1.5)" aria-label="Perbesar">+</button>' +
        '</div>' +
        '</div></div>';
    }

    window.renderMonitorCctv = renderMonitorCctv;
    function renderMonitorCctv() {
      bersihkanPlayerCctv();
      const d = STATE.cache.cctv || {};
      const kamera = (Array.isArray(d.kamera) && d.kamera.length)
        ? d.kamera
        : daftarDefault8Kamera();

      let camAktif = kamera.find(function (k) { return Number(k.ch) === Number(cctvChannelAktif); }) || kamera[0];
      cctvChannelAktif = camAktif.ch;

      const sumberAktif = tentukanSumberStreamKamera(d, camAktif);
      // Rekaman hanya lewat gateway (bukan kamera dengan URL khusus) dan hanya untuk Pengurus
      const adaRekaman = Boolean(d.bolehRekaman && d.gatewayUrl && sumberAktif && sumberAktif.hlsUrl);
      if (!adaRekaman) cctvMode = 'live';
      const modeRekaman = cctvMode === 'rekaman';
      rekaman.galat = '';
      const waktu = modeRekaman ? teksWaktuWib(rekaman.posisi) : '';
      const ikon = function (isi) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + isi + '</svg>';
      };

      const monitorHtml =
        '<div class="cctv-shell">' +
        (adaRekaman
          ? '<div class="cctv-mode" role="group" aria-label="Pilih tampilan">' +
            '<button type="button" aria-pressed="' + !modeRekaman + '" onclick="gantiModeCctv(\'live\')">Live</button>' +
            '<button type="button" aria-pressed="' + modeRekaman + '" onclick="gantiModeCctv(\'rekaman\')">Rekaman</button>' +
            '</div>'
          : '') +
        '<div id="cctv-monitor-grid">' + renderLayarSatuKamera(d, camAktif) + '</div>' +
        '<div class="cctv-bar">' +
        '<div class="cctv-judul">' +
        '<strong>' + esc(camAktif.nama || ('Kamera ' + camAktif.ch)) + '</strong>' +
        // Iframe tidak bisa dipantau, jadi statusnya tidak ditampilkan
        (sumberAktif && sumberAktif.tipe !== 'iframe' ? '<span id="cctv-status" class="cctv-status sambung">Menghubungkan</span>' : '') +
        (modeRekaman ? '<span id="cctv-posisi" class="cctv-posisi"></span>' : '') +
        '</div>' +
        '<div class="cctv-aksi">' +
        '<button type="button" onclick="renderMonitorCctv()" aria-label="Muat ulang" title="Muat ulang">' + ikon('<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>') + '</button>' +
        (sumberAktif ? '<button type="button" onclick="layarPenuhMonitorCctv()" aria-label="Layar penuh" title="Layar penuh">' + ikon('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>') + '</button>' : '') +
        (d.bolehEdit ? '<button type="button" onclick="bukaModalEditCctv()" aria-label="Atur kamera" title="Atur kamera">' + ICONS.pengaturan + '</button>' : '') +
        '</div>' +
        '</div>' +
        (modeRekaman
          ? '<div class="cctv-rekaman">' +
            '<div class="cctv-geser">' +
            '<button type="button" onclick="geserRekamanCctv(-60)">&minus;1 mnt</button>' +
            '<button type="button" id="rek-jeda" onclick="jedaRekamanCctv()">Jeda</button>' +
            '<button type="button" onclick="geserRekamanCctv(60)">+1 mnt</button>' +
            '<button type="button" onclick="geserRekamanCctv(600)">+10 mnt</button>' +
            '</div>' +
            '<form class="cctv-pilih-waktu" onsubmit="putarRekamanCctv(event)">' +
            '<label>Tanggal<input type="date" id="rek-tanggal" required max="' + teksWaktuWib(sekarangWib()).slice(0, 10) + '" value="' + waktu.slice(0, 10) + '"></label>' +
            '<label>Jam (WIB)<input type="time" id="rek-jam" required value="' + waktu.slice(11, 16) + '"></label>' +
            '<button type="submit" class="btn btn-primary">Putar</button>' +
            '</form>' +
            '</div>'
          : '') +
        '<div class="cctv-ch-grid">' +
        kamera.map(function (k) {
          const aktif = Number(k.ch) === Number(camAktif.ch);
          return '<button type="button" class="cctv-ch-tab' + (aktif ? ' active' : '') + '" aria-pressed="' + aktif + '" onclick="pilihChannelCctv(' + Number(k.ch) + ')">' +
            esc(k.nama || ('Kamera ' + k.ch)) + '</button>';
        }).join('') +
        '</div>' +
        '</div>';

      document.getElementById('main-content').innerHTML = monitorHtml;
      if (modeRekaman) tampilkanPosisiRekaman();
      pasangPlayerLiveCctvSetelahRender();
      if (sumberAktif && sumberAktif.tipe !== 'iframe') mulaiPantauStatusCctv();
    }

    window.tambahBarisKameraCctv = function () {
      const wrap = document.getElementById('f-cctv-cam-list');
      if (!wrap) return;
      const idx = (wrap.querySelectorAll ? wrap.querySelectorAll('.cctv-cam-edit-row').length : 0) + 1;
      const div = document.createElement('div');
      div.className = 'cctv-cam-edit-row';
      div.innerHTML =
        '<input type="number" class="cam-ch-inp" value="' + idx + '" min="1" max="32" title="Nomor Channel">' +
        '<input type="text" class="cam-nama-inp" value="Kamera ' + idx + '" placeholder="Nama lokasi kamera">' +
        '<input type="url" class="cam-url-inp" value="" placeholder="URL stream khusus (opsional)">';
      wrap.appendChild(div);
    };

    window.bukaModalEditCctv = function () {
      const d = STATE.cache.cctv || {};
      const kamera = (Array.isArray(d.kamera) && d.kamera.length)
        ? d.kamera
        : daftarDefault8Kamera();

      const barisKameraHtml = kamera.map(function (k) {
        return '<div class="cctv-cam-edit-row">' +
          '<input type="number" class="cam-ch-inp" value="' + Number(k.ch || 1) + '" min="1" max="32" title="Nomor Channel">' +
          '<input type="text" class="cam-nama-inp" value="' + esc(k.nama || '') + '" placeholder="Nama lokasi kamera">' +
          '<input type="url" class="cam-url-inp" value="' + esc(k.url || '') + '" placeholder="URL stream khusus (opsional)">' +
          '</div>';
      }).join('');

      const html =
        '<form onsubmit="simpanKonfigurasiCctv(event)">' +
        '<div class="notice notice-green" style="font-size:12px;margin-bottom:10px;">' +
        'Isi <strong>URL Gateway Stream</strong> (dari <code>cctv-bridge / go2rtc</code>) agar seluruh channel kamera langsung tampil live di dalam aplikasi tanpa membuka aplikasi lain.' +
        '</div>' +
        '<div class="form-group">' +
        '<label>URL Gateway Stream Utama (HTTPS go2rtc / Cloudflare Tunnel)</label>' +
        '<input type="url" id="f-cctv-gateway" value="' + esc(d.gatewayUrl || '') + '" placeholder="Contoh: https://xxxx.trycloudflare.com">' +
        '</div>' +
        '<div class="form-group">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">' +
        '<label style="margin:0;">Daftar Channel Kamera (CH, Nama Titik, URL Opsional)</label>' +
        '<button type="button" class="btn btn-secondary btn-sm" style="padding:3px 9px;font-size:11.5px;" onclick="tambahBarisKameraCctv()">+ Tambah Channel</button>' +
        '</div>' +
        '<div id="f-cctv-cam-list">' + barisKameraHtml + '</div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Nama DVR</label><input type="text" id="f-cctv-nama" value="' + esc(d.nama || 'cctv rt04') + '" required></div>' +
        '<div class="form-group"><label>Nomor Seri (SN)</label><input type="text" id="f-cctv-sn" value="' + esc(d.nomorSeri || '') + '" required></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Pengguna DVR</label><input type="text" id="f-cctv-user" value="' + esc(d.username || 'admin') + '" required></div>' +
        '<div class="form-group"><label>Sandi DVR</label><input type="password" id="f-cctv-pass" value="' + esc(d.password || '') + '" required></div>' +
        '</div>' +
        '<input type="hidden" id="f-cctv-merk" value="' + esc(d.merk || 'Hikvision') + '">' +
        '<input type="hidden" id="f-cctv-catatan" value="' + esc(d.catatan || 'Pantauan Keamanan Lingkungan RT 04 / RW 23 Rindang Garden') + '">' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-simpan-cctv">Simpan &amp; Tampilkan Live CCTV</button>' +
        '</form>';
      bukaModal('Pengaturan Live Stream CCTV', html);
    };

    window.simpanKonfigurasiCctv = function (e) {
      e.preventDefault();
      const btn = document.getElementById('btn-simpan-cctv');
      if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan...'; }

      const rows = document.querySelectorAll ? document.querySelectorAll('#f-cctv-cam-list .cctv-cam-edit-row') : [];
      const kamera = [];
      for (let i = 0; i < rows.length; i++) {
        const chEl = rows[i].querySelector('.cam-ch-inp');
        const nmEl = rows[i].querySelector('.cam-nama-inp');
        const urEl = rows[i].querySelector('.cam-url-inp');
        const chNum = Number(chEl && chEl.value) || (i + 1);
        const nama = String((nmEl && nmEl.value) || '').trim();
        if (nama) {
          kamera.push({
            ch: chNum,
            kode: 'ch' + chNum,
            nama: nama,
            url: String((urEl && urEl.value) || '').trim()
          });
        }
      }

      api('cctv.simpan', {
        merk: document.getElementById('f-cctv-merk').value,
        nomorSeri: document.getElementById('f-cctv-sn').value,
        nama: document.getElementById('f-cctv-nama').value,
        username: document.getElementById('f-cctv-user').value,
        password: document.getElementById('f-cctv-pass').value,
        gatewayUrl: document.getElementById('f-cctv-gateway').value,
        kamera: kamera,
        catatan: document.getElementById('f-cctv-catatan').value
      }).then(function () {
        tutupModal();
        toast('Pengaturan Live CCTV berhasil disimpan.');
        muatCctv();
      }).catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = 'Simpan & Tampilkan Live CCTV'; }
        toast(err.message || 'Gagal menyimpan pengaturan CCTV.', 'error');
      });
    };

    function muatCctv() {
      bersihkanPlayerCctv();
      document.getElementById('page-title').textContent = 'Live CCTV Lingkungan';
      document.getElementById('page-subtitle').textContent = 'Monitor pantauan kamera langsung di aplikasi';
      document.getElementById('topbar-actions').innerHTML = '';

      api('cctv.ambil', {}).then(function (d) {
        STATE.cache.cctv = d;
        renderMonitorCctv();
      }).catch(function (err) {
        toast(err.message || 'Gagal memuat monitor CCTV.', 'error');
      });
    }

    // ============================================================
    // GALERI PHOTO KEGIATAN RT / RW
    // ============================================================
    const KATEGORI_GALERI = [
      'Kegiatan Warga',
      'Kerja Bakti',
      'Malam Kebersamaan',
      'Rapat Warga',
      '17 Agustus / Hari Besar',
      'Keamanan / Ronda',
      'Sosial / Keagamaan',
      'Lainnya'
    ];
    let galeriUploadBuffer = [];
    let galeriAlbumAktif = '';
    let galeriPencarian = '';

    function daftarKategoriUnikGaleri(fotoList) {
      const set = {};
      KATEGORI_GALERI.forEach(function (k) { set[k] = true; });
      (fotoList || []).forEach(function (f) {
        const k = String(f.kategori || '').trim();
        if (k) set[k] = true;
      });
      return Object.keys(set);
    }

    function kelompokkanFotoPerKategori(fotoList) {
      const map = {};
      const urutan = [];
      (fotoList || []).forEach(function (item) {
        const kat = String(item.kategori || 'Kegiatan Warga').trim() || 'Kegiatan Warga';
        if (!map[kat]) {
          map[kat] = {
            kategori: kat,
            foto: [],
            tanggalTerbaru: item.tanggal || ''
          };
          urutan.push(map[kat]);
        }
        map[kat].foto.push(item);
        if (String(item.tanggal || '') > String(map[kat].tanggalTerbaru || '')) {
          map[kat].tanggalTerbaru = item.tanggal;
        }
      });
      return urutan;
    }

    function kompresGambarKeDataUrl(file, maxSisi, kualitas) {
      return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onerror = function () { reject(new Error('Gagal membaca file foto.')); };
        reader.onload = function (ev) {
          const img = new Image();
          img.onerror = function () { reject(new Error('Format gambar tidak didukung.')); };
          img.onload = function () {
            let w = img.width;
            let h = img.height;
            const batas = maxSisi || 1150;
            if (w > batas || h > batas) {
              if (w >= h) {
                h = Math.round((h * batas) / w);
                w = batas;
              } else {
                w = Math.round((w * batas) / h);
                h = batas;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', kualitas || 0.8);
            const baseName = String(file.name || 'kegiatan').replace(/\.[^.]+$/, '');
            resolve({
              base64: dataUrl,
              namaFile: baseName + '.jpg',
              mimeType: 'image/jpeg'
            });
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function muatGaleriFoto(filter) {
      const f = filter || {};
      if (f.album !== undefined) galeriAlbumAktif = f.album;
      if (f.cari !== undefined) galeriPencarian = f.cari;

      document.getElementById('page-title').textContent = galeriAlbumAktif
        ? ('Album: ' + galeriAlbumAktif)
        : 'Photo Kegiatan';
      document.getElementById('page-subtitle').textContent = galeriAlbumAktif
        ? 'Ketuk photo untuk melihat ukuran penuh & geser kiri/kanan'
        : '1 bingkai untuk setiap kategori kegiatan warga RT 04 / RW 23';
      document.getElementById('topbar-actions').innerHTML =
        '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaHalaman(\'beranda\')">&larr; Kembali</button>';

      api('galeri.daftar', { cari: galeriPencarian }).then(function (d) {
        STATE.cache.galeri = d;
        renderTampilanGaleri();
      }).catch(function (err) {
        toast(err.message, 'error');
      });
    }

    function renderTampilanGaleri() {
      const d = STATE.cache.galeri || { foto: [], bolehKelola: false };
      document.getElementById('page-title').textContent = galeriAlbumAktif
        ? ('Album: ' + galeriAlbumAktif)
        : 'Photo Kegiatan';
      document.getElementById('page-subtitle').textContent = galeriAlbumAktif
        ? 'Ketuk photo untuk memperbesar & geser kiri-kanan antar photo'
        : 'Pilih bingkai kategori untuk membuka kumpulan photo kegiatan';

      let actions = galeriAlbumAktif
        ? '<button type="button" class="btn btn-secondary btn-sm" onclick="tutupAlbumKategori()">&larr; Semua Kategori</button>'
        : '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaHalaman(\'beranda\')">&larr; Kembali</button>';
      if (d.bolehKelola) {
        actions += '<button type="button" class="btn btn-sm btn-camera-rose" onclick="mulaiJepretKameraLangsung(\'' + esc(galeriAlbumAktif) + '\')" title="Buka kamera & langsung upload">' + ICONS.photo + '<span>Ambil Photo</span></button>';
        actions += '<button type="button" class="btn btn-primary btn-sm" onclick="bukaModalUnggahFoto(\'\', \'' + esc(galeriAlbumAktif) + '\')">+ Unggah</button>';
      } else if (adalahModePublik()) {
        actions += '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaModalLogin(\'photo\')">Masuk Pengurus</button>';
      }
      document.getElementById('topbar-actions').innerHTML = actions;

      const fabKameraHtml = d.bolehKelola
        ? ('<input type="file" id="galeri-kamera-cepat" accept="image/*" capture="environment" style="display:none" onchange="prosesHasilKameraLangsung(this)">' +
          '<button type="button" class="fab-camera-photo" onclick="mulaiJepretKameraLangsung(\'' + esc(galeriAlbumAktif) + '\')" title="Ambil Photo Kamera & Langsung Upload">' + ICONS.photo + '</button>')
        : '';

      // Jika belum ada foto sama sekali
      if (!d.foto.length) {
        const kosongHtml =
          '<div class="card">' +
          (galeriPencarian
            ? ('<div style="margin-bottom:12px;"><button type="button" class="btn btn-secondary btn-sm" onclick="resetCariGaleri()">Reset Pencarian</button></div>')
            : '') +
          '<div style="text-align:center;padding:32px 16px;color:var(--abu-muted);">' +
          '<div style="font-size:15px;font-weight:600;color:var(--teks);margin-bottom:6px;">Belum ada photo kegiatan RT/RW</div>' +
          '<div style="font-size:13px;max-width:420px;margin:0 auto 14px;">' +
          (d.bolehKelola
            ? 'Klik tombol <strong>+ Unggah Photo</strong> untuk membuat bingkai kategori kegiatan dan mengunggah banyak photo sekaligus.'
            : 'Bingkai album dokumentasi kegiatan warga RT 04 / RW 23 akan tampil di sini.') +
          '</div>' +
          (d.bolehKelola
            ? ('<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-sm btn-camera-rose" onclick="mulaiJepretKameraLangsung(\'\')">' + ICONS.photo + '<span>Ambil Photo Kamera</span></button>' +
              '<button type="button" class="btn btn-primary btn-sm" onclick="bukaModalUnggahFoto()">+ Unggah dari Galeri</button>' +
              '</div>')
            : '') +
          '</div></div>' + fabKameraHtml;
        document.getElementById('main-content').innerHTML = kosongHtml;
        return;
      }

      // MODE 2: Di dalam 1 Bingkai Kategori (menampilkan foto-foto dalam kategori tersebut)
      if (galeriAlbumAktif) {
        const fotoKategori = d.foto.filter(function (x) {
          return String(x.kategori || 'Kegiatan Warga').trim() === galeriAlbumAktif;
        });
        if (!fotoKategori.length) {
          galeriAlbumAktif = '';
          renderTampilanGaleri();
          return;
        }

        const headerAlbum =
          '<div class="album-header-bar">' +
          '<div class="album-header-left">' +
          '<button type="button" class="btn btn-secondary btn-sm album-back-inline" onclick="tutupAlbumKategori()">&larr; Semua Kategori</button>' +
          '<div class="album-header-title-wrap"><strong class="album-header-title">' + esc(galeriAlbumAktif) + '</strong> ' +
          '<span class="badge badge-green album-header-badge">' + fotoKategori.length + ' Photo</span></div>' +
          '</div>' +
          '<div class="album-header-right">' +
          '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaZoomFotoGaleri(\'' + esc(fotoKategori[0].id) + '\')">Lihat Slide (' + fotoKategori.length + ')</button>' +
          (d.bolehKelola
            ? ('<button type="button" class="btn btn-sm btn-camera-rose" onclick="mulaiJepretKameraLangsung(\'' + esc(galeriAlbumAktif) + '\')">' + ICONS.photo + '<span>Kamera</span></button>' +
              '<button type="button" class="btn btn-primary btn-sm" onclick="bukaModalUnggahFoto(\'\', \'' + esc(galeriAlbumAktif) + '\')">+ Galeri</button>')
            : '') +
          '</div>' +
          '</div>';

        const gridClass = fotoKategori.length === 1 ? 'galeri-grid galeri-single' : 'galeri-grid';
        const gridIsi = '<div class="' + gridClass + '">' + fotoKategori.map(function (item) {
          const aksiAdmin = d.bolehKelola
            ? ('<div class="galeri-actions">' +
              '<button type="button" class="btn btn-secondary btn-sm" style="flex:1;" onclick="bukaModalUnggahFoto(\'' + esc(item.id) + '\')">Ubah</button>' +
              '<button type="button" class="btn btn-danger btn-sm" style="flex:1;" onclick="hapusFotoKegiatan(\'' + esc(item.id) + '\', \'' + esc(item.judul) + '\')">Hapus</button>' +
              '</div>')
            : '';
          return '<div class="galeri-card">' +
            '<div class="galeri-thumb-wrap" onclick="bukaZoomFotoGaleri(\'' + esc(item.id) + '\')">' +
            '<img id="galeri-img-' + esc(item.id) + '" src="' + esc(item.fotoSrc) + '" alt="' + esc(item.judul) + '" class="galeri-thumb" loading="lazy" onerror="muatFallbackFotoDrive(this, \'' + esc(item.id) + '\')">' +
            '</div>' +
            '<div class="galeri-body">' +
            '<div class="galeri-title">' + esc(item.judul) + '</div>' +
            '<div class="galeri-meta">' + esc(item.tanggal || '-') + (item.dibuatOleh ? (' &bull; ' + esc(item.dibuatOleh)) : '') + '</div>' +
            (item.keterangan ? ('<div class="galeri-desc">' + esc(item.keterangan) + '</div>') : '') +
            aksiAdmin +
            '</div>' +
            '</div>';
        }).join('') + '</div>';

        document.getElementById('main-content').innerHTML = '<div class="card">' + headerAlbum + gridIsi + '</div>' + fabKameraHtml;
        return;
      }

      // MODE 1 (DEFAULT): 1 Bingkai untuk 1 Kategori
      const daftarAlbum = kelompokkanFotoPerKategori(d.foto);
      const toolbar =
        '<div class="toolbar" style="margin-bottom:14px;"><div class="toolbar-filters" style="display:flex;gap:8px;width:100%;max-width:420px;">' +
        '<input type="text" id="galeri-cari" placeholder="Cari kategori / judul kegiatan..." value="' + esc(galeriPencarian) + '" style="flex:1;">' +
        '<button type="button" class="btn btn-secondary btn-sm" onclick="terapkanFilterGaleri()">Cari</button>' +
        (galeriPencarian ? '<button type="button" class="btn btn-secondary btn-sm" onclick="resetCariGaleri()">Reset</button>' : '') +
        '</div>' +
        (d.bolehKelola
          ? '<button type="button" class="btn btn-primary btn-sm desktop-only" onclick="bukaModalUnggahFoto()">+ Unggah Photo Kegiatan</button>'
          : '') +
        '</div>';

      const bingkaiHtml = '<div class="album-grid">' + daftarAlbum.map(function (alb, idxAlb) {
        const sampul = alb.foto[0];
        const sisa = alb.foto.slice(1, 4);
        const lebih = alb.foto.length - 4;
        const miniHtml = alb.foto.length > 1
          ? ('<div class="album-mini-strip">' + [0, 1, 2].map(function (slot) {
            const fMini = sisa[slot];
            if (!fMini) return '<div class="album-mini-cell"></div>';
            const badgeLebih = (slot === 2 && lebih > 0)
              ? ('<div class="album-mini-more">+' + lebih + '</div>')
              : '';
            return '<div class="album-mini-cell">' +
              '<img id="galeri-img-' + esc(fMini.id) + '" src="' + esc(fMini.fotoSrc) + '" alt="' + esc(fMini.judul) + '" loading="lazy" onerror="muatFallbackFotoDrive(this, \'' + esc(fMini.id) + '\')">' +
              badgeLebih + '</div>';
          }).join('') + '</div>')
          : '';

        return '<div class="album-frame" data-kat-idx="' + idxAlb + '" onclick="bukaAlbumKategoriByIdx(' + idxAlb + ')">' +
          '<div class="album-cover-wrap">' +
          '<img id="galeri-img-' + esc(sampul.id) + '" src="' + esc(sampul.fotoSrc) + '" alt="' + esc(alb.kategori) + '" class="album-cover-img" loading="lazy" onerror="muatFallbackFotoDrive(this, \'' + esc(sampul.id) + '\')">' +
          '<span class="album-count-badge">' + alb.foto.length + ' Photo</span>' +
          '</div>' +
          miniHtml +
          '<div class="album-info">' +
          '<div class="album-cat-name">' + esc(alb.kategori) + '</div>' +
          '<div class="album-sub">' + esc(sampul.judul) + (alb.tanggalTerbaru ? (' &bull; ' + esc(alb.tanggalTerbaru)) : '') + '</div>' +
          '</div>' +
          '</div>';
      }).join('') + '</div>';

      STATE.cache.daftarAlbumGaleri = daftarAlbum;
      document.getElementById('main-content').innerHTML = '<div class="card">' + toolbar + bingkaiHtml + '</div>' + fabKameraHtml;
    }

    // ============================================================
    // AMBIL PHOTO KAMERA HP -> LANGSUNG UPLOAD OTOMATIS
    // ============================================================
    let targetKategoriKameraCepat = '';
    let bufferFotoKameraCepat = null;

    window.mulaiJepretKameraLangsung = function (kategoriLangsung) {
      targetKategoriKameraCepat = String(kategoriLangsung || galeriAlbumAktif || '').trim();
      let inputCam = document.getElementById('galeri-kamera-cepat');
      if (!inputCam) {
        inputCam = document.createElement('input');
        inputCam.type = 'file';
        inputCam.id = 'galeri-kamera-cepat';
        inputCam.accept = 'image/*';
        inputCam.setAttribute('capture', 'environment');
        inputCam.style.display = 'none';
        inputCam.onchange = function () { prosesHasilKameraLangsung(inputCam); };
        document.body.appendChild(inputCam);
      }
      inputCam.value = '';
      inputCam.click();
    };

    function kirimFotoKameraKeServer(kompresObj, kategoriDipilih, judulOpsional) {
      const kat = String(kategoriDipilih || 'Kegiatan Warga').trim() || 'Kegiatan Warga';
      const hariIni = new Date().toISOString().substring(0, 10);
      const judul = String(judulOpsional || '').trim() || kat;
      toast('Mengunggah photo kamera ke "' + kat + '"...', 'success');

      return api('galeri.simpan', {
        judul: judul,
        kategori: kat,
        tanggal: hariIni,
        keterangan: '',
        daftarFoto: [kompresObj]
      }).then(function () {
        tutupModal();
        toast('Photo berhasil diambil & langsung terunggah ke "' + kat + '"!');
        muatGaleriFoto({ album: kat });
      }).catch(function (err) {
        toast(err.message, 'error');
      });
    }

    window.prosesHasilKameraLangsung = function (inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file) return;
      toast('Memproses hasil kamera...', 'success');

      kompresGambarKeDataUrl(file, 1150, 0.82).then(function (hasil) {
        // Jika sudah berada di dalam suatu bingkai kategori, LANGSUNG UPLOAD tanpa tanya apa-apa lagi!
        if (targetKategoriKameraCepat) {
          kirimFotoKameraKeServer(hasil, targetKategoriKameraCepat, targetKategoriKameraCepat);
          return;
        }

        // Jika dijepret dari halaman luar (belum pilih bingkai), tampilkan pilihan kategori 1-ketuk -> langsung upload!
        bufferFotoKameraCepat = hasil;
        const list = (STATE.cache.galeri && STATE.cache.galeri.foto) || [];
        const semuaKat = daftarKategoriUnikGaleri(list);
        const tombolKat = semuaKat.map(function (k, idx) {
          return '<button type="button" class="quick-cat-btn" data-qkat="' + esc(k) + '" onclick="unggahKameraKeKategoriPilihan(this.getAttribute(\'data-qkat\'))">&#128247; ' + esc(k) + '</button>';
        }).join('');

        const htmlPilih =
          '<div style="text-align:center;margin-bottom:10px;">' +
          '<img src="' + hasil.base64 + '" alt="Hasil Kamera" style="max-height:170px;max-width:100%;border-radius:10px;border:1px solid #cbd5e1;">' +
          '</div>' +
          '<div style="font-size:13px;font-weight:600;color:#14532d;margin-bottom:4px;">Ketuk kategori untuk langsung mengunggah photo ini:</div>' +
          '<div class="quick-cat-grid">' + tombolKat + '</div>' +
          '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #e5e7eb;display:flex;gap:6px;">' +
          '<input type="text" id="qcam-kat-baru" placeholder="Atau ketik nama acara baru..." style="flex:1;">' +
          '<button type="button" class="btn btn-primary btn-sm" onclick="unggahKameraKeKategoriBaru()">Simpan</button>' +
          '</div>';
        bukaModal('Pilih Bingkai Kategori (1-Ketuk Upload)', htmlPilih);
      }).catch(function (err) {
        toast(err.message, 'error');
      });
    };

    window.unggahKameraKeKategoriPilihan = function (kat) {
      if (!bufferFotoKameraCepat) return;
      const obj = bufferFotoKameraCepat;
      bufferFotoKameraCepat = null;
      bukaModal('Mengunggah Photo...', '<div style="padding:18px 0;text-align:center;color:#14532d;font-weight:600;">Sedang menyimpan photo ke Google Drive &amp; Supabase...</div>');
      kirimFotoKameraKeServer(obj, kat, kat);
    };

    window.unggahKameraKeKategoriBaru = function () {
      const inp = document.getElementById('qcam-kat-baru');
      const katBaru = String((inp && inp.value) || '').trim();
      if (!katBaru) {
        toast('Ketik nama kategori acara terlebih dahulu.', 'error');
        return;
      }
      unggahKameraKeKategoriPilihan(katBaru);
    };

    window.jepretKameraDariModal = function () {
      const inpCam = document.getElementById('galeri-modal-kamera');
      if (inpCam) {
        inpCam.value = '';
        inpCam.click();
      }
    };

    window.prosesKameraDariModalLangsungUpload = function (inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file) return;
      const selKatEl = document.getElementById('galeri-form-kat');
      const katBaruEl = document.getElementById('galeri-kat-baru');
      const judulEl = document.getElementById('galeri-judul');
      const tglEl = document.getElementById('galeri-tanggal');
      const ketEl = document.getElementById('galeri-ket');

      let kategori = selKatEl ? selKatEl.value : 'Kegiatan Warga';
      if (kategori === '__BARU__') {
        kategori = String((katBaruEl && katBaruEl.value) || '').trim();
        if (!kategori) {
          toast('Isi Nama Kategori / Acara Baru terlebih dahulu.', 'error');
          return;
        }
      }
      const judul = String((judulEl && judulEl.value) || '').trim() || kategori;
      const tanggal = (tglEl && tglEl.value) || new Date().toISOString().substring(0, 10);
      const keterangan = String((ketEl && ketEl.value) || '').trim();

      const btn = document.getElementById('btn-simpan-galeri');
      if (btn) { btn.disabled = true; btn.textContent = 'Mengunggah hasil kamera...'; }

      kompresGambarKeDataUrl(file, 1150, 0.82).then(function (hasil) {
        return api('galeri.simpan', {
          judul: judul,
          kategori: kategori,
          tanggal: tanggal,
          keterangan: keterangan,
          daftarFoto: [hasil]
        });
      }).then(function () {
        tutupModal();
        toast('Photo dari kamera berhasil langsung diunggah!');
        muatGaleriFoto({ album: kategori });
      }).catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = 'Unggah & Simpan Photo'; }
        toast(err.message, 'error');
      });
    };

    window.bukaAlbumKategoriByIdx = function (idx) {
      const daftar = (STATE.cache && STATE.cache.daftarAlbumGaleri) || [];
      if (!daftar[idx]) return;
      galeriAlbumAktif = daftar[idx].kategori;
      try { window.history.pushState({ menu: 'photo', album: galeriAlbumAktif }, ''); } catch (e) { }
      renderTampilanGaleri();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.tutupAlbumKategori = function () {
      galeriAlbumAktif = '';
      renderTampilanGaleri();
    };

    window.terapkanFilterGaleri = function () {
      const cari = document.getElementById('galeri-cari') ? document.getElementById('galeri-cari').value : '';
      muatGaleriFoto({ cari: cari, album: '' });
    };

    window.resetCariGaleri = function () {
      muatGaleriFoto({ cari: '', album: '' });
    };

    window.muatFallbackFotoDrive = function (imgEl, idFoto) {
      if (!imgEl || imgEl.dataset.fallbackTried === '1') return;
      imgEl.dataset.fallbackTried = '1';
      api('galeri.ambilGambar', { id: idFoto }).then(function (res) {
        if (res && res.dataUrl) {
          imgEl.src = res.dataUrl;
          const list = (STATE.cache.galeri && STATE.cache.galeri.foto) || [];
          const found = list.find(function (x) { return String(x.id) === String(idFoto); });
          if (found) found.fotoSrc = res.dataUrl;
        }
      }).catch(function () { });
    };

    window.bukaZoomFotoGaleri = function (idFoto) {
      const list = (STATE.cache.galeri && STATE.cache.galeri.foto) || [];
      const item = list.find(function (x) { return String(x.id) === String(idFoto); });
      if (!item) return;
      const katItem = String(item.kategori || 'Kegiatan Warga').trim();
      const satuKategori = list.filter(function (x) {
        return String(x.kategori || 'Kegiatan Warga').trim() === katItem;
      }).map(function (x) {
        const dom = document.getElementById('galeri-img-' + x.id);
        return {
          id: x.id,
          src: (dom && dom.src) ? dom.src : x.fotoSrc,
          judul: x.judul || katItem,
          subjudul: katItem + (x.tanggal ? (' • ' + x.tanggal) : '') + (x.keterangan ? (' — ' + x.keterangan) : '')
        };
      });
      const idxAwal = Math.max(0, satuKategori.findIndex(function (s) { return String(s.id) === String(idFoto); }));
      bukaZoomGambar(satuKategori[idxAwal].src, satuKategori[idxAwal].judul, satuKategori, idxAwal);
    };

    window.bukaModalUnggahFoto = function (idEdit, defaultKategori) {
      const list = (STATE.cache.galeri && STATE.cache.galeri.foto) || [];
      const existing = idEdit ? list.find(function (x) { return String(x.id) === String(idEdit); }) : null;
      galeriUploadBuffer = [];
      const hariIni = new Date().toISOString().substring(0, 10);
      const semuaKat = daftarKategoriUnikGaleri(list);
      const katTerpilih = existing ? existing.kategori : (defaultKategori || semuaKat[0]);

      const katOpts = semuaKat.map(function (k) {
        const sel = (katTerpilih === k) ? ' selected' : '';
        return '<option value="' + esc(k) + '"' + sel + '>' + esc(k) + '</option>';
      }).join('') + '<option value="__BARU__">+ Buat Kategori / Bingkai Acara Baru...</option>';

      const html =
        '<form onsubmit="submitGaleriFoto(event)">' +
        '<input type="hidden" id="galeri-id" value="' + esc(existing ? existing.id : '') + '">' +
        (!existing
          ? '<div class="notice notice-green" style="font-size:12.5px;">Photo dengan <strong>Kategori yang sama</strong> otomatis berkumpul dalam <strong>1 bingkai kategori</strong>. Anda bisa memilih banyak photo sekaligus.</div>'
          : '') +
        '<div class="form-row">' +
        '<div class="form-group"><label>Bingkai Kategori Acara *</label><select id="galeri-form-kat" onchange="cekInputKategoriBaruGaleri(this)">' + katOpts + '</select></div>' +
        '<div class="form-group"><label>Tanggal Kegiatan *</label><input type="date" id="galeri-tanggal" required value="' + esc(existing ? existing.tanggal : hariIni) + '"></div>' +
        '</div>' +
        '<div class="form-group hidden" id="wrap-galeri-kat-baru"><label>Nama Kategori / Acara Baru *</label>' +
        '<input type="text" id="galeri-kat-baru" placeholder="Misal: Acara 17 Agustus 2027"></div>' +
        '<div class="form-group"><label>Judul Kegiatan *</label>' +
        '<input type="text" id="galeri-judul" required placeholder="Misal: Lomba &amp; Malam Kebersamaan RT 04" value="' + esc(existing ? existing.judul : '') + '"></div>' +
        (!existing
          ? ('<div class="form-group">' +
            '<label>Ambil Langsung dengan Kamera HP (Otomatis Upload)</label>' +
            '<input type="file" id="galeri-modal-kamera" accept="image/*" capture="environment" style="display:none" onchange="prosesKameraDariModalLangsungUpload(this)">' +
            '<button type="button" class="btn btn-block btn-camera-rose" onclick="jepretKameraDariModal()">' + ICONS.photo + '<span>Buka Kamera &amp; Langsung Upload Photo</span></button>' +
            '</div>')
          : '') +
        '<div class="form-group">' +
        '<label>' + (existing ? 'Ganti Photo (Opsional)' : 'Atau Pilih Photo dari Galeri HP / Laptop (Bisa banyak sekaligus)') + '</label>' +
        '<input type="file" id="galeri-file-input" accept="image/*" ' + (existing ? '' : 'multiple ') + 'onchange="siapkanPreviewUnggahGaleri(this)">' +
        '<div id="galeri-upload-info" style="font-size:12px;color:var(--abu-muted);margin-top:4px;"></div>' +
        '<div id="galeri-preview-box" class="galeri-preview-strip"></div>' +
        '</div>' +
        '<div class="form-group"><label>Atau Tautan Foto Google Drive (Opsional)</label>' +
        '<input type="text" id="galeri-url-manual" placeholder="https://drive.google.com/file/d/..." value=""></div>' +
        '<div class="form-group"><label>Keterangan Singkat (Opsional)</label>' +
        '<textarea id="galeri-ket" rows="2" placeholder="Misal: Lokasi di Lorong E1-E2 bersama seluruh warga RT 04">' + esc(existing ? existing.keterangan : '') + '</textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-simpan-galeri">' + (existing ? 'Simpan Perubahan' : 'Unggah &amp; Simpan Photo') + '</button>' +
        '</form>';

      bukaModal(existing ? 'Ubah Data Photo Kegiatan' : 'Unggah Photo Kegiatan RT/RW', html);
    };

    window.cekInputKategoriBaruGaleri = function (selEl) {
      const wrap = document.getElementById('wrap-galeri-kat-baru');
      const inp = document.getElementById('galeri-kat-baru');
      if (!wrap || !inp) return;
      if (selEl.value === '__BARU__') {
        wrap.classList.remove('hidden');
        inp.required = true;
        inp.focus();
      } else {
        wrap.classList.add('hidden');
        inp.required = false;
      }
    };

    window.siapkanPreviewUnggahGaleri = function (inputEl) {
      const files = Array.from((inputEl && inputEl.files) || []);
      const infoEl = document.getElementById('galeri-upload-info');
      const boxEl = document.getElementById('galeri-preview-box');
      galeriUploadBuffer = [];
      if (boxEl) boxEl.innerHTML = '';
      if (!files.length) {
        if (infoEl) infoEl.textContent = '';
        return;
      }
      if (files.length > 12) {
        toast('Maksimal 12 foto dalam satu kali unggah.', 'error');
      }
      const dipilih = files.slice(0, 12);
      if (infoEl) infoEl.textContent = 'Memproses & mengompres ' + dipilih.length + ' foto...';

      Promise.all(dipilih.map(function (f) { return kompresGambarKeDataUrl(f, 1150, 0.8); }))
        .then(function (hasil) {
          galeriUploadBuffer = hasil;
          if (infoEl) infoEl.textContent = hasil.length + ' foto siap diunggah.';
          if (boxEl) {
            boxEl.innerHTML = hasil.map(function (h) {
              return '<div class="galeri-preview-item"><img src="' + h.base64 + '" alt="Preview"></div>';
            }).join('');
          }
        })
        .catch(function (err) {
          if (infoEl) infoEl.textContent = '';
          toast(err.message, 'error');
        });
    };

    window.submitGaleriFoto = function (e) {
      e.preventDefault();
      const id = document.getElementById('galeri-id').value;
      const judul = document.getElementById('galeri-judul').value;
      const selKat = document.getElementById('galeri-form-kat').value;
      const katBaruEl = document.getElementById('galeri-kat-baru');
      const kategori = selKat === '__BARU__' ? String(katBaruEl ? katBaruEl.value : '').trim() : selKat;
      if (!kategori) {
        toast('Nama kategori acara wajib diisi.', 'error');
        return;
      }
      const tanggal = document.getElementById('galeri-tanggal').value;
      const keterangan = document.getElementById('galeri-ket').value;
      const fotoUrl = document.getElementById('galeri-url-manual').value.trim();

      if (!id && galeriUploadBuffer.length === 0 && !fotoUrl) {
        toast('Pilih minimal 1 foto dari HP/Laptop atau isi tautan foto.', 'error');
        return;
      }

      const btn = document.getElementById('btn-simpan-galeri');
      btn.disabled = true;
      btn.textContent = id ? 'Menyimpan...' : ('Mengunggah ' + Math.max(1, galeriUploadBuffer.length) + ' foto...');

      const payload = {
        id: id,
        judul: judul,
        kategori: kategori,
        tanggal: tanggal,
        keterangan: keterangan,
        fotoUrl: fotoUrl
      };
      if (id) {
        if (galeriUploadBuffer[0]) {
          payload.fotoBase64 = galeriUploadBuffer[0].base64;
          payload.namaFile = galeriUploadBuffer[0].namaFile;
          payload.mimeType = galeriUploadBuffer[0].mimeType;
        }
      } else {
        payload.daftarFoto = galeriUploadBuffer;
      }

      api('galeri.simpan', payload).then(function (res) {
        tutupModal();
        toast(id ? 'Data photo kegiatan diperbarui.' : (res.disimpan + ' photo kegiatan berhasil diunggah.'));
        muatGaleriFoto();
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = id ? 'Simpan Perubahan' : 'Unggah & Simpan Photo';
        toast(err.message, 'error');
      });
    };

    window.hapusFotoKegiatan = function (idFoto, judul) {
      if (!confirm('Hapus photo kegiatan "' + judul + '"?')) return;
      api('galeri.hapus', { id: idFoto }).then(function () {
        toast('Photo kegiatan dihapus.');
        muatGaleriFoto();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 1 — DASHBOARD
    // ============================================================
    function muatDashboard() {
      document.getElementById('page-title').textContent = 'Dashboard';
      document.getElementById('page-subtitle').textContent = 'Ringkasan data warga, kas, iuran, dan agenda';
      document.getElementById('topbar-actions').innerHTML =
        '<button class="btn btn-secondary btn-sm" onclick="bukaHalaman(\'dashboard\')">Muat Ulang</button>' +
        (adalahModePublik() ? '<button class="btn btn-primary btn-sm" onclick="bukaModalLogin()">Masuk Admin / Pengurus</button>' : '');

      api('dashboard.ringkasan', {}).then(function (d) {
        const r = d.ringkasan;
        const maxKas = Math.max(1, ...d.grafikKas.map(function (g) { return Math.max(g.pemasukan, g.pengeluaran); }));
        const totalIuran = Math.max(1, r.iuranLunas + r.iuranSebagian + r.iuranBelumBayar + r.iuranMenunggak);
        const persenLunas = Math.round((r.iuranLunas / totalIuran) * 100);

        const grafikKasHtml = d.grafikKas.map(function (g) {
          const hIn = Math.max(2, Math.round((g.pemasukan / maxKas) * 120));
          const hOut = Math.max(2, Math.round((g.pengeluaran / maxKas) * 120));
          return '<div class="chart-col">' +
            '<div class="chart-pair">' +
            '<div class="bar-in" style="height:' + hIn + 'px" title="Masuk: ' + rupiah(g.pemasukan) + '"></div>' +
            '<div class="bar-out" style="height:' + hOut + 'px" title="Keluar: ' + rupiah(g.pengeluaran) + '"></div>' +
            '</div>' +
            '<div class="chart-lbl">' + esc(g.label) + '</div></div>';
        }).join('');

        const agendaHtml = d.agendaTerdekat.length
          ? d.agendaTerdekat.map(function (a) {
            return '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;">' +
              '<div style="font-weight:600;">' + esc(a.judul) + ' ' + badgeStatus(a.kategori) + '</div>' +
              '<div style="font-size:12px;color:#6b7280;">' + esc(a.tanggal) + ' ' + esc(a.waktuMulai || '') + ' WIB &bull; ' + esc(a.lokasi || '-') + '</div>' +
              '</div>';
          }).join('')
          : '<div style="color:#6b7280;font-size:13px;">Belum ada agenda terdekat.</div>';

        const bolehSetorRw = !adalahModePublik() && STATE.user.peran !== 'Warga';
        const klikKasAtauRw = bolehSetorRw ? ' clickable" onclick="bukaHalaman(\'setorrw\')"' : ' clickable" onclick="bukaHalaman(\'kas\')"';
        const klikSetorRwSaja = bolehSetorRw ? ' clickable" onclick="bukaHalaman(\'setorrw\')"' : '"';

        const html =
          '<div class="kpi-row-single">' +
          '<div class="kpi-card kpi-blue' + klikKasAtauRw + '>' +
          '<div class="kpi-head"><span>Saldo kas</span><span class="kpi-pill">' + esc(d.periode.slice(5)) + '</span></div>' +
          '<div class="kpi-body">' +
          '<div class="kpi-meta">(Iuran ' + rupiah(r.iuranKeamanan || 0) + ' + Lama ' + rupiah(r.kasUangLama || 0) + ')<br>&minus; (RW + Honor ' + rupiah((r.setorRw || 0) + (r.honorPenagih || 0)) + ')</div>' +
          '<div class="kpi-value">' + rupiah(r.saldoKas) + '</div>' +
          '</div>' +
          '</div>' +
          '<div class="kpi-card kpi-amber clickable" onclick="bukaIuranDenganFilter(\'Menunggak\')">' +
          '<div class="kpi-head"><span>Tunggakan iuran</span>' + (r.iuranMenunggak > 0 ? '<span class="kpi-pill">' + r.iuranMenunggak + '</span>' : '') + '</div>' +
          '<div class="kpi-body">' +
          '<div class="kpi-meta">Lunas ' + r.iuranLunas + ' &bull; Sebagian ' + r.iuranSebagian + '</div>' +
          '<div class="kpi-value">' + rupiah(r.totalTunggakanNominal) + '</div>' +
          '</div>' +
          '</div>' +
          '<div class="kpi-card kpi-green clickable" onclick="bukaHalaman(\'warga\')">' +
          '<div class="kpi-head"><span>Rumah aktif</span><span class="kpi-pill">' + r.jumlahKk + '</span></div>' +
          '<div class="kpi-body">' +
          '<div class="kpi-meta">Dari ' + (r.targetTotalRumah || 97) + ' rumah</div>' +
          '<div class="kpi-value">' + r.jumlahKk + ' / ' + (r.targetTotalRumah || 97) + '</div>' +
          '</div>' +
          '</div>' +
          '<div class="kpi-card kpi-blue clickable" onclick="bukaHalaman(\'warga\')">' +
          '<div class="kpi-head"><span>Data warga aktif</span><span class="kpi-pill">' + r.jumlahKk + '</span></div>' +
          '<div class="kpi-body">' +
          '<div class="kpi-meta">L ' + r.jumlahLaki + ' &bull; P ' + r.jumlahPerempuan + ' &bull; Lansia ' + r.jumlahLansia + '<br>Masuk +' + r.wargaMasuk + ' / Pindah -' + r.wargaPindah + '</div>' +
          '<div class="kpi-value">' + r.jumlahWarga + ' Warga</div>' +
          '</div>' +
          '</div>' +
          '<div class="kpi-card kpi-green clickable" onclick="bukaHalaman(\'kas\')">' +
          '<div class="kpi-head"><span>Arus kas bulan ini</span></div>' +
          '<div class="kpi-body">' +
          '<div class="kpi-meta">Masuk ' + rupiah(r.pemasukanBulanIni) + '<br>Keluar ' + rupiah(r.pengeluaranBulanIni) + '</div>' +
          '<div class="kpi-value">' + rupiah(r.pemasukanBulanIni - r.pengeluaranBulanIni) + '</div>' +
          '</div>' +
          '</div>' +
          (adalahModePublik() ? '' : (
            '<div class="kpi-card kpi-blue clickable" onclick="bukaIuranTab(\'pembayaran\')">' +
            '<div class="kpi-head"><span>Konfirmasi pembayaran</span>' + (r.pembayaranMenunggu > 0 ? '<span class="kpi-pill">' + r.pembayaranMenunggu + '</span>' : '') + '</div>' +
            '<div class="kpi-body"><div class="kpi-meta">Menunggu verifikasi Bendahara</div><div class="kpi-value">' + r.pembayaranMenunggu + ' Transaksi</div></div>' +
            '</div>')) +
          '</div>' +
          '<div class="grid-2">' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Grafik Kas 6 Bulan Terakhir</h3></div>' +
          '<div class="chart-bars">' + grafikKasHtml + '</div>' +
          '<div class="chart-legend"><span><span class="dot" style="background:#14532d"></span>Pemasukan</span><span><span class="dot" style="background:#9ca3af"></span>Pengeluaran</span></div></div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Agenda Terdekat</h3><button class="btn btn-secondary btn-sm" onclick="bukaHalaman(\'informasi\')">Lihat Semua</button></div>' +
          agendaHtml +
          '<div style="margin-top:14px;padding-top:10px;border-top:1px solid #e5e7eb;">' +
          '<div style="font-size:12px;color:#4b5563;margin-bottom:4px;">Progres Pelunasan Iuran: <strong>' + persenLunas + '%</strong></div>' +
          '<div style="height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;"><div style="width:' + persenLunas + '%;height:100%;background:#14532d;"></div></div>' +
          '</div></div></div>';

        document.getElementById('main-content').innerHTML = html;
      }).catch(function (err) {
        document.getElementById('main-content').innerHTML = '<div class="card">' + esc(err.message) + '</div>';
      });
    }

    // ============================================================
    // MODUL 2 — DATA WARGA
    // ============================================================
    let wargaTab = 'keluarga';
    function muatWarga(filter) {
      document.getElementById('page-title').textContent = STATE.user.peran === 'Warga' ? 'Data Keluarga Saya' : 'Data Warga & KK';
      document.getElementById('page-subtitle').textContent = 'Pengelolaan data kepala keluarga, anggota, status pindah, dan persetujuan WhatsApp';

      api('warga.daftar', filter || {}).then(function (d) {
        STATE.cache.warga = d;
        STATE.cache.wargaWaktu = (filter && (filter.cari || filter.status)) ? 0 : Date.now();
        let actions = '';
        if (d.bolehEdit) {
          actions =
            '<button class="btn btn-primary btn-sm" onclick="bukaFormKeluarga()">+ Tambah KK</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaFormWarga()">+ Tambah Anggota</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaModalImporExcel()">Impor Excel / Sheets</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="eksporExcelWarga()">Ekspor Excel / Sheets</button>';
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const cariVal = (filter && filter.cari) || '';
        const statusVal = (filter && filter.status) || '';

        if (d.modePublik) {
          document.getElementById('page-title').textContent = 'Data Warga';
          document.getElementById('page-subtitle').textContent = 'Daftar blok, nomor rumah, alamat, dan kepala keluarga';
          const toolbarPublik = '<div class="toolbar"><div class="toolbar-filters">' +
            '<input type="text" id="filter-warga-cari" placeholder="Cari blok / no rumah / nama..." value="' + esc(cariVal) + '">' +
            '<button class="btn btn-secondary btn-sm" onclick="terapkanFilterWarga()">Cari</button>' +
            '</div></div>';
          const kosongPublik = cariVal ? 'Rumah tidak ditemukan.' : 'Belum ada data rumah.';

          const tombolKepala = function (k) {
            if (!k.kepalaKeluarga) return '';
            return '<button type="button" onclick="bukaDetailAnggotaKeluarga(\'' + esc(k.id) + '\')" title="Klik untuk melihat anggota keluarga" style="border:none;background:transparent;padding:0;color:#14532d;font-weight:700;font-size:inherit;cursor:pointer;text-align:left;">' + esc(k.kepalaKeluarga) + '</button>';
          };
          const mobilePublikCards = d.keluarga.map(function (k) {
            return '<div class="m-card"><div class="m-card-title">' + (k.blok ? ('Blok ' + esc(k.blok) + ' • ') : '') + 'No. ' + esc(k.noRumah || '-') +
              (k.kepalaKeluarga ? (' — ' + tombolKepala(k)) : '') + '</div>' +
              '<div class="m-card-sub">' + esc(k.alamat || '-') + ' &bull; RT ' + esc(k.rt) + '/RW ' + esc(k.rw) +
              (k.kepalaKeluarga ? ' &bull; <em>Ketuk nama untuk lihat anggota</em>' : '') + '</div></div>';
          }).join('');

          const tablePublik = '<div class="table-wrap desktop-only"><table><thead><tr>' +
            '<th>Blok</th><th>No Rumah</th><th>Kepala Keluarga</th><th>Alamat</th>' +
            '</tr></thead><tbody>' +
            (d.keluarga.length ? d.keluarga.map(function (k) {
              return '<tr>' +
                '<td><strong>' + esc(k.blok || '-') + '</strong></td>' +
                '<td><strong>' + esc(k.noRumah || '-') + '</strong></td>' +
                '<td>' + (tombolKepala(k) || '-') + '</td>' +
                '<td>' + esc(k.alamat || '-') + '<br><span style="font-size:11.5px;color:#6b7280">RT ' + esc(k.rt) + '/RW ' + esc(k.rw) + '</span></td>' +
                '</tr>';
            }).join('') : '<tr><td colspan="4" style="text-align:center;color:#6b7280">' + kosongPublik + '</td></tr>') +
            '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobilePublikCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">' + kosongPublik + '</div>') + '</div>';

          document.getElementById('main-content').innerHTML = '<div class="card">' + toolbarPublik + tablePublik + '</div>';
          return;
        }

        let bannerWa = '';
        if (STATE.user.peran === 'Warga' && d.keluarga.length > 0) {
          const kkSaya = d.keluarga[0];
          bannerWa = '<div class="notice notice-green" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '<span>Status persetujuan pengingat WhatsApp keluarga Anda: <strong>' + (kkSaya.setujuWhatsApp ? 'Disetujui' : 'Belum Disetujui') + '</strong></span>' +
            '<button class="btn btn-primary btn-sm" onclick="ubahPersetujuanWa(' + (!kkSaya.setujuWhatsApp) + ')">' + (kkSaya.setujuWhatsApp ? 'Batalkan Persetujuan WA' : 'Setujui Pengingat WA') + '</button>' +
            '</div>';
        }

        const tabHtml = '<div class="tabs">' +
          '<button class="tab-btn ' + (wargaTab === 'keluarga' ? 'active' : '') + '" onclick="gantiTabWarga(\'keluarga\')">Kepala Keluarga (' + d.keluarga.length + ')</button>' +
          '<button class="tab-btn ' + (wargaTab === 'warga' ? 'active' : '') + '" onclick="gantiTabWarga(\'warga\')">Anggota Warga (' + d.warga.length + ')</button>' +
          '</div>';

        const toolbarHtml = '<div class="toolbar"><div class="toolbar-filters">' +
          '<input type="text" id="filter-warga-cari" placeholder="Cari nama / no rumah..." value="' + esc(cariVal) + '">' +
          '<select id="filter-warga-status">' +
          '<option value="">Semua Status</option>' +
          '<option value="Aktif"' + (statusVal === 'Aktif' ? ' selected' : '') + '>Aktif</option>' +
          '<option value="Rumah Kosong"' + (statusVal === 'Rumah Kosong' ? ' selected' : '') + '>Rumah Kosong</option>' +
          '<option value="Pindah"' + (statusVal === 'Pindah' ? ' selected' : '') + '>Pindah / Arsip</option>' +
          '</select>' +
          '<button class="btn btn-secondary btn-sm" onclick="terapkanFilterWarga()">Cari</button>' +
          '</div></div>';

        const anggotaPerKk = {};
        d.warga.forEach(function (w) {
          if (!anggotaPerKk[w.idKeluarga]) anggotaPerKk[w.idKeluarga] = [];
          anggotaPerKk[w.idKeluarga].push(w);
        });

        function renderKkDanNik(k) {
          const anggota = anggotaPerKk[k.id] || [];
          const listNikHtml = anggota.length
            ? anggota.map(function (a) {
              return '<div style="font-size:11.5px;color:#374151;padding-left:8px;border-left:2px solid #d1d5db;margin-top:4px;">' +
                '<strong>' + esc(a.nama) + '</strong> <span style="color:#6b7280">(' + esc(a.hubunganKeluarga) + ')</span><br>' +
                '<span style="color:#4b5563">NIK: ' + esc(a.nik || '-') + '</span></div>';
            }).join('')
            : '<div style="font-size:11.5px;color:#9ca3af;margin-top:3px;">NIK: -</div>';
          return '<div style="font-weight:600;color:#111827;">KK: ' + esc(k.noKk || '-') + '</div>' + listNikHtml;
        }

        let tableHtml = '';
        if (wargaTab === 'keluarga') {
          const mobileKkCards = d.keluarga.map(function (k) {
            const aksi = d.bolehEdit
              ? ('<div class="m-card-actions">' +
                '<button class="btn btn-secondary btn-sm" onclick="bukaFormKeluarga(\'' + esc(k.id) + '\')">Ubah</button>' +
                '<button class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'\',\'' + esc(k.id) + '\')">+ Anggota</button>' +
                (k.statusAktif === 'Aktif' ? '<button class="btn btn-secondary btn-sm" onclick="arsipkanKk(\'' + esc(k.id) + '\',\'' + esc(k.kepalaKeluarga) + '\')">Pindah</button>' : '') +
                '<button class="btn btn-danger btn-sm" onclick="hapusKk(\'' + esc(k.id) + '\',\'' + esc(k.kepalaKeluarga) + '\')">Hapus</button>' +
                '</div>')
              : '';
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + (k.blok ? ('Blok ' + esc(k.blok) + ' • ') : '') + 'No. ' + esc(k.noRumah || '-') + ' — ' + esc(k.kepalaKeluarga) + (k.perangkatRt ? ' <span class="badge badge-blue" style="font-size:10.5px;">Perangkat RT</span>' : '') + '</div>' +
              '<div class="m-card-sub">' + esc(k.alamat || '-') + ' &bull; RT ' + esc(k.rt) + '/RW ' + esc(k.rw) + (k.perangkatRt ? ' &bull; <strong style="color:#1d4ed8;">Bebas Iuran</strong>' : '') + '</div></div>' +
              badgeStatus(k.statusAktif) +
              '</div>' +
              '<div style="background:#f9fafb;border:1px solid #f1f5f9;border-radius:8px;padding:8px 10px;margin:6px 0;">' + renderKkDanNik(k) + '</div>' +
              '<div class="m-card-sub">' +
              (k.noWa ? ('WA: ' + esc(k.noWa) + ' &bull; ') : '') +
              'Persetujuan WA: <strong>' + (k.setujuWhatsApp ? 'Ya' : 'Tidak') + '</strong>' +
              '</div>' + aksi + '</div>';
          }).join('');

          tableHtml = '<div class="table-wrap desktop-only"><table><thead><tr>' +
            '<th>Blok</th><th>No Rumah</th><th>Kepala Keluarga</th><th>No KK &amp; No NIK</th><th>Alamat</th><th>No WA</th><th>Persetujuan WA</th><th>Status</th>' +
            (d.bolehEdit ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' +
            (d.keluarga.length ? d.keluarga.map(function (k) {
              return '<tr>' +
                '<td><strong>' + esc(k.blok || '-') + '</strong></td>' +
                '<td><strong>' + esc(k.noRumah || '-') + '</strong></td>' +
                '<td><button type="button" onclick="bukaDetailAnggotaKeluarga(\'' + esc(k.id) + '\')" title="Klik untuk melihat daftar anggota keluarga" style="border:none;background:transparent;padding:0;color:#14532d;font-weight:700;font-size:inherit;text-decoration:none;cursor:pointer;text-align:left;">' + esc(k.kepalaKeluarga) + '</button>' + (k.perangkatRt ? '<br><span class="badge badge-blue" style="margin-top:3px;font-size:10.5px;">Perangkat RT (Free Iuran)</span>' : '') + '</td>' +
                '<td style="min-width:210px">' + renderKkDanNik(k) + '</td>' +
                '<td>' + esc(k.alamat || '-') + '<br><span style="font-size:11.5px;color:#6b7280">RT ' + esc(k.rt) + '/RW ' + esc(k.rw) + '</span></td>' +
                '<td>' + esc(k.noWa || '-') + '</td>' +
                '<td>' + (k.setujuWhatsApp ? '<span class="badge badge-green">Ya</span>' : '<span class="badge badge-gray">Tidak</span>') + '</td>' +
                '<td>' + badgeStatus(k.statusAktif) + '</td>' +
                (d.bolehEdit ? ('<td style="white-space:nowrap">' +
                  '<button class="btn btn-secondary btn-sm" onclick="bukaFormKeluarga(\'' + esc(k.id) + '\')">Ubah</button> ' +
                  '<button class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'\',\'' + esc(k.id) + '\')">+ Anggota</button> ' +
                  (k.statusAktif === 'Aktif' ? '<button class="btn btn-secondary btn-sm" onclick="arsipkanKk(\'' + esc(k.id) + '\',\'' + esc(k.kepalaKeluarga) + '\')">Pindah</button> ' : '') +
                  '<button class="btn btn-danger btn-sm" onclick="hapusKk(\'' + esc(k.id) + '\',\'' + esc(k.kepalaKeluarga) + '\')">Hapus</button>' +
                  '</td>') : '') + '</tr>';
            }).join('') : '<tr><td colspan="9" style="text-align:center;color:#6b7280">Belum ada data keluarga.</td></tr>') +
            '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobileKkCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada data keluarga.</div>') + '</div>';
        } else {
          const mobileWrgCards = d.warga.map(function (w) {
            const aksi = d.bolehEdit
              ? ('<div class="m-card-actions">' +
                '<button class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'' + esc(w.id) + '\')">Ubah</button>' +
                '<button class="btn btn-danger btn-sm" onclick="hapusWargaItem(\'' + esc(w.id) + '\',\'' + esc(w.nama) + '\')">Hapus</button>' +
                '</div>')
              : '';
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc(w.nama) + '</div>' +
              '<div class="m-card-sub">' + esc(w.hubunganKeluarga) + ' &bull; ' + esc(w.jenisKelamin) + (w.usia !== null ? (' &bull; ' + w.usia + ' th') : '') + '</div></div>' +
              badgeStatus(w.statusAktif) +
              '</div>' +
              '<div class="m-card-sub">KK: ' + esc(w.idKeluarga) + (w.nik ? (' &bull; NIK: ' + esc(w.nik)) : '') + (w.noWa ? (' &bull; WA: ' + esc(w.noWa)) : '') + '</div>' +
              aksi + '</div>';
          }).join('');

          tableHtml = '<div class="table-wrap desktop-only"><table><thead><tr>' +
            '<th>Nama</th><th>JK</th><th>Usia</th><th>Hubungan</th><th>NIK</th><th>No WA</th><th>Status</th>' +
            (d.bolehEdit ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' +
            (d.warga.length ? d.warga.map(function (w) {
              return '<tr>' +
                '<td><strong>' + esc(w.nama) + '</strong><br><span style="font-size:11.5px;color:#6b7280">ID KK: ' + esc(w.idKeluarga) + '</span></td>' +
                '<td>' + esc(w.jenisKelamin) + '</td>' +
                '<td>' + (w.usia !== null ? (w.usia + ' th') : '-') + '</td>' +
                '<td>' + esc(w.hubunganKeluarga) + '</td>' +
                '<td>' + esc(w.nik || '-') + '</td>' +
                '<td>' + esc(w.noWa || '-') + '</td>' +
                '<td>' + badgeStatus(w.statusAktif) + '</td>' +
                (d.bolehEdit ? ('<td style="white-space:nowrap">' +
                  '<button class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'' + esc(w.id) + '\')">Ubah</button> ' +
                  '<button class="btn btn-danger btn-sm" onclick="hapusWargaItem(\'' + esc(w.id) + '\',\'' + esc(w.nama) + '\')">Hapus</button>' +
                  '</td>') : '') + '</tr>';
            }).join('') : '<tr><td colspan="8" style="text-align:center;color:#6b7280">Belum ada data warga.</td></tr>') +
            '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobileWrgCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada data warga.</div>') + '</div>';
        }

        const kkAktif = d.keluarga.filter(function (k) { return k.statusAktif === 'Aktif'; }).length;
        const kkPindah = d.keluarga.filter(function (k) { return k.statusAktif === 'Pindah'; }).length;
        const kkSetujuWa = d.keluarga.filter(function (k) { return k.statusAktif === 'Aktif' && k.setujuWhatsApp; }).length;
        const wrgAktif = d.warga.filter(function (w) { return w.statusAktif === 'Aktif'; });
        const jmlL = wrgAktif.filter(function (w) { return w.jenisKelamin === 'L'; }).length;
        const jmlP = wrgAktif.filter(function (w) { return w.jenisKelamin === 'P'; }).length;
        const jmlLansia = wrgAktif.filter(function (w) { return w.usia !== null && w.usia >= 60; }).length;

        const kpiWarga = '<div class="grid-4">' +
          '<div class="kpi-card kpi-blue clickable" onclick="pilihFilterWargaCepat(\'keluarga\',\'Aktif\')"><div class="kpi-head"><span>Kepala keluarga</span><span class="kpi-pill">' + d.keluarga.length + '</span></div><div class="kpi-body"><div class="kpi-meta">Status aktif</div><div class="kpi-value">' + kkAktif + ' KK</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="pilihFilterWargaCepat(\'warga\',\'Aktif\')"><div class="kpi-head"><span>Warga aktif</span></div><div class="kpi-body"><div class="kpi-meta">L ' + jmlL + ' &bull; P ' + jmlP + ' &bull; Lansia ' + jmlLansia + '</div><div class="kpi-value">' + wrgAktif.length + ' Orang</div></div></div>' +
          '<div class="kpi-card kpi-amber clickable" onclick="pilihFilterWargaCepat(\'keluarga\',\'\')"><div class="kpi-head"><span>Persetujuan WhatsApp</span></div><div class="kpi-body"><div class="kpi-meta">KK aktif yang menyetujui</div><div class="kpi-value">' + kkSetujuWa + ' KK</div></div></div>' +
          '<div class="kpi-card kpi-red clickable" onclick="pilihFilterWargaCepat(\'keluarga\',\'Pindah\')"><div class="kpi-head"><span>Warga pindah</span>' + (kkPindah > 0 ? '<span class="kpi-pill">' + kkPindah + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Tercatat di arsip</div><div class="kpi-value">' + kkPindah + ' KK</div></div></div>' +
          '</div>';

        document.getElementById('main-content').innerHTML = kpiWarga + bannerWa + '<div class="card">' + tabHtml + toolbarHtml + tableHtml + '</div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.gantiTabWarga = function (tab) { wargaTab = tab; terapkanFilterWarga(); };

    function tampilkanModalDaftarKeluarga(daftarKk) {
      const d = STATE.cache.warga || {};
      if (!daftarKk || !daftarKk.length) return;

      // Pengunjung: anggota keluarga baru dimuat untuk rumah yang diklik
      const perluMuat = d.modePublik ? daftarKk.filter(function (k) { return k.kepalaKeluarga && !(k.anggotaDimuat && Date.now() - k.anggotaDimuat < UMUR_DATA_WARGA_MS); }) : [];
      if (perluMuat.length) {
        bukaModal('Anggota Keluarga', '<div class="notice" id="muat-penghuni">Memuat anggota keluarga...</div>', { kompak: true });
        const penanda = document.getElementById('muat-penghuni');
        const masihTerbuka = function () {
          return penanda.isConnected && !document.getElementById('modal-backdrop').classList.contains('hidden');
        };
        Promise.all(perluMuat.map(function (k) {
          return api('warga.penghuniRumah', { idKeluarga: k.id }).then(function (anggota) {
            k.anggota = anggota;
            k.anggotaDimuat = Date.now();
          });
        })).then(function () {
          if (masihTerbuka()) tampilkanModalDaftarKeluarga(daftarKk);
        }).catch(function (err) {
          if (masihTerbuka()) tutupModal();
          toast(err.message || 'Gagal memuat anggota keluarga.', 'error');
        });
        return;
      }

      let totalAnggota = 0;
      const htmlBlokList = daftarKk.map(function (kk, idxKk) {
        const kosong = kk.statusAktif === 'Rumah Kosong';
        const labelRumah = (kk.blok ? ('Blok ' + kk.blok + ' • ') : '') + 'No. ' + (kk.noRumah || '-');
        const namaKkTampil = kosong ? 'Rumah Kosong' : (kk.kepalaKeluarga || '-');
        const anggotaRaw = kosong
          ? []
          : (d.modePublik
            ? (kk.anggota || [])
            : (d.warga || []).filter(function (w) { return String(w.idKeluarga) === String(kk.id); }));
        const bobotHubungan = function (hub) {
          const h = String(hub || '').toLowerCase();
          if (h.indexOf('kepala keluarga') > -1) return 1;
          if (h.indexOf('istri') > -1 || h.indexOf('suami') > -1) return 2;
          if (h.indexOf('anak') > -1) return 3;
          return 4;
        };
        const anggota = anggotaRaw.slice().sort(function (a, b) {
          return bobotHubungan(a.hubunganKeluarga) - bobotHubungan(b.hubunganKeluarga);
        });
        totalAnggota += anggota.length;

        const headerInfo =
          '<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:8px 10px;margin-bottom:8px;' + (idxKk > 0 ? 'margin-top:10px;' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<div style="font-weight:700;font-size:13px;color:#111827;line-height:1.3;">' + esc(labelRumah) + (d.modePublik && !kk.kepalaKeluarga ? '' : (' — ' + esc(namaKkTampil))) + '</div>' +
          (kosong
            ? '<span class="badge badge-yellow" style="font-size:10.5px;padding:2px 7px;">Rumah Kosong</span>'
            : (kk.perangkatRt ? '<span class="badge badge-blue" style="font-size:10.5px;padding:2px 7px;">Perangkat RT</span>' : '')) +
          '</div>' +
          '<div style="font-size:11.5px;color:#4b5563;margin-top:2px;">' + esc(kk.alamat || 'Rindang Garden') + (kk.rt || kk.rw ? (' &bull; RT ' + esc(Number(kk.rt || 4)) + '/RW ' + esc(kk.rw || 23)) : '') + '</div>' +
          (!d.modePublik && !kosong && kk.noKk ? ('<div style="font-size:11.5px;color:#14532d;margin-top:3px;font-weight:600;">No KK: ' + esc(kk.noKk) + '</div>') : '') +
          '</div>';

        const listHtml = kosong
          ? '<div style="color:#6b7280;font-size:12px;padding:7px 9px;background:#fffbeb;border:1px solid #fde68a;border-radius:7px;">Rumah ini berstatus <strong>Rumah Kosong</strong> (belum berpenghuni).</div>'
          : (anggota.length
            ? anggota.map(function (a, i) {
              return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 9px;border:1px solid #e5e7eb;border-radius:7px;margin-bottom:5px;background:#fff;">' +
                '<div style="min-width:0;">' +
                '<div style="font-weight:600;font-size:12.5px;color:#111827;line-height:1.3;">' + (i + 1) + '. ' + esc(a.nama) + '</div>' +
                (!d.modePublik
                  ? ('<div style="font-size:11px;color:#4b5563;margin-top:1px;">NIK: ' + esc(a.nik || '-') +
                    (a.jenisKelamin ? (' &bull; ' + esc(a.jenisKelamin)) : '') +
                    (a.usia !== null && a.usia !== undefined ? (' &bull; ' + a.usia + ' th') : '') +
                    (a.noWa ? (' &bull; WA: ' + esc(a.noWa)) : '') + '</div>')
                  : '') +
                '</div>' +
                '<span class="badge badge-green" style="font-size:10.5px;padding:2px 7px;flex-shrink:0;">' + esc(a.hubunganKeluarga || 'Anggota') + '</span>' +
                '</div>';
            }).join('')
            : '<div style="color:#6b7280;font-size:12px;padding:6px 0;">Belum ada daftar anggota keluarga tercatat.</div>');

        return headerInfo + listHtml;
      }).join('');

      const tombolTutup = '<button type="button" class="btn btn-secondary btn-sm" style="width:100%;margin-top:8px;justify-content:center;" onclick="tutupModal()">Tutup</button>';

      const judulModal = (d.modePublik && !totalAnggota) ? 'Informasi Rumah' : (daftarKk.length === 1 && daftarKk[0].statusAktif === 'Rumah Kosong')
        ? 'Informasi Rumah (Rumah Kosong)'
        : ('Anggota Keluarga (' + totalAnggota + ' Orang)');

      bukaModal(judulModal, htmlBlokList + tombolTutup, { kompak: true });
    }

    window.bukaDetailAnggotaKeluarga = function (idKk) {
      const tampilkan = function () {
        const kk = ((STATE.cache.warga || {}).keluarga || []).find(function (k) { return String(k.id) === String(idKk); });
        if (kk) tampilkanModalDaftarKeluarga([kk]);
      };
      // Pengunjung memuat anggota per rumah saat diklik; pengurus memakai data di memori, jadi segarkan bila sudah lama
      if (!STATE.cache.warga || STATE.cache.warga.modePublik || dataWargaMasihBaru()) { tampilkan(); return; }
      bukaModal('Anggota Keluarga', '<div class="notice" id="muat-penghuni">Memuat data terbaru...</div>', { kompak: true });
      const penanda = document.getElementById('muat-penghuni');
      const lanjut = function () {
        if (penanda.isConnected && !document.getElementById('modal-backdrop').classList.contains('hidden')) tampilkan();
      };
      pastikanDataWargaDenah().then(lanjut).catch(function (err) {
        toast('Data terbaru gagal dimuat, yang tampil data sebelumnya: ' + (err.message || ''), 'error');
        lanjut();
      });
    };
    window.pilihFilterWargaCepat = function (tab, status) {
      wargaTab = tab;
      muatWarga({ cari: '', status: status || '' });
    };
    window.terapkanFilterWarga = function () {
      const cari = document.getElementById('filter-warga-cari') ? document.getElementById('filter-warga-cari').value : '';
      const status = document.getElementById('filter-warga-status') ? document.getElementById('filter-warga-status').value : '';
      muatWarga({ cari: cari, status: status });
    };

    window.bukaFormKeluarga = function (id) {
      const existing = id ? (STATE.cache.warga.keluarga || []).find(function (k) { return k.id === id; }) : null;
      const anggotaKk = existing
        ? (STATE.cache.warga.warga || []).filter(function (w) { return String(w.idKeluarga) === String(existing.id); })
        : [];

      const bagianAnggotaHtml = existing
        ? ('<div style="margin-top:18px;padding-top:14px;border-top:1px solid #e5e7eb;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;">' +
          '<strong style="font-size:14px;color:#14532d;">Anggota Keluarga &amp; No NIK (' + anggotaKk.length + ')</strong>' +
          '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'\',\'' + esc(existing.id) + '\')">+ Tambah Anggota</button>' +
          '</div>' +
          (anggotaKk.length
            ? anggotaKk.map(function (a) {
              return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:6px;background:#f9fafb;">' +
                '<div style="min-width:0;">' +
                '<div style="font-weight:600;font-size:13px;">' + esc(a.nama) + ' <span style="font-weight:400;color:#6b7280">(' + esc(a.hubunganKeluarga) + ' &bull; ' + esc(a.jenisKelamin) + ')</span></div>' +
                '<div style="font-size:12px;color:#4b5563;">NIK: ' + esc(a.nik || '-') + (a.noWa ? (' &bull; WA: ' + esc(a.noWa)) : '') + '</div>' +
                '</div>' +
                '<div style="white-space:nowrap;display:flex;gap:4px;">' +
                '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaFormWarga(\'' + esc(a.id) + '\')">Ubah</button>' +
                '<button type="button" class="btn btn-danger btn-sm" onclick="hapusWargaItem(\'' + esc(a.id) + '\',\'' + esc(a.nama) + '\')">Hapus</button>' +
                '</div>' +
                '</div>';
            }).join('')
            : '<div style="font-size:12.5px;color:#6b7280;">Belum ada anggota keluarga tercatat.</div>') +
          '</div>')
        : '';

      const html = '<form onsubmit="submitKeluarga(event)">' +
        '<input type="hidden" id="kk-id" value="' + esc(existing ? existing.id : '') + '">' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Blok</label><input type="text" id="kk-blok" placeholder="Mis. E1" value="' + esc(existing ? existing.blok : '') + '"></div>' +
        '<div class="form-group"><label>Nomor Rumah</label><input type="text" id="kk-norumah" placeholder="Mis. 01" value="' + esc(existing ? existing.noRumah : '') + '"></div>' +
        '</div>' +
        '<div class="form-group"><label>Nama Kepala Keluarga *</label><input type="text" id="kk-nama" required value="' + esc(existing ? existing.kepalaKeluarga : '') + '"></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>No KK (Opsional)</label><input type="text" id="kk-nokk" value="' + esc(existing ? existing.noKk : '') + '"></div>' +
        (!existing ? '<div class="form-group"><label>No NIK Kepala Keluarga (Opsional)</label><input type="text" id="kk-nik-kepala" placeholder="16 digit NIK"></div>' : '<div class="form-group"><label>Nomor WhatsApp</label><input type="text" id="kk-wa" placeholder="0812..." value="' + esc(existing.noWa || '') + '"></div>') +
        '</div>' +
        '<div class="form-group"><label>Alamat</label><input type="text" id="kk-alamat" value="' + esc(existing ? existing.alamat : '') + '"></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>RT</label><input type="text" id="kk-rt" value="' + esc(existing ? existing.rt : (STATE.user.rt || STATE.identitas.kodeRt || '04')) + '"></div>' +
        '<div class="form-group"><label>RW</label><input type="text" id="kk-rw" value="' + esc(existing ? existing.rw : (STATE.user.rw || STATE.identitas.kodeRw || '23')) + '"></div>' +
        '</div>' +
        (!existing ? '<div class="form-group"><label>Nomor WhatsApp</label><input type="text" id="kk-wa" placeholder="0812..." value=""></div>' : '') +
        '<div class="form-row">' +
        '<div class="form-group"><label>Status</label><select id="kk-status"><option value="Aktif"' + (!existing || existing.statusAktif === 'Aktif' ? ' selected' : '') + '>Aktif</option><option value="Rumah Kosong"' + (existing && existing.statusAktif === 'Rumah Kosong' ? ' selected' : '') + '>Rumah Kosong</option><option value="Pindah"' + (existing && existing.statusAktif === 'Pindah' ? ' selected' : '') + '>Pindah</option></select></div>' +
        '<div class="form-group"><label>Persetujuan Terima WhatsApp</label><select id="kk-setuju-wa"><option value="true"' + (existing && existing.setujuWhatsApp ? ' selected' : '') + '>Ya, Setuju</option><option value="false"' + (!existing || !existing.setujuWhatsApp ? ' selected' : '') + '>Belum / Tidak</option></select></div>' +
        '</div>' +
        '<div class="form-group"><label>Perangkat RT (Bebas / Free Iuran &amp; Keamanan)</label><select id="kk-perangkat"><option value="false"' + (!existing || !existing.perangkatRt ? ' selected' : '') + '>Tidak (Warga Biasa — Kena Tagihan Iuran)</option><option value="true"' + (existing && existing.perangkatRt ? ' selected' : '') + '>Ya, Perangkat RT (Bebas Iuran / Free)</option></select></div>' +
        '<div class="form-group"><label>Catatan</label><input type="text" id="kk-catatan" value="' + esc(existing ? existing.catatan : '') + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Data Keluarga</button></form>' +
        bagianAnggotaHtml;
      bukaModal(existing ? 'Ubah Data Keluarga & Anggota' : 'Tambah Kepala Keluarga', html);
    };

    window.submitKeluarga = function (e) {
      e.preventDefault();
      const nikEl = document.getElementById('kk-nik-kepala');
      api('warga.simpanKeluarga', {
        id: document.getElementById('kk-id').value,
        kepalaKeluarga: document.getElementById('kk-nama').value,
        noRumah: document.getElementById('kk-norumah').value,
        blok: document.getElementById('kk-blok').value,
        alamat: document.getElementById('kk-alamat').value,
        rt: document.getElementById('kk-rt').value,
        rw: document.getElementById('kk-rw').value,
        noWa: document.getElementById('kk-wa').value,
        noKk: document.getElementById('kk-nokk').value,
        nikKepala: nikEl ? nikEl.value : '',
        statusAktif: document.getElementById('kk-status').value,
        setujuWhatsApp: document.getElementById('kk-setuju-wa').value === 'true',
        perangkatRt: document.getElementById('kk-perangkat').value === 'true',
        catatan: document.getElementById('kk-catatan').value
      }).then(function () {
        tutupModal();
        toast('Data keluarga berhasil disimpan.');
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.bukaFormWarga = function (id, defaultIdKeluarga) {
      const kkList = (STATE.cache.warga && STATE.cache.warga.keluarga) || [];
      const existing = id ? (STATE.cache.warga.warga || []).find(function (w) { return w.id === id; }) : null;
      const targetKk = existing ? existing.idKeluarga : (defaultIdKeluarga || '');
      // Nilai lama yang tidak ada di pilihan (mis. "-") tetap ditampilkan agar tidak berubah diam-diam saat disimpan
      const hubLama = existing ? String(existing.hubunganKeluarga || '') : '';
      const daftarHub = ['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Orang Tua', 'Famili Lain', 'Kost'];
      if (hubLama && daftarHub.indexOf(hubLama) === -1) daftarHub.push(hubLama);
      const lahirTakDikenal = existing && existing.tanggalLahir && !/^\d{4}-\d{2}-\d{2}$/.test(existing.tanggalLahir) ? String(existing.tanggalLahir) : '';
      const kkOptions = kkList.map(function (k) {
        return '<option value="' + esc(k.id) + '"' + (targetKk === k.id ? ' selected' : '') + '>' + esc((k.noRumah || '-') + (k.blok ? (' Blok ' + k.blok) : '') + ' — ' + k.kepalaKeluarga) + '</option>';
      }).join('');
      const html = '<form onsubmit="submitWarga(event)">' +
        '<input type="hidden" id="wrg-id" value="' + esc(existing ? existing.id : '') + '">' +
        '<div class="form-group"><label>Keluarga (KK) *</label><select id="wrg-kk" required>' + kkOptions + '</select></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Nama Lengkap *</label><input type="text" id="wrg-nama" required value="' + esc(existing ? existing.nama : '') + '"></div>' +
        '<div class="form-group"><label>NIK (Opsional)</label><input type="text" id="wrg-nik" value="' + esc(existing ? existing.nik : '') + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Jenis Kelamin</label><select id="wrg-jk"><option value="L"' + (!existing || existing.jenisKelamin === 'L' ? ' selected' : '') + '>Laki-laki</option><option value="P"' + (existing && existing.jenisKelamin === 'P' ? ' selected' : '') + '>Perempuan</option></select></div>' +
        '<div class="form-group"><label>Tanggal Lahir</label><input type="date" id="wrg-lahir" value="' + esc(existing && !lahirTakDikenal ? existing.tanggalLahir : '') + '" data-asli="' + esc(lahirTakDikenal) + '">' +
        (lahirTakDikenal ? '<small>Tertulis "' + esc(lahirTakDikenal) + '", bukan tanggal yang benar. Mohon diisi ulang.</small>' : '') + '</div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Hubungan Keluarga</label><select id="wrg-hub" required>' +
        (hubLama ? '' : '<option value="">Pilih hubungan</option>') +
        daftarHub.map(function (h) {
          return '<option value="' + esc(h) + '"' + (hubLama === h ? ' selected' : '') + '>' + esc(h) + '</option>';
        }).join('') + '</select></div>' +
        '<div class="form-group"><label>Nomor WhatsApp</label><input type="text" id="wrg-wa" value="' + esc(existing ? existing.noWa : '') + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Status</label><select id="wrg-status"><option value="Aktif"' + (!existing || existing.statusAktif === 'Aktif' ? ' selected' : '') + '>Aktif</option><option value="Rumah Kosong"' + (existing && existing.statusAktif === 'Rumah Kosong' ? ' selected' : '') + '>Rumah Kosong</option><option value="Pindah"' + (existing && existing.statusAktif === 'Pindah' ? ' selected' : '') + '>Pindah</option></select></div>' +
        '<div class="form-group"><label>Persetujuan WA</label><select id="wrg-setuju-wa"><option value="true"' + (existing && existing.setujuWhatsApp ? ' selected' : '') + '>Ya</option><option value="false"' + (!existing || !existing.setujuWhatsApp ? ' selected' : '') + '>Tidak</option></select></div>' +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Data Warga</button></form>';
      bukaModal(existing ? 'Ubah Data Warga' : 'Tambah Anggota Warga', html);
    };

    window.submitWarga = function (e) {
      e.preventDefault();
      api('warga.simpanWarga', {
        id: document.getElementById('wrg-id').value,
        idKeluarga: document.getElementById('wrg-kk').value,
        nama: document.getElementById('wrg-nama').value,
        nik: document.getElementById('wrg-nik').value,
        jenisKelamin: document.getElementById('wrg-jk').value,
        tanggalLahir: document.getElementById('wrg-lahir').value || document.getElementById('wrg-lahir').getAttribute('data-asli') || '',
        hubunganKeluarga: document.getElementById('wrg-hub').value,
        noWa: document.getElementById('wrg-wa').value,
        statusAktif: document.getElementById('wrg-status').value,
        setujuWhatsApp: document.getElementById('wrg-setuju-wa').value === 'true'
      }).then(function () {
        tutupModal();
        toast('Data warga berhasil disimpan.');
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.arsipkanKk = function (id, nama) {
      if (!confirm('Tandai keluarga ' + nama + ' sebagai Pindah / Arsip?')) return;
      api('warga.arsipkanKeluarga', { idKeluarga: id }).then(function (res) {
        toast(res.pesan);
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.hapusKk = function (id, nama) {
      if (!confirm('Hapus permanen data keluarga "' + nama + '" beserta seluruh anggotanya? Tindakan ini tidak dapat dibatalkan.')) return;
      api('warga.hapusKeluarga', { idKeluarga: id }).then(function (res) {
        toast(res.pesan);
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.hapusWargaItem = function (id, nama) {
      if (!confirm('Hapus permanen data warga "' + nama + '"? Tindakan ini tidak dapat dibatalkan.')) return;
      api('warga.hapusWarga', { idWarga: id }).then(function (res) {
        toast(res.pesan);
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.ubahPersetujuanWa = function (setuju) {
      api('warga.persetujuanWa', { setuju: setuju }).then(function () {
        toast('Persetujuan WhatsApp berhasil diperbarui.');
        muatWarga();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.eksporExcelWarga = function () {
      mintaIzinUnduh('Excel Data Warga', function (izin) {
        return api('warga.eksporExcel', { izin: izin }).then(function (res) {
          tampilkanHasilEksporExcel(res, 'Data Warga');
        });
      });
    };

    window.unduhTemplateExcelWarga = function () {
      const templateRows = [
        ['blok', 'noRumah', 'kepalaKeluarga', 'noKk', 'noNik', 'alamat', 'rt', 'rw', 'noWa', 'setujuWhatsApp', 'perangkatRt'],
        ['E1', '01', 'Ahmad Fauzi', '3276010101010010', '3276011005850001', 'Jl. Melati', '04', '23', '081234567899', 'Ya', 'Tidak']
      ];
      if (unduhExcelDariBaris('template-impor-warga.xlsx', 'Data Warga', templateRows)) {
        toast('Template Excel (.xlsx) diunduh.');
      } else {
        toast('Library Excel belum termuat. Gunakan impor via Google Spreadsheet.', 'error');
      }
    };

    window.bukaModalImporExcel = function () {
      const html =
        '<div class="notice">Kolom header wajib: <code>kepalaKeluarga</code>. Kolom lainnya: <code>blok, noRumah, noKk, noNik, alamat, rt, rw, noWa, setujuWhatsApp, perangkatRt</code> (isi <code>Ya</code> untuk Perangkat RT bebas iuran).<br><strong>Catatan:</strong> Jika <strong>Blok &amp; No Rumah</strong> sudah ada, datanya diperbarui; kolom yang kosong tidak menghapus data lama. Perubahan ditampilkan dulu sebelum disimpan.</div>' +
        '<div style="margin-bottom:14px;">' +
        '<button type="button" class="btn btn-secondary btn-sm" onclick="unduhTemplateExcelWarga()">Unduh Template Excel (.xlsx)</button>' +
        '</div>' +
        '<div class="form-group">' +
        '<label>Cara 1 — Unggah File Excel (.xlsx / .xls)</label>' +
        '<input type="file" id="impor-excel-file" accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel">' +
        '</div>' +
        '<button type="button" class="btn btn-primary btn-block" id="btn-impor-file" onclick="jalankanImporFileExcel()">Impor dari File Excel</button>' +
        '<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">' +
        '<div class="form-group">' +
        '<label>Cara 2 — Impor dari Tautan / ID Google Spreadsheet</label>' +
        '<input type="text" id="impor-gsheet-url" placeholder="https://docs.google.com/spreadsheets/d/...">' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-block" id="btn-impor-sheet" onclick="jalankanImporSpreadsheet()">Impor dari Google Spreadsheet</button>';
      bukaModal('Impor Data Keluarga (Excel / Spreadsheet)', html);
    };

    window.jalankanImporFileExcel = function () {
      const input = document.getElementById('impor-excel-file');
      if (!input || !input.files || !input.files[0]) {
        toast('Pilih file Excel (.xlsx / .xls) terlebih dahulu.', 'error');
        return;
      }
      if (typeof XLSX === 'undefined') {
        toast('Parser Excel belum termuat. Periksa koneksi internet atau gunakan Cara 2 (Google Spreadsheet).', 'error');
        return;
      }
      const btn = document.getElementById('btn-impor-file');
      btn.disabled = true;
      btn.textContent = 'Membaca file Excel...';

      const reader = new FileReader();
      reader.onload = function (e) {
        try {
          const data = new Uint8Array(e.target.result);
          const wb = XLSX.read(data, { type: 'array' });
          const sheetName = wb.SheetNames[0];
          const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
          const tampilkanGalat = function (err) {
            btn.disabled = false;
            btn.textContent = 'Impor dari File Excel';
            if (String(err.message).indexOf('\n') > -1) alert(err.message);
            else toast(err.message, 'error');
          };
          // Periksa dulu, tampilkan apa yang akan berubah, baru simpan setelah disetujui
          api('warga.imporExcel', { rows: rows, periksa: true }).then(function (cek) {
            const r = cek.ringkas;
            const bagian = function (judul, isi) {
              if (!isi.length) return '';
              return '\n\n' + judul + ': ' + isi.length + '\n' + isi.slice(0, 6).map(function (t) { return '• ' + t; }).join('\n') +
                (isi.length > 6 ? '\n… dan ' + (isi.length - 6) + ' lainnya' : '');
            };
            const pesan = 'Impor ' + (cek.ditambah + cek.diperbarui) + ' rumah?' +
              bagian('Rumah baru', r.rumahBaru) +
              bagian('Orang baru', r.orangBaru) +
              bagian('Ganti nama', r.gantiNama) +
              bagian('Penghuni lama ditandai Pindah', r.dipindahkan) +
              bagian('Ada di situs, tidak ada di Excel (dibiarkan)', r.tidakAdaDiExcel);
            if (!confirm(pesan)) {
              btn.disabled = false;
              btn.textContent = 'Impor dari File Excel';
              return;
            }
            btn.textContent = 'Menyimpan...';
            return api('warga.imporExcel', { rows: rows }).then(function (res) {
              tutupModal();
              toast('Impor Excel selesai: ' + (res.ditambah || 0) + ' rumah baru, ' + (res.diperbarui || 0) + ' rumah diperbarui.');
              muatWarga();
            });
          }).catch(tampilkanGalat);
        } catch (errRead) {
          btn.disabled = false;
          btn.textContent = 'Impor dari File Excel';
          toast('Gagal membaca file Excel: ' + errRead.message, 'error');
        }
      };
      reader.readAsArrayBuffer(input.files[0]);
    };

    window.jalankanImporSpreadsheet = function () {
      const url = (document.getElementById('impor-gsheet-url').value || '').trim();
      if (!url) {
        toast('Masukkan tautan atau ID Google Spreadsheet.', 'error');
        return;
      }
      const btn = document.getElementById('btn-impor-sheet');
      btn.disabled = true;
      btn.textContent = 'Mengimpor...';
      api('warga.imporExcel', { spreadsheetUrl: url }).then(function (res) {
        tutupModal();
        toast('Impor Google Spreadsheet selesai: ' + (res.ditambah || 0) + ' baru, ' + (res.diperbarui || 0) + ' ditimpa.');
        muatWarga();
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = 'Impor dari Google Spreadsheet';
        toast(err.message, 'error');
      });
    };

    // ============================================================
    // MODUL 3 — IURAN & PEMBAYARAN QRIS
    // ============================================================
    let iuranTab = 'tagihan';
    let iuranFilter = { periode: periodeIni(), status: '', cari: '' };

    function muatIuran() {
      const modeSimplePublik = !adalahPengurusInti();
      if (modeSimplePublik) {
        document.getElementById('page-title').textContent = 'Pembayaran';
        document.getElementById('page-subtitle').textContent =
          String(STATE.identitas.namaRt || 'RT04').replace(/\s+/g, '') + '/' + String(STATE.identitas.namaRw || 'RW23').replace(/\s+/g, '');
        document.getElementById('topbar-actions').innerHTML = adalahModePublik()
          ? '<button class="btn btn-secondary btn-sm" onclick="bukaModalLogin()">Masuk Admin</button>'
          : '';

        api('iuran.daftarTagihan', { periode: '', status: '', cari: '' }).then(function (d) {
          STATE.cache.iuran = d;
          renderIuranSimplePublik(d);
        }).catch(function (err) { toast(err.message, 'error'); });
        return;
      }

      document.getElementById('page-title').textContent = 'Iuran & Pembayaran QRIS';
      document.getElementById('page-subtitle').textContent = 'Batas pembayaran tanggal 10; mulai tanggal 11 berstatus Menunggak';

      Promise.all([
        api('iuran.daftarTagihan', iuranFilter),
        api('iuran.daftarJenis', {})
      ]).then(function (results) {
        const d = results[0];
        const jenis = results[1];
        STATE.cache.iuran = d;
        STATE.cache.jenisIuran = jenis;

        let actions = '';
        if (d.bolehKelola) {
          actions =
            '<button class="btn btn-primary btn-sm" onclick="bukaModalGenerateTagihan()">Buat Tagihan Bulanan</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="jalankanCekTunggakan()">Perbarui Tunggakan</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaFormJenisIuran()">+ Jenis Iuran</button>';
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const menungguCount = d.pembayaran.filter(function (p) { return p.statusVerifikasi === 'Menunggu Verifikasi'; }).length;

        const bolehRiwayat = Boolean(d.bolehLihatRiwayat);
        if (!bolehRiwayat && iuranTab === 'pembayaran') {
          iuranTab = 'tagihan';
        }
        if (iuranTab === 'bayar') {
          iuranTab = 'tagihan';
        }
        const tagihanAktif = d.tagihan.filter(function (t) { return t.status !== 'Lunas'; });
        const tagihanLunas = d.tagihan.filter(function (t) { return t.status === 'Lunas'; });
        const bayarMenungguByTagihan = {};
        (d.pembayaran || []).forEach(function (p) {
          if (p.statusVerifikasi === 'Menunggu Verifikasi' && p.idTagihan && !bayarMenungguByTagihan[p.idTagihan]) {
            bayarMenungguByTagihan[p.idTagihan] = p.id;
          }
        });

        const tabsHtml = '<div class="tabs">' +
          '<button class="tab-btn ' + (iuranTab === 'tagihan' ? 'active' : '') + '" onclick="gantiTabIuran(\'tagihan\')">Tagihan (' + tagihanAktif.length + ')</button>' +
          '<button class="tab-btn ' + (iuranTab === 'lunas' ? 'active' : '') + '" onclick="gantiTabIuran(\'lunas\')">Lunas (' + tagihanLunas.length + ')</button>' +
          (bolehRiwayat ? ('<button class="tab-btn ' + (iuranTab === 'pembayaran' ? 'active' : '') + '" onclick="gantiTabIuran(\'pembayaran\')">Riwayat & Verifikasi (' + menungguCount + ' menunggu)</button>') : '') +
          '<button class="tab-btn ' + (iuranTab === 'jenis' ? 'active' : '') + '" onclick="gantiTabIuran(\'jenis\')">Jenis Iuran (' + jenis.length + ')</button>' +
          '</div>';

        let bodyHtml = '';
        if (iuranTab === 'tagihan') {
          const toolbar = '<div class="toolbar"><div class="toolbar-filters">' +
            renderSelectPeriode('flt-iuran-periode', iuranFilter.periode, true) +
            '<select id="flt-iuran-status"><option value="">Semua Status</option>' +
            ['Belum Bayar', 'Menunggak', 'Menunggu Verifikasi'].map(function (s) {
              return '<option value="' + s + '"' + (iuranFilter.status === s ? ' selected' : '') + '>' + s + '</option>';
            }).join('') + '</select>' +
            '<input type="text" id="flt-iuran-cari" placeholder="Cari warga / rumah..." value="' + esc(iuranFilter.cari) + '">' +
            '<button class="btn btn-secondary btn-sm" onclick="terapkanFilterIuran()">Filter</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="resetFilterIuran()">Semua Periode</button>' +
            '</div></div>';

          const renderStatusTagihan = function (t) {
            if (t.status === 'Menunggu Verifikasi') {
              const idBayarPending = bayarMenungguByTagihan[t.id];
              const onClick = idBayarPending
                ? ('bukaDetailPembayaran(\'' + esc(idBayarPending) + '\')')
                : 'bukaIuranTab(\'pembayaran\')';
              return '<button type="button" onclick="' + onClick + '" title="Klik untuk melihat detail &amp; verifikasi" ' +
                'style="border:none;background:transparent;padding:0;cursor:pointer;text-decoration:underline;">' +
                badgeStatus(t.status) + '</button>';
            }
            return badgeStatus(t.status);
          };

          const rows = tagihanAktif.map(function (t) {
            return '<tr>' +
              '<td><strong>' + esc((t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-')) + '</strong><br>' + esc(t.kepalaKeluarga) + '</td>' +
              '<td>' + esc(t.namaIuran) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(formatNamaBulan(t.periode)) + '</span></td>' +
              '<td>' + rupiah(t.nominal) + '</td>' +
              '<td>' + rupiah(t.terbayar) + '</td>' +
              '<td><strong>' + rupiah(t.sisa) + '</strong></td>' +
              '<td>' + esc(t.jatuhTempo) + '</td>' +
              '<td>' + renderStatusTagihan(t) + '</td></tr>';
          }).join('');

          const mobileCards = tagihanAktif.map(function (t) {
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc((t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-')) + ' — ' + esc(t.kepalaKeluarga) + '</div>' +
              '<div class="m-card-sub">' + esc(t.namaIuran) + ' &bull; ' + esc(formatNamaBulan(t.periode)) + ' &bull; JT ' + esc(t.jatuhTempo) + '</div></div>' +
              renderStatusTagihan(t) +
              '</div>' +
              '<div class="m-card-grid">' +
              '<div><div class="m-kv-lbl">Tagihan</div><div class="m-kv-val">' + rupiah(t.nominal) + '</div></div>' +
              '<div><div class="m-kv-lbl">Terbayar</div><div class="m-kv-val">' + rupiah(t.terbayar) + '</div></div>' +
              '<div><div class="m-kv-lbl">Sisa</div><div class="m-kv-val" style="color:' + (t.sisa > 0 ? '#b91c1c' : '#14532d') + '">' + rupiah(t.sisa) + '</div></div>' +
              '</div>' +
              '</div>';
          }).join('');

          bodyHtml = toolbar +
            '<div class="table-wrap desktop-only"><table><thead><tr>' +
            '<th>Rumah / Warga</th><th>Jenis Iuran</th><th>Tagihan</th><th>Terbayar</th><th>Sisa</th><th>Jatuh Tempo</th><th>Status</th>' +
            '</tr></thead><tbody>' + (rows || '<tr><td colspan="7" style="text-align:center;color:#6b7280">Tidak ada tagihan yang belum lunas untuk filter ini.</td></tr>') + '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobileCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Tidak ada tagihan yang belum lunas untuk filter ini.</div>') + '</div>';
        } else if (iuranTab === 'lunas') {
          const bayarLunasByTagihan = {};
          (d.pembayaran || []).forEach(function (p) {
            if (!p.idTagihan) return;
            if (p.statusVerifikasi === 'Disetujui' && !bayarLunasByTagihan[p.idTagihan]) {
              bayarLunasByTagihan[p.idTagihan] = p.id;
            }
          });
          (d.pembayaran || []).forEach(function (p) {
            if (p.idTagihan && !bayarLunasByTagihan[p.idTagihan]) {
              bayarLunasByTagihan[p.idTagihan] = p.id;
            }
          });

          const toolbarLunas = '<div class="toolbar"><div class="toolbar-filters">' +
            renderSelectPeriode('flt-iuran-periode', iuranFilter.periode, true) +
            '<input type="text" id="flt-iuran-cari" placeholder="Cari warga / rumah..." value="' + esc(iuranFilter.cari) + '">' +
            '<button class="btn btn-secondary btn-sm" onclick="terapkanFilterIuran()">Filter</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="resetFilterIuran()">Semua Periode</button>' +
            '</div></div>';

          const rowsLunas = tagihanLunas.map(function (t) {
            const idBayar = bayarLunasByTagihan[t.id];
            const btnDetail = idBayar
              ? '<button class="btn btn-secondary btn-sm" onclick="bukaDetailPembayaran(\'' + esc(idBayar) + '\')">Detail</button>'
              : '-';
            return '<tr>' +
              '<td><strong>' + esc((t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-')) + '</strong><br>' + esc(t.kepalaKeluarga) + '</td>' +
              '<td>' + esc(t.namaIuran) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(formatNamaBulan(t.periode)) + '</span></td>' +
              '<td>' + rupiah(t.nominal) + '</td>' +
              '<td><strong style="color:#14532d">' + rupiah(t.terbayar) + '</strong></td>' +
              '<td>' + esc(t.jatuhTempo) + '</td>' +
              '<td>' + badgeStatus('Lunas') + '</td>' +
              '<td style="white-space:nowrap">' + btnDetail + '</td></tr>';
          }).join('');

          const mobileLunasCards = tagihanLunas.map(function (t) {
            const idBayar = bayarLunasByTagihan[t.id];
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc((t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-')) + ' — ' + esc(t.kepalaKeluarga) + '</div>' +
              '<div class="m-card-sub">' + esc(t.namaIuran) + ' &bull; ' + esc(formatNamaBulan(t.periode)) + '</div></div>' +
              badgeStatus('Lunas') +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
              '<strong style="font-size:15px;color:#14532d">' + rupiah(t.terbayar) + '</strong>' +
              (idBayar ? '<button class="btn btn-secondary btn-sm" onclick="bukaDetailPembayaran(\'' + esc(idBayar) + '\')">Detail</button>' : '') +
              '</div></div>';
          }).join('');

          bodyHtml = toolbarLunas +
            '<div class="table-wrap desktop-only"><table><thead><tr>' +
            '<th>Rumah / Warga</th><th>Jenis Iuran</th><th>Tagihan</th><th>Terbayar</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th>' +
            '</tr></thead><tbody>' + (rowsLunas || '<tr><td colspan="7" style="text-align:center;color:#6b7280">Belum ada tagihan lunas untuk filter ini.</td></tr>') + '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobileLunasCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada tagihan lunas untuk filter ini.</div>') + '</div>';
        } else if (iuranTab === 'pembayaran') {
          const rows = d.pembayaran.map(function (p) {
            let aksi = '';
            if (d.bolehKelola || d.bolehVerifikasi) {
              aksi += '<button class="btn btn-secondary btn-sm" onclick="bukaDetailPembayaran(\'' + esc(p.id) + '\')">Detail</button> ';
            }
            if (d.bolehVerifikasi && p.statusVerifikasi === 'Menunggu Verifikasi') {
              aksi += '<button class="btn btn-primary btn-sm" onclick="verifikasiBayar(\'' + esc(p.id) + '\',\'Disetujui\')">Setujui</button> ' +
                '<button class="btn btn-danger btn-sm" onclick="verifikasiBayar(\'' + esc(p.id) + '\',\'Ditolak\')">Tolak</button>';
            }
            return '<tr>' +
              '<td>' + esc(String(p.dibuatPada || '').substring(0, 16).replace('T', ' ')) + '</td>' +
              '<td><strong>' + esc(p.noRumah) + '</strong> — ' + esc(p.kepalaKeluarga) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(p.namaIuran || '') + ' (' + esc(formatNamaBulan(p.periode)) + ')</span></td>' +
              '<td><strong>' + rupiah(p.nominalBayar) + '</strong><br><span style="font-size:11.5px;color:#6b7280">' + esc(p.metode) + '</span></td>' +
              '<td>' + (p.buktiUrl ? '<button class="btn btn-secondary btn-sm" onclick="bukaDetailPembayaran(\'' + esc(p.id) + '\')">Lihat Bukti</button>' : '-') + '</td>' +
              '<td>' + badgeStatus(p.statusVerifikasi) + (p.catatanBendahara ? '<br><span style="font-size:11.5px;color:#6b7280">' + esc(p.catatanBendahara) + '</span>' : '') + '</td>' +
              '<td style="white-space:nowrap">' + aksi + '</td></tr>';
          }).join('');

          const mobilePayCards = d.pembayaran.map(function (p) {
            let aksi = '';
            if (d.bolehKelola || d.bolehVerifikasi) {
              aksi += '<button class="btn btn-secondary btn-sm" onclick="bukaDetailPembayaran(\'' + esc(p.id) + '\')">Detail</button>';
            }
            if (d.bolehVerifikasi && p.statusVerifikasi === 'Menunggu Verifikasi') {
              aksi += '<button class="btn btn-primary btn-sm" onclick="verifikasiBayar(\'' + esc(p.id) + '\',\'Disetujui\')">Setujui</button>' +
                '<button class="btn btn-danger btn-sm" onclick="verifikasiBayar(\'' + esc(p.id) + '\',\'Ditolak\')">Tolak</button>';
            }
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc(p.noRumah) + ' — ' + esc(p.kepalaKeluarga) + '</div>' +
              '<div class="m-card-sub">' + esc(p.namaIuran || '') + ' (' + esc(formatNamaBulan(p.periode)) + ') &bull; ' + esc(String(p.dibuatPada || '').substring(0, 16).replace('T', ' ')) + '</div></div>' +
              badgeStatus(p.statusVerifikasi) +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;">' +
              '<strong style="font-size:16px;color:#14532d">' + rupiah(p.nominalBayar) + '</strong>' +
              '<span style="font-size:12px;color:#6b7280">' + esc(p.metode) + '</span>' +
              '</div>' +
              (p.catatanBendahara ? '<div class="m-card-sub">Catatan: ' + esc(p.catatanBendahara) + '</div>' : '') +
              (aksi ? '<div class="m-card-actions">' + aksi + '</div>' : '') +
              '</div>';
          }).join('');

          bodyHtml = '<div class="notice notice-warn">Catatan Bendahara: Cocokkan nominal dan waktu transaksi pada mutasi resmi QRIS/rekening sebelum menyetujui. Jangan menandai lunas hanya berdasarkan gambar bukti.</div>' +
            '<div class="table-wrap desktop-only"><table><thead><tr><th>Waktu</th><th>Warga</th><th>Nominal / Metode</th><th>Bukti</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            (rows || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Belum ada riwayat pembayaran.</td></tr>') + '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + (mobilePayCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada riwayat pembayaran.</div>') + '</div>';
        } else {
          const rows = jenis.map(function (j) {
            return '<tr>' +
              '<td><strong>' + esc(j.nama) + '</strong></td>' +
              '<td>' + esc(j.kategori) + '</td>' +
              '<td>' + rupiah(j.nominalDefault) + '</td>' +
              '<td>' + (j.wajibBulanan ? 'Bulanan Otomatis' : 'Insidental') + '</td>' +
              '<td>' + (j.aktif ? badgeStatus('Aktif') : '<span class="badge badge-gray">Nonaktif</span>') + '</td>' +
              (d.bolehKelola ? ('<td style="white-space:nowrap">' +
                '<button class="btn btn-secondary btn-sm" onclick="bukaFormJenisIuran(\'' + esc(j.id) + '\')">Ubah</button> ' +
                '<button class="btn btn-danger btn-sm" onclick="hapusJenisIuranItem(\'' + esc(j.id) + '\',\'' + esc(j.nama) + '\')">Hapus</button>' +
                '</td>') : '<td>-</td>') + '</tr>';
          }).join('');
          const mobileJenisCards = jenis.map(function (j) {
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc(j.nama) + '</div><div class="m-card-sub">' + esc(j.kategori) + ' &bull; ' + (j.wajibBulanan ? 'Bulanan' : 'Insidental') + '</div></div>' +
              (j.aktif ? badgeStatus('Aktif') : '<span class="badge badge-gray">Nonaktif</span>') +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:6px;">' +
              '<strong style="font-size:15px">' + rupiah(j.nominalDefault) + '</strong>' +
              (d.bolehKelola ? ('<div style="display:flex;gap:6px;">' +
                '<button class="btn btn-secondary btn-sm" onclick="bukaFormJenisIuran(\'' + esc(j.id) + '\')">Ubah</button>' +
                '<button class="btn btn-danger btn-sm" onclick="hapusJenisIuranItem(\'' + esc(j.id) + '\',\'' + esc(j.nama) + '\')">Hapus</button>' +
                '</div>') : '') +
              '</div></div>';
          }).join('');
          bodyHtml = '<div class="table-wrap desktop-only"><table><thead><tr><th>Nama Iuran</th><th>Kategori</th><th>Nominal</th><th>Sifat</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + mobileJenisCards + '</div>';
        }

        let jmlLunas = 0, nomLunas = 0, jmlTunggak = 0, nomTunggak = 0, jmlBelum = 0, nomBelum = 0, jmlVerif = 0, nomVerif = 0;
        d.tagihan.forEach(function (t) {
          if (t.status === 'Lunas') { jmlLunas++; nomLunas += t.terbayar; }
          else if (t.status === 'Menunggak') { jmlTunggak++; nomTunggak += t.sisa; }
          else if (t.status === 'Menunggu Verifikasi') { jmlVerif++; nomVerif += t.sisa; }
          else { jmlBelum++; nomBelum += t.sisa; }
        });

        const kpiIuran = '<div class="grid-4">' +
          '<div class="kpi-card kpi-green clickable" onclick="bukaIuranDenganFilter(\'Lunas\')"><div class="kpi-head"><span>Lunas</span><span class="kpi-pill">' + jmlLunas + '</span></div><div class="kpi-body"><div class="kpi-meta">Total terbayar</div><div class="kpi-value">' + rupiah(nomLunas) + '</div></div></div>' +
          '<div class="kpi-card kpi-red clickable" onclick="bukaIuranDenganFilter(\'Menunggak\')"><div class="kpi-head"><span>Menunggak</span>' + (jmlTunggak > 0 ? '<span class="kpi-pill">' + jmlTunggak + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Tgl 11 - akhir bulan</div><div class="kpi-value">' + rupiah(nomTunggak) + '</div></div></div>' +
          '<div class="kpi-card kpi-amber clickable" onclick="bukaIuranDenganFilter(\'Belum Bayar\')"><div class="kpi-head"><span>Belum bayar</span>' + (jmlBelum > 0 ? '<span class="kpi-pill">' + jmlBelum + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Tgl 1 - 10</div><div class="kpi-value">' + rupiah(nomBelum) + '</div></div></div>' +
          '<div class="kpi-card kpi-blue clickable" onclick="' + (bolehRiwayat ? 'bukaIuranTab(\'pembayaran\')' : 'bukaIuranDenganFilter(\'Menunggu Verifikasi\')') + '"><div class="kpi-head"><span>Menunggu verifikasi</span>' + ((bolehRiwayat ? menungguCount : jmlVerif) > 0 ? '<span class="kpi-pill">' + (bolehRiwayat ? menungguCount : jmlVerif) + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Konfirmasi pembayaran</div><div class="kpi-value">' + (bolehRiwayat ? (menungguCount + ' Transaksi') : rupiah(nomVerif)) + '</div></div></div>' +
          '</div>';

        document.getElementById('main-content').innerHTML = kpiIuran + '<div class="card">' + tabsHtml + bodyHtml + '</div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.gantiTabIuran = function (tab) {
      iuranTab = tab;
      if (tab === 'lunas') iuranFilter.status = '';
      muatIuran();
    };
    window.hapusJenisIuranItem = function (id, nama) {
      if (!confirm('Hapus jenis iuran "' + nama + '"?')) return;
      api('iuran.hapusJenis', { idJenis: id }).then(function (res) {
        toast(res.pesan || 'Jenis iuran berhasil dihapus.');
        muatIuran();
      }).catch(function (err) { toast(err.message, 'error'); });
    };
    window.bukaIuranTab = function (tab) {
      iuranTab = tab;
      if (STATE.menuAktif !== 'iuran') bukaHalaman('iuran');
      else muatIuran();
    };
    window.bukaIuranDenganFilter = function (status) {
      if (status === 'Lunas') {
        iuranTab = 'lunas';
        iuranFilter = { periode: iuranFilter.periode || '', status: '', cari: '' };
      } else {
        iuranTab = 'tagihan';
        iuranFilter = { periode: '', status: status || '', cari: '' };
      }
      if (STATE.menuAktif !== 'iuran') bukaHalaman('iuran');
      else muatIuran();
    };
    window.terapkanFilterIuran = function () {
      const elPeriode = document.getElementById('flt-iuran-periode');
      const elStatus = document.getElementById('flt-iuran-status');
      const elCari = document.getElementById('flt-iuran-cari');
      iuranFilter = {
        periode: elPeriode ? elPeriode.value : '',
        status: elStatus ? elStatus.value : '',
        cari: elCari ? elCari.value : ''
      };
      muatIuran();
    };
    window.resetFilterIuran = function () {
      iuranFilter = { periode: '', status: '', cari: '' };
      muatIuran();
    };

    window.bukaModalGenerateTagihan = function () {
      const html = '<form onsubmit="submitGenerateTagihan(event)">' +
        '<div class="notice">Sistem akan membuat tagihan untuk seluruh KK aktif dan jenis iuran wajib bulanan tanpa menggandakan tagihan yang sudah ada.</div>' +
        '<div class="form-group"><label>Periode Tagihan</label>' + renderSelectPeriode('gen-periode', periodeIni(), false) + '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">Buat Tagihan Bulanan</button></form>';
      bukaModal('Buat Tagihan Bulanan', html);
    };

    window.submitGenerateTagihan = function (e) {
      e.preventDefault();
      api('iuran.generateBulanan', { periode: document.getElementById('gen-periode').value }).then(function (res) {
        tutupModal();
        const infoPerangkat = res.dilewatiPerangkat > 0 ? (', ' + res.dilewatiPerangkat + ' perangkat RT bebas iuran') : '';
        toast('Selesai: ' + res.dibuat + ' tagihan dibuat, ' + res.dilewati + ' sudah ada' + infoPerangkat + '.');
        muatIuran();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.jalankanCekTunggakan = function () {
      api('iuran.perbaruiTunggakan', {}).then(function (res) {
        toast('Pemeriksaan selesai: ' + res.diperbaruiKeMenunggak + ' tagihan diperbarui menjadi Menunggak.');
        muatIuran();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.bukaFormJenisIuran = function (id) {
      const existing = id ? (STATE.cache.jenisIuran || []).find(function (j) { return j.id === id; }) : null;
      const html = '<form onsubmit="submitJenisIuran(event)">' +
        '<input type="hidden" id="ji-id" value="' + esc(existing ? existing.id : '') + '">' +
        '<div class="form-group"><label>Nama Jenis Iuran *</label><input type="text" id="ji-nama" required value="' + esc(existing ? existing.nama : '') + '"></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Kategori</label><select id="ji-kat">' +
        ['Keamanan', 'Kebersihan', 'Kas RT', 'Iuran Kegiatan', 'Iuran Khusus'].map(function (k) {
          return '<option value="' + k + '"' + (existing && existing.kategori === k ? ' selected' : '') + '>' + k + '</option>';
        }).join('') + '</select></div>' +
        '<div class="form-group"><label>Nominal (Rp) *</label><input type="number" id="ji-nom" required min="1000" value="' + esc(existing ? existing.nominalDefault : 50000) + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Wajib Bulanan?</label><select id="ji-wajib"><option value="true"' + (!existing || existing.wajibBulanan ? ' selected' : '') + '>Ya (otomatis tiap bulan)</option><option value="false"' + (existing && !existing.wajibBulanan ? ' selected' : '') + '>Tidak (insidental)</option></select></div>' +
        '<div class="form-group"><label>Status</label><select id="ji-aktif"><option value="true"' + (!existing || existing.aktif ? ' selected' : '') + '>Aktif</option><option value="false"' + (existing && !existing.aktif ? ' selected' : '') + '>Nonaktif</option></select></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>RT (kosongkan untuk semua)</label><input type="text" id="ji-rt" value="' + esc(existing ? existing.rt : (STATE.user.rt || STATE.identitas.kodeRt || '04')) + '"></div>' +
        '<div class="form-group"><label>RW (kosongkan untuk semua)</label><input type="text" id="ji-rw" value="' + esc(existing ? existing.rw : (STATE.user.rw || STATE.identitas.kodeRw || '23')) + '"></div>' +
        '</div>' +
        '<div class="form-group"><label>Keterangan</label><input type="text" id="ji-ket" value="' + esc(existing ? existing.keterangan : '') + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Jenis Iuran</button></form>';
      bukaModal(existing ? 'Ubah Jenis Iuran' : 'Tambah Jenis Iuran', html);
    };

    window.submitJenisIuran = function (e) {
      e.preventDefault();
      api('iuran.simpanJenis', {
        id: document.getElementById('ji-id').value,
        nama: document.getElementById('ji-nama').value,
        kategori: document.getElementById('ji-kat').value,
        nominalDefault: document.getElementById('ji-nom').value,
        rt: document.getElementById('ji-rt').value,
        rw: document.getElementById('ji-rw').value,
        wajibBulanan: document.getElementById('ji-wajib').value === 'true',
        aktif: document.getElementById('ji-aktif').value === 'true',
        keterangan: document.getElementById('ji-ket').value
      }).then(function () {
        tutupModal();
        toast('Jenis iuran disimpan.');
        muatIuran();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    function ambilSemuaBelumLunasUntukSimple(d) {
      const peta = (d && d.belumLunasPerKk) || {};
      const semua = [];
      Object.keys(peta).forEach(function (idKk) {
        (peta[idKk] || []).forEach(function (t) {
          if (t.status !== 'Lunas' && t.status !== 'Menunggu Verifikasi' && t.sisa > 0) {
            semua.push(t);
          }
        });
      });
      if (semua.length > 0) {
        semua.sort(function (a, b) {
          const ba = String(a.blok || '').toUpperCase();
          const bb = String(b.blok || '').toUpperCase();
          if (ba !== bb) return ba.localeCompare(bb, undefined, { numeric: true });
          const na = String(a.noRumah || '').replace(/^#/, '');
          const nb = String(b.noRumah || '').replace(/^#/, '');
          if (na !== nb) return na.localeCompare(nb, undefined, { numeric: true });
          return String(a.periode || '').localeCompare(String(b.periode || ''));
        });
        return semua;
      }
      return ((d && d.tagihan) || []).filter(function (t) {
        return t.status !== 'Lunas' && t.status !== 'Menunggu Verifikasi' && t.sisa > 0;
      });
    }

    function bangunHtmlFormSimpleIuran(d, dalamTabAdmin) {
      const belumLunas = ambilSemuaBelumLunasUntukSimple(d);
      const periodeSet = {};
      belumLunas.forEach(function (t) {
        const p = String(t.periode || '').substring(0, 7);
        if (p) periodeSet[p] = true;
      });
      const daftarPeriode = d.modePublik ? (d.periodePublik || []) : Object.keys(periodeSet).sort();

      const opsiBulan = daftarPeriode.map(function (p) {
        return '<option value="' + esc(p) + '">' + esc(formatNamaBulan(p)) + '</option>';
      }).join('');

      const isi =
        (daftarPeriode.length
          ? ('<div class="form-group" style="margin-bottom:0;">' +
            '<label for="simple-iuran-bulan">Pilih Bulan Pembayaran</label>' +
            '<select id="simple-iuran-bulan" onchange="pilihBulanSimpleIuran()">' +
            '<option value="">-- Pilih Bulan Pembayaran --</option>' +
            opsiBulan +
            '</select></div>' +
            '<div id="simple-iuran-detail"></div>')
          : '<div class="notice notice-green" style="text-align:center;">Belum ada tagihan yang perlu dibayar saat ini.</div>');

      if (dalamTabAdmin) {
        return '<div style="max-width:640px;margin:8px auto 12px;padding:8px 4px;">' + isi + '</div>';
      }
      return '<div class="card iuran-simple-card" style="padding:22px 20px;">' + isi + '</div>';
    }

    function renderIuranSimplePublik(d) {
      document.getElementById('main-content').innerHTML = bangunHtmlFormSimpleIuran(d, false);
    }

    window.pilihBulanSimpleIuran = function () {
      const selBulan = document.getElementById('simple-iuran-bulan');
      const wrap = document.getElementById('simple-iuran-detail');
      if (!selBulan || !wrap) return;
      const bulan = selBulan.value;
      if (!bulan) {
        wrap.innerHTML = '';
        return;
      }

      const d = STATE.cache.iuran || {};
      const semuaBelumLunas = ambilSemuaBelumLunasUntukSimple(d);
      // Warga yang muncul adalah yang belum lunas di bulan ini ATAU masih menunggak bulan-bulan sebelumnya
      const tagihanSampaiBulan = semuaBelumLunas.filter(function (t) {
        const p = String(t.periode || '').substring(0, 7);
        return p && p <= bulan;
      });
      STATE.cache.simpleSemuaBelumLunas = semuaBelumLunas;
      STATE.cache.simpleBulanDipilih = bulan;

      const qris = d.infoQris || {};
      const qrisSrc = qris.qrisImageSrc || qris.qrisUrl || '';
      const qrisBox = qrisSrc
        ? '<div class="qris-box" style="margin-top:16px;">' +
        '<div style="font-weight:600;margin-bottom:6px;">' + esc(qris.namaMerchant || 'QRIS Resmi RT/RW') + '</div>' +
        '<img src="' + esc(qrisSrc) + '" alt="QRIS Resmi" style="max-width:250px;">' +
        (qris.catatan ? '<div style="font-size:12px;color:#4b5563;margin-top:6px;">' + esc(qris.catatan) + '</div>' : '') +
        '<div style="margin-top:10px;"><a href="' + esc(qrisSrc) + '" download="QRIS-Resmi.png" class="btn btn-secondary btn-sm">Simpan Gambar QRIS</a></div>' +
        '</div>'
        : '<div class="notice notice-warn" style="margin-top:16px;">Gambar QRIS resmi belum diunggah oleh pengurus di menu Pengaturan.</div>';

      const wargaUnikMap = {};
      const daftarWargaUnik = [];
      tagihanSampaiBulan.forEach(function (t) {
        if (!wargaUnikMap[t.idKeluarga]) {
          wargaUnikMap[t.idKeluarga] = true;
          daftarWargaUnik.push(t);
        }
      });

      if (d.modePublik) {
        // Pengunjung memilih rumah; tagihannya baru dimuat setelah rumah dipilih
        (d.rumahPublik || []).forEach(function (k) {
          daftarWargaUnik.push({ idKeluarga: k.id, blok: k.blok, noRumah: k.noRumah, kepalaKeluarga: '' });
        });
      }

      const opsiWarga = daftarWargaUnik.map(function (t) {
        const labelRumah = (t.blok ? (t.blok + ' ') : '') + (t.noRumah || '-');
        return '<option value="' + esc(t.idKeluarga) + '">' + esc(labelRumah + (t.kepalaKeluarga ? (' — ' + t.kepalaKeluarga) : '')) + '</option>';
      }).join('');

      wrap.innerHTML =
        qrisBox +
        '<hr style="border:none;border-top:1px solid #e5e7eb;margin:18px 0;">' +
        '<h3 style="margin:0 0 14px;font-size:16px;color:#14532d;">Konfirmasi Pembayaran — ' + esc(formatNamaBulan(bulan)) + '</h3>' +
        (daftarWargaUnik.length
          ? ('<form onsubmit="submitKonfirmasiBayar(event)">' +
            '<input type="hidden" id="byr-tagihan" value="">' +
            '<input type="hidden" id="byr-bulan" value="' + esc(bulan) + '">' +
            '<input type="hidden" id="byr-metode" value="QRIS">' +
            '<div class="form-group"><label>' + (d.modePublik ? 'Nomor Rumah' : 'Nama Warga / Rumah') + ' *</label>' +
            '<select id="simple-iuran-warga" required onchange="pilihWargaSimpleIuran()">' +
            '<option value="">' + (d.modePublik ? '-- Pilih Nomor Rumah --' : '-- Pilih Nama Warga / Rumah --') + '</option>' +
            opsiWarga +
            '</select></div>' +
            '<div id="wrap-simple-bulan-tunggakan" style="display:none;"></div>' +
            '<div class="form-group"><label>Jenis Iuran *</label>' +
            '<select id="simple-iuran-jenis" required onchange="pilihJenisSimpleIuran()">' +
            '<option value="">-- Pilih Jenis Iuran --</option>' +
            '</select></div>' +
            '<div class="form-group"><label>Nominal Dibayar (Rp) *</label>' +
            '<input type="number" id="byr-nom" required min="1000" placeholder="Otomatis terisi setelah pilih jenis iuran"></div>' +
            '<div class="form-group"><label>Unggah Bukti Pembayaran * (Wajib, foto atau screenshot)</label>' +
            '<input type="file" id="byr-file" accept="image/*" required></div>' +
            '<div class="form-group"><label>Catatan * (Wajib)</label>' +
            '<input type="text" id="byr-catatan" required placeholder="Misal: Pembayaran Iuran bulan ' + esc(formatNamaBulan(bulan)) + '"></div>' +
            '<button type="submit" class="btn btn-primary btn-block" id="btn-submit-bayar">Kirim Konfirmasi Pembayaran</button>' +
            '</form>')
          : '<div class="notice notice-green" style="text-align:center;">Semua warga sudah melunasi tagihan sampai bulan ' + esc(formatNamaBulan(bulan)) + '.</div>');
    };

    window.pilihWargaSimpleIuran = function (tagihanRumah) {
      const selWarga = document.getElementById('simple-iuran-warga');
      const selJenis = document.getElementById('simple-iuran-jenis');
      const wrapTunggakan = document.getElementById('wrap-simple-bulan-tunggakan');
      const elTagihan = document.getElementById('byr-tagihan');
      const elBulan = document.getElementById('byr-bulan');
      const elNom = document.getElementById('byr-nom');
      if (!selWarga || !selJenis) return;

      const idKk = selWarga.value;
      const bulanAwal = STATE.cache.simpleBulanDipilih || '';
      if (elTagihan) elTagihan.value = '';
      if (elNom) elNom.value = '';
      selJenis.innerHTML = '<option value="">-- Pilih Jenis Iuran --</option>';

      if (!idKk) {
        if (wrapTunggakan) { wrapTunggakan.style.display = 'none'; wrapTunggakan.innerHTML = ''; }
        if (elBulan) elBulan.value = bulanAwal;
        return;
      }

      const modePublik = Boolean((STATE.cache.iuran || {}).modePublik);
      if (modePublik && !(tagihanRumah && tagihanRumah.idKeluarga === idKk)) {
        if (wrapTunggakan) {
          wrapTunggakan.innerHTML = '<div class="notice">Memuat tagihan rumah ini...</div>';
          wrapTunggakan.style.display = '';
        }
        api('iuran.tagihanRumah', { idKeluarga: idKk }).then(function (daftar) {
          const masih = document.getElementById('simple-iuran-warga');
          if (!masih || masih.value !== idKk) return; // sudah pindah rumah
          pilihWargaSimpleIuran({ idKeluarga: idKk, daftar: daftar });
        }).catch(function (err) {
          if (wrapTunggakan) wrapTunggakan.innerHTML = '';
          toast(err.message, 'error');
        });
        return;
      }

      // Ambil semua tagihan belum lunas milik warga ini (termasuk bulan-bulan sebelumnya)
      const tagihanWargaSemua = (modePublik ? tagihanRumah.daftar : (STATE.cache.simpleSemuaBelumLunas || [])).filter(function (t) {
        const p = String(t.periode || '').substring(0, 7);
        return String(t.idKeluarga) === String(idKk) && (!bulanAwal || p <= bulanAwal);
      }).sort(function (a, b) {
        return String(a.periode || '').localeCompare(String(b.periode || ''));
      });
      STATE.cache.simpleTagihanWargaAktif = tagihanWargaSemua;

      if (modePublik && !tagihanWargaSemua.length) {
        if (wrapTunggakan) {
          wrapTunggakan.innerHTML = '<div class="notice notice-green">Tidak ada tagihan yang perlu dibayar untuk rumah ini sampai bulan ' +
            esc(formatNamaBulan(bulanAwal)) + '. Pembayaran yang sudah dikirim mungkin sedang diverifikasi Bendahara.</div>';
          wrapTunggakan.style.display = '';
        }
        return;
      }

      const bulanUnikMap = {};
      const daftarBulanBelumLunas = [];
      tagihanWargaSemua.forEach(function (t) {
        const p = String(t.periode || '').substring(0, 7);
        if (p && !bulanUnikMap[p]) {
          bulanUnikMap[p] = t.status;
          daftarBulanBelumLunas.push(p);
        }
      });

      const adaBulanSebelumnya = daftarBulanBelumLunas.some(function (p) { return p < bulanAwal; });

      if (wrapTunggakan && (daftarBulanBelumLunas.length > 1 || adaBulanSebelumnya)) {
        const bulanTunggakTeks = daftarBulanBelumLunas
          .filter(function (p) { return p < bulanAwal; })
          .map(function (p) { return formatNamaBulan(p); })
          .join(', ');
        const pesanInfo = adaBulanSebelumnya
          ? ('Tercatat masih ada tagihan bulan sebelumnya yang belum lunas (<strong>' + esc(bulanTunggakTeks) + '</strong>). Silakan pilih bulan yang akan dibayar:')
          : 'Terdapat lebih dari satu bulan yang belum lunas. Silakan pilih bulan yang akan dibayar:';

        wrapTunggakan.innerHTML =
          '<div class="notice notice-warn" style="margin-bottom:10px;">' + pesanInfo + '</div>' +
          '<div class="form-group"><label>Bayar Untuk Bulan *</label>' +
          '<select id="simple-iuran-bulan-bayar" required onchange="pilihBulanBayarSimpleIuran()">' +
          '<option value="">-- Pilih Bulan yang Akan Dibayar --</option>' +
          daftarBulanBelumLunas.map(function (p) {
            return '<option value="' + esc(p) + '">' + esc(formatNamaBulan(p) + ' (' + bulanUnikMap[p] + ')') + '</option>';
          }).join('') +
          '</select></div>';
        wrapTunggakan.style.display = '';
        if (elBulan) elBulan.value = '';
      } else {
        if (wrapTunggakan) { wrapTunggakan.style.display = 'none'; wrapTunggakan.innerHTML = ''; }
        const targetBulan = daftarBulanBelumLunas[0] || bulanAwal;
        if (elBulan) elBulan.value = targetBulan;
        isiOpsiJenisSimpleIuran(targetBulan);
      }
    };

    function isiOpsiJenisSimpleIuran(periodeTerpilih) {
      const selJenis = document.getElementById('simple-iuran-jenis');
      const elTagihan = document.getElementById('byr-tagihan');
      const elNom = document.getElementById('byr-nom');
      const elCatatan = document.getElementById('byr-catatan');
      if (!selJenis) return;

      if (elTagihan) elTagihan.value = '';
      if (elNom) elNom.value = '';

      if (!periodeTerpilih) {
        selJenis.innerHTML = '<option value="">-- Pilih Jenis Iuran --</option>';
        return;
      }

      if (elCatatan) {
        elCatatan.placeholder = 'Misal: Pembayaran Iuran bulan ' + formatNamaBulan(periodeTerpilih);
      }

      const tagihanBulanIni = (STATE.cache.simpleTagihanWargaAktif || []).filter(function (t) {
        return String(t.periode || '').substring(0, 7) === periodeTerpilih;
      });

      selJenis.innerHTML = '<option value="">-- Pilih Jenis Iuran --</option>' +
        tagihanBulanIni.map(function (t) {
          return '<option value="' + esc(t.id) + '">' + esc(t.namaIuran + ' (' + rupiah(t.sisa) + ')') + '</option>';
        }).join('');
    }

    window.pilihBulanBayarSimpleIuran = function () {
      const selBulanBayar = document.getElementById('simple-iuran-bulan-bayar');
      const elBulan = document.getElementById('byr-bulan');
      if (!selBulanBayar) return;
      const p = selBulanBayar.value;
      if (elBulan) elBulan.value = p;
      isiOpsiJenisSimpleIuran(p);
    };

    window.pilihJenisSimpleIuran = function () {
      const selJenis = document.getElementById('simple-iuran-jenis');
      const elTagihan = document.getElementById('byr-tagihan');
      const elNom = document.getElementById('byr-nom');
      if (!selJenis) return;

      const idTagihan = selJenis.value;
      const item = (STATE.cache.simpleTagihanWargaAktif || []).find(function (t) { return t.id === idTagihan; });
      if (!item) {
        if (elTagihan) elTagihan.value = '';
        if (elNom) elNom.value = '';
        return;
      }
      if (elTagihan) elTagihan.value = item.id;
      if (elNom) {
        elNom.max = item.sisa;
        elNom.value = item.sisa;
      }
    };

    window.bukaModalBayarQris = function (idTagihan) {
      const d = STATE.cache.iuran;
      const t = d.tagihan.find(function (x) { return x.id === idTagihan; });
      if (!t) return;
      const q = d.infoQris || {};
      const qrisSrc = q.qrisImageSrc || q.qrisUrl || '';
      const qrisBlock = qrisSrc
        ? '<div class="qris-box"><div style="font-weight:600;margin-bottom:8px;">' + esc(q.namaMerchant || 'QRIS Resmi Pengurus') + '</div>' +
        '<img src="' + esc(qrisSrc) + '" alt="QRIS Resmi" style="display:block;margin:0 auto 10px;"><div style="margin-top:8px;">' +
        '<a href="' + esc(qrisSrc) + '" download="QRIS-' + esc((q.namaMerchant || 'RT').replace(/\s+/g, '-')) + '.png" class="btn btn-secondary btn-sm">Simpan Gambar QRIS</a></div></div>'
        : '<div class="notice notice-warn">Pengurus belum mengunggah gambar QRIS resmi di menu Pengaturan. Anda tetap dapat mengirim konfirmasi pembayaran transfer.</div>';

      // Daftar semua bulan yang belum lunas milik KK ini (termasuk tunggakan bulan-bulan sebelumnya)
      const daftarBelumLunas = (d.belumLunasPerKk && d.belumLunasPerKk[t.idKeluarga] && d.belumLunasPerKk[t.idKeluarga].length)
        ? d.belumLunasPerKk[t.idKeluarga]
        : [t];
      STATE.cache.pilihanTagihanBayar = daftarBelumLunas;

      const opsiBulan = daftarBelumLunas.map(function (item) {
        const label = formatNamaBulan(item.periode) + ' — ' + item.namaIuran + ' (Sisa ' + rupiah(item.sisa) + ') [' + item.status + ']';
        return '<option value="' + esc(item.id) + '" data-periode="' + esc(item.periode) + '"' + (item.id === t.id ? ' selected' : '') + '>' + esc(label) + '</option>';
      }).join('');

      const infoTunggakLain = daftarBelumLunas.length > 1
        ? '<br><span style="font-size:11.5px;color:#b91c1c">Terdapat <strong>' + daftarBelumLunas.length + ' bulan</strong> tagihan yang belum lunas. Pilih bulan yang ingin dibayar di bawah.</span>'
        : '';

      const html = qrisBlock +
        '<div class="notice" id="byr-info-tagihan">Tagihan: <strong>' + esc(t.namaIuran) + ' (' + esc(formatNamaBulan(t.periode)) + ')</strong><br>Sisa Tagihan: <strong>' + rupiah(t.sisa) + '</strong>' +
        (d.izinkanBayarSebagian ? '<br><span style="font-size:11.5px">Pembayaran sebagian diaktifkan pengurus.</span>' : '') +
        infoTunggakLain + '</div>' +
        '<form onsubmit="submitKonfirmasiBayar(event)">' +
        '<input type="hidden" id="byr-tagihan" value="' + esc(t.id) + '">' +
        '<input type="hidden" id="byr-bulan" value="' + esc(String(t.periode || periodeIni()).substring(0, 7)) + '">' +
        '<div class="form-group"><label>Pembayaran untuk Bulan * (Menampilkan semua bulan belum lunas)</label>' +
        '<select id="byr-tagihan-pilih" required onchange="ubahPilihanBulanBayar()">' + opsiBulan + '</select></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Nominal Dibayar (Rp) *</label><input type="number" id="byr-nom" required min="1" max="' + t.sisa + '" value="' + t.sisa + '"' + (d.izinkanBayarSebagian ? '' : ' readonly') + '></div>' +
        '<div class="form-group"><label>Metode Pembayaran *</label><select id="byr-metode"><option value="QRIS">QRIS</option><option value="Transfer Bank">Transfer Bank</option></select></div>' +
        '</div>' +
        '<div class="form-group"><label>Unggah Bukti Pembayaran * (Wajib, foto atau screenshot)</label><input type="file" id="byr-file" accept="image/*" required></div>' +
        '<div class="form-group"><label>Catatan * (Wajib)</label><input type="text" id="byr-catatan" required placeholder="Misal: Pembayaran a.n. Budi bulan ' + esc(formatNamaBulan(t.periode)) + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-submit-bayar">Kirim Konfirmasi Pembayaran</button></form>';
      bukaModal('Pembayaran Iuran & Konfirmasi', html);
    };

    window.ubahPilihanBulanBayar = function () {
      const sel = document.getElementById('byr-tagihan-pilih');
      if (!sel) return;
      const idDipilih = sel.value;
      const daftar = STATE.cache.pilihanTagihanBayar || [];
      const item = daftar.find(function (x) { return x.id === idDipilih; });
      if (!item) return;

      document.getElementById('byr-tagihan').value = item.id;
      document.getElementById('byr-bulan').value = String(item.periode || '').substring(0, 7);
      const nomInput = document.getElementById('byr-nom');
      if (nomInput) {
        nomInput.max = item.sisa;
        nomInput.value = item.sisa;
      }
      const infoEl = document.getElementById('byr-info-tagihan');
      if (infoEl) {
        const izinkan = STATE.cache.iuran && STATE.cache.iuran.izinkanBayarSebagian;
        infoEl.innerHTML = 'Tagihan: <strong>' + esc(item.namaIuran) + ' (' + esc(formatNamaBulan(item.periode)) + ')</strong><br>Sisa Tagihan: <strong>' + rupiah(item.sisa) + '</strong>' +
          (izinkan ? '<br><span style="font-size:11.5px">Pembayaran sebagian diaktifkan pengurus.</span>' : '') +
          (daftar.length > 1 ? ('<br><span style="font-size:11.5px;color:#b91c1c">Terdapat <strong>' + daftar.length + ' bulan</strong> tagihan yang belum lunas.</span>') : '');
      }
    };

    window.submitKonfirmasiBayar = function (e) {
      e.preventDefault();
      const fileInput = document.getElementById('byr-file');
      const catatanVal = (document.getElementById('byr-catatan').value || '').trim();
      const bulanVal = (document.getElementById('byr-bulan').value || '').trim();
      if (!bulanVal) {
        toast('Pilih bulan pembayaran terlebih dahulu.', 'error');
        return;
      }
      if (!fileInput || !fileInput.files || !fileInput.files[0]) {
        toast('Unggah bukti pembayaran wajib diisi terlebih dahulu.', 'error');
        return;
      }
      if (!catatanVal) {
        toast('Catatan pembayaran wajib diisi.', 'error');
        return;
      }
      const btn = document.getElementById('btn-submit-bayar');
      btn.disabled = true;
      btn.textContent = 'Menyimpan & membuka WhatsApp...';

      // Buka tab terlebih dahulu secara sinkron agar tidak diblokir popup blocker HP/browser
      let waWindow = null;
      try {
        waWindow = window.open('about:blank', '_blank');
      } catch (errWin) { }

      const idTagihanBayar = document.getElementById('byr-tagihan').value;
      const tagihanBayar = (STATE.cache.simpleTagihanWargaAktif || []).concat(STATE.cache.pilihanTagihanBayar || [])
        .find(function (t) { return t.id === idTagihanBayar; }) || {};

      // Foto dikecilkan di HP dulu: cepat terkirim dan hemat Google Drive
      kompresGambarKeDataUrl(fileInput.files[0], 1800, 0.8).then(function (fileObj) {
        return api('iuran.kirimKonfirmasi', {
          idTagihan: idTagihanBayar,
          idKeluarga: tagihanBayar.idKeluarga || '',
          periodeBayar: bulanVal,
          nominalBayar: document.getElementById('byr-nom').value,
          metode: document.getElementById('byr-metode').value,
          catatanWarga: catatanVal,
          buktiBase64: fileObj ? fileObj.base64 : '',
          buktiMimeType: fileObj ? fileObj.mimeType : ''
        });
      }).then(function (res) {
        toast('Konfirmasi tercatat & diarahkan ke WhatsApp Bendahara.');
        muatIuran();

        if (res.waKonfirmasiUrl) {
          if (waWindow && !waWindow.closed) {
            waWindow.location.href = res.waKonfirmasiUrl;
          } else {
            window.open(res.waKonfirmasiUrl, '_blank', 'noopener');
          }
        } else if (waWindow && !waWindow.closed) {
          waWindow.close();
        }

        const htmlSukses =
          '<div class="notice notice-green">Konfirmasi pembayaran (ID: <code>' + esc(res.id) + '</code>) berhasil dicatat dan WhatsApp telah dibuka ke nomor tujuan' +
          (res.waBendahara ? (' (<strong>' + esc(res.waBendahara) + '</strong>)') : '') + '.</div>' +
          '<p style="font-size:13px;color:#374151;margin:0 0 14px;">Silakan tekan tombol <strong>Kirim</strong> di aplikasi WhatsApp Anda. Jika WhatsApp belum terbuka otomatis, klik tombol di bawah:</p>' +
          '<div style="display:grid;gap:8px;">' +
          '<a href="' + esc(res.waKonfirmasiUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block">Buka WhatsApp Sekarang</a>' +
          '<button type="button" class="btn btn-secondary btn-block" onclick="tutupModal()">Tutup</button>' +
          '</div>';
        bukaModal('Konfirmasi Pembayaran', htmlSukses);
      }).catch(function (err) {
        if (waWindow && !waWindow.closed) waWindow.close();
        btn.disabled = false;
        btn.textContent = 'Kirim Konfirmasi Pembayaran';
        toast(err.message, 'error');
      });
    };

    window.bukaModalCatatTunai = function (idTagihan) {
      const t = STATE.cache.iuran.tagihan.find(function (x) { return x.id === idTagihan; });
      if (!t) return;
      const html = '<form onsubmit="submitCatatTunai(event)">' +
        '<input type="hidden" id="tunai-tagihan" value="' + esc(t.id) + '">' +
        '<div class="notice">Mencatat pembayaran tunai langsung untuk <strong>' + esc(t.kepalaKeluarga) + ' (' + esc(t.noRumah) + ')</strong>. Sisa: <strong>' + rupiah(t.sisa) + '</strong>.</div>' +
        '<div class="form-group"><label>Nominal Diterima (Rp) *</label><input type="number" id="tunai-nom" required min="1" max="' + t.sisa + '" value="' + t.sisa + '"></div>' +
        '<div class="form-group"><label>Catatan</label><input type="text" id="tunai-catatan" value="Diterima tunai"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan & Catat ke Kas</button></form>';
      bukaModal('Catat Pembayaran Tunai', html);
    };

    window.submitCatatTunai = function (e) {
      e.preventDefault();
      api('iuran.catatTunai', {
        idTagihan: document.getElementById('tunai-tagihan').value,
        nominalBayar: document.getElementById('tunai-nom').value,
        catatan: document.getElementById('tunai-catatan').value
      }).then(function (res) {
        tutupModal();
        toast('Pembayaran dicatat (' + res.statusTagihan + ') dan masuk ke Kas.');
        muatIuran();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    let zoomScale = 1;
    let zoomPanX = 0;
    let zoomPanY = 0;
    let zoomSlides = [];
    let zoomSlideIdx = 0;
    let zoomHistoryPushed = false;

    function terapkanTransformZoom() {
      const img = document.getElementById('zoom-img-el');
      const overlay = document.getElementById('img-zoom-overlay');
      if (zoomScale <= 1) {
        zoomPanX = 0;
      }
      if (img) {
        img.style.transform = 'translate3d(' + zoomPanX + 'px, ' + zoomPanY + 'px, 0) scale(' + zoomScale + ')';
        img.style.cursor = zoomScale > 1 ? 'grab' : 'zoom-in';
      }
      if (overlay && zoomScale <= 1) {
        const alpha = Math.max(0.45, 0.94 - Math.min(0.45, Math.abs(zoomPanY) / 360));
        overlay.style.background = 'rgba(10, 15, 28, ' + alpha.toFixed(2) + ')';
      }
    }

    function perbaruiKontenSlideZoom() {
      if (!zoomSlides.length) return;
      const cur = zoomSlides[zoomSlideIdx];
      const img = document.getElementById('zoom-img-el');
      const titleMain = document.getElementById('zoom-title-main');
      const titleSub = document.getElementById('zoom-title-sub');
      zoomScale = 1;
      zoomPanX = 0;
      zoomPanY = 0;
      if (img) {
        img.src = cur.src;
        img.alt = cur.judul || 'Photo';
        if (cur.id) {
          img.onerror = function () { muatFallbackFotoDrive(img, cur.id); };
        }
      }
      if (titleMain) {
        titleMain.textContent = (zoomSlides.length > 1 ? ('[' + (zoomSlideIdx + 1) + '/' + zoomSlides.length + '] ') : '') + (cur.judul || 'Photo');
      }
      if (titleSub) {
        titleSub.textContent = cur.subjudul || '';
      }
      document.querySelectorAll('.zoom-thumb-item').forEach(function (btn, i) {
        btn.classList.toggle('active', i === zoomSlideIdx);
      });
      terapkanTransformZoom();
    }

    window.gantiSlideZoom = function (arah) {
      if (zoomSlides.length <= 1) return;
      zoomSlideIdx = (zoomSlideIdx + arah + zoomSlides.length) % zoomSlides.length;
      perbaruiKontenSlideZoom();
    };

    window.pilihSlideZoom = function (idx) {
      if (idx < 0 || idx >= zoomSlides.length) return;
      zoomSlideIdx = idx;
      perbaruiKontenSlideZoom();
    };

    window.bukaZoomGambar = function (src, judul, daftarSlide, indexAwal) {
      if (!src && (!daftarSlide || !daftarSlide.length)) return;
      zoomSlides = (Array.isArray(daftarSlide) && daftarSlide.length)
        ? daftarSlide
        : [{ src: src, judul: judul || 'Gambar', subjudul: '' }];
      zoomSlideIdx = typeof indexAwal === 'number' ? Math.max(0, Math.min(zoomSlides.length - 1, indexAwal)) : 0;
      zoomScale = 1;
      zoomPanX = 0;
      zoomPanY = 0;

      let overlay = document.getElementById('img-zoom-overlay');
      if (overlay) overlay.remove();

      if (!zoomHistoryPushed) {
        try {
          window.history.pushState({ menu: STATE.menuAktif, zoomOpen: true }, '');
          zoomHistoryPushed = true;
        } catch (e) { }
      }

      const multi = zoomSlides.length > 1;
      const thumbsHtml = multi
        ? ('<div class="zoom-thumbs">' + zoomSlides.map(function (s, i) {
          return '<button type="button" class="zoom-thumb-item' + (i === zoomSlideIdx ? ' active' : '') + '" onclick="pilihSlideZoom(' + i + ')">' +
            '<img src="' + esc(s.src) + '" alt="Thumb"></button>';
        }).join('') + '</div>')
        : '';

      overlay = document.createElement('div');
      overlay.id = 'img-zoom-overlay';
      overlay.className = 'zoom-overlay';
      overlay.innerHTML =
        '<div class="zoom-toolbar">' +
        '<div class="zoom-title-wrap">' +
        '<div class="zoom-title-main" id="zoom-title-main"></div>' +
        '<div class="zoom-title-sub" id="zoom-title-sub"></div>' +
        '</div>' +
        '<div class="zoom-controls">' +
        '<button type="button" class="zoom-icon-btn" title="Perkecil" onclick="ubahZoomGambar(-0.6)">&minus;</button>' +
        '<button type="button" class="zoom-icon-btn" title="Perbesar" onclick="ubahZoomGambar(0.6)">+</button>' +
        '<button type="button" class="zoom-close-circle" title="Tutup" onclick="tutupZoomGambar()">&times;</button>' +
        '</div>' +
        '</div>' +
        '<div class="zoom-stage" id="zoom-stage-el">' +
        (multi ? '<button type="button" class="zoom-nav-arrow zoom-nav-prev" onclick="event.stopPropagation();gantiSlideZoom(-1)">&#8249;</button>' : '') +
        '<img id="zoom-img-el" src="" alt="Photo" draggable="false">' +
        (multi ? '<button type="button" class="zoom-nav-arrow zoom-nav-next" onclick="event.stopPropagation();gantiSlideZoom(1)">&#8250;</button>' : '') +
        '</div>' +
        '<div class="zoom-bottom-bar" onclick="if(event.target===this)tutupZoomGambar()">' +
        thumbsHtml +
        '<div class="zoom-hint">' + (multi ? 'Geser kiri/kanan pindah photo &bull; ' : '') + 'Tarik ke bawah atau ketuk area gelap untuk menutup</div>' +
        '</div>';
      document.body.appendChild(overlay);

      const stage = document.getElementById('zoom-stage-el');
      let pinchStartDist = 0;
      let pinchStartScale = 1;
      let isPanning = false;
      let touchStartX = 0;
      let touchStartY = 0;
      let panOriginX = 0;
      let panOriginY = 0;
      let movedDuringTouch = false;
      let lastTapTime = 0;

      function jarakSentuh(t1, t2) {
        const dx = t1.clientX - t2.clientX;
        const dy = t1.clientY - t2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
      }

      // Klik pada area kosong di sekitar gambar langsung menutup viewer
      stage.addEventListener('click', function (e) {
        if (e.target === stage && !movedDuringTouch) {
          tutupZoomGambar();
        }
      });

      stage.addEventListener('touchstart', function (e) {
        movedDuringTouch = false;
        if (e.touches.length === 2) {
          e.preventDefault();
          isPanning = false;
          pinchStartDist = jarakSentuh(e.touches[0], e.touches[1]);
          pinchStartScale = zoomScale;
        } else if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          panOriginX = zoomPanX;
          panOriginY = zoomPanY;
          isPanning = true;

          const now = Date.now();
          if (now - lastTapTime < 260 && e.target && e.target.id === 'zoom-img-el') {
            e.preventDefault();
            if (zoomScale > 1.2) {
              zoomScale = 1;
              zoomPanX = 0;
              zoomPanY = 0;
            } else {
              zoomScale = 2.5;
            }
            terapkanTransformZoom();
            lastTapTime = 0;
            isPanning = false;
            return;
          }
          lastTapTime = now;
        }
      }, { passive: false });

      stage.addEventListener('touchmove', function (e) {
        if (e.touches.length === 2 && pinchStartDist > 0) {
          e.preventDefault();
          movedDuringTouch = true;
          const dist = jarakSentuh(e.touches[0], e.touches[1]);
          zoomScale = Math.min(5, Math.max(1, pinchStartScale * (dist / pinchStartDist)));
          terapkanTransformZoom();
        } else if (e.touches.length === 1 && isPanning) {
          const dx = e.touches[0].clientX - touchStartX;
          const dy = e.touches[0].clientY - touchStartY;
          if (Math.abs(dx) > 8 || Math.abs(dy) > 8) movedDuringTouch = true;

          if (zoomScale > 1) {
            e.preventDefault();
            zoomPanX = panOriginX + dx;
            zoomPanY = panOriginY + dy;
            terapkanTransformZoom();
          } else if (Math.abs(dy) > Math.abs(dx) && dy > 0) {
            // Tarik ke bawah untuk menutup photo dengan mulus
            e.preventDefault();
            zoomPanY = dy;
            terapkanTransformZoom();
          }
        }
      }, { passive: false });

      stage.addEventListener('touchend', function (e) {
        if (e.touches.length < 2) pinchStartDist = 0;
        if (e.touches.length === 0 && isPanning) {
          isPanning = false;
          if (zoomScale <= 1 && e.changedTouches && e.changedTouches[0]) {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            // Swipe bawah -> tutup photo
            if (dy > 75 && Math.abs(dy) > Math.abs(dx)) {
              tutupZoomGambar();
              return;
            }
            // Swipe kiri/kanan -> ganti photo dalam kategori yang sama
            if (zoomSlides.length > 1 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
              zoomPanY = 0;
              gantiSlideZoom(dx < 0 ? 1 : -1);
              return;
            }
            // Kembalikan ke posisi tengah jika tidak jadi tutup
            zoomPanY = 0;
            terapkanTransformZoom();
          }
        }
      });

      // Dukungan scroll wheel & drag mouse di laptop
      stage.addEventListener('wheel', function (e) {
        e.preventDefault();
        const step = e.deltaY < 0 ? 0.35 : -0.35;
        zoomScale = Math.min(5, Math.max(1, zoomScale + step));
        if (zoomScale <= 1) zoomPanY = 0;
        terapkanTransformZoom();
      }, { passive: false });

      stage.addEventListener('mousedown', function (e) {
        if (zoomScale <= 1) return;
        isPanning = true;
        touchStartX = e.clientX;
        touchStartY = e.clientY;
        panOriginX = zoomPanX;
        panOriginY = zoomPanY;
      });
      window.addEventListener('mousemove', function (e) {
        if (!isPanning || !document.getElementById('img-zoom-overlay') || zoomScale <= 1) return;
        zoomPanX = panOriginX + (e.clientX - touchStartX);
        zoomPanY = panOriginY + (e.clientY - touchStartY);
        terapkanTransformZoom();
      });
      window.addEventListener('mouseup', function () { isPanning = false; });

      perbaruiKontenSlideZoom();
    };
    window.ubahZoomGambar = function (delta) {
      zoomScale = Math.min(5, Math.max(1, zoomScale + delta));
      if (zoomScale <= 1) zoomPanY = 0;
      terapkanTransformZoom();
    };
    window.resetZoomGambar = function () {
      zoomScale = 1;
      zoomPanX = 0;
      zoomPanY = 0;
      terapkanTransformZoom();
    };
    window.tutupZoomGambar = function (dariPopState) {
      const overlay = document.getElementById('img-zoom-overlay');
      if (overlay) overlay.remove();
      if (zoomHistoryPushed && !dariPopState) {
        zoomHistoryPushed = false;
        try { window.history.back(); } catch (e) { }
      } else {
        zoomHistoryPushed = false;
      }
    };

    // Keyboard Esc & panah kiri/kanan saat melihat photo di laptop
    window.addEventListener('keydown', function (ev) {
      if (!document.getElementById('img-zoom-overlay')) return;
      if (ev.key === 'Escape') {
        tutupZoomGambar();
      } else if (ev.key === 'ArrowRight') {
        gantiSlideZoom(1);
      } else if (ev.key === 'ArrowLeft') {
        gantiSlideZoom(-1);
      }
    });

    window.bukaZoomBuktiAktif = function (judul) {
      bukaZoomGambar(STATE.cache.buktiZoomSrc, judul);
    };

    window.bukaDetailPembayaran = function (idPembayaran) {
      bukaModal('Detail Pembayaran', '<div style="padding:12px 0;color:#6b7280;">Memuat detail pembayaran &amp; bukti...</div>');
      api('iuran.detailPembayaran', { idPembayaran: idPembayaran }).then(function (p) {
        STATE.cache.buktiZoomSrc = p.buktiImageSrc || '';
        const judulZoom = 'Bukti Pembayaran ' + String(p.noRumah || '').replace(/'/g, '');
        const buktiHtml = p.buktiImageSrc
          ? '<div class="qris-box" style="margin-top:10px;"><div style="font-size:12px;color:#6b7280;margin-bottom:6px;">Bukti Pembayaran (klik gambar untuk memperbesar)</div>' +
          '<img src="' + esc(p.buktiImageSrc) + '" alt="Bukti Pembayaran" class="zoomable-img" onclick="bukaZoomBuktiAktif(\'' + esc(judulZoom) + '\')" style="max-width:100%;max-height:360px;object-fit:contain;display:block;margin:0 auto 8px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" onclick="bukaZoomBuktiAktif(\'' + esc(judulZoom) + '\')">Perbesar / Zoom Foto</button></div>'
          : '<div class="notice">Warga tidak melampirkan foto bukti pembayaran.</div>';

        const aksiVerifHtml = (p.bolehVerifikasi && p.statusVerifikasi === 'Menunggu Verifikasi')
          ? '<div style="margin-top:14px;padding-top:12px;border-top:1px solid #e5e7eb;">' +
          '<div class="form-group"><label>Catatan Bendahara</label><input type="text" id="det-catatan-bend" value="Cocok dengan mutasi pembayaran"></div>' +
          '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="btn btn-primary" style="flex:1" onclick="verifikasiDariDetail(\'' + esc(p.id) + '\',\'Disetujui\')">Setujui &amp; Catat ke Kas</button>' +
          '<button type="button" class="btn btn-danger" onclick="verifikasiDariDetail(\'' + esc(p.id) + '\',\'Ditolak\')">Tolak</button>' +
          '</div></div>'
          : '';

        const html =
          '<table style="width:100%;font-size:13px;border-collapse:collapse;">' +
          '<tr><td style="padding:5px 0;color:#6b7280;width:155px">ID Pembayaran</td><td style="padding:5px 0"><code>' + esc(p.id) + '</code></td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Status Verifikasi</td><td style="padding:5px 0">' + badgeStatus(p.statusVerifikasi) + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Warga / No Rumah</td><td style="padding:5px 0"><strong>' + esc(p.noRumah) + ' — ' + esc(p.kepalaKeluarga) + '</strong>' + (p.noWa ? (' (' + esc(p.noWa) + ')') : '') + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Tagihan</td><td style="padding:5px 0">' + esc(p.namaIuran) + ' (' + esc(formatNamaBulan(p.periode)) + ') &bull; Total ' + rupiah(p.nominalTagihan) + ' &bull; Sisa ' + rupiah(p.sisaTagihan) + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Nominal Dibayar</td><td style="padding:5px 0"><strong style="font-size:15px;color:#14532d">' + rupiah(p.nominalBayar) + '</strong> (' + esc(p.metode) + ')</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Waktu Konfirmasi</td><td style="padding:5px 0">' + esc(String(p.dibuatPada || '').substring(0, 19).replace('T', ' ')) + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Catatan Warga</td><td style="padding:5px 0">' + esc(p.catatanWarga) + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Diverifikasi Oleh</td><td style="padding:5px 0">' + esc(p.diverifikasiOleh) + (p.diverifikasiPada && p.diverifikasiPada !== '-' ? (' (' + esc(String(p.diverifikasiPada).substring(0, 16).replace('T', ' ')) + ')') : '') + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">Catatan Bendahara</td><td style="padding:5px 0">' + esc(p.catatanBendahara) + '</td></tr>' +
          '<tr><td style="padding:5px 0;color:#6b7280">ID Kas Terkait</td><td style="padding:5px 0"><code>' + esc(p.idKas) + '</code></td></tr>' +
          '</table>' +
          buktiHtml +
          aksiVerifHtml;
        bukaModal('Detail Pembayaran', html);
      }).catch(function (err) {
        tutupModal();
        toast(err.message, 'error');
      });
    };

    function prosesVerifikasiPembayaran(idPembayaran, keputusan, catatanBendahara) {
      // Buka tab WA secara sinkron saat Disetujui agar tidak diblokir popup blocker browser/HP
      let waWindow = null;
      if (keputusan === 'Disetujui') {
        try { waWindow = window.open('about:blank', '_blank'); } catch (errWin) { }
      }

      api('iuran.verifikasi', {
        idPembayaran: idPembayaran,
        keputusan: keputusan,
        catatanBendahara: catatanBendahara
      }).then(function (res) {
        toast('Pembayaran ' + keputusan + (res.statusTagihan ? ' — Tagihan: ' + res.statusTagihan : ''));
        muatIuran();

        if (keputusan === 'Disetujui' && res.waKonfirmasiLunasUrl) {
          if (waWindow && !waWindow.closed) {
            waWindow.location.href = res.waKonfirmasiLunasUrl;
          } else {
            window.open(res.waKonfirmasiLunasUrl, '_blank', 'noopener');
          }
          const htmlWa =
            '<div class="notice notice-green">Pembayaran telah <strong>Disetujui &amp; Dicatat ke Kas</strong>.</div>' +
            '<p style="font-size:13px;color:#374151;margin:0 0 12px;">WhatsApp konfirmasi lunas untuk <strong>' + esc(res.namaPembayar || 'Warga') + '</strong>' +
            (res.waPembayar ? (' (' + esc(res.waPembayar) + ')') : ' (nomor WA belum terdaftar, pilih kontak di WhatsApp)') +
            ' telah disiapkan. Jika belum terbuka otomatis, klik tombol di bawah:</p>' +
            '<div style="display:grid;gap:8px;">' +
            '<a href="' + esc(res.waKonfirmasiLunasUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block">Kirim WA ke Pembayar</a>' +
            '<button type="button" class="btn btn-secondary btn-block" onclick="tutupModal()">Tutup</button>' +
            '</div>';
          bukaModal('Konfirmasi Lunas ke Pembayar', htmlWa);
        } else {
          if (waWindow && !waWindow.closed) waWindow.close();
          tutupModal();
        }
      }).catch(function (err) {
        if (waWindow && !waWindow.closed) waWindow.close();
        toast(err.message, 'error');
      });
    }

    window.verifikasiDariDetail = function (idPembayaran, keputusan) {
      const cat = document.getElementById('det-catatan-bend') ? document.getElementById('det-catatan-bend').value : '';
      prosesVerifikasiPembayaran(
        idPembayaran,
        keputusan,
        cat || (keputusan === 'Disetujui' ? 'Cocok dengan mutasi pembayaran' : 'Mutasi belum masuk')
      );
    };

    window.verifikasiBayar = function (idPembayaran, keputusan) {
      const catatan = prompt('Catatan Bendahara untuk keputusan "' + keputusan + '":', keputusan === 'Disetujui' ? 'Cocok dengan mutasi pembayaran' : 'Mutasi belum masuk');
      if (catatan === null) return;
      prosesVerifikasiPembayaran(idPembayaran, keputusan, catatan);
    };

    // ============================================================
    // MODUL 4 — WHATSAPP (MANUAL & CLOUD API)
    // ============================================================
    function muatWhatsApp() {
      document.getElementById('page-title').textContent = 'Pengingat WhatsApp';
      document.getElementById('page-subtitle').textContent = 'Mode manual via tautan resmi wa.me dan opsi Cloud API otomatis';

      api('wa.daftar', { hanyaMenunggak: false }).then(function (d) {
        STATE.cache.wa = d;
        const st = d.statusCloudApi;
        const daftarAdaWa = d.daftar.filter(function (x) { return Boolean(x.waUrl); });
        let actions = '';
        if (daftarAdaWa.length > 0) {
          actions += '<button class="btn btn-primary btn-sm" onclick="kirimPengingatKeSemua()">Kirim Pengingat ke Semua (' + daftarAdaWa.length + ')</button>';
        }
        if (STATE.user.peran === 'Administrator') {
          actions += '<button class="btn btn-secondary btn-sm" onclick="bukaModalKredensialWa()">Konfigurasi Cloud API</button>';
        }
        if (st.siap) {
          actions += '<button class="btn btn-secondary btn-sm" onclick="jalankanWaOtomatisManual()">Jalankan Cloud API</button>';
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const infoCloud = '<div class="notice ' + (st.siap ? 'notice-green' : 'notice-warn') + '">' +
          '<strong>Mode Otomatis (WhatsApp Business Cloud API):</strong> ' +
          (st.siap ? ('Siap (Template: ' + esc(st.templateNama) + ', jeda ' + st.jedaHari + ' hari, aktif mulai tanggal 11).') : esc(st.alasanBelumSiap)) +
          '</div>';

        const rowsDaftar = d.daftar.map(function (item) {
          const tombol = item.waUrl
            ? '<button class="btn btn-primary btn-sm" onclick="kirimPengingatManual(\'' + esc(item.idTagihan) + '\')">Kirim Pengingat</button>'
            : '<span class="badge badge-gray">No WA Kosong</span>';
          return '<tr>' +
            '<td><strong>' + esc(item.noRumah) + '</strong> — ' + esc(item.kepalaKeluarga) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(item.noWa || '-') + '</span></td>' +
            '<td>' + esc(item.namaIuran) + ' (' + esc(item.periode) + ')<br><strong>' + rupiah(item.sisa) + '</strong></td>' +
            '<td>' + badgeStatus(item.statusTagihan) + '</td>' +
            '<td>' + (item.setujuWhatsApp ? '<span class="badge badge-green">Setuju</span>' : '<span class="badge badge-gray">Belum Setuju</span>') + '</td>' +
            '<td style="font-size:12px;color:#4b5563">' + esc(item.statusTerakhir) + '</td>' +
            '<td>' + tombol + '</td></tr>';
        }).join('');

        const rowsRiwayat = d.riwayat.map(function (r) {
          return '<tr>' +
            '<td>' + esc(String(r.dibuatPada || '').substring(0, 16).replace('T', ' ')) + '</td>' +
            '<td>' + esc(r.namaPenerima) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(r.noWa) + '</span></td>' +
            '<td>' + esc(r.mode) + '</td>' +
            '<td>' + badgeStatus(r.status) + '</td>' +
            '<td style="font-size:12px">' + esc(r.responApi || r.pesanRingkas) + '</td></tr>';
        }).join('');

        const totalSisaWa = d.daftar.reduce(function (acc, x) { return acc + x.sisa; }, 0);
        const siapWaCount = d.daftar.filter(function (x) { return x.waUrl && x.setujuWhatsApp; }).length;
        const kpiWa = '<div class="grid-3">' +
          '<div class="kpi-card kpi-red clickable" onclick="bukaIuranDenganFilter(\'Menunggak\')"><div class="kpi-head"><span>Tagihan belum lunas</span><span class="kpi-pill">' + d.daftar.length + '</span></div><div class="kpi-body"><div class="kpi-meta">Total sisa tagihan</div><div class="kpi-value">' + rupiah(totalSisaWa) + '</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="window.scrollTo({top:320,behavior:\'smooth\'})"><div class="kpi-head"><span>Siap dikirim pengingat</span></div><div class="kpi-body"><div class="kpi-meta">Nomor WA tersedia &amp; setuju</div><div class="kpi-value">' + siapWaCount + ' Warga</div></div></div>' +
          '<div class="kpi-card kpi-blue clickable" onclick="window.scrollTo({top:document.body.scrollHeight,behavior:\'smooth\'})"><div class="kpi-head"><span>Riwayat pengingat</span></div><div class="kpi-body"><div class="kpi-meta">Cloud API: ' + (st.siap ? 'Aktif' : 'Manual') + '</div><div class="kpi-value">' + d.riwayat.length + ' Catatan</div></div></div>' +
          '</div>';

        const mobileWaDaftar = d.daftar.map(function (item) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(item.noRumah) + ' — ' + esc(item.kepalaKeluarga) + '</div>' +
            '<div class="m-card-sub">' + esc(item.namaIuran) + ' (' + esc(item.periode) + ') &bull; WA: ' + esc(item.noWa || '-') + '</div></div>' +
            badgeStatus(item.statusTagihan) +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;">' +
            '<strong style="font-size:16px;color:#b91c1c">' + rupiah(item.sisa) + '</strong>' +
            '<span class="m-card-sub">' + (item.setujuWhatsApp ? 'Setuju WA' : 'Belum Setuju WA') + '</span>' +
            '</div>' +
            '<div class="m-card-sub">Terakhir: ' + esc(item.statusTerakhir) + '</div>' +
            '<div class="m-card-actions">' +
            (item.waUrl ? '<button class="btn btn-primary btn-sm" onclick="kirimPengingatManual(\'' + esc(item.idTagihan) + '\')">Kirim Pengingat</button>' : '<span class="badge badge-gray">No WA Kosong</span>') +
            '</div></div>';
        }).join('');

        const mobileWaRiwayat = d.riwayat.map(function (r) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(r.namaPenerima) + '</div>' +
            '<div class="m-card-sub">' + esc(String(r.dibuatPada || '').substring(0, 16).replace('T', ' ')) + ' &bull; ' + esc(r.mode) + '</div></div>' +
            badgeStatus(r.status) +
            '</div>' +
            '<div class="m-card-sub">' + esc(r.responApi || r.pesanRingkas) + '</div></div>';
        }).join('');

        document.getElementById('main-content').innerHTML = kpiWa + infoCloud +
          '<div class="card"><div class="card-header"><h3 class="card-title">Daftar Tagihan Belum Lunas (Mode Manual)</h3></div>' +
          '<div class="notice">Mode manual membuka aplikasi WhatsApp dengan pesan yang sudah terisi. Pengurus tetap menekan tombol <strong>Kirim</strong> di WhatsApp, dan sistem hanya mencatat status <em>Tautan Dibuka</em>.</div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Warga</th><th>Tagihan</th><th>Status</th><th>Persetujuan WA</th><th>Pengingat Terakhir</th><th>Aksi</th></tr></thead><tbody>' +
          (rowsDaftar || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Tidak ada tagihan belum lunas.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileWaDaftar || '<div style="text-align:center;color:#6b7280;padding:16px 0">Tidak ada tagihan belum lunas.</div>') + '</div></div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Riwayat Pengingat WhatsApp</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Waktu</th><th>Penerima</th><th>Mode</th><th>Status</th><th>Keterangan</th></tr></thead><tbody>' +
          (rowsRiwayat || '<tr><td colspan="5" style="text-align:center;color:#6b7280">Belum ada riwayat pengingat.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileWaRiwayat || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada riwayat pengingat.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.kirimPengingatManual = function (idTagihan) {
      // Buka tab sinkron agar tidak diblokir popup blocker (sama seperti konfirmasi pembayaran di Iuran)
      let waWindow = null;
      try {
        waWindow = window.open('about:blank', '_blank');
      } catch (e) { }

      api('wa.catatManual', { idTagihan: idTagihan }).then(function (res) {
        if (res.waUrl) {
          if (waWindow && !waWindow.closed) {
            waWindow.location.href = res.waUrl;
          } else {
            window.open(res.waUrl, '_blank', 'noopener');
          }
        } else if (waWindow && !waWindow.closed) {
          waWindow.close();
        }
        toast('Tautan WhatsApp dibuka (status dicatat: Tautan Dibuka).');
        muatWhatsApp();
        const htmlInfo =
          '<div class="notice notice-green">WhatsApp diarahkan ke <strong>' + esc(res.log.namaPenerima) + '</strong> (' + esc(res.log.noWa) + '). Status dicatat: <em>Tautan Dibuka</em>.</div>' +
          '<p style="font-size:13px;color:#374151;margin:0 0 12px;">Silakan tekan tombol <strong>Kirim</strong> di aplikasi WhatsApp Anda. Jika belum terbuka otomatis, klik tombol di bawah:</p>' +
          '<div style="display:grid;gap:8px;">' +
          '<a href="' + esc(res.waUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block">Buka WhatsApp Sekarang</a>' +
          '<button type="button" class="btn btn-secondary btn-block" onclick="tutupModal()">Tutup</button>' +
          '</div>';
        bukaModal('Pengingat WhatsApp', htmlInfo);
      }).catch(function (err) {
        if (waWindow && !waWindow.closed) waWindow.close();
        toast(err.message, 'error');
      });
    };

    let antreanWa = [];
    let idxAntreanWa = 0;

    window.kirimPengingatKeSemua = function () {
      const d = STATE.cache.wa;
      if (!d) return;

      // Jika WhatsApp Business Cloud API aktif & siap, kirim langsung ke semua melalui API
      if (d.statusCloudApi && d.statusCloudApi.siap) {
        if (!confirm('WhatsApp Cloud API aktif. Kirim pengingat otomatis ke semua warga yang menunggak dan menyetujui WA sekarang?')) return;
        jalankanWaOtomatisManual();
        return;
      }

      // Mode Manual: antrean kirim cepat ke semua nomor WA terdaftar (membuka warga ke-1 langsung)
      antreanWa = d.daftar.filter(function (x) { return Boolean(x.waUrl); });
      if (antreanWa.length === 0) {
        toast('Tidak ada warga belum lunas yang memiliki nomor WhatsApp terdaftar.', 'error');
        return;
      }
      idxAntreanWa = 0;
      prosesItemAntreanWa(0);
    };

    window.prosesItemAntreanWa = function (index) {
      if (index >= antreanWa.length) {
        bukaModal('Pengingat Selesai',
          '<div class="notice notice-green">Seluruh ' + antreanWa.length + ' tautan pengingat WhatsApp sudah diproses.</div>' +
          '<button type="button" class="btn btn-primary btn-block" onclick="tutupModal();muatWhatsApp()">Selesai</button>');
        return;
      }
      idxAntreanWa = index;
      const item = antreanWa[index];

      // Buka WhatsApp langsung secara sinkron dari klik pengguna
      let waWin = null;
      try {
        waWin = window.open(item.waUrl, '_blank', 'noopener');
      } catch (e) { }

      // Catat log Tautan Dibuka di background
      api('wa.catatManual', { idTagihan: item.idTagihan }).catch(function () { });

      const sisaBerikut = antreanWa[index + 1];
      const teksRekapGrup = '*Pengingat Iuran Belum Lunas*\n' + antreanWa.map(function (x, i) {
        return (i + 1) + '. ' + x.kepalaKeluarga + ' (' + x.noRumah + ', WA: ' + x.noWa + ') — ' + x.namaIuran + ' ' + x.periode + ': ' + rupiah(x.sisa);
      }).join('\n') + '\n\nPembayaran dapat dilakukan melalui QRIS di portal RT. Terima kasih.';
      const urlGrupWa = 'https://wa.me/?text=' + encodeURIComponent(teksRekapGrup);

      const html =
        '<div class="notice notice-green">Memproses <strong>' + (index + 1) + ' dari ' + antreanWa.length + '</strong> nomor WhatsApp terdaftar.</div>' +
        '<div style="padding:10px 12px;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:12px;">' +
        '<div style="font-weight:700;">' + esc(item.noRumah) + ' — ' + esc(item.kepalaKeluarga) + '</div>' +
        '<div style="font-size:12.5px;color:#4b5563;">WA: ' + esc(item.noWa) + ' &bull; ' + esc(item.namaIuran) + ' (' + esc(item.periode) + ') &bull; <strong>' + rupiah(item.sisa) + '</strong></div>' +
        '</div>' +
        '<div style="display:grid;gap:8px;">' +
        '<a href="' + esc(item.waUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-block">Buka Ulang WA ' + esc(item.kepalaKeluarga) + '</a>' +
        (sisaBerikut
          ? '<button type="button" class="btn btn-primary btn-block" onclick="prosesItemAntreanWa(' + (index + 1) + ')">Lanjut Kirim ke Berikutnya (' + (index + 2) + '/' + antreanWa.length + ': ' + esc(sisaBerikut.kepalaKeluarga) + ')</button>'
          : '<button type="button" class="btn btn-primary btn-block" onclick="tutupModal();muatWhatsApp()">Selesai (' + antreanWa.length + '/' + antreanWa.length + ')</button>') +
        '<a href="' + esc(urlGrupWa) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-block">Bagikan Rekap Semua ke Grup WA</a>' +
        '</div>';
      bukaModal('Kirim Pengingat ke Semua (' + (index + 1) + '/' + antreanWa.length + ')', html);
    };

    window.bukaModalKredensialWa = function () {
      const html = '<form onsubmit="submitKredensialWa(event)">' +
        '<div class="notice">Token disimpan di <strong>Script Properties</strong> Google Apps Script, bukan di Google Sheets.</div>' +
        '<div class="form-group"><label>Access Token WhatsApp Cloud API (Meta)</label><input type="password" id="wa-token" placeholder="EAA..."></div>' +
        '<div class="form-group"><label>Phone Number ID</label><input type="text" id="wa-phone-id" placeholder="Contoh: 123456789012345"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Kredensial Aman</button></form>';
      bukaModal('Konfigurasi WhatsApp Cloud API', html);
    };

    window.submitKredensialWa = function (e) {
      e.preventDefault();
      api('wa.simpanKredensial', {
        token: document.getElementById('wa-token').value,
        phoneNumberId: document.getElementById('wa-phone-id').value
      }).then(function () {
        tutupModal();
        toast('Kredensial WhatsApp Cloud API disimpan di Script Properties.');
        muatWhatsApp();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.jalankanWaOtomatisManual = function () {
      api('wa.jalankanOtomatis', {}).then(function (res) {
        toast(res.dijalankan ? ('Selesai: ' + res.terkirim + ' diterima API, ' + res.gagal + ' gagal, ' + res.dilewati + ' dilewati.') : res.alasan);
        muatWhatsApp();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 5 — KAS RT/RW (TERINTEGRASI RINGKASAN DASHBOARD)
    // ============================================================
    let kasFilter = { mode: 'bulanan', periode: periodeIni(), tahun: String(new Date().getFullYear()) };
    function muatKas() {
      document.getElementById('page-title').textContent = 'Kas RT/RW';
      document.getElementById('page-subtitle').textContent = 'Ringkasan keuangan, grafik kas, iuran, dan buku kas transparan';

      Promise.all([
        api('kas.laporan', kasFilter),
        api('dashboard.ringkasan', {})
      ]).then(function (results) {
        const d = results[0];
        const dash = results[1] || {};
        const r = dash.ringkasan || {};
        STATE.cache.kas = d;

        let actions = bolehEksporKas()
          ? '<button class="btn btn-secondary btn-sm" onclick="eksporKasExcel()">Ekspor Excel / Sheets</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="eksporKasPdf()">Cetak / PDF</button>'
          : '';
        if (d.bolehCatat) {
          actions = '<button class="btn btn-primary btn-sm" onclick="bukaFormKas()">+ Catat Transaksi</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaModalKasUangLama()">Kas Uang Lama</button>' + actions;
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const filterHtml = '<div class="toolbar"><div class="toolbar-filters">' +
          '<select id="kas-mode" onchange="ubahModeKas()">' +
          '<option value="bulanan"' + (kasFilter.mode === 'bulanan' ? ' selected' : '') + '>Rekap Bulanan</option>' +
          '<option value="tahunan"' + (kasFilter.mode === 'tahunan' ? ' selected' : '') + '>Rekap Tahunan</option>' +
          '<option value="semua"' + (kasFilter.mode === 'semua' ? ' selected' : '') + '>Semua Periode</option>' +
          '</select>' +
          (kasFilter.mode === 'bulanan' ? renderSelectPeriode('kas-periode', kasFilter.periode, false) : '') +
          (kasFilter.mode === 'tahunan' ? '<input type="number" id="kas-tahun" style="width:100px" value="' + esc(kasFilter.tahun) + '">' : '') +
          '<button class="btn btn-secondary btn-sm" onclick="terapkanFilterKas()">Tampilkan</button>' +
          '</div></div>';

        const bolehSetorRw = !adalahModePublik() && STATE.user.peran !== 'Warga';
        const klikRwKas = bolehSetorRw ? ' clickable" onclick="bukaHalaman(\'setorrw\')"' : '"';

        const summary = '<div class="kpi-row-single">' +
          '<div class="kpi-card kpi-blue clickable" onclick="' + (d.bolehCatat ? 'bukaModalKasUangLama()' : 'pilihFilterKasCepat(\'\')') + '"><div class="kpi-head"><span>Kas uang lama</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.kasUangLama || 0) + '</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="pilihFilterKasCepat(\'Pemasukan\')"><div class="kpi-head"><span>Total pemasukan</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.totalPemasukan) + '</div></div></div>' +
          '<div class="kpi-card kpi-red clickable" onclick="pilihFilterKasCepat(\'Pengeluaran\')"><div class="kpi-head"><span>Total pengeluaran</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.totalPengeluaran) + '</div></div></div>' +
          '<div class="kpi-card kpi-amber' + klikRwKas + '><div class="kpi-head"><span>Setor ke RW</span><span class="kpi-pill">' + (d.jumlahRumahLunas || 0) + '</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.setorRw || 0) + '</div></div></div>' +
          '<div class="kpi-card kpi-red' + klikRwKas + '><div class="kpi-head"><span>Honor penagih</span><span class="kpi-pill">' + (d.jumlahRumahLunas || 0) + '</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.honorPenagih || 0) + '</div></div></div>' +
          '<div class="kpi-card kpi-blue clickable" onclick="pilihFilterKasCepat(\'\')"><div class="kpi-head"><span>Total saldo kas</span></div><div class="kpi-body"><div class="kpi-value">' + rupiah(d.saldoKasBersih !== undefined ? d.saldoKasBersih : d.saldoAkhir) + '</div></div></div>' +
          '</div>';

        // Ringkasan cepat dari Dashboard (Rumah Aktif, Warga, Tunggakan, Grafik 6 Bulan, Progres Iuran)
        const grafikData = dash.grafikKas || [];
        const maxKas = Math.max(1, ...grafikData.map(function (g) { return Math.max(g.pemasukan || 0, g.pengeluaran || 0); }));
        const grafikKasHtml = grafikData.map(function (g) {
          const hIn = Math.max(2, Math.round(((g.pemasukan || 0) / maxKas) * 100));
          const hOut = Math.max(2, Math.round(((g.pengeluaran || 0) / maxKas) * 100));
          return '<div class="chart-col">' +
            '<div class="chart-pair">' +
            '<div class="bar-in" style="height:' + hIn + 'px" title="Masuk: ' + rupiah(g.pemasukan) + '"></div>' +
            '<div class="bar-out" style="height:' + hOut + 'px" title="Keluar: ' + rupiah(g.pengeluaran) + '"></div>' +
            '</div>' +
            '<div class="chart-lbl">' + esc(g.label) + '</div></div>';
        }).join('');

        const totalIuran = Math.max(1, (r.iuranLunas || 0) + (r.iuranSebagian || 0) + (r.iuranBelumBayar || 0) + (r.iuranMenunggak || 0));
        const persenLunas = Math.round(((r.iuranLunas || 0) / totalIuran) * 100);

        const infoLingkunganHtml =
          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px;">' +
          '<div onclick="bukaHalaman(\'warga\')" style="cursor:pointer;background:#edf6f0;border:1px solid #cce3d4;border-radius:8px;padding:8px 10px;">' +
          '<div style="font-size:11px;color:#4b5563;">Rumah aktif</div>' +
          '<div style="font-size:15px;font-weight:700;color:#14532d;">' + (r.jumlahKk || 0) + ' / ' + (r.targetTotalRumah || 97) + '</div>' +
          '</div>' +
          '<div onclick="bukaHalaman(\'warga\')" style="cursor:pointer;background:#eff6ff;border:1px solid #dbeafe;border-radius:8px;padding:8px 10px;">' +
          '<div style="font-size:11px;color:#4b5563;">Warga aktif</div>' +
          '<div style="font-size:15px;font-weight:700;color:#1d4ed8;">' + (r.jumlahWarga || 0) + ' Orang</div>' +
          '</div>' +
          '<div onclick="bukaIuranDenganFilter(\'Menunggak\')" style="cursor:pointer;background:#fdf0f0;border:1px solid #f6dada;border-radius:8px;padding:8px 10px;">' +
          '<div style="font-size:11px;color:#4b5563;">Tunggakan (' + (r.iuranMenunggak || 0) + ')</div>' +
          '<div style="font-size:15px;font-weight:700;color:#b91c1c;">' + rupiah(r.totalTunggakanNominal || 0) + '</div>' +
          '</div>' +
          '</div>' +
          '<div style="margin-bottom:12px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:12px;color:#4b5563;margin-bottom:4px;"><span>Progres Pelunasan Iuran</span><strong>' + persenLunas + '%</strong></div>' +
          '<div style="height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;"><div style="width:' + persenLunas + '%;height:100%;background:#14532d;"></div></div>' +
          '</div>' +
          '<div class="chart-bars" style="height:125px;">' + grafikKasHtml + '</div>' +
          '<div class="chart-legend"><span><span class="dot" style="background:#14532d"></span>Pemasukan</span><span><span class="dot" style="background:#9ca3af"></span>Pengeluaran</span></div>';

        const rincianMasuk = (d.rekapKategori || []).filter(function (k) { return k.jenis === 'Pemasukan'; });
        const rincianKeluar = (d.rekapKategori || []).filter(function (k) { return k.jenis === 'Pengeluaran'; });

        const listMasukHtml = rincianMasuk.length
          ? rincianMasuk.map(function (k) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px;">' +
              '<span><strong>' + esc(k.kategori) + '</strong> <span style="color:#6b7280;font-size:12px;">(' + k.jumlahTransaksi + 'x)</span></span>' +
              '<strong style="color:#14532d;">+' + rupiah(k.total) + '</strong></div>';
          }).join('')
          : '<div style="color:#6b7280;font-size:12.5px;padding:4px 0;">Belum ada pemasukan pada periode ini.</div>';

        const listKeluarItems = rincianKeluar.map(function (k) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px;">' +
            '<span><strong>' + esc(k.kategori) + '</strong> <span style="color:#6b7280;font-size:12px;">(' + k.jumlahTransaksi + 'x)</span></span>' +
            '<strong style="color:#b91c1c;">-' + rupiah(k.total) + '</strong></div>';
        }).join('') +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px;">' +
          '<span><strong>Setor ke RW</strong> <span style="color:#6b7280;font-size:12px;">(' + (d.jumlahRumahLunas || 0) + ' rmh)</span></span>' +
          '<strong style="color:#b91c1c;">-' + rupiah(d.setorRw || 0) + '</strong></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;font-size:13px;">' +
          '<span><strong>Honor Penagih</strong> <span style="color:#6b7280;font-size:12px;">(' + (d.jumlahRumahLunas || 0) + ' rmh)</span></span>' +
          '<strong style="color:#b91c1c;">-' + rupiah(d.honorPenagih || 0) + '</strong></div>';

        const totalKeluarDanPotongan = (d.totalPengeluaran || 0) + (d.setorRw || 0) + (d.honorPenagih || 0);
        const rincianCard = '<div class="grid-2">' +
          '<div class="card" style="margin-bottom:0;"><div class="card-header"><h3 class="card-title">Ringkasan Lingkungan &amp; Grafik Kas</h3></div>' + infoLingkunganHtml + '</div>' +
          '<div class="card" style="margin-bottom:0;">' +
          '<div class="card-header" style="margin-bottom:6px;"><h3 class="card-title">Rincian Pemasukan</h3><strong style="color:#14532d;font-size:13.5px;">+' + rupiah(d.totalPemasukan) + '</strong></div>' +
          listMasukHtml +
          '<div class="card-header" style="margin:14px 0 6px;padding-top:10px;border-top:1px solid #e5e7eb;"><h3 class="card-title">Pengeluaran, Setor RW &amp; Honor</h3><strong style="color:#b91c1c;font-size:13.5px;">-' + rupiah(totalKeluarDanPotongan) + '</strong></div>' +
          listKeluarItems +
          '</div>' +
          '</div>';

        const rows = d.transaksi.map(function (t) {
          return '<tr>' +
            '<td>' + esc(t.tanggal) + '</td>' +
            '<td>' + (t.jenis === 'Pemasukan' ? '<span class="badge badge-green">Pemasukan</span>' : '<span class="badge badge-red">Pengeluaran</span>') + '</td>' +
            '<td>' + esc(t.kategori) + '</td>' +
            '<td>' + esc(t.keterangan) + '</td>' +
            '<td style="font-weight:600;white-space:nowrap">' + rupiah(t.nominal) + '</td>' +
            '<td>' + (t.buktiUrl ? '<a href="' + esc(t.buktiUrl) + '" target="_blank" class="btn btn-secondary btn-sm">Bukti</a>' : '-') + '</td></tr>';
        }).join('');

        const mobileKasCards = d.transaksi.map(function (t) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(t.kategori) + '</div>' +
            '<div class="m-card-sub">' + esc(t.tanggal) + '</div></div>' +
            (t.jenis === 'Pemasukan' ? '<span class="badge badge-green">Pemasukan</span>' : '<span class="badge badge-red">Pengeluaran</span>') +
            '</div>' +
            '<div style="font-size:13px;color:#374151;margin:4px 0;">' + esc(t.keterangan) + '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
            '<strong style="font-size:15px;color:' + (t.jenis === 'Pemasukan' ? '#14532d' : '#b91c1c') + '">' + rupiah(t.nominal) + '</strong>' +
            (t.buktiUrl ? '<a href="' + esc(t.buktiUrl) + '" target="_blank" class="btn btn-secondary btn-sm">Bukti</a>' : '') +
            '</div></div>';
        }).join('');

        document.getElementById('main-content').innerHTML = summary + rincianCard +
          '<div class="card">' + filterHtml +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Keterangan</th><th>Nominal</th><th>Bukti</th></tr></thead><tbody>' +
          (rows || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Belum ada transaksi pada periode ini.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileKasCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada transaksi pada periode ini.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.ubahModeKas = function () {
      kasFilter.mode = document.getElementById('kas-mode').value;
      muatKas();
    };
    window.terapkanFilterKas = function () {
      if (document.getElementById('kas-periode')) kasFilter.periode = document.getElementById('kas-periode').value;
      if (document.getElementById('kas-tahun')) kasFilter.tahun = document.getElementById('kas-tahun').value;
      kasFilter.jenis = '';
      muatKas();
    };
    window.pilihFilterKasCepat = function (jenis) {
      kasFilter.jenis = jenis || '';
      muatKas();
    };

    window.bukaModalKasUangLama = function () {
      const saatIni = (STATE.cache.kas && STATE.cache.kas.kasUangLama) || 0;
      const html = '<div class="notice">Masukkan jumlah kas / uang saldo sebelumnya sebelum pencatatan aplikasi. Total saldo kas akan otomatis dihitung dari <strong>Kas Uang Lama + Pemasukan - Pengeluaran</strong>.</div>' +
        '<form onsubmit="submitKasUangLama(event)">' +
        '<div class="form-group"><label>Nominal Kas Uang Lama (Rp) *</label><input type="number" id="kas-lama-nom" required min="0" value="' + esc(saatIni) + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Kas Uang Lama</button></form>';
      bukaModal('Atur Kas Uang Lama', html);
    };

    window.submitKasUangLama = function (e) {
      e.preventDefault();
      api('kas.simpanUangLama', { nominal: document.getElementById('kas-lama-nom').value }).then(function (res) {
        tutupModal();
        toast('Kas uang lama diperbarui menjadi ' + rupiah(res.kasUangLama));
        muatKas();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.bukaFormKas = function () {
      const html = '<form onsubmit="submitKas(event)">' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Jenis Transaksi</label><select id="fkas-jenis"><option value="Pemasukan">Pemasukan</option><option value="Pengeluaran">Pengeluaran</option></select></div>' +
        '<div class="form-group"><label>Tanggal</label><input type="date" id="fkas-tgl" required value="' + new Date().toISOString().substring(0, 10) + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Sumber / Kategori *</label><input type="text" id="fkas-kat" list="daftar-kat-kas" required placeholder="Mis. Iuran, Donasi, Operasional, Perbaikan"><datalist id="daftar-kat-kas">' +
        '<option value="Iuran"><option value="Donasi / Sumbangan"><option value="Usaha / Sewa Aset"><option value="Keamanan"><option value="Kebersihan"><option value="Operasional"><option value="Perbaikan Fasilitas"><option value="Kegiatan Warga"><option value="Sosial"><option value="Lainnya">' +
        '</datalist></div>' +
        '<div class="form-group"><label>Nominal (Rp) *</label><input type="number" id="fkas-nom" required min="1"></div>' +
        '</div>' +
        '<div class="form-group"><label>Keterangan Rinci (Dari mana / Untuk apa) *</label><textarea id="fkas-ket" required placeholder="Contoh: Pemasukan dari sumbangan warga Blok E1 / Pengeluaran untuk pembelian lampu jalan"></textarea></div>' +
        '<div class="form-group"><label>Bukti Transaksi (Opsional, maks 3 MB)</label><input type="file" id="fkas-file" accept="image/*"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-submit-kas">Simpan Transaksi</button></form>';
      bukaModal('Catat Transaksi Kas', html);
    };

    window.submitKas = function (e) {
      e.preventDefault();
      const btn = document.getElementById('btn-submit-kas');
      btn.disabled = true;
      bacaFileBase64(document.getElementById('fkas-file')).then(function (f) {
        return api('kas.tambah', {
          jenis: document.getElementById('fkas-jenis').value,
          tanggal: document.getElementById('fkas-tgl').value,
          kategori: document.getElementById('fkas-kat').value,
          nominal: document.getElementById('fkas-nom').value,
          keterangan: document.getElementById('fkas-ket').value,
          buktiBase64: f ? f.base64 : '',
          buktiMimeType: f ? f.mimeType : ''
        });
      }).then(function () {
        tutupModal();
        toast('Transaksi kas berhasil dicatat.');
        muatKas();
      }).catch(function (err) {
        btn.disabled = false;
        toast(err.message, 'error');
      });
    };

    function bolehEksporKas() {
      return adalahPengurusInti() && STATE.user.peran !== 'CCTV';
    }

    window.bukaModalEksporKas = function (format) {
      const periodeAktif = (document.getElementById('kas-periode') && document.getElementById('kas-periode').value) || kasFilter.periode || periodeIni();
      const tahunAktif = (document.getElementById('kas-tahun') && document.getElementById('kas-tahun').value) || kasFilter.tahun || String(new Date().getFullYear());
      const modeAktif = (document.getElementById('kas-mode') && document.getElementById('kas-mode').value) || kasFilter.mode || 'bulanan';
      const judul = format === 'pdf' ? 'Cetak / Unduh Laporan Kas (PDF)' : 'Ekspor Laporan Kas (Excel / Sheets)';
      const tombol = format === 'pdf' ? 'Buat & Buka PDF' : 'Ekspor Excel / Sheets';

      const html = '<form onsubmit="jalankanEksporKas(event, \'' + esc(format) + '\')">' +
        '<div class="form-group"><label>Jenis Periode</label>' +
        '<select id="ekspor-kas-mode" onchange="toggleInputPeriodeEksporKas()">' +
        '<option value="bulanan"' + (modeAktif === 'bulanan' ? ' selected' : '') + '>Per Bulan</option>' +
        '<option value="tahunan"' + (modeAktif === 'tahunan' ? ' selected' : '') + '>Per Tahun</option>' +
        '<option value="semua"' + (modeAktif === 'semua' ? ' selected' : '') + '>Semua Periode</option>' +
        '</select></div>' +
        '<div class="form-group" id="wrap-ekspor-bulan"' + (modeAktif === 'bulanan' ? '' : ' style="display:none"') + '>' +
        '<label>Pilih Bulan</label>' + renderSelectPeriode('ekspor-kas-periode', periodeAktif, false) + '</div>' +
        '<div class="form-group" id="wrap-ekspor-tahun"' + (modeAktif === 'tahunan' ? '' : ' style="display:none"') + '>' +
        '<label>Pilih Tahun</label><input type="number" id="ekspor-kas-tahun" value="' + esc(tahunAktif) + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-ekspor-kas-go">' + tombol + '</button>' +
        '</form>';
      bukaModal(judul, html);
    };

    window.toggleInputPeriodeEksporKas = function () {
      const m = document.getElementById('ekspor-kas-mode').value;
      document.getElementById('wrap-ekspor-bulan').style.display = m === 'bulanan' ? '' : 'none';
      document.getElementById('wrap-ekspor-tahun').style.display = m === 'tahunan' ? '' : 'none';
    };

    window.jalankanEksporKas = function (e, format) {
      e.preventDefault();
      const mode = document.getElementById('ekspor-kas-mode').value;
      const filterEkspor = {
        mode: mode,
        periode: document.getElementById('ekspor-kas-periode') ? document.getElementById('ekspor-kas-periode').value : periodeIni(),
        tahun: document.getElementById('ekspor-kas-tahun') ? document.getElementById('ekspor-kas-tahun').value : String(new Date().getFullYear())
      };
      mintaIzinUnduh(format === 'pdf' ? 'PDF Laporan Kas' : 'Excel Laporan Kas', function (izin) {
        filterEkspor.izin = izin;
        if (format === 'pdf') {
          return api('kas.eksporPdf', filterEkspor).then(function (res) {
            function unduhPdfLokal() {
              if (!res.pdfBase64) return false;
              const bin = atob(res.pdfBase64);
              const bytes = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              const blob = new Blob([bytes], { type: 'application/pdf' });
              const blobUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = blobUrl;
              a.download = res.namaFile || 'Laporan-Kas.pdf';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 5000);
              return true;
            }

            const htmlModal = '<div class="notice notice-green">PDF laporan kas berhasil dibuat: <strong>' + esc(res.namaFile || 'Laporan-Kas.pdf') + '</strong></div>' +
              '<div style="display:grid;gap:8px;">' +
              (res.pdfBase64 ? '<button type="button" class="btn btn-primary btn-block" id="btn-dl-pdf-now">Unduh File PDF (.pdf)</button>' : '') +
              (res.htmlCetak ? '<button type="button" class="btn btn-secondary btn-block" id="btn-print-pdf-now">Cetak Langsung</button>' : '') +
              (res.url ? '<a href="' + esc(res.url) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-block">Buka Salinan di Google Drive</a>' : '') +
              '</div>';
            bukaModal('Unduh Laporan Kas (PDF)', htmlModal);

            if (document.getElementById('btn-dl-pdf-now')) {
              document.getElementById('btn-dl-pdf-now').addEventListener('click', function () {
                unduhPdfLokal();
                toast('File PDF sedang diunduh.');
              });
              // Langsung picu unduhan otomatis pertama kali
              unduhPdfLokal();
            }
            if (document.getElementById('btn-print-pdf-now')) {
              document.getElementById('btn-print-pdf-now').addEventListener('click', function () {
                const w = window.open('', '_blank');
                if (w) {
                  w.document.write(res.htmlCetak);
                  w.document.close();
                  w.print();
                }
              });
            }
          });
        }
        return api('kas.eksporExcel', filterEkspor).then(function (res) {
          tampilkanHasilEksporExcel(res, 'Laporan Kas');
        });
      });
    };

    window.eksporKasExcel = function () { bukaModalEksporKas('excel'); };
    window.eksporKasPdf = function () { bukaModalEksporKas('pdf'); };

    // ============================================================
    // MENU SETOR KE RW & HONOR PENAGIH KEAMANAN
    // ============================================================
    function muatSetorRw() {
      document.getElementById('page-title').textContent = 'Setor RW & Honor Penagih';
      document.getElementById('page-subtitle').textContent = 'Perhitungan Setor ke RW, Honor Penagih Keamanan, Saldo Lama, dan Saldo Kas';

      api('setorrw.rekap', {}).then(function (d) {
        STATE.cache.setorrw = d;
        document.getElementById('topbar-actions').innerHTML = d.bolehEdit
          ? '<button class="btn btn-primary btn-sm" onclick="bukaModalTarifSetorRw()">Atur Tarif &amp; Saldo Lama</button>'
          : '';

        const kpi = '<div class="grid-4">' +
          '<div class="kpi-card kpi-blue"><div class="kpi-head"><span>Saldo kas akhir</span></div><div class="kpi-body"><div class="kpi-meta">(Iuran + Saldo Lama) &minus; (RW + Honor)</div><div class="kpi-value">' + rupiah(d.saldoKas) + '</div></div></div>' +
          '<div class="kpi-card kpi-green"><div class="kpi-head"><span>Iuran keamanan + Saldo lama</span></div><div class="kpi-body"><div class="kpi-meta">Iuran ' + rupiah(d.iuranKeamanan) + '<br>Saldo lama ' + rupiah(d.saldoLama) + '</div><div class="kpi-value">' + rupiah(d.iuranKeamanan + d.saldoLama) + '</div></div></div>' +
          '<div class="kpi-card kpi-amber"><div class="kpi-head"><span>Setor ke RW</span><span class="kpi-pill">' + d.jumlahRumahLunas + '</span></div><div class="kpi-body"><div class="kpi-meta">' + rupiah(d.tarifSetorRw) + '/rumah &bull; Estimasi penuh ' + rupiah(d.estimasiPenuhSetorRw) + '</div><div class="kpi-value">' + rupiah(d.setorRw) + '</div></div></div>' +
          '<div class="kpi-card kpi-red"><div class="kpi-head"><span>Honor penagih keamanan</span><span class="kpi-pill">' + d.jumlahRumahLunas + '</span></div><div class="kpi-body"><div class="kpi-meta">' + rupiah(d.tarifHonorPenagih) + '/rumah &bull; Estimasi penuh ' + rupiah(d.estimasiPenuhHonor) + '</div><div class="kpi-value">' + rupiah(d.honorPenagih) + '</div></div></div>' +
          '</div>';

        const rumusBox = '<div class="notice notice-green">' +
          '<strong>Rumus Saldo Kas:</strong> (' + rupiah(d.iuranKeamanan) + ' Iuran Keamanan + ' + rupiah(d.saldoLama) + ' Saldo Lama) &minus; (' +
          rupiah(d.setorRw) + ' Setor RW + ' + rupiah(d.honorPenagih) + ' Honor Penagih) = <strong>' + rupiah(d.saldoKas) + '</strong>' +
          '</div>';

        const rows = d.bulanan.map(function (b) {
          return '<tr>' +
            '<td><strong>' + esc(formatNamaBulan(b.periode)) + '</strong></td>' +
            '<td>' + b.rumahLunas + ' / ' + b.jumlahTagihan + ' rumah</td>' +
            '<td>' + rupiah(b.iuranKeamanan) + '</td>' +
            '<td>' + rupiah(b.setorRw) + '</td>' +
            '<td>' + rupiah(b.honorPenagih) + '</td>' +
            '<td><strong>' + rupiah(b.sisaBersih) + '</strong></td>' +
            '</tr>';
        }).join('');

        const mobileCards = d.bulanan.map(function (b) {
          return '<div class="m-card">' +
            '<div class="m-card-top"><div class="m-card-title">' + esc(formatNamaBulan(b.periode)) + '</div><span class="badge badge-green">' + b.rumahLunas + ' rumah lunas</span></div>' +
            '<div class="m-card-grid">' +
            '<div><div class="m-kv-lbl">Iuran Masuk</div><div class="m-kv-val">' + rupiah(b.iuranKeamanan) + '</div></div>' +
            '<div><div class="m-kv-lbl">Setor RW</div><div class="m-kv-val">' + rupiah(b.setorRw) + '</div></div>' +
            '<div><div class="m-kv-lbl">Honor</div><div class="m-kv-val">' + rupiah(b.honorPenagih) + '</div></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;font-size:13px;"><span>Sisa Bersih ke Kas RT</span><strong style="color:#14532d">' + rupiah(b.sisaBersih) + '</strong></div>' +
            '</div>';
        }).join('');

        document.getElementById('main-content').innerHTML = kpi + rumusBox +
          '<div class="card"><div class="card-header"><h3 class="card-title">Rincian Setor ke RW &amp; Honor Penagih per Bulan</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr>' +
          '<th>Periode</th><th>Rumah Lunas</th><th>Iuran Keamanan</th><th>Setor ke RW (' + rupiah(d.tarifSetorRw) + '/rmh)</th><th>Honor Penagih (' + rupiah(d.tarifHonorPenagih) + '/rmh)</th><th>Sisa Bersih Kas RT</th>' +
          '</tr></thead><tbody>' + (rows || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Belum ada data tagihan iuran keamanan.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada data tagihan iuran keamanan.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.bukaModalTarifSetorRw = function () {
      const d = STATE.cache.setorrw || { tarifSetorRw: 18500, tarifHonorPenagih: 1500, saldoLama: 0 };
      const html = '<form onsubmit="submitTarifSetorRw(event)">' +
        '<div class="form-group"><label>Tarif Setor ke RW per Rumah (Rp) *</label><input type="number" id="srw-setor" required min="0" value="' + esc(d.tarifSetorRw) + '"></div>' +
        '<div class="form-group"><label>Tarif Honor Penagih Keamanan per Rumah (Rp) *</label><input type="number" id="srw-honor" required min="0" value="' + esc(d.tarifHonorPenagih) + '"></div>' +
        '<div class="form-group"><label>Saldo Lama / Kas Sebelumnya (Rp) *</label><input type="number" id="srw-lama" required min="0" value="' + esc(d.saldoLama) + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Pengaturan</button></form>';
      bukaModal('Atur Tarif Setor RW, Honor & Saldo Lama', html);
    };

    window.submitTarifSetorRw = function (e) {
      e.preventDefault();
      api('setorrw.simpanTarif', {
        tarifSetorRw: document.getElementById('srw-setor').value,
        tarifHonorPenagih: document.getElementById('srw-honor').value,
        saldoLama: document.getElementById('srw-lama').value
      }).then(function () {
        tutupModal();
        toast('Tarif Setor RW, Honor Penagih, dan Saldo Lama berhasil diperbarui.');
        muatSetorRw();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 6 — SURAT PENGANTAR
    // ============================================================
    let suratFilterStatus = '';
    function muatSurat() {
      document.getElementById('page-title').textContent = 'Surat Pengantar';
      document.getElementById('page-subtitle').textContent = 'Pengajuan warga, pemeriksaan sekretaris, persetujuan ketua, nomor otomatis & PDF';

      api('surat.daftar', { status: suratFilterStatus }).then(function (d) {
        STATE.cache.surat = d;
        let actions = '<button class="btn btn-primary btn-sm" onclick="bukaFormAjukanSurat()">+ Ajukan Surat</button>';
        if (d.bolehTambahJenis) {
          actions += '<button class="btn btn-secondary btn-sm" onclick="tambahJenisSuratPrompt()">+ Jenis Surat</button>';
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const rows = d.surat.map(function (s) {
          let aksi = '';
          if (d.bolehPeriksa && s.status === 'Diajukan') {
            aksi += '<button class="btn btn-secondary btn-sm" onclick="prosesPeriksaSurat(\'' + esc(s.id) + '\',\'Diperiksa\')">Periksa</button> ';
            aksi += '<button class="btn btn-danger btn-sm" onclick="prosesPeriksaSurat(\'' + esc(s.id) + '\',\'Ditolak\')">Tolak</button> ';
          }
          if (d.bolehSetujui && (s.status === 'Diperiksa' || s.status === 'Diajukan')) {
            aksi += '<button class="btn btn-primary btn-sm" onclick="prosesSetujuiSurat(\'' + esc(s.id) + '\',\'Disetujui\')">Setujui & Terbitkan</button> ';
          }
          if (s.pdfUrl) {
            aksi += '<a href="' + esc(s.pdfUrl) + '" target="_blank" class="btn btn-secondary btn-sm">Unduh PDF</a>';
          }
          return '<tr>' +
            '<td><strong>' + esc(s.nomorSurat || '(Menunggu)') + '</strong><br><span style="font-size:11.5px;color:#6b7280">Kode QR: ' + esc(s.kodeVerifikasi) + '</span></td>' +
            '<td>' + esc(s.namaPemohon) + '</td>' +
            '<td>' + esc(s.jenisSurat) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(s.keperluan) + '</span></td>' +
            '<td>' + badgeStatus(s.status) + (s.catatanSekretaris ? '<br><span style="font-size:11.5px;color:#6b7280">' + esc(s.catatanSekretaris) + '</span>' : '') + '</td>' +
            '<td style="white-space:nowrap">' + aksi + '</td></tr>';
        }).join('');

        const srtDiajukan = d.surat.filter(function (s) { return s.status === 'Diajukan'; }).length;
        const srtDiperiksa = d.surat.filter(function (s) { return s.status === 'Diperiksa'; }).length;
        const srtDisetujui = d.surat.filter(function (s) { return s.status === 'Disetujui'; }).length;
        const srtDitolak = d.surat.filter(function (s) { return s.status === 'Ditolak'; }).length;

        const kpiSurat = '<div class="grid-4">' +
          '<div class="kpi-card kpi-amber clickable" onclick="filterSuratCepat(\'Diajukan\')"><div class="kpi-head"><span>Diajukan</span>' + (srtDiajukan > 0 ? '<span class="kpi-pill">' + srtDiajukan + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Menunggu Sekretaris</div><div class="kpi-value">' + srtDiajukan + ' Surat</div></div></div>' +
          '<div class="kpi-card kpi-blue clickable" onclick="filterSuratCepat(\'Diperiksa\')"><div class="kpi-head"><span>Diperiksa</span>' + (srtDiperiksa > 0 ? '<span class="kpi-pill">' + srtDiperiksa + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Menunggu Ketua</div><div class="kpi-value">' + srtDiperiksa + ' Surat</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="filterSuratCepat(\'Disetujui\')"><div class="kpi-head"><span>Disetujui</span></div><div class="kpi-body"><div class="kpi-meta">Nomor surat terbit</div><div class="kpi-value">' + srtDisetujui + ' Surat</div></div></div>' +
          '<div class="kpi-card kpi-red clickable" onclick="filterSuratCepat(\'Ditolak\')"><div class="kpi-head"><span>Ditolak</span></div><div class="kpi-body"><div class="kpi-meta">Perlu perbaikan</div><div class="kpi-value">' + srtDitolak + ' Surat</div></div></div>' +
          '</div>';

        const mobileSuratCards = d.surat.map(function (s) {
          let aksi = '';
          if (d.bolehPeriksa && s.status === 'Diajukan') {
            aksi += '<button class="btn btn-secondary btn-sm" onclick="prosesPeriksaSurat(\'' + esc(s.id) + '\',\'Diperiksa\')">Periksa</button>' +
              '<button class="btn btn-danger btn-sm" onclick="prosesPeriksaSurat(\'' + esc(s.id) + '\',\'Ditolak\')">Tolak</button>';
          }
          if (d.bolehSetujui && (s.status === 'Diperiksa' || s.status === 'Diajukan')) {
            aksi += '<button class="btn btn-primary btn-sm" onclick="prosesSetujuiSurat(\'' + esc(s.id) + '\',\'Disetujui\')">Setujui</button>';
          }
          if (s.pdfUrl) {
            aksi += '<a href="' + esc(s.pdfUrl) + '" target="_blank" class="btn btn-secondary btn-sm">Unduh PDF</a>';
          }
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(s.jenisSurat) + '</div>' +
            '<div class="m-card-sub">' + esc(s.namaPemohon) + ' &bull; ' + esc(s.nomorSurat || 'Menunggu nomor') + '</div></div>' +
            badgeStatus(s.status) +
            '</div>' +
            '<div style="font-size:12.5px;color:#374151;margin:4px 0;">Keperluan: ' + esc(s.keperluan) + '</div>' +
            '<div class="m-card-sub">Kode QR: ' + esc(s.kodeVerifikasi) + (s.catatanSekretaris ? (' &bull; ' + esc(s.catatanSekretaris)) : '') + '</div>' +
            (aksi ? '<div class="m-card-actions">' + aksi + '</div>' : '') + '</div>';
        }).join('');

        document.getElementById('main-content').innerHTML = kpiSurat +
          '<div class="card"><div class="card-header"><h3 class="card-title">Cek Status &amp; Keabsahan Arsip Surat</h3></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<input type="text" id="cek-kode-surat" style="max-width:300px" placeholder="Masukkan kode QR (mis. VRF-RT04-001)">' +
          '<button type="button" class="btn btn-secondary" onclick="periksaKodeSuratPublik()">Periksa Status</button>' +
          '</div><div id="hasil-cek-surat" style="margin-top:8px;font-size:12.5px;"></div></div>' +
          '<div class="card"><div class="notice">Kode QR pada surat digunakan untuk memeriksa nomor dan status pencatatan surat pada arsip RT/RW Digital, bukan tanda tangan elektronik tersertifikasi.</div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Nomor / Kode Periksa</th><th>Pemohon</th><th>Jenis & Keperluan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          (rows || '<tr><td colspan="5" style="text-align:center;color:#6b7280">Belum ada pengajuan surat.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileSuratCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada pengajuan surat.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.filterSuratCepat = function (status) {
      suratFilterStatus = (suratFilterStatus === status) ? '' : status;
      muatSurat();
    };

    window.bukaFormAjukanSurat = function () {
      const jenisList = (STATE.cache.surat && STATE.cache.surat.jenisSurat) || [];
      const opts = jenisList.map(function (j) { return '<option value="' + esc(j) + '">' + esc(j) + '</option>'; }).join('');
      const html = '<form onsubmit="submitAjukanSurat(event)">' +
        '<div class="form-group"><label>Jenis Surat *</label><select id="srt-jenis" required>' + opts + '</select></div>' +
        '<div class="form-group"><label>Nama Pemohon *</label><input type="text" id="srt-pemohon" required placeholder="Nama lengkap pemohon" value="' + esc(adalahModePublik() ? '' : STATE.user.nama) + '"></div>' +
        '<div class="form-group"><label>Keperluan *</label><input type="text" id="srt-keperluan" required placeholder="Contoh: Pengurusan KTP / Pembukaan rekening"></div>' +
        '<div class="form-group"><label>Keterangan Tambahan</label><textarea id="srt-ket"></textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Kirim Pengajuan Surat</button></form>';
      bukaModal('Ajukan Surat Pengantar', html);
    };

    window.submitAjukanSurat = function (e) {
      e.preventDefault();
      api('surat.ajukan', {
        jenisSurat: document.getElementById('srt-jenis').value,
        namaPemohon: document.getElementById('srt-pemohon').value,
        keperluan: document.getElementById('srt-keperluan').value,
        keteranganTambahan: document.getElementById('srt-ket').value
      }).then(function () {
        tutupModal();
        toast('Pengajuan surat berhasil dikirim.');
        muatSurat();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.tambahJenisSuratPrompt = function () {
      const nama = prompt('Masukkan nama jenis surat baru (contoh: Surat Keterangan Tidak Mampu):');
      if (!nama) return;
      api('surat.tambahJenis', { namaJenis: nama }).then(function () {
        toast('Jenis surat baru ditambahkan.');
        muatSurat();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.prosesPeriksaSurat = function (id, keputusan) {
      const catatan = prompt('Catatan Sekretaris:', keputusan === 'Diperiksa' ? 'Data lengkap, diteruskan ke Ketua' : 'Data belum lengkap');
      if (catatan === null) return;
      api('surat.periksa', { idSurat: id, keputusan: keputusan, catatan: catatan }).then(function () {
        toast('Status surat diperbarui menjadi ' + keputusan + '.');
        muatSurat();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    window.prosesSetujuiSurat = function (id, keputusan) {
      if (!confirm('Setujui surat ini, buat nomor surat otomatis, dan hasilkan file PDF?')) return;
      api('surat.setujui', { idSurat: id, keputusan: keputusan }).then(function (res) {
        toast('Surat disetujui dengan nomor ' + res.nomorSurat);
        muatSurat();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 7 — PENGUMUMAN & AGENDA
    // ============================================================
    function muatInformasi() {
      document.getElementById('page-title').textContent = 'Pengumuman & Agenda';
      document.getElementById('page-subtitle').textContent = 'Informasi warga, kerja bakti, rapat, ronda, dan jadwal posyandu';

      api('info.daftar', {}).then(function (d) {
        STATE.cache.info = d;
        if (d.bolehKelola) {
          document.getElementById('topbar-actions').innerHTML =
            '<button class="btn btn-primary btn-sm" onclick="bukaFormPengumuman()">+ Pengumuman</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaFormAgenda()">+ Agenda</button>';
        }

        const bolehKirimWa = Boolean(d.bolehKirimWa || d.bolehKelola);

        const pgmHtml = d.pengumuman.length ? d.pengumuman.map(function (p) {
          return '<div style="padding:12px 0;border-bottom:1px solid #e5e7eb;">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:start;flex-wrap:wrap;">' +
            '<div><strong>' + esc(p.judul) + '</strong> ' + (p.pinned ? '<span class="badge badge-green">Sematkan</span>' : '') + '</div>' +
            (bolehKirimWa || d.bolehKelola ? ('<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (bolehKirimWa ? '<a href="' + esc(p.waShareUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Kirim WA</a>' : '') +
              (bolehKirimWa && d.waGrupUrl ? '<button type="button" class="btn btn-primary btn-sm" onclick="kirimInfoKeGrupWa(\'pengumuman\',\'' + esc(p.id) + '\')">Kirim ke Grup RT04</button>' : '') +
              (d.bolehKelola ? '<button class="btn btn-danger btn-sm" onclick="hapusPengumuman(\'' + esc(p.id) + '\')">Hapus</button>' : '') +
              '</div>') : '') + '</div>' +
            '<p style="margin:6px 0;color:#374151;white-space:pre-line;">' + esc(p.isi) + '</p>' +
            '<div style="font-size:11.5px;color:#6b7280">Oleh ' + esc(p.dibuatOleh) + ' &bull; ' + esc(String(p.dibuatPada || '').substring(0, 10)) + '</div></div>';
        }).join('') : '<div style="color:#6b7280">Belum ada pengumuman.</div>';

        const agdHtml = d.agenda.length ? d.agenda.map(function (a) {
          return '<div style="padding:12px 0;border-bottom:1px solid #e5e7eb;">' +
            '<div style="display:flex;justify-content:space-between;gap:8px;align-items:start;flex-wrap:wrap;">' +
            '<div><strong>' + esc(a.judul) + '</strong> ' + badgeStatus(a.kategori) + '</div>' +
            (bolehKirimWa || d.bolehKelola ? ('<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (bolehKirimWa ? '<a href="' + esc(a.waShareUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Kirim WA</a>' : '') +
              (bolehKirimWa && d.waGrupUrl ? '<button type="button" class="btn btn-primary btn-sm" onclick="kirimInfoKeGrupWa(\'agenda\',\'' + esc(a.id) + '\')">Kirim ke Grup RT04</button>' : '') +
              (d.bolehKelola ? '<button class="btn btn-danger btn-sm" onclick="hapusAgenda(\'' + esc(a.id) + '\')">Hapus</button>' : '') +
              '</div>') : '') + '</div>' +
            '<div style="font-size:12.5px;color:#14532d;font-weight:600;margin-top:4px;">' + esc(a.tanggal) + ' | ' + esc(a.waktuMulai || '-') + (a.waktuSelesai ? ' - ' + esc(a.waktuSelesai) : '') + ' WIB &bull; ' + esc(a.lokasi || '-') + '</div>' +
            (a.deskripsi ? '<p style="margin:4px 0 0;color:#4b5563;">' + esc(a.deskripsi) + '</p>' : '') + '</div>';
        }).join('') : '<div style="color:#6b7280">Belum ada agenda terjadwal.</div>';

        const hariIniStr = new Date().toISOString().substring(0, 10);
        const agdMendatang = d.agenda.filter(function (a) { return String(a.tanggal || '') >= hariIniStr; }).length;
        const pgmPinned = d.pengumuman.filter(function (p) { return p.pinned; }).length;

        const kpiInfo = '<div class="grid-3">' +
          '<div class="kpi-card kpi-blue"><div class="kpi-head"><span>Pengumuman</span></div><div class="kpi-body"><div class="kpi-meta">Total informasi warga</div><div class="kpi-value">' + d.pengumuman.length + ' Info</div></div></div>' +
          '<div class="kpi-card kpi-green"><div class="kpi-head"><span>Agenda mendatang</span>' + (agdMendatang > 0 ? '<span class="kpi-pill">' + agdMendatang + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Dari ' + d.agenda.length + ' total agenda</div><div class="kpi-value">' + agdMendatang + ' Jadwal</div></div></div>' +
          '<div class="kpi-card kpi-amber"><div class="kpi-head"><span>Disematkan</span></div><div class="kpi-body"><div class="kpi-meta">Pengumuman prioritas</div><div class="kpi-value">' + pgmPinned + ' Info</div></div></div>' +
          '</div>';

        document.getElementById('main-content').innerHTML = kpiInfo +
          '<div class="grid-2">' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Pengumuman Warga</h3></div>' + pgmHtml + '</div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Agenda Lingkungan</h3></div>' + agdHtml + '</div>' +
          '</div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.kirimInfoKeGrupWa = function (tipe, id) {
      const d = STATE.cache.info || {};
      const daftar = tipe === 'pengumuman' ? (d.pengumuman || []) : (d.agenda || []);
      const item = daftar.find(function (x) { return x.id === id; });
      if (!item) return;

      const teks = item.waShareText || '';
      const grupUrl = d.waGrupUrl || 'https://chat.whatsapp.com/0sbDNfLkFNyFJrIWzLNMKI?mode=gi_t';

      function salinFallback(str) {
        try {
          const ta = document.createElement('textarea');
          ta.value = str;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, str.length);
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) { }
      }

      function salinTeks(str) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(str).catch(function () { salinFallback(str); });
        } else {
          salinFallback(str);
        }
      }

      STATE.cache.teksSalinTerakhir = teks;
      salinTeks(teks);
      toast('Pesan disalin! Di Grup WA RT04 tinggal Tempel (Paste) lalu Kirim.');

      const html =
        '<div class="notice notice-green">WhatsApp tidak mendukung isi teks otomatis ke tautan grup. Pesan di bawah sudah <strong>disalin ke clipboard</strong> — setelah grup terbuka, cukup <strong>Tempel (Paste / Cmd+V)</strong> di kolom ketik lalu <strong>Kirim</strong>.</div>' +
        '<pre style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:10px 12px;font-family:inherit;font-size:12.5px;white-space:pre-wrap;margin:0 0 12px;">' + esc(teks) + '</pre>' +
        '<div style="display:grid;gap:8px;">' +
        '<button type="button" class="btn btn-secondary btn-block" onclick="salinTeksAgendaTerakhir()">Salin Teks Pesan</button>' +
        '<a href="' + esc(grupUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-block">Buka Grup WA RT04 (lalu Tempel &amp; Kirim)</a>' +
        '<a href="' + esc(item.waShareUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-block">Kirim via WA (teks terisi otomatis, tinggal pilih grup)</a>' +
        '</div>';
      bukaModal('Kirim ke Grup WhatsApp RT04', html);
    };

    window.salinTeksAgendaTerakhir = function () {
      const str = STATE.cache.teksSalinTerakhir || '';
      if (!str) return;
      const fallback = function () {
        try {
          const ta = document.createElement('textarea');
          ta.value = str;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, str.length);
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) { }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(str).then(function () {
          toast('Teks berhasil disalin ke clipboard.');
        }).catch(function () {
          fallback();
          toast('Teks berhasil disalin ke clipboard.');
        });
      } else {
        fallback();
        toast('Teks berhasil disalin ke clipboard.');
      }
    };

    window.bukaFormPengumuman = function () {
      const html = '<form onsubmit="submitPengumuman(event)">' +
        '<div class="form-group"><label>Judul Pengumuman *</label><input type="text" id="pgm-judul" required></div>' +
        '<div class="form-group"><label>Isi Pengumuman *</label><textarea id="pgm-isi" required></textarea></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Kategori</label><select id="pgm-kat"><option>Umum</option><option>Keamanan</option><option>Kebersihan</option><option>Sosial</option></select></div>' +
        '<div class="form-group"><label>Sematkan di Atas?</label><select id="pgm-pin"><option value="false">Tidak</option><option value="true">Ya</option></select></div>' +
        '</div><button type="submit" class="btn btn-primary btn-block">Terbitkan Pengumuman</button></form>';
      bukaModal('Buat Pengumuman Baru', html);
    };

    window.submitPengumuman = function (e) {
      e.preventDefault();
      api('info.simpanPengumuman', {
        judul: document.getElementById('pgm-judul').value,
        isi: document.getElementById('pgm-isi').value,
        kategori: document.getElementById('pgm-kat').value,
        pinned: document.getElementById('pgm-pin').value === 'true'
      }).then(function () { tutupModal(); toast('Pengumuman diterbitkan.'); muatInformasi(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.hapusPengumuman = function (id) {
      if (!confirm('Hapus pengumuman ini?')) return;
      api('info.hapusPengumuman', { id: id }).then(function () { toast('Pengumuman dihapus.'); muatInformasi(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.bukaFormAgenda = function () {
      const html = '<form onsubmit="submitAgenda(event)">' +
        '<div class="form-group"><label>Judul Agenda *</label><input type="text" id="agd-judul" required></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Kategori</label><select id="agd-kat"><option>Kerja Bakti</option><option>Rapat</option><option>Ronda</option><option>Posyandu</option><option>Lainnya</option></select></div>' +
        '<div class="form-group"><label>Tanggal *</label><input type="date" id="agd-tgl" required></div>' +
        '</div><div class="form-row">' +
        '<div class="form-group"><label>Waktu Mulai</label><input type="time" id="agd-mulai" value="08:00"></div>' +
        '<div class="form-group"><label>Waktu Selesai</label><input type="time" id="agd-selesai" value="10:00"></div>' +
        '</div><div class="form-group"><label>Lokasi</label><input type="text" id="agd-lokasi" placeholder="Contoh: Balai Warga RT 04"></div>' +
        '<div class="form-group"><label>Deskripsi</label><textarea id="agd-desk"></textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Agenda</button></form>';
      bukaModal('Tambah Agenda Lingkungan', html);
    };

    window.submitAgenda = function (e) {
      e.preventDefault();
      api('info.simpanAgenda', {
        judul: document.getElementById('agd-judul').value,
        kategori: document.getElementById('agd-kat').value,
        tanggal: document.getElementById('agd-tgl').value,
        waktuMulai: document.getElementById('agd-mulai').value,
        waktuSelesai: document.getElementById('agd-selesai').value,
        lokasi: document.getElementById('agd-lokasi').value,
        deskripsi: document.getElementById('agd-desk').value
      }).then(function () { tutupModal(); toast('Agenda disimpan.'); muatInformasi(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.hapusAgenda = function (id) {
      if (!confirm('Hapus agenda ini?')) return;
      api('info.hapusAgenda', { id: id }).then(function () { toast('Agenda dihapus.'); muatInformasi(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 8 — PENGADUAN WARGA & KONTAK DARURAT
    // ============================================================
    let pengaduanFilterStatus = '';
    function muatPengaduan() {
      document.getElementById('page-title').textContent = 'Pengaduan Warga';
      document.getElementById('page-subtitle').textContent = 'Laporan masalah lingkungan, tindak lanjut pengurus, dan kontak darurat';
      document.getElementById('topbar-actions').innerHTML =
        '<button class="btn btn-primary btn-sm" onclick="bukaFormPengaduan()">+ Buat Laporan</button>';

      api('pengaduan.daftar', { status: pengaduanFilterStatus }).then(function (d) {
        STATE.cache.pengaduan = d;
        const kontakHtml = '<div class="grid-3">' +
          d.kontakDarurat.map(function (k) {
            return '<div class="kpi-card kpi-red">' +
              '<div class="kpi-head"><span>' + esc(k.peran) + '</span></div>' +
              '<div class="kpi-body">' +
              '<div style="font-weight:700;font-size:15px;margin-bottom:8px;">' + esc(k.nama) + '</div>' +
              '<div style="display:flex;gap:6px;">' +
              (k.telUrl ? '<a href="' + esc(k.telUrl) + '" class="btn btn-secondary btn-sm">Telepon</a>' : '') +
              (k.waUrl ? '<a href="' + esc(k.waUrl) + '" target="_blank" class="btn btn-primary btn-sm">WhatsApp</a>' : '') +
              '</div></div></div>';
          }).join('') + '</div>';

        const rows = d.pengaduan.map(function (p) {
          return '<tr>' +
            '<td>' + esc(String(p.dibuatPada || '').substring(0, 10)) + '<br><span style="font-size:11.5px;color:#6b7280">' + esc(p.pelaporNama) + '</span></td>' +
            '<td><strong>' + esc(p.judul) + '</strong> <span class="badge badge-gray">' + esc(p.kategori) + '</span><br>' +
            '<span style="color:#4b5563">' + esc(p.deskripsi) + '</span>' +
            (p.fotoUrl ? '<br><a href="' + esc(p.fotoUrl) + '" target="_blank" style="font-size:12px">Lihat Foto Lampiran</a>' : '') + '</td>' +
            '<td>' + badgeStatus(p.status) + '</td>' +
            '<td>' + esc(p.catatanTindakLanjut || '-') + (p.ditanganiOleh ? '<br><span style="font-size:11.5px;color:#6b7280">Oleh: ' + esc(p.ditanganiOleh) + '</span>' : '') + '</td>' +
            (d.bolehTindakLanjut ? '<td><button class="btn btn-secondary btn-sm" onclick="bukaFormTindakLanjut(\'' + esc(p.id) + '\')">Tindak Lanjut</button></td>' : '<td>-</td>') + '</tr>';
        }).join('');

        const aduBaru = d.pengaduan.filter(function (p) { return p.status === 'Baru'; }).length;
        const aduProses = d.pengaduan.filter(function (p) { return p.status === 'Diproses'; }).length;
        const aduSelesai = d.pengaduan.filter(function (p) { return p.status === 'Selesai'; }).length;

        const kpiAdu = '<div class="grid-3">' +
          '<div class="kpi-card kpi-red clickable" onclick="filterPengaduanCepat(\'Baru\')"><div class="kpi-head"><span>Laporan baru</span>' + (aduBaru > 0 ? '<span class="kpi-pill">' + aduBaru + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Belum ditindaklanjuti</div><div class="kpi-value">' + aduBaru + ' Laporan</div></div></div>' +
          '<div class="kpi-card kpi-amber clickable" onclick="filterPengaduanCepat(\'Diproses\')"><div class="kpi-head"><span>Sedang diproses</span>' + (aduProses > 0 ? '<span class="kpi-pill">' + aduProses + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Dalam penanganan pengurus</div><div class="kpi-value">' + aduProses + ' Laporan</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="filterPengaduanCepat(\'Selesai\')"><div class="kpi-head"><span>Selesai</span></div><div class="kpi-body"><div class="kpi-meta">Total terselesaikan</div><div class="kpi-value">' + aduSelesai + ' Laporan</div></div></div>' +
          '</div>';

        const mobileAduCards = d.pengaduan.map(function (p) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(p.judul) + '</div>' +
            '<div class="m-card-sub">' + esc(p.pelaporNama) + ' &bull; ' + esc(String(p.dibuatPada || '').substring(0, 10)) + ' &bull; ' + esc(p.kategori) + '</div></div>' +
            badgeStatus(p.status) +
            '</div>' +
            '<div style="font-size:13px;color:#374151;margin:4px 0;">' + esc(p.deskripsi) + '</div>' +
            (p.catatanTindakLanjut ? '<div class="m-card-sub">Tindak lanjut: ' + esc(p.catatanTindakLanjut) + '</div>' : '') +
            '<div class="m-card-actions">' +
            (p.fotoUrl ? '<a href="' + esc(p.fotoUrl) + '" target="_blank" class="btn btn-secondary btn-sm">Lihat Foto</a>' : '') +
            (d.bolehTindakLanjut ? '<button class="btn btn-primary btn-sm" onclick="bukaFormTindakLanjut(\'' + esc(p.id) + '\')">Tindak Lanjut</button>' : '') +
            '</div></div>';
        }).join('');

        document.getElementById('main-content').innerHTML = kpiAdu +
          '<div class="card"><div class="card-header"><h3 class="card-title">Kontak Darurat Pengurus</h3></div>' + kontakHtml + '</div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Daftar Pengaduan</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Tanggal / Pelapor</th><th>Laporan</th><th>Status</th><th>Tindak Lanjut</th><th>Aksi</th></tr></thead><tbody>' +
          (rows || '<tr><td colspan="5" style="text-align:center;color:#6b7280">Belum ada pengaduan.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileAduCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada pengaduan.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.filterPengaduanCepat = function (status) {
      pengaduanFilterStatus = (pengaduanFilterStatus === status) ? '' : status;
      muatPengaduan();
    };

    window.bukaFormPengaduan = function () {
      const fieldPelapor = adalahModePublik()
        ? '<div class="form-row">' +
        '<div class="form-group"><label>Nama Pelapor *</label><input type="text" id="adu-pelapor" required placeholder="Nama Anda"></div>' +
        '<div class="form-group"><label>No WhatsApp (Opsional)</label><input type="text" id="adu-wa" placeholder="0812..."></div>' +
        '</div>'
        : '';
      const html = '<form onsubmit="submitPengaduan(event)">' +
        fieldPelapor +
        '<div class="form-group"><label>Kategori</label><select id="adu-kat"><option>Fasilitas Umum</option><option>Keamanan</option><option>Kebersihan</option><option>Saluran Air</option><option>Lainnya</option></select></div>' +
        '<div class="form-group"><label>Judul Laporan *</label><input type="text" id="adu-judul" required></div>' +
        '<div class="form-group"><label>Deskripsi *</label><textarea id="adu-desk" required></textarea></div>' +
        '<div class="form-group"><label>Foto Opsional (maks 3 MB)</label><input type="file" id="adu-file" accept="image/*"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-submit-adu">Kirim Pengaduan</button></form>';
      bukaModal('Buat Laporan Pengaduan', html);
    };

    window.submitPengaduan = function (e) {
      e.preventDefault();
      const btn = document.getElementById('btn-submit-adu');
      btn.disabled = true;
      const pelaporEl = document.getElementById('adu-pelapor');
      const waEl = document.getElementById('adu-wa');
      bacaFileBase64(document.getElementById('adu-file')).then(function (f) {
        return api('pengaduan.buat', {
          pelaporNama: pelaporEl ? pelaporEl.value : '',
          pelaporNoWa: waEl ? waEl.value : '',
          kategori: document.getElementById('adu-kat').value,
          judul: document.getElementById('adu-judul').value,
          deskripsi: document.getElementById('adu-desk').value,
          fotoBase64: f ? f.base64 : '',
          fotoMimeType: f ? f.mimeType : ''
        });
      }).then(function () { tutupModal(); toast('Pengaduan berhasil dikirim.'); muatPengaduan(); })
        .catch(function (err) { btn.disabled = false; toast(err.message, 'error'); });
    };

    window.bukaFormTindakLanjut = function (id) {
      const item = STATE.cache.pengaduan.pengaduan.find(function (x) { return x.id === id; });
      const html = '<form onsubmit="submitTindakLanjut(event)">' +
        '<input type="hidden" id="tl-id" value="' + esc(id) + '">' +
        '<div class="form-group"><label>Status</label><select id="tl-status">' +
        ['Baru', 'Diproses', 'Selesai'].map(function (s) {
          return '<option value="' + s + '"' + (item && item.status === s ? ' selected' : '') + '>' + s + '</option>';
        }).join('') + '</select></div>' +
        '<div class="form-group"><label>Catatan Tindak Lanjut</label><textarea id="tl-catatan">' + esc(item ? item.catatanTindakLanjut : '') + '</textarea></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Tindak Lanjut</button></form>';
      bukaModal('Tindak Lanjut Pengaduan', html);
    };

    window.submitTindakLanjut = function (e) {
      e.preventDefault();
      api('pengaduan.tindakLanjut', {
        idPengaduan: document.getElementById('tl-id').value,
        status: document.getElementById('tl-status').value,
        catatanTindakLanjut: document.getElementById('tl-catatan').value
      }).then(function () { tutupModal(); toast('Tindak lanjut disimpan.'); muatPengaduan(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // MODUL 9 — INVENTARIS
    // ============================================================
    function muatInventaris() {
      document.getElementById('page-title').textContent = 'Inventaris Lingkungan';
      document.getElementById('page-subtitle').textContent = 'Daftar aset RT/RW, kondisi, lokasi penyimpanan, dan riwayat peminjaman';

      api('inventaris.daftar', {}).then(function (d) {
        STATE.cache.inventaris = d;
        if (d.bolehKelola) {
          document.getElementById('topbar-actions').innerHTML =
            '<button class="btn btn-primary btn-sm" onclick="bukaFormInventaris()">+ Tambah Aset</button>' +
            '<button class="btn btn-secondary btn-sm" onclick="bukaFormPinjam()">Catat Peminjaman</button>';
        }

        const rowsAset = d.aset.map(function (a) {
          return '<tr>' +
            '<td><code>' + esc(a.kodeBarang) + '</code></td>' +
            '<td><strong>' + esc(a.namaBarang) + '</strong><br><span style="font-size:11.5px;color:#6b7280">' + esc(a.kategori) + '</span></td>' +
            '<td><strong>' + a.jumlahTersedia + '</strong> / ' + a.jumlahTotal + '</td>' +
            '<td>' + badgeStatus(a.kondisi) + '</td>' +
            '<td>' + esc(a.lokasi) + '</td>' +
            (d.bolehKelola ? '<td><button class="btn btn-secondary btn-sm" onclick="bukaFormInventaris(\'' + esc(a.id) + '\')">Ubah</button></td>' : '<td>-</td>') + '</tr>';
        }).join('');

        const rowsPinjam = d.peminjaman.map(function (p) {
          return '<tr>' +
            '<td>' + esc(p.tanggalPinjam) + '</td>' +
            '<td><strong>' + esc(p.namaBarang) + '</strong> (' + p.jumlah + ')</td>' +
            '<td>' + esc(p.namaPeminjam) + '</td>' +
            '<td>' + esc(p.rencanaKembali || '-') + (p.tanggalKembali ? '<br>Kembali: ' + esc(p.tanggalKembali) : '') + '</td>' +
            '<td>' + badgeStatus(p.status) + '</td>' +
            '<td>' + (d.bolehKelola && p.status === 'Dipinjam' ? '<button class="btn btn-primary btn-sm" onclick="prosesKembaliAset(\'' + esc(p.id) + '\')">Kembalikan</button>' : '-') + '</td></tr>';
        }).join('');

        const totalUnit = d.aset.reduce(function (acc, a) { return acc + a.jumlahTotal; }, 0);
        const totalTersedia = d.aset.reduce(function (acc, a) { return acc + a.jumlahTersedia; }, 0);
        const pjmAktif = d.peminjaman.filter(function (p) { return p.status === 'Dipinjam'; }).length;
        const asetRusak = d.aset.filter(function (a) { return a.kondisi !== 'Baik'; }).length;

        const kpiInv = '<div class="grid-4">' +
          '<div class="kpi-card kpi-blue clickable" onclick="window.scrollTo({top:220,behavior:\'smooth\'})"><div class="kpi-head"><span>Jenis aset</span><span class="kpi-pill">' + d.aset.length + '</span></div><div class="kpi-body"><div class="kpi-meta">Total seluruh barang</div><div class="kpi-value">' + totalUnit + ' Unit</div></div></div>' +
          '<div class="kpi-card kpi-green clickable" onclick="window.scrollTo({top:220,behavior:\'smooth\'})"><div class="kpi-head"><span>Unit tersedia</span></div><div class="kpi-body"><div class="kpi-meta">Siap dipinjam</div><div class="kpi-value">' + totalTersedia + ' Unit</div></div></div>' +
          '<div class="kpi-card kpi-amber clickable" onclick="window.scrollTo({top:document.body.scrollHeight,behavior:\'smooth\'})"><div class="kpi-head"><span>Sedang dipinjam</span>' + (pjmAktif > 0 ? '<span class="kpi-pill">' + pjmAktif + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Peminjaman aktif</div><div class="kpi-value">' + pjmAktif + ' Transaksi</div></div></div>' +
          '<div class="kpi-card kpi-red clickable" onclick="window.scrollTo({top:220,behavior:\'smooth\'})"><div class="kpi-head"><span>Perlu perbaikan / rusak</span>' + (asetRusak > 0 ? '<span class="kpi-pill">' + asetRusak + '</span>' : '') + '</div><div class="kpi-body"><div class="kpi-meta">Kondisi selain Baik</div><div class="kpi-value">' + asetRusak + ' Jenis</div></div></div>' +
          '</div>';

        const mobileAsetCards = d.aset.map(function (a) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(a.namaBarang) + '</div>' +
            '<div class="m-card-sub">' + esc(a.kodeBarang) + ' &bull; ' + esc(a.kategori) + ' &bull; ' + esc(a.lokasi) + '</div></div>' +
            badgeStatus(a.kondisi) +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
            '<span>Tersedia <strong>' + a.jumlahTersedia + '</strong> / ' + a.jumlahTotal + ' unit</span>' +
            (d.bolehKelola ? '<button class="btn btn-secondary btn-sm" onclick="bukaFormInventaris(\'' + esc(a.id) + '\')">Ubah</button>' : '') +
            '</div></div>';
        }).join('');

        const mobilePinjamCards = d.peminjaman.map(function (p) {
          return '<div class="m-card">' +
            '<div class="m-card-top">' +
            '<div><div class="m-card-title">' + esc(p.namaBarang) + ' (' + p.jumlah + ')</div>' +
            '<div class="m-card-sub">' + esc(p.namaPeminjam) + ' &bull; Pinjam: ' + esc(p.tanggalPinjam) + '</div></div>' +
            badgeStatus(p.status) +
            '</div>' +
            '<div class="m-card-sub">Rencana kembali: ' + esc(p.rencanaKembali || '-') + (p.tanggalKembali ? (' &bull; Kembali: ' + esc(p.tanggalKembali)) : '') + '</div>' +
            (d.bolehKelola && p.status === 'Dipinjam' ? '<div class="m-card-actions"><button class="btn btn-primary btn-sm" onclick="prosesKembaliAset(\'' + esc(p.id) + '\')">Kembalikan</button></div>' : '') +
            '</div>';
        }).join('');

        document.getElementById('main-content').innerHTML = kpiInv +
          '<div class="card"><div class="card-header"><h3 class="card-title">Daftar Aset</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Kode</th><th>Nama Barang</th><th>Tersedia / Total</th><th>Kondisi</th><th>Lokasi</th><th>Aksi</th></tr></thead><tbody>' +
          (rowsAset || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Belum ada aset inventaris.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobileAsetCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada aset inventaris.</div>') + '</div></div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Riwayat Peminjaman</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Tgl Pinjam</th><th>Barang</th><th>Peminjam</th><th>Rencana / Kembali</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
          (rowsPinjam || '<tr><td colspan="6" style="text-align:center;color:#6b7280">Belum ada data peminjaman.</td></tr>') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + (mobilePinjamCards || '<div style="text-align:center;color:#6b7280;padding:16px 0">Belum ada data peminjaman.</div>') + '</div></div>';
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.bukaFormInventaris = function (id) {
      const ex = id ? (STATE.cache.inventaris.aset || []).find(function (a) { return a.id === id; }) : null;
      const html = '<form onsubmit="submitInventaris(event)">' +
        '<input type="hidden" id="inv-id" value="' + esc(ex ? ex.id : '') + '">' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Nama Barang *</label><input type="text" id="inv-nama" required value="' + esc(ex ? ex.namaBarang : '') + '"></div>' +
        '<div class="form-group"><label>Kategori</label><input type="text" id="inv-kat" value="' + esc(ex ? ex.kategori : 'Perlengkapan Acara') + '"></div>' +
        '</div><div class="form-row">' +
        '<div class="form-group"><label>Jumlah Total *</label><input type="number" id="inv-jml" required min="1" value="' + esc(ex ? ex.jumlahTotal : 1) + '"></div>' +
        '<div class="form-group"><label>Kondisi</label><select id="inv-kondisi">' +
        ['Baik', 'Perlu Perbaikan', 'Rusak'].map(function (k) { return '<option' + (ex && ex.kondisi === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') +
        '</select></div></div>' +
        '<div class="form-group"><label>Lokasi Penyimpanan</label><input type="text" id="inv-lokasi" value="' + esc(ex ? ex.lokasi : 'Gudang Balai RT') + '"></div>' +
        '<div class="form-group"><label>Catatan</label><input type="text" id="inv-catatan" value="' + esc(ex ? ex.catatan : '') + '"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Simpan Aset</button></form>';
      bukaModal(ex ? 'Ubah Aset Inventaris' : 'Tambah Aset Inventaris', html);
    };

    window.submitInventaris = function (e) {
      e.preventDefault();
      api('inventaris.simpan', {
        id: document.getElementById('inv-id').value,
        namaBarang: document.getElementById('inv-nama').value,
        kategori: document.getElementById('inv-kat').value,
        jumlahTotal: document.getElementById('inv-jml').value,
        kondisi: document.getElementById('inv-kondisi').value,
        lokasi: document.getElementById('inv-lokasi').value,
        catatan: document.getElementById('inv-catatan').value
      }).then(function () { tutupModal(); toast('Aset inventaris disimpan.'); muatInventaris(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.bukaFormPinjam = function () {
      const opts = (STATE.cache.inventaris.aset || []).map(function (a) {
        return '<option value="' + esc(a.id) + '">' + esc(a.namaBarang) + ' (Tersedia: ' + a.jumlahTersedia + ')</option>';
      }).join('');
      const html = '<form onsubmit="submitPinjam(event)">' +
        '<div class="form-group"><label>Pilih Aset *</label><select id="pjm-aset" required>' + opts + '</select></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Nama Peminjam *</label><input type="text" id="pjm-nama" required></div>' +
        '<div class="form-group"><label>Jumlah *</label><input type="number" id="pjm-jml" required min="1" value="1"></div>' +
        '</div><div class="form-row">' +
        '<div class="form-group"><label>No WA Peminjam</label><input type="text" id="pjm-wa"></div>' +
        '<div class="form-group"><label>Rencana Kembali</label><input type="date" id="pjm-kembali"></div>' +
        '</div><div class="form-group"><label>Catatan</label><input type="text" id="pjm-catatan"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Catat Peminjaman</button></form>';
      bukaModal('Catat Peminjaman Aset', html);
    };

    window.submitPinjam = function (e) {
      e.preventDefault();
      api('inventaris.pinjam', {
        idInventaris: document.getElementById('pjm-aset').value,
        namaPeminjam: document.getElementById('pjm-nama').value,
        jumlah: document.getElementById('pjm-jml').value,
        noWaPeminjam: document.getElementById('pjm-wa').value,
        rencanaKembali: document.getElementById('pjm-kembali').value,
        catatan: document.getElementById('pjm-catatan').value
      }).then(function () { tutupModal(); toast('Peminjaman dicatat.'); muatInventaris(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.prosesKembaliAset = function (idPeminjaman) {
      const kondisi = prompt('Kondisi barang saat dikembalikan (Baik / Perlu Perbaikan / Rusak):', 'Baik');
      if (kondisi === null) return;
      api('inventaris.kembali', { idPeminjaman: idPeminjaman, kondisiKembali: kondisi }).then(function () {
        toast('Pengembalian aset berhasil dicatat.');
        muatInventaris();
      }).catch(function (err) { toast(err.message, 'error'); });
    };

    // ============================================================
    // LOG AKTIVITAS PENGURUS
    // ============================================================
    const NAMA_AKSI_LOG = {
      LOGIN: 'Masuk', LOGOUT: 'Keluar', UBAH_SANDI: 'Ganti sandi', TAMBAH_AKUN: 'Buat akun', UBAH_AKUN: 'Ubah akun',
      UNDUH_EXCEL_WARGA: 'Unduh Excel warga', UNDUH_EXCEL_KAS: 'Unduh Excel kas', UNDUH_PDF_KAS: 'Cetak / PDF kas',
      UNDUH_CADANGAN: 'Unduh cadangan', UNDUH_DITOLAK: 'Unduhan ditolak', IMPOR_WARGA: 'Impor Excel warga',
      BAYAR_TUNAI: 'Bayar tunai', VERIFIKASI_PEMBAYARAN: 'Setujui bayar', TOLAK_PEMBAYARAN: 'Tolak bayar',
      GENERATE_TAGIHAN: 'Buat tagihan', ARSIP_KELUARGA: 'Tandai pindah', UBAH_KAS_LAMA: 'Ubah kas lama'
    };
    let logPermintaan = 0;

    function badgeAksiLog(aksi) {
      const warna = aksi === 'UNDUH_DITOLAK' || /^(HAPUS|TOLAK)/.test(aksi) ? 'red'
        : (/^UNDUH/.test(aksi) ? 'yellow' : (/^(TAMBAH|VERIFIKASI|BAYAR)/.test(aksi) ? 'green' : (/^LOG(IN|OUT)$/.test(aksi) ? 'gray' : 'blue')));
      const teks = NAMA_AKSI_LOG[aksi] || (aksi.charAt(0) + aksi.slice(1).toLowerCase().replace(/_/g, ' '));
      return '<span class="badge badge-' + warna + '">' + esc(teks) + '</span>';
    }

    function muatLog() {
      document.getElementById('page-title').textContent = 'Log Aktivitas';
      document.getElementById('page-subtitle').textContent = 'Catatan kegiatan admin dan perangkat RT: login, unduhan, dan perubahan data';
      const pilihan = ['Unduhan', 'Akun', 'Warga', 'Iuran', 'Kas', 'Informasi', 'Galeri', 'CCTV', 'Pengaturan'];
      document.getElementById('main-content').innerHTML =
        '<form class="toolbar" id="form-log"><div class="toolbar-filters">' +
        '<input type="text" id="log-cari" placeholder="Cari nama atau kegiatan" aria-label="Cari nama atau kegiatan">' +
        '<select id="log-modul" aria-label="Jenis kegiatan"><option value="">Semua kegiatan</option>' +
        pilihan.map(function (m) { return '<option value="' + m + '">' + m + '</option>'; }).join('') + '</select>' +
        '<input type="date" id="log-dari" aria-label="Dari tanggal" title="Dari tanggal">' +
        '<input type="date" id="log-sampai" aria-label="Sampai tanggal" title="Sampai tanggal">' +
        '<button type="submit" class="btn btn-primary btn-sm">Tampilkan</button>' +
        '</div></form>' +
        '<div class="card"><div class="table-wrap desktop-only"><table><thead><tr><th>Waktu (WIB)</th><th>Nama</th><th>Kegiatan</th><th>Keterangan</th></tr></thead><tbody id="log-baris"></tbody></table></div>' +
        '<div class="m-list mobile-only" id="log-kartu"></div>' +
        '<div id="log-info" style="text-align:center;color:#6b7280;padding:14px 0"></div>' +
        '<button type="button" class="btn btn-secondary btn-block" id="btn-log-lagi" style="display:none">Muat yang lebih lama</button></div>';

      let mulai = 0;
      const ambil = function (ulang) {
        const nomor = ++logPermintaan;
        const info = document.getElementById('log-info');
        const lagi = document.getElementById('btn-log-lagi');
        if (ulang) mulai = 0;
        lagi.style.display = 'none';
        info.textContent = 'Memuat log...';
        api('log.daftar', {
          mulai: mulai, cari: document.getElementById('log-cari').value, modul: document.getElementById('log-modul').value,
          dari: document.getElementById('log-dari').value, sampai: document.getElementById('log-sampai').value
        }).then(function (d) {
          const baris = document.getElementById('log-baris');
          const kartu = document.getElementById('log-kartu');
          if (nomor !== logPermintaan || !baris) return;
          if (ulang) { baris.innerHTML = ''; kartu.innerHTML = ''; }
          baris.insertAdjacentHTML('beforeend', d.log.map(function (l) {
            return '<tr><td style="white-space:nowrap">' + esc(l.waktu) + '</td><td><strong>' + esc(l.nama) + '</strong><div style="font-size:12px;color:#6b7280">' + esc(l.peran) + '</div></td>' +
              '<td>' + badgeAksiLog(l.aksi) + '</td><td>' + esc(l.ringkasan) + '</td></tr>';
          }).join(''));
          kartu.insertAdjacentHTML('beforeend', d.log.map(function (l) {
            return '<div class="m-card"><div class="m-card-top"><div><div class="m-card-title">' + esc(l.nama) + '</div>' +
              '<div class="m-card-sub">' + esc(l.peran) + ' &bull; ' + esc(l.waktu) + '</div></div>' + badgeAksiLog(l.aksi) + '</div>' +
              '<div style="font-size:13px;margin-top:6px;">' + esc(l.ringkasan) + '</div></div>';
          }).join(''));
          mulai += d.log.length;
          info.textContent = mulai ? '' : 'Tidak ada catatan yang cocok.';
          lagi.style.display = d.masihAda ? '' : 'none';
        }).catch(function (err) {
          if (nomor !== logPermintaan || !document.getElementById('log-info')) return;
          info.textContent = 'Log gagal dimuat: ' + err.message;
        });
      };
      document.getElementById('form-log').addEventListener('submit', function (e) { e.preventDefault(); ambil(true); });
      document.getElementById('log-modul').addEventListener('change', function () { ambil(true); });
      document.getElementById('btn-log-lagi').addEventListener('click', function () { ambil(false); });
      ambil(true);
    }

    // ============================================================
    // PENGATURAN, AKUN PENGGUNA, BACKUP & ROADMAP MODUL 10
    // ============================================================
    function muatPengaturan() {
      document.getElementById('page-title').textContent = 'Pengaturan & Sistem';
      document.getElementById('page-subtitle').textContent = 'Identitas RT/RW, QRIS resmi, WhatsApp, akun pengguna, dan pencadangan';

      api('pengaturan.ambil', {}).then(function (d) {
        STATE.cache.pengaturan = d;
        const p = d.pengaturan;
        let actions = '<button class="btn btn-secondary btn-sm" onclick="bukaHalaman(\'log\')">Log Aktivitas</button>';
        if (d.bolehEditPengaturan) {
          actions += '<button class="btn btn-secondary btn-sm" onclick="jalankanBackupDb()">Unduh Cadangan Data</button>';
        }
        if (d.bolehKelolaPengguna) {
          actions += '<button class="btn btn-primary btn-sm" onclick="bukaFormPengguna()">+ Akun Pengguna</button>';
        }
        document.getElementById('topbar-actions').innerHTML = actions;

        const formIdentitas = '<form onsubmit="submitPengaturan(event)" class="card">' +
          '<div class="card-header"><h3 class="card-title">Identitas Wilayah, QRIS & WhatsApp</h3></div>' +
          '<div class="form-row">' +
          '<div class="form-group"><label>Nama RT</label><input type="text" id="set-nama-rt" value="' + esc(p.nama_rt || '') + '"></div>' +
          '<div class="form-group"><label>Nama RW</label><input type="text" id="set-nama-rw" value="' + esc(p.nama_rw || '') + '"></div>' +
          '</div><div class="form-row">' +
          '<div class="form-group"><label>Kelurahan</label><input type="text" id="set-kel" value="' + esc(p.kelurahan || '') + '"></div>' +
          '<div class="form-group"><label>Kota / Kabupaten</label><input type="text" id="set-kota" value="' + esc(p.kota || '') + '"></div>' +
          '</div><div class="form-row">' +
          '<div class="form-group"><label>Unggah Logo Baru (Opsional)</label><input type="file" id="set-logo-file" accept="image/*"></div>' +
          '<div class="form-group"><label>Unggah Gambar QRIS Resmi</label><input type="file" id="set-qris-file" accept="image/*"></div>' +
          '</div><div class="form-row">' +
          '<div class="form-group"><label>Nama Merchant QRIS</label><input type="text" id="set-qris-merchant" value="' + esc(p.qris_nama_merchant || '') + '"></div>' +
          '<div class="form-group"><label>No WhatsApp Bendahara (Konfirmasi Iuran)</label><input type="text" id="set-wa-bendahara" placeholder="Contoh: 081234567890" value="' + esc(p.wa_bendahara || '') + '"></div>' +
          '</div><div class="form-row">' +
          '<div class="form-group"><label>Izinkan Pembayaran Sebagian</label><select id="set-sebagian"><option value="true"' + (p.izinkan_bayar_sebagian === 'true' ? ' selected' : '') + '>Ya, Diizinkan</option><option value="false"' + (p.izinkan_bayar_sebagian !== 'true' ? ' selected' : '') + '>Tidak (Harus Lunas)</option></select></div>' +
          '<div class="form-group"><label>Kas Uang Lama / Saldo Sebelumnya (Rp)</label><input type="number" id="set-saldo-awal" value="' + esc(p.saldo_awal_kas || '0') + '"></div>' +
          '</div><div class="form-row">' +
          '<div class="form-group"><label>Mode Otomatis WA Cloud API</label><select id="set-wa-auto"><option value="false"' + (p.wa_mode_otomatis !== 'true' ? ' selected' : '') + '>Nonaktif (Manual saja)</option><option value="true"' + (p.wa_mode_otomatis === 'true' ? ' selected' : '') + '>Aktif (Jika token & template siap)</option></select></div>' +
          '<div class="form-group"><label>Jeda Pengingat WA (Hari)</label><input type="number" id="set-wa-jeda" min="1" value="' + esc(p.wa_jeda_pengingat_hari || '7') + '"></div>' +
          '</div><div class="form-group"><label>Nama Template Meta WA</label><input type="text" id="set-wa-tpl" value="' + esc(p.wa_template_nama || '') + '"></div>' +
          '<button type="submit" class="btn btn-primary" id="btn-simpan-set">Simpan Pengaturan</button></form>';

        let penggunaHtml = '';
        if (d.bolehKelolaPengguna) {
          const rowsU = d.pengguna.map(function (u) {
            return '<tr><td><strong>' + esc(u.username) + '</strong></td><td>' + esc(u.nama) + '</td><td>' + badgeStatus(u.peran) + '</td><td>RT ' + esc(u.rt || '-') + '/RW ' + esc(u.rw || '-') + '</td><td>' + (u.statusAktif ? badgeStatus('Aktif') : '<span class="badge badge-gray">Nonaktif</span>') + '</td>' +
              '<td><button class="btn btn-secondary btn-sm" onclick="bukaFormPengguna(\'' + esc(u.id) + '\')">Ubah</button></td></tr>';
          }).join('');
          const mobileUsers = d.pengguna.map(function (u) {
            return '<div class="m-card">' +
              '<div class="m-card-top">' +
              '<div><div class="m-card-title">' + esc(u.nama) + '</div>' +
              '<div class="m-card-sub">@' + esc(u.username) + ' &bull; RT ' + esc(u.rt || '-') + '/RW ' + esc(u.rw || '-') + '</div></div>' +
              badgeStatus(u.peran) +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
              (u.statusAktif ? badgeStatus('Aktif') : '<span class="badge badge-gray">Nonaktif</span>') +
              '<button class="btn btn-secondary btn-sm" onclick="bukaFormPengguna(\'' + esc(u.id) + '\')">Ubah</button>' +
              '</div></div>';
          }).join('');
          penggunaHtml = '<div class="card"><div class="card-header"><h3 class="card-title">Manajemen Akun Pengguna</h3></div>' +
            '<div class="table-wrap desktop-only"><table><thead><tr><th>Username</th><th>Nama</th><th>Peran</th><th>Wilayah</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + rowsU + '</tbody></table></div>' +
            '<div class="m-list mobile-only">' + mobileUsers + '</div></div>';
        }

        const mobileRoadmap = d.roadmapModul10.map(function (r) {
          return '<div class="m-card"><div class="m-card-top"><div class="m-card-title">' + esc(r.nama) + '</div><span class="badge badge-blue">' + esc(r.status) + '</span></div>' +
            '<div class="m-card-sub">' + esc(r.catatan) + '</div></div>';
        }).join('');
        const roadmapHtml = '<div class="card"><div class="card-header"><h3 class="card-title">Modul 10 — Rencana Pengembangan Bertahap</h3></div>' +
          '<div class="table-wrap desktop-only"><table><thead><tr><th>Modul</th><th>Status</th><th>Ketentuan</th></tr></thead><tbody>' +
          d.roadmapModul10.map(function (r) {
            return '<tr><td><strong>' + esc(r.nama) + '</strong></td><td><span class="badge badge-blue">' + esc(r.status) + '</span></td><td>' + esc(r.catatan) + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<div class="m-list mobile-only">' + mobileRoadmap + '</div></div>';

        const kpiSet = '<div class="grid-3">' +
          '<div class="kpi-card kpi-green"><div class="kpi-head"><span>Wilayah aktif</span></div><div class="kpi-body"><div class="kpi-meta">' + esc(p.kelurahan || '-') + '</div><div class="kpi-value">' + esc((p.nama_rt || 'RT') + ' / ' + (p.nama_rw || 'RW')) + '</div></div></div>' +
          '<div class="kpi-card kpi-blue"><div class="kpi-head"><span>QRIS &amp; WhatsApp</span></div><div class="kpi-body"><div class="kpi-meta">QRIS: ' + (p.qris_url ? 'Terpasang' : 'Belum diunggah') + ' &bull; WA: ' + (d.statusWaCloud.siap ? 'Cloud API' : 'Manual') + '</div><div class="kpi-value">' + (p.izinkan_bayar_sebagian === 'true' ? 'Cicilan Aktif' : 'Bayar Penuh') + '</div></div></div>' +
          '<div class="kpi-card kpi-amber"><div class="kpi-head"><span>Akun &amp; log sistem</span></div><div class="kpi-body"><div class="kpi-meta">Saldo awal kas ' + rupiah(p.saldo_awal_kas || 0) + '</div><div class="kpi-value">' + (d.pengguna.length ? (d.pengguna.length + ' Akun') : (d.aktivitas.length + ' Log')) + '</div></div></div>' +
          '</div>';

        document.getElementById('main-content').innerHTML = kpiSet + formIdentitas + penggunaHtml + roadmapHtml;
      }).catch(function (err) { toast(err.message, 'error'); });
    }

    window.submitPengaturan = function (e) {
      e.preventDefault();
      const btn = document.getElementById('btn-simpan-set');
      btn.disabled = true;
      Promise.all([
        bacaFileBase64(document.getElementById('set-logo-file')),
        bacaFileBase64(document.getElementById('set-qris-file'))
      ]).then(function (files) {
        return api('pengaturan.simpan', {
          nama_rt: document.getElementById('set-nama-rt').value,
          nama_rw: document.getElementById('set-nama-rw').value,
          kelurahan: document.getElementById('set-kel').value,
          kota: document.getElementById('set-kota').value,
          qris_nama_merchant: document.getElementById('set-qris-merchant').value,
          wa_bendahara: document.getElementById('set-wa-bendahara').value,
          izinkan_bayar_sebagian: document.getElementById('set-sebagian').value,
          wa_mode_otomatis: document.getElementById('set-wa-auto').value,
          wa_jeda_pengingat_hari: document.getElementById('set-wa-jeda').value,
          wa_template_nama: document.getElementById('set-wa-tpl').value,
          saldo_awal_kas: document.getElementById('set-saldo-awal').value,
          logoBase64: files[0] ? files[0].base64 : '',
          logoMimeType: files[0] ? files[0].mimeType : '',
          qrisBase64: files[1] ? files[1].base64 : '',
          qrisMimeType: files[1] ? files[1].mimeType : ''
        });
      }).then(function () {
        btn.disabled = false;
        toast('Pengaturan berhasil disimpan.');
        api('publik.identitas', {}).then(terapkanIdentitas);
        muatPengaturan();
      }).catch(function (err) { btn.disabled = false; toast(err.message, 'error'); });
    };

    window.bukaFormPengguna = function (id) {
      const ex = id ? (STATE.cache.pengaturan.pengguna || []).find(function (u) { return u.id === id; }) : null;
      const peranOpts = (STATE.cache.pengaturan.daftarPeran || []).map(function (r) {
        return '<option value="' + esc(r) + '"' + ((ex ? ex.peran : 'CCTV') === r ? ' selected' : '') + '>' + esc(r) + '</option>';
      }).join('');
      const html = '<form onsubmit="submitPengguna(event)">' +
        '<input type="hidden" id="usr-id" value="' + esc(ex ? ex.id : '') + '">' +
        '<div class="form-row">' +
        '<div class="form-group"><label>Username *</label><input type="text" id="usr-uname" required value="' + esc(ex ? ex.username : '') + '"></div>' +
        '<div class="form-group"><label>Nama Lengkap *</label><input type="text" id="usr-nama" required value="' + esc(ex ? ex.nama : '') + '"></div>' +
        '</div><div class="form-row">' +
        '<div class="form-group"><label>Peran *</label><select id="usr-peran">' + peranOpts + '</select></div>' +
        '<div class="form-group"><label>Nomor WhatsApp</label><input type="text" id="usr-wa" value="' + esc(ex ? ex.noWa : '') + '"></div>' +
        '</div>' +
        '<div class="notice" style="font-size:12px;">Peran <strong>CCTV</strong> hanya bisa memantau Live CCTV dan halaman publik warga, tanpa akses data pribadi maupun Pengaturan.</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label>RT</label><input type="text" id="usr-rt" value="' + esc(ex ? ex.rt : '04') + '"></div>' +
        '<div class="form-group"><label>RW</label><input type="text" id="usr-rw" value="' + esc(ex ? ex.rw : '23') + '"></div>' +
        '</div><div class="form-row">' +
        '<div class="form-group"><label>ID Keluarga (khusus Warga)</label><input type="text" id="usr-kk" placeholder="Contoh: KK-001" value="' + esc(ex ? ex.idKeluarga : '') + '"></div>' +
        '<div class="form-group"><label>' + (ex ? 'Kata Sandi Baru (kosongkan jika tetap)' : 'Kata Sandi Awal * (min 8 karakter)') + '</label><input type="password" id="usr-pass" ' + (ex ? '' : 'required ') + 'minlength="8" autocomplete="new-password"></div>' +
        '</div><button type="submit" class="btn btn-primary btn-block">Simpan Akun</button></form>';
      bukaModal(ex ? 'Ubah Akun Pengguna' : 'Tambah Akun Pengguna', html);
    };

    window.submitPengguna = function (e) {
      e.preventDefault();
      const id = document.getElementById('usr-id').value;
      const pass = document.getElementById('usr-pass').value;
      api('pengaturan.simpanPengguna', {
        id: id,
        username: document.getElementById('usr-uname').value,
        nama: document.getElementById('usr-nama').value,
        peran: document.getElementById('usr-peran').value,
        noWa: document.getElementById('usr-wa').value,
        rt: document.getElementById('usr-rt').value,
        rw: document.getElementById('usr-rw').value,
        idKeluarga: document.getElementById('usr-kk').value,
        password: id ? '' : pass,
        passwordBaru: id ? pass : ''
      }).then(function () { tutupModal(); toast('Akun pengguna disimpan.'); muatPengaturan(); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.jalankanBackupDb = function () {
      mintaIzinUnduh('Cadangan Seluruh Data', function (izin) {
        return api('pengaturan.backup', { izin: izin }).then(function (res) {
          tutupModal();
          toast('Cadangan diunduh: ' + res.nama);
        });
      });
    };

    window.jalankanMigrasiSheetsKeSupabase = function (gasPassManual) {
      const btn = document.getElementById('btn-migrasi-supabase');
      const out = document.getElementById('hasil-migrasi-supabase');
      if (btn) { btn.disabled = true; btn.textContent = 'Menyalin data dari Google Sheets ke Supabase...'; }
      if (out) out.innerHTML = '<span style="color:#1e3a8a;">Sedang membaca Google Sheets dan menyinkronkan ke Supabase...</span>';

      api('supabase.migrasiDariSheets', {
        gasUsername: (STATE.user && STATE.user.username) || 'admin',
        gasPassword: gasPassManual || ''
      }).then(function (res) {
        if (btn) { btn.disabled = false; btn.textContent = 'Salin Seluruh Data Google Sheets ke Supabase Sekarang'; }
        const ringkas = 'Migrasi berhasil! Tersalin: ' + res.keluarga + ' KK, ' + res.warga + ' Warga, ' + res.tagihan + ' Tagihan, ' + res.kas + ' Transaksi Kas, dan ' + res.galeri + ' Photo Galeri.';
        if (out) out.innerHTML = '<div class="notice notice-green" style="margin:0;">' + esc(ringkas) + '</div>';
        toast('Seluruh data berhasil disalin ke Supabase!');
      }).catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = 'Salin Seluruh Data Google Sheets ke Supabase Sekarang'; }
        if (String(err.message || '').indexOf('BUTUH_LOGIN_GAS') > -1) {
          const pass = prompt('Masukkan kata sandi Admin Google Script Anda 1 kali untuk membuka akses ekspor Google Sheets:');
          if (pass) {
            jalankanMigrasiSheetsKeSupabase(pass);
            return;
          }
        }
        if (out) out.innerHTML = '<div class="notice notice-warn" style="margin:0;">' + esc(err.message) + '</div>';
        toast(err.message, 'error');
      });
    };

    // ============================================================
    // AUTH ADMIN / PENGURUS (SUPABASE AUTH + PROTECTED ROUTES)
    // ============================================================
    window.bukaModalLogin = function (ruteTujuan) {
      ruteTujuanSetelahLogin = typeof ruteTujuan === 'string' ? ruteTujuan : '';
      const infoRute = ruteTujuanSetelahLogin === 'cctv'
        ? '<div class="notice notice-green">Masuk menggunakan akun <strong>CCTV</strong> atau <strong>Pengurus</strong> untuk memantau <strong>LIVE CCTV</strong>.</div>'
        : (ruteTujuanSetelahLogin
          ? '<div class="notice notice-green">Masuk sebagai Pengurus / Administrator untuk membuka halaman <strong>' + esc(ruteTujuanSetelahLogin.toUpperCase()) + '</strong>.</div>'
          : '<div class="notice">Warga umum tidak perlu login. Halaman ini untuk Pengurus RT/RW dan akun akses Live CCTV.</div>');
      const html = infoRute +
        '<form onsubmit="submitLoginAdmin(event)">' +
        '<div class="form-group"><label>Username / Email / Nomor WhatsApp</label><input type="text" id="login-id" placeholder="Contoh: admin" required autocomplete="username"></div>' +
        '<div class="form-group"><label>Kata Sandi</label><input type="password" id="login-pass" placeholder="Masukkan kata sandi" required autocomplete="current-password"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="btn-login">Masuk (Supabase Auth)</button></form>';
      bukaModal('Masuk Admin / Pengurus', html);
    };

    window.submitLoginAdmin = function (e) {
      e.preventDefault();
      const btn = document.getElementById('btn-login');
      btn.disabled = true;
      btn.textContent = 'Memverifikasi...';
      api('auth.login', {
        identifier: document.getElementById('login-id').value,
        password: document.getElementById('login-pass').value
      }).then(function (res) {
        STATE.token = res.token;
        simpanTokenAman(res.token);
        tutupModal();
        toast('Berhasil masuk sebagai ' + res.pengguna.nama + ' (' + res.pengguna.peran + ').');
        const tujuanDefault = (res.pengguna && res.pengguna.peran === 'CCTV') ? 'cctv' : 'beranda';
        const tujuan = ruteTujuanSetelahLogin || tujuanDefault;
        ruteTujuanSetelahLogin = '';
        STATE.user = res.pengguna;
        STATE.cache = {};
        bukaHalaman(tujuan);
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = 'Masuk (Supabase Auth)';
        toast(err.message, 'error');
      });
    };

    window.bukaModalUbahSandi = function () {
      const html = '<form onsubmit="submitUbahSandi(event)">' +
        '<div class="form-group"><label>Kata Sandi Lama</label><input type="password" id="sandi-lama" required></div>' +
        '<div class="form-group"><label>Kata Sandi Baru (minimal 6 karakter)</label><input type="password" id="sandi-baru" required minlength="6"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Perbarui Kata Sandi</button></form>';
      bukaModal('Ubah Kata Sandi', html);
    };

    window.submitUbahSandi = function (e) {
      e.preventDefault();
      api('auth.ubahSandi', {
        passwordLama: document.getElementById('sandi-lama').value,
        passwordBaru: document.getElementById('sandi-baru').value
      }).then(function (res) { tutupModal(); toast(res.pesan); })
        .catch(function (err) { toast(err.message, 'error'); });
    };

    window.keluarAplikasi = function (tanpaPanggilApi) {
      if (!tanpaPanggilApi && (STATE.token || typeof window.SUPABASE_API_HANDLER === 'function')) {
        api('auth.logout', {}).catch(function () { });
      }
      STATE.token = '';
      STATE.user = { id: 'PUBLIK', nama: 'Warga / Publik', peran: 'Publik', rt: '', rw: '' };
      STATE.cache = {}; // data warga milik sesi pengurus tidak boleh tertinggal
      simpanTokenAman('');
      if (!tanpaPanggilApi) toast('Anda telah keluar dan kembali ke mode Warga / Publik.');
      bukaHalaman('beranda');
    };

    function masukKeAplikasi(pengguna) {
      STATE.user = pengguna;
      bukaHalaman('beranda');
    }

    window.periksaKodeSuratPublik = function () {
      const el = document.getElementById('cek-kode-surat');
      const out = document.getElementById('hasil-cek-surat');
      const kode = el ? el.value.trim() : '';
      if (!kode) { out.innerHTML = '<span style="color:#b91c1c">Masukkan kode pemeriksaan surat.</span>'; return; }
      out.textContent = 'Memeriksa...';
      api('publik.verifikasiSurat', { kode: kode }).then(function (info) {
        if (!info.ditemukan) {
          out.innerHTML = '<span style="color:#b91c1c">Kode surat tidak ditemukan pada arsip.</span>';
          return;
        }
        out.innerHTML = '<div class="notice notice-green">' +
          '<strong>' + esc(info.nomorSurat) + '</strong><br>' +
          esc(info.jenisSurat) + ' &bull; Status: <strong>' + esc(info.status) + '</strong><br>' +
          'Wilayah: ' + esc(info.wilayah) + '<br>' +
          '<span style="font-size:11px">' + esc(info.catatanHukum) + '</span></div>';
      }).catch(function (err) { out.innerHTML = '<span style="color:#b91c1c">' + esc(err.message) + '</span>'; });
    };

    // Dukungan tombol Back HP / browser: tutup photo zoom dulu -> tutup album kategori -> kembali ke Beranda
    window.addEventListener('popstate', function (ev) {
      if (document.getElementById('img-zoom-overlay')) {
        tutupZoomGambar(true);
        return;
      }
      if (STATE.menuAktif === 'photo' && galeriAlbumAktif && !(ev && ev.state && ev.state.album)) {
        galeriAlbumAktif = '';
        renderTampilanGaleri();
        return;
      }
      const target = (ev && ev.state && ev.state.menu) ? ev.state.menu : 'beranda';
      if (STATE.menuAktif !== target) {
        bukaHalaman(target, true);
      }
    });

    // Inisialisasi: langsung render navigasi agar sidebar tidak pernah kosong,
    // lalu pulihkan sesi Admin jika ada token atau langsung buka Dashboard Publik.
    try {
      terapkanIdentitas(STATE.identitas);
      renderNavigasi();
      api('publik.identitas', {}).then(function (id) {
        if (id) terapkanIdentitas(id);
      }).catch(function () { });

      if (STATE.token || typeof window.SUPABASE_API_HANDLER === 'function') {
        api('auth.me', {}).then(function (res) {
          if (res.identitas) terapkanIdentitas(res.identitas);
          if (res.pengguna) {
            STATE.token = res.pengguna.accessToken || STATE.token || 'sb-active';
            masukKeAplikasi(res.pengguna);
          } else {
            masukKeAplikasi({ id: 'PUBLIK', nama: 'Warga / Publik', peran: 'Publik', rt: '', rw: '' });
          }
        }).catch(function () {
          STATE.token = '';
          simpanTokenAman('');
          masukKeAplikasi({ id: 'PUBLIK', nama: 'Warga / Publik', peran: 'Publik', rt: '', rw: '' });
        });
      } else {
        masukKeAplikasi({ id: 'PUBLIK', nama: 'Warga / Publik', peran: 'Publik', rt: '', rw: '' });
      }
    } catch (errInit) {
      document.getElementById('main-content').innerHTML =
        '<div class="card"><strong>Gagal memuat aplikasi:</strong> ' + esc(errInit && errInit.message ? errInit.message : String(errInit)) + '</div>';
    }
  })();
