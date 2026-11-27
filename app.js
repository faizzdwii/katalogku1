(function () {
  'use strict';

  /* ---------- 1. KONFIGURASI KEAMANAN & VERCEL.JSON TEMPLATE ---------- */
  const VERCEL_CONFIG_OBJECT = {
    cleanUrls: true,
    headers: [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' https://cdn.tailwindcss.com; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://placehold.co; connect-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;"
          },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(self), payment=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' }
        ]
      }
    ]
  };

  /* ---------- 2. DEFAULT DEMO DATA (LOCALSTORAGE) ---------- */
  const STORAGE_KEY = 'agrosmart_production_v1';

  const DEFAULT_STATE = {
    activeView: 'dashboard',
    profile: {
      name: 'Budi Santoso',
      role: 'Ketua Kelompok Tani',
      group: 'Poktan Tani Makmur Sejahtera',
      region: 'Deli Serdang, Sumatera Utara'
    },
    backendConfig: {
      supabaseUrl: '',
      geminiUrl: ''
    },
    lahan: [
      {
        id: 'LHN-01',
        nama: 'Blok A - Sawah Irigasi Utama',
        luas: 3.5,
        lokasi: 'Desa Beringin, Deli Serdang',
        jenisTanah: 'Aluvial Subur',
        ph: 6.4,
        irigasi: 'Irigasi Teknis',
        status: 'Aktif Ditanami'
      },
      {
        id: 'LHN-02',
        nama: 'Blok B - Kebun Hortikultura Dataran Tinggi',
        luas: 2.0,
        lokasi: 'Berastagi, Kab. Karo',
        jenisTanah: 'Andosol Vulkanik',
        ph: 6.1,
        irigasi: 'Irigasi Tetes (Drip)',
        status: 'Aktif Ditanami'
      },
      {
        id: 'LHN-03',
        nama: 'Blok C - Lahan Palawija Timur',
        luas: 3.0,
        lokasi: 'Lubuk Pakam, Deli Serdang',
        jenisTanah: 'Latosol',
        ph: 5.9,
        irigasi: 'Tadah Hujan',
        status: 'Persiapan Tanam'
      }
    ],
    tanaman: [
      {
        id: 'TNM-01',
        nama: 'Padi Inpari 32 HDB',
        lahanId: 'LHN-01',
        tanggalTanam: '2026-09-18',
        estimasiPanen: '2026-12-22',
        fase: 'Generatif',
        tinggiCm: 88,
        kesehatan: 'Sangat Sehat (96%)',
        catatan: 'Pengisian bulir merata, bebas wereng.'
      },
      {
        id: 'TNM-02',
        nama: 'Cabai Merah Keriting Lado F1',
        lahanId: 'LHN-02',
        tanggalTanam: '2026-10-05',
        estimasiPanen: '2027-01-10',
        fase: 'Vegetatif',
        tinggiCm: 54,
        kesehatan: 'Sehat (91%)',
        catatan: 'Mulsa plastik terpasang, irigasi tetes 2x sehari.'
      },
      {
        id: 'TNM-03',
        nama: 'Jagung Hibrida Bisi-18',
        lahanId: 'LHN-03',
        tanggalTanam: '2026-08-20',
        estimasiPanen: '2026-11-30',
        fase: 'Siap Panen',
        tinggiCm: 215,
        kesehatan: 'Optimal (95%)',
        catatan: 'Tongkol penuh dan kelobot mulai mengering.'
      }
    ],
    jadwal: [
      {
        id: 'JDW-01',
        judul: 'Pemupukan Susulan NPK 16-16-16 & KCl',
        jenis: 'Pemupukan',
        lahanNama: 'Blok A - Sawah Irigasi Utama',
        tanggal: '2026-11-28',
        waktu: '07:00 WIB',
        status: 'Terjadwal'
      },
      {
        id: 'JDW-02',
        judul: 'Irigasi Tetes & Fertigasi Kalsium Boron',
        jenis: 'Penyiraman',
        lahanNama: 'Blok B - Kebun Hortikultura',
        tanggal: '2026-11-27',
        waktu: '16:30 WIB',
        status: 'Terjadwal'
      },
      {
        id: 'JDW-03',
        judul: 'Panen Raya Jagung Hibrida Tahap 1',
        jenis: 'Panen',
        lahanNama: 'Blok C - Lahan Palawija Timur',
        tanggal: '2026-11-30',
        waktu: '06:30 WIB',
        status: 'Terjadwal'
      },
      {
        id: 'JDW-04',
        judul: 'Penyemprotan Agensia Hayati Trichoderma',
        jenis: 'Perawatan',
        lahanNama: 'Blok B - Kebun Hortikultura',
        tanggal: '2026-11-25',
        waktu: '08:00 WIB',
        status: 'Selesai'
      }
    ],
    panen: [
      {
        id: 'PN-01',
        komoditas: 'Beras Premium Inpari 32 (GKG)',
        lahanNama: 'Blok A - Sawah Irigasi Utama',
        tanggal: '2026-08-12',
        beratKg: 19250,
        luasHa: 3.5,
        grade: 'Grade A',
        hargaPerKg: 7200
      },
      {
        id: 'PN-02',
        komoditas: 'Cabai Merah Keriting Segar',
        lahanNama: 'Blok B - Kebun Hortikultura',
        tanggal: '2026-09-04',
        beratKg: 4800,
        luasHa: 2.0,
        grade: 'Grade A',
        hargaPerKg: 34000
      }
    ],
    transaksi: [
      { id: 'TRX-01', tanggal: '2026-09-05', tipe: 'Pemasukan', kategori: 'Penjualan Panen Cabai', jumlah: 68500000 },
      { id: 'TRX-02', tanggal: '2026-09-15', tipe: 'Pengeluaran', kategori: 'Pembelian Benih Unggul & Mulsa', jumlah: 11200000 },
      { id: 'TRX-03', tanggal: '2026-10-10', tipe: 'Pengeluaran', kategori: 'Pupuk NPK, Urea & Hayati', jumlah: 14500000 },
      { id: 'TRX-04', tanggal: '2026-11-02', tipe: 'Pengeluaran', kategori: 'Upah Tenaga Kerja & Irigasi', jumlah: 9800000 },
      { id: 'TRX-05', tanggal: '2026-11-15', tipe: 'Pemasukan', kategori: 'Kontrak Pasokan Gabah Kering', jumlah: 42300000 }
    ],
    market: [
      {
        id: 'MKT-01',
        nama: 'Beras Sehat Inpari 32 Giling Baru',
        kategori: 'Pangan Pokok',
        harga: 13500,
        satuan: 'kg',
        stok: 2500,
        penjual: 'Poktan Tani Makmur (Deli Serdang)',
        grade: 'Grade A • Kadar Air 13%'
      },
      {
        id: 'MKT-02',
        nama: 'Cabai Merah Keriting Petik Pagi',
        kategori: 'Hortikultura',
        harga: 36000,
        satuan: 'kg',
        stok: 650,
        penjual: 'Kebun Horti Karo (Berastagi)',
        grade: 'Grade A • Sortir Ketat'
      },
      {
        id: 'MKT-03',
        nama: 'Jagung Pipil Kering Pakan & Industri',
        kategori: 'Pangan Pokok',
        harga: 5800,
        satuan: 'kg',
        stok: 4200,
        penjual: 'Poktan Palawija Jaya',
        grade: 'Grade A • Kadar Air 14%'
      },
      {
        id: 'MKT-04',
        nama: 'Biji Kopi Arabika Mandailing Green Bean',
        kategori: 'Perkebunan',
        harga: 88000,
        satuan: 'kg',
        stok: 320,
        penjual: 'Koperasi Tani Bukit Barisan',
        grade: 'Specialty Grade 1'
      }
    ],
    cart: [],
    chatHistory: [
      {
        sender: 'ai',
        text: 'Halo! Saya AgroAI. Silakan konsultasikan pemupukan berimbang, pengendalian hama terpadu, manajemen pH tanah, atau jadwal irigasi lahan Anda.'
      }
    ],
    auditLogs: [
      '[2026-11-27 08:15] Sistem diinisialisasi dengan proteksi CSP & Anti-XSS DOM.',
      '[2026-11-27 09:02] Sinkronisasi data lahan lokal (3 blok aktif) berhasil.'
    ]
  };

  const ARTICLES_DATA = [
    {
      id: 'ART-01',
      kategori: 'Pemupukan Presisi',
      judul: 'Strategi Pemupukan Berimbang Padi Sawah untuk Meningkatkan Rendemen Gabah',
      durasi: '5 Menit Baca',
      ringkasan: 'Panduan penggunaan Bagan Warna Daun (BWD) dan kombinasi pupuk organik serta NPK pada fase anakan aktif dan primordia.',
      isi: 'Pemupukan berimbang sangat menentukan bobot bulir padi. Pada fase vegetatif (7-14 HST), berikan pupuk dasar Nitrogen dan Fosfor untuk memacu jumlah anakan produktif. Gunakan Bagan Warna Daun (BWD) sebelum aplikasi susulan kedua agar tanaman tidak kelebihan Nitrogen yang memicu serangan hawar daun bakteri dan rebah batang. Tambahkan Kalium (KCl) menjelang fase generatif untuk memperkuat pengisian bulir.'
    },
    {
      id: 'ART-02',
      kategori: 'Irigasi Cerdas',
      judul: 'Menghemat Air Hingga 45% dengan Sistem Irigasi Tetes (Drip) pada Cabai & Tomat',
      durasi: '4 Menit Baca',
      ringkasan: 'Cara mengatur tekanan air, jadwal fertigasi pagi-sore, dan pencegahan kelembapan berlebih di zona perakaran.',
      isi: 'Irigasi tetes mengalirkan air dan nutrisi larut air langsung ke zona perakaran tanaman secara perlahan. Metode ini menekan pertumbuhan gulma di sela bedengan serta mencegah percikan tanah ke daun bawah yang sering membawa spora jamur Phytophthora. Lakukan penyiraman selama 20-30 menit pada pukul 07.00 WIB dan 16.30 WIB.'
    },
    {
      id: 'ART-03',
      kategori: 'Pengendalian Hama Terpadu',
      judul: 'Pemanfaatan Agensia Hayati Trichoderma & Refugia untuk Melindungi Ekosistem Sawah',
      durasi: '6 Menit Baca',
      ringkasan: 'Mengurangi ketergantungan pestisida kimia sintetis dengan memperkuat musuh alami hama dan mikroba tanah.',
      isi: 'Pengendalian Hama Terpadu (PHT) mengutamakan pencegahan ekologis. Penanaman bunga refugia seperti kenikir dan bunga matahari di pematang sawah menarik predator alami wereng dan penggerek batang. Sementara itu, aplikasi jamur antagonis Trichoderma sp. pada media tanam efektif menekan patogen tular tanah penyebab layu fusarium.'
    }
  ];

  /* ---------- 3. STATE MANAGEMENT & SAFE HELPERS ---------- */
  let state = loadState();
  let currentCalYear = 2026;
  let currentCalMonth = 10;
  let currentPhaseFilter = 'ALL';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredClone(DEFAULT_STATE), parsed);
    } catch (err) {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(logMessage) {
    try {
      if (logMessage) {
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        state.auditLogs.unshift('[' + now + '] ' + logMessage);
        if (state.auditLogs.length > 25) state.auditLogs.pop();
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast('Gagal menyimpan ke penyimpanan lokal.', 'error');
    }
  }

  function formatRupiah(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearChildren(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ---------- 4. TOAST & MODAL SYSTEM ---------- */
  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    const toast = el('div', 'pointer-events-auto rounded-xl px-4 py-3 shadow-lg border text-xs font-semibold flex items-center justify-between gap-3 transition-all transform translate-y-0');
    if (type === 'error') {
      toast.classList.add('bg-red-900', 'text-white', 'border-red-700');
    } else if (type === 'warning') {
      toast.classList.add('bg-amber-500', 'text-slate-950', 'border-amber-600');
    } else {
      toast.classList.add('bg-agro-primary', 'text-white', 'border-green-700');
    }
    const msgSpan = el('span', '', message);
    const closeBtn = el('button', 'opacity-75 hover:opacity-100 font-bold px-1', '✕');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', function () {
      toast.remove();
    });
    toast.appendChild(msgSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3800);
  }

  function openModal(title, buildBodyFn, buttons) {
    const modal = document.getElementById('global-modal');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');

    titleEl.textContent = title;
    clearChildren(bodyEl);
    clearChildren(footerEl);

    if (typeof buildBodyFn === 'function') {
      buildBodyFn(bodyEl);
    }

    (buttons || []).forEach(function (btnCfg) {
      const btn = el('button', btnCfg.className || 'px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 text-slate-800', btnCfg.label);
      btn.type = 'button';
      btn.addEventListener('click', function () {
        if (typeof btnCfg.onClick === 'function') {
          btnCfg.onClick(closeModal);
        } else {
          closeModal();
        }
      });
      footerEl.appendChild(btn);
    });

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeModal() {
    const modal = document.getElementById('global-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  /* ---------- 5. NAVIGATION & ROUTING ---------- */
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', subtitle: 'Ringkasan operasional lahan, tanaman, cuaca, dan arus kas' },
    { id: 'lahan', label: 'Manajemen Lahan', shortLabel: 'Lahan', subtitle: 'Data blok lahan, luas hektar, pH tanah, dan sistem irigasi' },
    { id: 'tanaman', label: 'Tanaman & Pertumbuhan', shortLabel: 'Tanaman', subtitle: 'Monitoring fase tumbuh, tinggi tanaman, dan kesehatan komoditas' },
    { id: 'jadwal', label: 'Jadwal & Kalender', shortLabel: 'Jadwal', subtitle: 'Kalender penyiraman, pemupukan berimbang, dan estimasi panen' },
    { id: 'agroai', label: 'AgroAI & Plant Analyzer', shortLabel: 'AgroAI', subtitle: 'Konsultasi agronomi pintar dan analisis penyakit daun berbasis foto' },
    { id: 'keuangan', label: 'Panen & Keuangan', shortLabel: 'Keuangan', subtitle: 'Pencatatan tonase panen, produktivitas, dan pembukuan laba/rugi' },
    { id: 'market', label: 'AgroMarket', shortLabel: 'Pasar', subtitle: 'Katalog jual-beli hasil pertanian segar langsung dari petani' },
    { id: 'edukasi', label: 'Edukasi Pertanian', shortLabel: 'Edukasi', subtitle: 'Artikel panduan budidaya presisi dan pengendalian hama terpadu' },
    { id: 'pengaturan', label: 'Profil, Cloud & Admin', shortLabel: 'Pengaturan', subtitle: 'Profil petani, integrasi backend Supabase/Gemini, dan log admin' }
  ];

  function enterWorkspace(targetView) {
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('app-workspace').classList.remove('hidden');
    switchView(targetView || state.activeView || 'dashboard');
  }

  function backToLanding() {
    document.getElementById('app-workspace').classList.add('hidden');
    document.getElementById('landing-page').classList.remove('hidden');
    renderLandingMarketPreview();
  }

  function switchView(viewId) {
    const valid = NAV_ITEMS.find(function (item) { return item.id === viewId; }) || NAV_ITEMS[0];
    state.activeView = valid.id;
    saveState();

    document.getElementById('page-header-title').textContent = valid.label;
    document.getElementById('page-header-subtitle').textContent = valid.subtitle;

    document.querySelectorAll('.view-section').forEach(function (sec) {
      sec.classList.add('hidden');
    });
    const activeSec = document.getElementById('view-' + valid.id);
    if (activeSec) activeSec.classList.remove('hidden');

    renderNavigationMenus();
    renderActiveViewContent(valid.id);
    closeMobileDrawer();
  }

  function renderNavigationMenus() {
    const desktopNav = document.getElementById('desktop-nav');
    const mobileDrawerNav = document.getElementById('mobile-drawer-nav');
    const mobileBottomNav = document.getElementById('mobile-bottom-nav');

    clearChildren(desktopNav);
    clearChildren(mobileDrawerNav);
    clearChildren(mobileBottomNav);

    NAV_ITEMS.forEach(function (item) {
      const isActive = state.activeView === item.id;
      const btnClass = isActive
        ? 'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-agro-gold text-slate-950 font-bold shadow-sm transition text-left'
        : 'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-green-100 hover:bg-white/10 font-medium transition text-left';

      const dBtn = el('button', btnClass, item.label);
      dBtn.type = 'button';
      dBtn.addEventListener('click', function () { switchView(item.id); });
      desktopNav.appendChild(dBtn);

      const mBtn = el('button', btnClass, item.label);
      mBtn.type = 'button';
      mBtn.addEventListener('click', function () { switchView(item.id); });
      mobileDrawerNav.appendChild(mBtn);
    });

    const bottomIds = ['dashboard', 'lahan', 'tanaman', 'agroai', 'market'];
    bottomIds.forEach(function (id) {
      const item = NAV_ITEMS.find(function (n) { return n.id === id; });
      const isActive = state.activeView === id;
      const bBtn = el(
        'button',
        'flex flex-col items-center justify-center text-[11px] font-semibold transition ' +
        (isActive ? 'text-agro-primary bg-green-50 border-t-2 border-agro-primary' : 'text-slate-500 hover:text-agro-primary'),
        item.shortLabel
      );
      bBtn.type = 'button';
      bBtn.addEventListener('click', function () { switchView(id); });
      mobileBottomNav.appendChild(bBtn);
    });
  }

  function renderActiveViewContent(viewId) {
    updateProfileBadge();
    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'lahan') renderLahanView();
    if (viewId === 'tanaman') renderTanamanView();
    if (viewId === 'jadwal') renderJadwalView();
    if (viewId === 'agroai') renderChatMessages();
    if (viewId === 'keuangan') renderKeuanganView();
    if (viewId === 'market') renderMarketView();
    if (viewId === 'edukasi') renderEdukasiView();
    if (viewId === 'pengaturan') renderPengaturanView();
  }

  function updateProfileBadge() {
    document.getElementById('sidebar-user-name').textContent = state.profile.name;
    document.getElementById('sidebar-user-role').textContent = state.profile.role;
    const initials = state.profile.name
      .split(' ')
      .map(function (p) { return p[0] || ''; })
      .join('')
      .slice(0, 2)
      .toUpperCase();
    document.getElementById('sidebar-avatar').textContent = initials || 'AG';
  }

  /* ---------- 6. LANDING PAGE MARKET PREVIEW ---------- */
  function renderLandingMarketPreview() {
    const container = document.getElementById('landing-market-list');
    if (!container) return;
    clearChildren(container);

    state.market.slice(0, 3).forEach(function (item) {
      const row = el('div', 'bg-white p-3.5 rounded-xl border border-green-900/10 flex items-center justify-between gap-3');
      const left = el('div');
      left.appendChild(el('p', 'font-bold text-sm text-slate-900', item.nama));
      left.appendChild(el('p', 'text-xs text-slate-500', item.penjual + ' • Stok ' + item.stok + ' ' + item.satuan));

      const right = el('div', 'text-right shrink-0');
      right.appendChild(el('p', 'font-extrabold text-sm text-agro-primary', formatRupiah(item.harga) + '/' + item.satuan));
      right.appendChild(el('span', 'text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold', item.kategori));

      row.appendChild(left);
      row.appendChild(right);
      container.appendChild(row);
    });
  }

  /* ---------- 7. DASHBOARD VIEW ---------- */
  function renderDashboard() {
    const kpiGrid = document.getElementById('dashboard-kpi-grid');
    clearChildren(kpiGrid);

    const totalLuas = state.lahan.reduce(function (sum, l) { return sum + Number(l.luas || 0); }, 0);
    const totalPemasukan = state.transaksi
      .filter(function (t) { return t.tipe === 'Pemasukan'; })
      .reduce(function (sum, t) { return sum + Number(t.jumlah || 0); }, 0);
    const totalPengeluaran = state.transaksi
      .filter(function (t) { return t.tipe === 'Pengeluaran'; })
      .reduce(function (sum, t) { return sum + Number(t.jumlah || 0); }, 0);
    const labaBersih = totalPemasukan - totalPengeluaran;
    const pendingTasks = state.jadwal.filter(function (j) { return j.status !== 'Selesai'; }).length;

    document.getElementById('desktop-notif-count').textContent = String(pendingTasks);

    const kpis = [
      { title: 'Total Luas Lahan', value: totalLuas.toFixed(1) + ' Ha', sub: state.lahan.length + ' Blok Lahan Terdaftar', accent: 'border-l-4 border-l-agro-primary' },
      { title: 'Komoditas Aktif', value: state.tanaman.length + ' Tanaman', sub: 'Monitoring fase tumbuh aktif', accent: 'border-l-4 border-l-emerald-500' },
      { title: 'Jadwal Mendatang', value: pendingTasks + ' Aktivitas', sub: 'Penyiraman, pupuk & panen', accent: 'border-l-4 border-l-agro-gold' },
      { title: 'Laba Bersih Siklus', value: formatRupiah(labaBersih), sub: 'Dari pembukuan usaha tani', accent: 'border-l-4 border-l-amber-500' }
    ];

    kpis.forEach(function (k) {
      const card = el('div', 'bg-white p-5 rounded-2xl border border-green-900/10 shadow-sm ' + k.accent);
      card.appendChild(el('p', 'text-xs font-medium text-slate-500', k.title));
      card.appendChild(el('p', 'text-2xl font-extrabold text-slate-900 mt-1', k.value));
      card.appendChild(el('p', 'text-[11px] text-agro-primary font-medium mt-1.5', k.sub));
      kpiGrid.appendChild(card);
    });

    renderWeatherWidget();

    const schedBox = document.getElementById('dashboard-schedule-list');
    clearChildren(schedBox);
    state.jadwal.slice(0, 4).forEach(function (j) {
      const item = el('div', 'p-3 rounded-xl bg-agro-cream border border-green-900/10 flex items-center justify-between gap-3');
      const left = el('div');
      left.appendChild(el('p', 'text-xs font-bold text-slate-900', j.judul));
      left.appendChild(el('p', 'text-[11px] text-slate-500 mt-0.5', j.lahanNama + ' • ' + j.tanggal + ' (' + j.waktu + ')'));

      const badge = el(
        'span',
        'px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ' +
        (j.status === 'Selesai' ? 'bg-green-100 text-agro-primary' : 'bg-amber-100 text-amber-800'),
        j.status
      );
      item.appendChild(left);
      item.appendChild(badge);
      schedBox.appendChild(item);
    });

    const plantsBox = document.getElementById('dashboard-plants-list');
    clearChildren(plantsBox);
    state.tanaman.forEach(function (t) {
      const lahan = state.lahan.find(function (l) { return l.id === t.lahanId; });
      const card = el('div', 'p-3 rounded-xl bg-agro-cream border border-green-900/10 space-y-1.5');
      const top = el('div', 'flex items-center justify-between');
      top.appendChild(el('span', 'text-xs font-bold text-slate-900', t.nama));
      top.appendChild(el('span', 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-agro-primary', t.fase));
      card.appendChild(top);
      card.appendChild(el('p', 'text-[11px] text-slate-600', (lahan ? lahan.nama : 'Lahan') + ' • Tinggi: ' + t.tinggiCm + ' cm • ' + t.kesehatan));
      plantsBox.appendChild(card);
    });

    drawFinanceCanvasChart();
  }

  function renderWeatherWidget() {
    const city = document.getElementById('weather-city-select').value;
    const weatherMap = {
      Medan: {
        temp: '29°C',
        desc: 'Cerah Berawan • Kelembapan 74%',
        adv: 'Ideal untuk pemupukan pagi hari. Waspadai hujan ringan pada sore hari pukul 16.00 WIB.',
        days: [
          { d: 'Jum', t: '29°', r: '30%' },
          { d: 'Sab', t: '28°', r: '60%' },
          { d: 'Min', t: '27°', r: '70%' },
          { d: 'Sen', t: '30°', r: '20%' },
          { d: 'Sel', t: '30°', r: '25%' }
        ]
      },
      Berastagi: {
        temp: '21°C',
        desc: 'Sejuk Berkabut • Kelembapan 84%',
        adv: 'Kelembapan tinggi berpotensi memicu embun tepung pada hortikultura. Periksa drainase bedengan.',
        days: [
          { d: 'Jum', t: '21°', r: '65%' },
          { d: 'Sab', t: '20°', r: '75%' },
          { d: 'Min', t: '21°', r: '50%' },
          { d: 'Sen', t: '22°', r: '35%' },
          { d: 'Sel', t: '22°', r: '40%' }
        ]
      },
      Subang: {
        temp: '31°C',
        desc: 'Cerah Terik • Kelembapan 66%',
        adv: 'Evapotranspirasi tinggi. Pastikan ketinggian air macak-macak pada sawah fase generatif.',
        days: [
          { d: 'Jum', t: '31°', r: '15%' },
          { d: 'Sab', t: '32°', r: '10%' },
          { d: 'Min', t: '30°', r: '40%' },
          { d: 'Sen', t: '29°', r: '55%' },
          { d: 'Sel', t: '31°', r: '20%' }
        ]
      },
      Malang: {
        temp: '24°C',
        desc: 'Berawan Sejuk • Kelembapan 78%',
        adv: 'Kondisi mikroklimat optimal untuk pertumbuhan vegetatif sayuran dataran tinggi.',
        days: [
          { d: 'Jum', t: '24°', r: '45%' },
          { d: 'Sab', t: '23°', r: '60%' },
          { d: 'Min', t: '24°', r: '35%' },
          { d: 'Sen', t: '25°', r: '25%' },
          { d: 'Sel', t: '25°', r: '30%' }
        ]
      }
    };
    const info = weatherMap[city] || weatherMap.Medan;
    document.getElementById('weather-temp').textContent = info.temp;
    document.getElementById('weather-desc').textContent = info.desc;
    document.getElementById('weather-advisory').textContent = info.adv;

    const grid = document.getElementById('weather-forecast-grid');
    clearChildren(grid);
    info.days.forEach(function (item) {
      const col = el('div', 'bg-white/10 rounded-xl py-2 px-1');
      col.appendChild(el('p', 'text-[10px] text-green-200', item.d));
      col.appendChild(el('p', 'font-bold text-xs text-white my-0.5', item.t));
      col.appendChild(el('p', 'text-[10px] text-amber-300', '💧' + item.r));
      grid.appendChild(col);
    });
  }

  function drawFinanceCanvasChart() {
    const canvas = document.getElementById('finance-chart-canvas');
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(300, rect.width) * dpr;
    canvas.height = Math.max(200, rect.height) * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const months = ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];
    const incomeData = [28, 34, 52, 68.5, 45, 58];
    const expenseData = [16, 19, 24, 25.7, 21, 18.5];
    const maxVal = 80;

    const padLeft = 38;
    const padBottom = 28;
    const padTop = 14;
    const padRight = 16;
    const chartW = w - padLeft - padRight;
    const chartH = h - padTop - padBottom;

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter, sans-serif';
    for (let i = 0; i <= 4; i++) {
      const val = (maxVal / 4) * i;
      const y = padTop + chartH - (val / maxVal) * chartH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();
      ctx.fillText(val + 'jt', 4, y + 4);
    }

    const groupW = chartW / months.length;
    const barW = Math.min(22, groupW * 0.28);

    months.forEach(function (m, idx) {
      const cx = padLeft + groupW * idx + groupW / 2;

      const incH = (incomeData[idx] / maxVal) * chartH;
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.roundRect(cx - barW - 2, padTop + chartH - incH, barW, incH, [4, 4, 0, 0]);
      ctx.fill();

      const expH = (expenseData[idx] / maxVal) * chartH;
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.roundRect(cx + 2, padTop + chartH - expH, barW, expH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.fillText(m, cx - 10, h - 8);
    });
  }

  /* ---------- 8. MANAJEMEN LAHAN (CRUD LENGKAP) ---------- */
  function renderLahanView() {
    const grid = document.getElementById('lahan-cards-grid');
    clearChildren(grid);

    const keyword = (document.getElementById('lahan-search').value || '').toLowerCase();
    const irigasiFilter = document.getElementById('lahan-filter-irigasi').value;

    const filtered = state.lahan.filter(function (l) {
      const matchText = l.nama.toLowerCase().includes(keyword) || l.lokasi.toLowerCase().includes(keyword);
      const matchIrigasi = irigasiFilter === 'ALL' || l.irigasi === irigasiFilter;
      return matchText && matchIrigasi;
    });

    if (filtered.length === 0) {
      grid.appendChild(el('p', 'col-span-full text-center text-sm text-slate-500 py-8 bg-white rounded-2xl border border-slate-200', 'Tidak ada data lahan yang sesuai filter pencarian.'));
      return;
    }

    filtered.forEach(function (lahan) {
      const card = el('div', 'bg-white rounded-2xl p-5 border border-green-900/10 shadow-sm flex flex-col justify-between space-y-4');
      const top = el('div', 'space-y-2');

      const header = el('div', 'flex items-start justify-between gap-2');
      header.appendChild(el('h3', 'font-bold text-slate-900 text-base', lahan.nama));
      header.appendChild(el('span', 'px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-100 text-agro-primary shrink-0', lahan.luas + ' Ha'));
      top.appendChild(header);

      top.appendChild(el('p', 'text-xs text-slate-500', '📍 ' + lahan.lokasi));

      const meta = el('div', 'grid grid-cols-2 gap-2 pt-2 text-xs');
      const box1 = el('div', 'p-2.5 rounded-xl bg-agro-cream');
      box1.appendChild(el('span', 'text-slate-400 block text-[10px]', 'Jenis Tanah & pH'));
      box1.appendChild(el('span', 'font-semibold text-slate-800', lahan.jenisTanah + ' (pH ' + lahan.ph + ')'));

      const box2 = el('div', 'p-2.5 rounded-xl bg-agro-cream');
      box2.appendChild(el('span', 'text-slate-400 block text-[10px]', 'Sistem Irigasi'));
      box2.appendChild(el('span', 'font-semibold text-slate-800', lahan.irigasi));

      meta.appendChild(box1);
      meta.appendChild(box2);
      top.appendChild(meta);

      const actions = el('div', 'pt-3 border-t border-slate-100 flex items-center justify-between gap-2');
      const btnDetail = el('button', 'px-3 py-1.5 rounded-lg bg-green-50 text-agro-primary text-xs font-semibold hover:bg-green-100', 'Detail');
      btnDetail.type = 'button';
      btnDetail.addEventListener('click', function () { showLahanDetailModal(lahan); });

      const rightBtns = el('div', 'flex gap-1.5');
      const btnEdit = el('button', 'px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200', 'Edit');
      btnEdit.type = 'button';
      btnEdit.addEventListener('click', function () { openLahanFormModal(lahan); });

      const btnDel = el('button', 'px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100', 'Hapus');
      btnDel.type = 'button';
      btnDel.addEventListener('click', function () { confirmDeleteLahan(lahan); });

      rightBtns.appendChild(btnEdit);
      rightBtns.appendChild(btnDel);
      actions.appendChild(btnDetail);
      actions.appendChild(rightBtns);

      card.appendChild(top);
      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  function showLahanDetailModal(lahan) {
    const relatedPlants = state.tanaman.filter(function (t) { return t.lahanId === lahan.id; });
    openModal('Detail Blok Lahan: ' + lahan.nama, function (body) {
      body.appendChild(el('p', '', 'Kode Lahan: ' + lahan.id));
      body.appendChild(el('p', '', 'Lokasi Administratif: ' + lahan.lokasi));
      body.appendChild(el('p', '', 'Luas Total: ' + lahan.luas + ' Hektar'));
      body.appendChild(el('p', '', 'Karakteristik Tanah: ' + lahan.jenisTanah + ' dengan tingkat keasaman pH ' + lahan.ph));
      body.appendChild(el('p', '', 'Infrastruktur Air: ' + lahan.irigasi));
      body.appendChild(el('p', 'font-bold text-agro-primary pt-2', 'Komoditas Sedang Ditanam (' + relatedPlants.length + '):'));
      if (relatedPlants.length === 0) {
        body.appendChild(el('p', 'text-xs text-slate-500', 'Belum ada komoditas aktif pada blok lahan ini.'));
      } else {
        relatedPlants.forEach(function (p) {
          body.appendChild(el('p', 'text-xs bg-agro-cream p-2 rounded-lg', '• ' + p.nama + ' (Fase: ' + p.fase + ', Estimasi Panen: ' + p.estimasiPanen + ')'));
        });
      }
    }, [{ label: 'Tutup', className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold' }]);
  }

  function openLahanFormModal(existing) {
    const isEdit = Boolean(existing);
    let inpNama, inpLuas, inpLokasi, inpTanah, inpPh, inpIrigasi;

    openModal(isEdit ? 'Edit Data Lahan' : 'Tambah Blok Lahan Baru', function (body) {
      const form = el('div', 'space-y-3');

      form.appendChild(el('label', 'block text-xs font-semibold', 'Nama Blok Lahan'));
      inpNama = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpNama.value = isEdit ? existing.nama : '';
      inpNama.placeholder = 'Contoh: Blok D - Kebun Jeruk';
      form.appendChild(inpNama);

      const row2 = el('div', 'grid grid-cols-2 gap-3');
      const c1 = el('div');
      c1.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Luas (Hektar)'));
      inpLuas = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpLuas.type = 'number';
      inpLuas.step = '0.1';
      inpLuas.value = isEdit ? existing.luas : '1.5';
      c1.appendChild(inpLuas);

      const c2 = el('div');
      c2.appendChild(el('label', 'block text-xs font-semibold mb-1', 'pH Tanah'));
      inpPh = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpPh.type = 'number';
      inpPh.step = '0.1';
      inpPh.value = isEdit ? existing.ph : '6.3';
      c2.appendChild(inpPh);
      row2.appendChild(c1);
      row2.appendChild(c2);
      form.appendChild(row2);

      form.appendChild(el('label', 'block text-xs font-semibold', 'Lokasi / Desa'));
      inpLokasi = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpLokasi.value = isEdit ? existing.lokasi : '';
      inpLokasi.placeholder = 'Desa, Kecamatan, Kabupaten';
      form.appendChild(inpLokasi);

      form.appendChild(el('label', 'block text-xs font-semibold', 'Jenis Tanah'));
      inpTanah = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpTanah.value = isEdit ? existing.jenisTanah : 'Aluvial Subur';
      form.appendChild(inpTanah);

      form.appendChild(el('label', 'block text-xs font-semibold', 'Sistem Irigasi'));
      inpIrigasi = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Irigasi Teknis', 'Irigasi Tetes (Drip)', 'Tadah Hujan'].forEach(function (opt) {
        const o = el('option', '', opt);
        o.value = opt;
        if (isEdit && existing.irigasi === opt) o.selected = true;
        inpIrigasi.appendChild(o);
      });
      form.appendChild(inpIrigasi);

      body.appendChild(form);
    }, [
      { label: 'Batal' },
      {
        label: isEdit ? 'Simpan Perubahan' : 'Tambah Lahan',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          const nama = inpNama.value.trim();
          const lokasi = inpLokasi.value.trim();
          const luas = parseFloat(inpLuas.value);
          const ph = parseFloat(inpPh.value);
          if (!nama || !lokasi || isNaN(luas) || luas <= 0) {
            showToast('Mohon lengkapi nama lahan, lokasi, dan luas valid.', 'warning');
            return;
          }
          if (isEdit) {
            existing.nama = nama;
            existing.luas = luas;
            existing.lokasi = lokasi;
            existing.jenisTanah = inpTanah.value.trim() || 'Aluvial';
            existing.ph = isNaN(ph) ? 6.5 : ph;
            existing.irigasi = inpIrigasi.value;
            saveState('Memperbarui data lahan: ' + nama);
            showToast('Data lahan berhasil diperbarui.');
          } else {
            state.lahan.push({
              id: 'LHN-' + Date.now().toString().slice(-4),
              nama: nama,
              luas: luas,
              lokasi: lokasi,
              jenisTanah: inpTanah.value.trim() || 'Aluvial',
              ph: isNaN(ph) ? 6.5 : ph,
              irigasi: inpIrigasi.value,
              status: 'Aktif Ditanami'
            });
            saveState('Menambahkan lahan baru: ' + nama);
            showToast('Lahan baru berhasil ditambahkan.');
          }
          close();
          renderLahanView();
        }
      }
    ]);
  }

  function confirmDeleteLahan(lahan) {
    openModal('Hapus Blok Lahan?', function (body) {
      body.appendChild(el('p', '', 'Apakah Anda yakin ingin menghapus "' + lahan.nama + '" dari daftar lahan? Tindakan ini tidak dapat dibatalkan.'));
    }, [
      { label: 'Batal' },
      {
        label: 'Ya, Hapus Lahan',
        className: 'px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold',
        onClick: function (close) {
          state.lahan = state.lahan.filter(function (item) { return item.id !== lahan.id; });
          saveState('Menghapus lahan: ' + lahan.nama);
          close();
          renderLahanView();
          showToast('Lahan berhasil dihapus.', 'warning');
        }
      }
    ]);
  }

  /* ---------- 9. MANAJEMEN TANAMAN & MONITORING PERTUMBUHAN ---------- */
  function renderTanamanView() {
    const grid = document.getElementById('tanaman-list-grid');
    clearChildren(grid);

    const filtered = state.tanaman.filter(function (t) {
      return currentPhaseFilter === 'ALL' || t.fase === currentPhaseFilter;
    });

    filtered.forEach(function (t) {
      const lahan = state.lahan.find(function (l) { return l.id === t.lahanId; });
      const card = el('div', 'bg-white rounded-2xl p-5 border border-green-900/10 shadow-sm space-y-3');

      const top = el('div', 'flex items-start justify-between gap-2');
      const titleWrap = el('div');
      titleWrap.appendChild(el('h3', 'font-bold text-slate-900 text-base', t.nama));
      titleWrap.appendChild(el('p', 'text-xs text-slate-500', 'Lahan: ' + (lahan ? lahan.nama : 'Tidak terhubung')));
      top.appendChild(titleWrap);
      top.appendChild(el('span', 'px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900', t.fase));
      card.appendChild(top);

      const phasePercent = { Persemaian: 25, Vegetatif: 55, Generatif: 80, 'Siap Panen': 100 }[t.fase] || 40;
      const barWrap = el('div', 'w-full bg-slate-100 rounded-full h-2 overflow-hidden');
      const barFill = el('div', 'bg-agro-primary h-full rounded-full');
      barFill.style.width = phasePercent + '%';
      barWrap.appendChild(barFill);
      card.appendChild(barWrap);

      const stats = el('div', 'grid grid-cols-3 gap-2 text-xs bg-agro-cream p-3 rounded-xl');
      const s1 = el('div');
      s1.appendChild(el('span', 'text-slate-400 block text-[10px]', 'Tinggi Tanaman'));
      s1.appendChild(el('span', 'font-bold text-slate-800', t.tinggiCm + ' cm'));
      const s2 = el('div');
      s2.appendChild(el('span', 'text-slate-400 block text-[10px]', 'Tgl Tanam'));
      s2.appendChild(el('span', 'font-bold text-slate-800', t.tanggalTanam));
      const s3 = el('div');
      s3.appendChild(el('span', 'text-slate-400 block text-[10px]', 'Est. Panen'));
      s3.appendChild(el('span', 'font-bold text-agro-primary', t.estimasiPanen));
      stats.appendChild(s1);
      stats.appendChild(s2);
      stats.appendChild(s3);
      card.appendChild(stats);

      card.appendChild(el('p', 'text-xs text-slate-600', '🩺 ' + t.kesehatan + ' — ' + t.catatan));

      const btnUpdate = el('button', 'w-full py-2 rounded-xl bg-green-50 hover:bg-green-100 text-agro-primary text-xs font-semibold transition', 'Perbarui Monitoring Pertumbuhan');
      btnUpdate.type = 'button';
      btnUpdate.addEventListener('click', function () { openUpdateGrowthModal(t); });
      card.appendChild(btnUpdate);

      grid.appendChild(card);
    });
  }

  function openUpdateGrowthModal(tanaman) {
    let selFase, inpTinggi, inpCatatan;
    openModal('Monitoring Pertumbuhan: ' + tanaman.nama, function (body) {
      const wrap = el('div', 'space-y-3');
      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Fase Pertumbuhan Saat Ini'));
      selFase = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Persemaian', 'Vegetatif', 'Generatif', 'Siap Panen'].forEach(function (f) {
        const o = el('option', '', f);
        o.value = f;
        if (tanaman.fase === f) o.selected = true;
        selFase.appendChild(o);
      });
      wrap.appendChild(selFase);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Tinggi Rata-rata Tanaman (cm)'));
      inpTinggi = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpTinggi.type = 'number';
      inpTinggi.value = tanaman.tinggiCm;
      wrap.appendChild(inpTinggi);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Catatan Observasi Lapangan'));
      inpCatatan = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpCatatan.value = tanaman.catatan;
      wrap.appendChild(inpCatatan);

      body.appendChild(wrap);
    }, [
      { label: 'Batal' },
      {
        label: 'Simpan Perkembangan',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          tanaman.fase = selFase.value;
          tanaman.tinggiCm = parseInt(inpTinggi.value, 10) || tanaman.tinggiCm;
          tanaman.catatan = inpCatatan.value.trim() || tanaman.catatan;
          saveState('Update pertumbuhan ' + tanaman.nama + ' -> ' + tanaman.fase);
          close();
          renderTanamanView();
          showToast('Data pertumbuhan tanaman berhasil diperbarui.');
        }
      }
    ]);
  }

  function openAddTanamanModal() {
    let inpNama, selLahan, inpTgl, inpPanen, selFase;
    openModal('Catat Penanaman Komoditas Baru', function (body) {
      const wrap = el('div', 'space-y-3');
      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Nama Komoditas & Varietas'));
      inpNama = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpNama.placeholder = 'Contoh: Bawang Merah Bima Brebes';
      wrap.appendChild(inpNama);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Pilih Blok Lahan'));
      selLahan = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      state.lahan.forEach(function (l) {
        const o = el('option', '', l.nama + ' (' + l.luas + ' Ha)');
        o.value = l.id;
        selLahan.appendChild(o);
      });
      wrap.appendChild(selLahan);

      const row = el('div', 'grid grid-cols-2 gap-3');
      const d1 = el('div');
      d1.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Tanggal Tanam'));
      inpTgl = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpTgl.type = 'date';
      inpTgl.value = '2026-11-27';
      d1.appendChild(inpTgl);

      const d2 = el('div');
      d2.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Estimasi Panen'));
      inpPanen = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpPanen.type = 'date';
      inpPanen.value = '2027-02-20';
      d2.appendChild(inpPanen);
      row.appendChild(d1);
      row.appendChild(d2);
      wrap.appendChild(row);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Fase Awal'));
      selFase = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Persemaian', 'Vegetatif', 'Generatif', 'Siap Panen'].forEach(function (f) {
        const o = el('option', '', f);
        o.value = f;
        selFase.appendChild(o);
      });
      wrap.appendChild(selFase);

      body.appendChild(wrap);
    }, [
      { label: 'Batal' },
      {
        label: 'Simpan Penanaman',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          const nama = inpNama.value.trim();
          if (!nama) {
            showToast('Nama komoditas wajib diisi.', 'warning');
            return;
          }
          state.tanaman.push({
            id: 'TNM-' + Date.now().toString().slice(-4),
            nama: nama,
            lahanId: selLahan.value,
            tanggalTanam: inpTgl.value,
            estimasiPanen: inpPanen.value,
            fase: selFase.value,
            tinggiCm: 12,
            kesehatan: 'Sehat (95%)',
            catatan: 'Penanaman baru tercatat di sistem.'
          });
          saveState('Menambah penanaman komoditas: ' + nama);
          close();
          renderTanamanView();
          showToast('Penanaman komoditas baru berhasil dicatat.');
        }
      }
    ]);
  }

  /* ---------- 10. JADWAL & KALENDER AKTIVITAS ---------- */
  function renderJadwalView() {
    renderMonthlyCalendar();
    const listEl = document.getElementById('jadwal-full-list');
    clearChildren(listEl);

    const statusFilter = document.getElementById('jadwal-filter-status').value;
    const filtered = state.jadwal.filter(function (j) {
      return statusFilter === 'ALL' || j.status === statusFilter;
    });

    filtered.forEach(function (j) {
      const row = el('div', 'p-3.5 rounded-xl bg-agro-cream border border-green-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3');
      const left = el('div', 'space-y-1');
      const titleLine = el('div', 'flex items-center gap-2');
      titleLine.appendChild(el('span', 'px-2 py-0.5 rounded-md text-[10px] font-bold bg-green-100 text-agro-primary', j.jenis));
      titleLine.appendChild(el('h4', 'font-bold text-sm text-slate-900', j.judul));
      left.appendChild(titleLine);
      left.appendChild(el('p', 'text-xs text-slate-500', j.lahanNama + ' • ' + j.tanggal + ' pukul ' + j.waktu));

      const right = el('div', 'flex items-center gap-2');
      if (j.status !== 'Selesai') {
        const doneBtn = el('button', 'px-3 py-1.5 rounded-lg bg-agro-primary text-white text-xs font-semibold hover:bg-agro-primary-dark', 'Tandai Selesai');
        doneBtn.type = 'button';
        doneBtn.addEventListener('click', function () {
          j.status = 'Selesai';
          saveState('Menyelesaikan jadwal: ' + j.judul);
          renderJadwalView();
          showToast('Aktivitas "' + j.judul + '" ditandai selesai.');
        });
        right.appendChild(doneBtn);
      } else {
        right.appendChild(el('span', 'px-3 py-1 rounded-full bg-green-100 text-agro-primary text-xs font-bold', '✓ Selesai'));
      }

      row.appendChild(left);
      row.appendChild(right);
      listEl.appendChild(row);
    });
  }

  function renderMonthlyCalendar() {
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    document.getElementById('calendar-month-label').textContent = monthNames[currentCalMonth] + ' ' + currentCalYear;

    const grid = document.getElementById('calendar-days-grid');
    clearChildren(grid);

    const firstDay = new Date(currentCalYear, currentCalMonth, 1).getDay();
    const daysInMonth = new Date(currentCalYear, currentCalMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      grid.appendChild(el('div', 'p-2'));
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = currentCalYear + '-' + String(currentCalMonth + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const hasEvent = state.jadwal.some(function (j) { return j.tanggal === dateStr; });
      const cell = el(
        'div',
        'p-2 rounded-lg font-semibold ' +
        (hasEvent ? 'bg-agro-gold text-slate-950 shadow-xs' : 'bg-agro-cream text-slate-700'),
        String(d)
      );
      grid.appendChild(cell);
    }
  }

  function openAddJadwalModal() {
    let inpJudul, selJenis, selLahan, inpTgl, inpWaktu;
    openModal('Tambah Jadwal Aktivitas Pertanian', function (body) {
      const wrap = el('div', 'space-y-3');
      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Nama Aktivitas'));
      inpJudul = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpJudul.placeholder = 'Contoh: Penyiraman Sore & Cek Kelembapan';
      wrap.appendChild(inpJudul);

      const row = el('div', 'grid grid-cols-2 gap-3');
      const c1 = el('div');
      c1.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Kategori'));
      selJenis = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Penyiraman', 'Pemupukan', 'Perawatan', 'Panen'].forEach(function (k) {
        const o = el('option', '', k);
        o.value = k;
        selJenis.appendChild(o);
      });
      c1.appendChild(selJenis);

      const c2 = el('div');
      c2.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Tanggal'));
      inpTgl = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpTgl.type = 'date';
      inpTgl.value = '2026-11-29';
      c2.appendChild(inpTgl);
      row.appendChild(c1);
      row.appendChild(c2);
      wrap.appendChild(row);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Blok Lahan'));
      selLahan = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      state.lahan.forEach(function (l) {
        const o = el('option', '', l.nama);
        o.value = l.nama;
        selLahan.appendChild(o);
      });
      wrap.appendChild(selLahan);

      wrap.appendChild(el('label', 'block text-xs font-semibold', 'Waktu Pelaksanaan'));
      inpWaktu = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpWaktu.value = '07:30 WIB';
      wrap.appendChild(inpWaktu);

      body.appendChild(wrap);
    }, [
      { label: 'Batal' },
      {
        label: 'Simpan Jadwal',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          const judul = inpJudul.value.trim();
          if (!judul) {
            showToast('Nama aktivitas wajib diisi.', 'warning');
            return;
          }
          state.jadwal.unshift({
            id: 'JDW-' + Date.now().toString().slice(-4),
            judul: judul,
            jenis: selJenis.value,
            lahanNama: selLahan.value,
            tanggal: inpTgl.value,
            waktu: inpWaktu.value.trim() || '08:00 WIB',
            status: 'Terjadwal'
          });
          saveState('Menambah jadwal: ' + judul);
          close();
          renderJadwalView();
          showToast('Jadwal baru berhasil ditambahkan ke kalender.');
        }
      }
    ]);
  }

  /* ---------- 11. AGROAI CHATBOT & PLANT ANALYZER ---------- */
  function renderChatMessages() {
    const box = document.getElementById('chat-messages-box');
    clearChildren(box);

    state.chatHistory.forEach(function (msg) {
      const isUser = msg.sender === 'user';
      const row = el('div', 'flex ' + (isUser ? 'justify-end' : 'justify-start'));
      const bubble = el(
        'div',
        'max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-xs ' +
        (isUser ? 'bg-agro-primary text-white rounded-br-none' : 'bg-white text-slate-800 border border-green-900/10 rounded-bl-none'),
        msg.text
      );
      row.appendChild(bubble);
      box.appendChild(row);
    });
    box.scrollTop = box.scrollHeight;
  }

  function generateAgronomyReply(question) {
    const q = question.toLowerCase();
    if (q.includes('pupuk') || q.includes('padi') || q.includes('npk')) {
      return 'Rekomendasi Pemupukan Padi Fase Vegetatif: Gunakan kombinasi Urea 100 kg/ha + NPK Phonska 150 kg/ha pada umur 14-21 HST. Pastikan kondisi air sawah macak-macak saat penaburan agar nutrisi tidak hanyut.';
    }
    if (q.includes('cabai') || q.includes('keriting')) {
      return 'Daun cabai keriting umumnya disebabkan oleh serangan hama Thrips, Tungau, atau Kutu Kebul (vektor virus Gemini). Lakukan sanitasi gulma, pasang perangkap likat kuning (yellow sticky trap), dan semprotkan insektisida nabati minyak mimba atau abamektin sesuai dosis anjuran pada sore hari.';
    }
    if (q.includes('ph') || q.includes('asam') || q.includes('basa')) {
      return 'Untuk pH tanah terlalu asam (< 5.8), aplikasikan kapur pertanian (Dolomit) 1,5 - 2 ton/ha 2 minggu sebelum tanam. Jika pH terlalu basa (> 7.5), tambahkan belerang (sulfur) pertanian dan kompos matang untuk menstabilkan ketersediaan hara mikro.';
    }
    if (q.includes('panen') || q.includes('harga') || q.includes('jual')) {
      return 'Berdasarkan catatan lahan Anda, Jagung Hibrida Bisi-18 di Blok C sudah memasuki fase Siap Panen. Pastikan kadar air pipilan mencapai 14-15% sebelum dipasarkan di AgroMarket untuk mendapatkan harga Grade A.';
    }
    return 'Terima kasih atas pertanyaan Anda mengenai "' + question + '". Secara agronomi, pastikan keseimbangan unsur hara N-P-K, drainase lahan bebas genangan berlebih, serta lakukan pengamatan hama rutin setiap 3 hari sekali. Anda juga dapat mengunggah foto daun pada panel AI Plant Analyzer di samping.';
  }

  async function handleSendChat(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    state.chatHistory.push({ sender: 'user', text: cleanText });
    renderChatMessages();

    if (state.backendConfig.geminiUrl) {
      try {
        const res = await fetch(state.backendConfig.geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: cleanText, context: 'AgroSmart Agronomy Assistant' })
        });
        if (res.ok) {
          const data = await res.json();
          state.chatHistory.push({ sender: 'ai', text: data.reply || generateAgronomyReply(cleanText) });
          saveState();
          renderChatMessages();
          return;
        }
      } catch (err) {
        // Fallback otomatis ke engine lokal jika backend offline
      }
    }

    const reply = generateAgronomyReply(cleanText);
    state.chatHistory.push({ sender: 'ai', text: reply });
    saveState();
    renderChatMessages();
  }

  function runPlantAnalyzer() {
    const crop = document.getElementById('analyzer-crop-select').value;
    const symptom = document.getElementById('analyzer-symptom-select').value;
    const resultBox = document.getElementById('plant-analysis-result');
    clearChildren(resultBox);

    const diagnostics = {
      bercak_coklat: {
        status: 'Indikasi Awal: Hawar Daun / Bercak Coklat (Helminthosporium / Xanthomonas)',
        confidence: 'Tingkat Keyakinan Diagnostik: 89%',
        action: '1) Kurangi pupuk Nitrogen sementara waktu. 2) Pangkas daun bawah yang terinfeksi berat. 3) Aplikasikan bakterisida berbahan aktif tembaga hidroksida atau agensia hayati Paenibacillus polymyxa.'
      },
      daun_kuning: {
        status: 'Indikasi Awal: Klorosis / Defisiensi Nitrogen & Magnesium',
        confidence: 'Tingkat Keyakinan Diagnostik: 92%',
        action: '1) Periksa drainase akar agar tidak tergenang. 2) Berikan pupuk daun mengandung MgSO4 dan unsur mikro Zn/Fe pada pagi hari pukul 07.00-09.00 WIB.'
      },
      daun_keriting: {
        status: 'Indikasi Awal: Serangan Hama Penghisap (Thrips / Tungau Kuning)',
        confidence: 'Tingkat Keyakinan Diagnostik: 91%',
        action: '1) Pasang perangkap likat kuning (Yellow Trap) 40 titik/ha. 2) Semprotkan ekstrak mimba (Azadirachtin) atau akarisida secara bergilir di bagian bawah daun.'
      },
      busuk_batang: {
        status: 'Indikasi Awal: Busuk Pangkal Batang (Phytophthora / Fusarium)',
        confidence: 'Tingkat Keyakinan Diagnostik: 88%',
        action: '1) Cabut dan musnahkan tanaman bergejala berat agar tidak menular lewat aliran air. 2) Kocorkan Trichoderma sp. pada lubang tanam di sekitarnya.'
      },
      sehat: {
        status: 'Status Tanaman: Klorofil Daun Optimal & Sehat',
        confidence: 'Tingkat Keyakinan Diagnostik: 96%',
        action: 'Pertahankan jadwal penyiraman teratur, pemupukan berimbang sesuai fase pertumbuhan, dan pemantauan rutin mingguan.'
      }
    };

    const d = diagnostics[symptom] || diagnostics.sehat;
    resultBox.appendChild(el('p', 'text-amber-300 font-bold text-sm', 'Komoditas: ' + crop + ' • ' + d.status));
    resultBox.appendChild(el('p', 'text-[11px] text-emerald-300 font-semibold', d.confidence));
    resultBox.appendChild(el('p', 'text-green-100 leading-relaxed pt-1', 'Rekomendasi Penanganan: ' + d.action));
    showToast('Analisis foto tanaman selesai diproses.');
  }

  /* ---------- 12. PANEN & KEUANGAN PERTANIAN ---------- */
  function renderKeuanganView() {
    const summaryGrid = document.getElementById('finance-summary-cards');
    clearChildren(summaryGrid);

    const totalIn = state.transaksi.filter(function (t) { return t.tipe === 'Pemasukan'; }).reduce(function (s, t) { return s + t.jumlah; }, 0);
    const totalOut = state.transaksi.filter(function (t) { return t.tipe === 'Pengeluaran'; }).reduce(function (s, t) { return s + t.jumlah; }, 0);
    const net = totalIn - totalOut;
    const totalPanenKg = state.panen.reduce(function (s, p) { return s + Number(p.beratKg || 0); }, 0);

    const cards = [
      { label: 'Total Pendapatan', val: formatRupiah(totalIn), color: 'text-agro-primary' },
      { label: 'Total Biaya Produksi', val: formatRupiah(totalOut), color: 'text-amber-600' },
      { label: 'Keuntungan Bersih', val: formatRupiah(net), color: net >= 0 ? 'text-emerald-700' : 'text-red-600' },
      { label: 'Akumulasi Hasil Panen', val: (totalPanenKg / 1000).toFixed(2) + ' Ton', color: 'text-slate-900' }
    ];

    cards.forEach(function (c) {
      const card = el('div', 'bg-white p-4 rounded-2xl border border-green-900/10 shadow-sm');
      card.appendChild(el('p', 'text-xs text-slate-500', c.label));
      card.appendChild(el('p', 'text-xl font-extrabold mt-1 ' + c.color, c.val));
      summaryGrid.appendChild(card);
    });

    const panenBox = document.getElementById('panen-records-list');
    clearChildren(panenBox);
    state.panen.forEach(function (p) {
      const prodTonHa = ((p.beratKg / 1000) / (p.luasHa || 1)).toFixed(2);
      const item = el('div', 'p-3.5 rounded-xl bg-agro-cream border border-green-900/10 space-y-1');
      const top = el('div', 'flex items-center justify-between');
      top.appendChild(el('h4', 'font-bold text-sm text-slate-900', p.komoditas));
      top.appendChild(el('span', 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-agro-primary', p.grade));
      item.appendChild(top);
      item.appendChild(el('p', 'text-xs text-slate-600', p.lahanNama + ' • Tgl: ' + p.tanggal));
      item.appendChild(el('p', 'text-xs font-semibold text-agro-primary', 'Hasil: ' + p.beratKg.toLocaleString('id-ID') + ' kg (' + prodTonHa + ' Ton/Ha) • Nilai: ' + formatRupiah(p.beratKg * p.hargaPerKg)));
      panenBox.appendChild(item);
    });

    const trxBox = document.getElementById('finance-transactions-list');
    clearChildren(trxBox);
    state.transaksi.forEach(function (t) {
      const isIn = t.tipe === 'Pemasukan';
      const row = el('div', 'p-3 rounded-xl bg-agro-cream border border-green-900/10 flex items-center justify-between gap-2');
      const left = el('div');
      left.appendChild(el('p', 'text-xs font-bold text-slate-900', t.kategori));
      left.appendChild(el('p', 'text-[11px] text-slate-500', t.tanggal + ' • ' + t.tipe));
      const amt = el('span', 'text-xs font-extrabold ' + (isIn ? 'text-agro-primary' : 'text-amber-700'), (isIn ? '+ ' : '- ') + formatRupiah(t.jumlah));
      row.appendChild(left);
      row.appendChild(amt);
      trxBox.appendChild(row);
    });
  }

  function openAddPanenModal() {
    let inpKom, selLahan, inpBerat, inpHarga, selGrade;
    openModal('Catat Hasil Panen Baru', function (body) {
      const w = el('div', 'space-y-3');
      w.appendChild(el('label', 'block text-xs font-semibold', 'Nama Komoditas Panen'));
      inpKom = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpKom.placeholder = 'Contoh: Jagung Pipil Kering';
      w.appendChild(inpKom);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Asal Blok Lahan'));
      selLahan = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      state.lahan.forEach(function (l) {
        const o = el('option', '', l.nama + ' (' + l.luas + ' Ha)');
        o.value = l.id;
        selLahan.appendChild(o);
      });
      w.appendChild(selLahan);

      const row = el('div', 'grid grid-cols-2 gap-3');
      const c1 = el('div');
      c1.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Total Berat (kg)'));
      inpBerat = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpBerat.type = 'number';
      inpBerat.value = '3500';
      c1.appendChild(inpBerat);

      const c2 = el('div');
      c2.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Harga Jual / kg (Rp)'));
      inpHarga = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpHarga.type = 'number';
      inpHarga.value = '6000';
      c2.appendChild(inpHarga);
      row.appendChild(c1);
      row.appendChild(c2);
      w.appendChild(row);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Kualitas Mutu (Grade)'));
      selGrade = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Grade A', 'Grade B', 'Grade C'].forEach(function (g) {
        const o = el('option', '', g);
        o.value = g;
        selGrade.appendChild(o);
      });
      w.appendChild(selGrade);
      body.appendChild(w);
    }, [
      { label: 'Batal' },
      {
        label: 'Simpan Catatan Panen',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          const kom = inpKom.value.trim();
          const berat = parseFloat(inpBerat.value);
          const harga = parseFloat(inpHarga.value);
          const lahan = state.lahan.find(function (l) { return l.id === selLahan.value; });
          if (!kom || isNaN(berat) || berat <= 0) {
            showToast('Lengkapi nama komoditas dan berat panen valid.', 'warning');
            return;
          }
          state.panen.unshift({
            id: 'PN-' + Date.now().toString().slice(-4),
            komoditas: kom,
            lahanNama: lahan ? lahan.nama : 'Blok Utama',
            tanggal: new Date().toISOString().slice(0, 10),
            beratKg: berat,
            luasHa: lahan ? lahan.luas : 1,
            grade: selGrade.value,
            hargaPerKg: isNaN(harga) ? 5000 : harga
          });
          saveState('Mencatat hasil panen: ' + kom + ' (' + berat + ' kg)');
          close();
          renderKeuanganView();
          showToast('Hasil panen berhasil dicatat & produktivitas dihitung.');
        }
      }
    ]);
  }

  function openAddTransaksiModal() {
    let selTipe, inpKat, inpJumlah;
    openModal('Catat Transaksi Keuangan Tani', function (body) {
      const w = el('div', 'space-y-3');
      w.appendChild(el('label', 'block text-xs font-semibold', 'Jenis Arus Kas'));
      selTipe = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Pemasukan', 'Pengeluaran'].forEach(function (tp) {
        const o = el('option', '', tp);
        o.value = tp;
        selTipe.appendChild(o);
      });
      w.appendChild(selTipe);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Keterangan / Pos Biaya'));
      inpKat = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpKat.placeholder = 'Contoh: Penjualan Panen / Pembelian Pupuk Organik';
      w.appendChild(inpKat);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Nominal (Rp)'));
      inpJumlah = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpJumlah.type = 'number';
      inpJumlah.placeholder = '2500000';
      w.appendChild(inpJumlah);

      body.appendChild(w);
    }, [
      { label: 'Batal' },
      {
        label: 'Simpan Transaksi',
        className: 'px-4 py-2 rounded-xl bg-agro-gold text-slate-950 text-xs font-bold',
        onClick: function (close) {
          const kat = inpKat.value.trim();
          const jml = parseFloat(inpJumlah.value);
          if (!kat || isNaN(jml) || jml <= 0) {
            showToast('Masukkan keterangan dan nominal transaksi yang valid.', 'warning');
            return;
          }
          state.transaksi.unshift({
            id: 'TRX-' + Date.now().toString().slice(-4),
            tanggal: new Date().toISOString().slice(0, 10),
            tipe: selTipe.value,
            kategori: kat,
            jumlah: jml
          });
          saveState('Mencatat transaksi ' + selTipe.value + ': ' + kat);
          close();
          renderKeuanganView();
          showToast('Transaksi keuangan berhasil disimpan.');
        }
      }
    ]);
  }

  /* ---------- 13. AGROMARKET & KERANJANG ---------- */
  function renderMarketView() {
    const grid = document.getElementById('market-products-grid');
    clearChildren(grid);

    document.getElementById('cart-count-badge').textContent = String(state.cart.length);

    const search = (document.getElementById('market-search').value || '').toLowerCase();
    const cat = document.getElementById('market-category-filter').value;

    const filtered = state.market.filter(function (m) {
      const matchText = m.nama.toLowerCase().includes(search) || m.penjual.toLowerCase().includes(search);
      const matchCat = cat === 'ALL' || m.kategori === cat;
      return matchText && matchCat;
    });

    filtered.forEach(function (item) {
      const card = el('div', 'bg-white rounded-2xl p-5 border border-green-900/10 shadow-sm flex flex-col justify-between space-y-4');
      const top = el('div', 'space-y-2');
      const badgeRow = el('div', 'flex items-center justify-between');
      badgeRow.appendChild(el('span', 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-agro-primary', item.kategori));
      badgeRow.appendChild(el('span', 'text-[11px] text-slate-500', 'Stok: ' + item.stok + ' ' + item.satuan));
      top.appendChild(badgeRow);

      top.appendChild(el('h3', 'font-bold text-slate-900 text-base', item.nama));
      top.appendChild(el('p', 'text-xs text-slate-500', '🧑‍🌾 ' + item.penjual));
      top.appendChild(el('p', 'text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg inline-block font-medium', item.grade));

      const bottom = el('div', 'pt-3 border-t border-slate-100 flex items-center justify-between');
      bottom.appendChild(el('p', 'font-extrabold text-base text-agro-primary', formatRupiah(item.harga) + '/' + item.satuan));

      const btnOrder = el('button', 'px-3.5 py-2 rounded-xl bg-agro-gold hover-bg-agro-gold text-slate-950 text-xs font-bold transition', '+ Pesan');
      btnOrder.type = 'button';
      btnOrder.addEventListener('click', function () {
        state.cart.push({ id: item.id, nama: item.nama, harga: item.harga, satuan: item.satuan, qty: 10 });
        saveState();
        document.getElementById('cart-count-badge').textContent = String(state.cart.length);
        showToast(item.nama + ' (10 ' + item.satuan + ') masuk ke keranjang.');
      });

      bottom.appendChild(btnOrder);
      card.appendChild(top);
      card.appendChild(bottom);
      grid.appendChild(card);
    });
  }

  function openCartModal() {
    openModal('Keranjang Pemesanan AgroMarket', function (body) {
      if (state.cart.length === 0) {
        body.appendChild(el('p', 'text-slate-500 text-center py-4', 'Keranjang pemesanan Anda masih kosong.'));
        return;
      }
      let total = 0;
      state.cart.forEach(function (c, idx) {
        const sub = c.harga * c.qty;
        total += sub;
        const row = el('div', 'flex items-center justify-between p-2.5 rounded-xl bg-agro-cream');
        row.appendChild(el('span', 'text-xs font-semibold', (idx + 1) + '. ' + c.nama + ' (' + c.qty + ' ' + c.satuan + ')'));
        row.appendChild(el('span', 'text-xs font-bold text-agro-primary', formatRupiah(sub)));
        body.appendChild(row);
      });
      body.appendChild(el('p', 'font-extrabold text-right text-base text-slate-900 pt-2 border-t', 'Total Estimasi: ' + formatRupiah(total)));
    }, state.cart.length === 0 ? [{ label: 'Tutup' }] : [
      {
        label: 'Kosongkan',
        className: 'px-3 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-semibold',
        onClick: function (close) {
          state.cart = [];
          saveState();
          renderMarketView();
          close();
        }
      },
      {
        label: 'Konfirmasi Pesanan Langsung',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          state.cart = [];
          saveState('Checkout pesanan AgroMarket berhasil.');
          renderMarketView();
          close();
          showToast('Pesanan berhasil diteruskan ke kelompok tani penjual!');
        }
      }
    ]);
  }

  function openAddMarketModal() {
    let inpNama, selKat, inpHarga, inpStok, inpGrade;
    openModal('Pasang Produk Panen ke AgroMarket', function (body) {
      const w = el('div', 'space-y-3');
      w.appendChild(el('label', 'block text-xs font-semibold', 'Nama Produk Pertanian'));
      inpNama = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpNama.placeholder = 'Contoh: Tomat Segar Dataran Tinggi';
      w.appendChild(inpNama);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Kategori'));
      selKat = el('select', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      ['Pangan Pokok', 'Hortikultura', 'Perkebunan'].forEach(function (k) {
        const o = el('option', '', k);
        o.value = k;
        selKat.appendChild(o);
      });
      w.appendChild(selKat);

      const row = el('div', 'grid grid-cols-2 gap-3');
      const c1 = el('div');
      c1.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Harga per kg (Rp)'));
      inpHarga = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpHarga.type = 'number';
      inpHarga.value = '12000';
      c1.appendChild(inpHarga);

      const c2 = el('div');
      c2.appendChild(el('label', 'block text-xs font-semibold mb-1', 'Stok Tersedia (kg)'));
      inpStok = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpStok.type = 'number';
      inpStok.value = '500';
      c2.appendChild(inpStok);
      row.appendChild(c1);
      row.appendChild(c2);
      w.appendChild(row);

      w.appendChild(el('label', 'block text-xs font-semibold', 'Spesifikasi Mutu / Grade'));
      inpGrade = el('input', 'w-full px-3 py-2 rounded-xl border border-slate-300 text-sm');
      inpGrade.value = 'Grade A • Panen Segar';
      w.appendChild(inpGrade);
      body.appendChild(w);
    }, [
      { label: 'Batal' },
      {
        label: 'Publikasikan Produk',
        className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold',
        onClick: function (close) {
          const nama = inpNama.value.trim();
          const harga = parseFloat(inpHarga.value);
          const stok = parseFloat(inpStok.value);
          if (!nama || isNaN(harga) || harga <= 0) {
            showToast('Nama produk dan harga valid wajib diisi.', 'warning');
            return;
          }
          state.market.unshift({
            id: 'MKT-' + Date.now().toString().slice(-4),
            nama: nama,
            kategori: selKat.value,
            harga: harga,
            satuan: 'kg',
            stok: isNaN(stok) ? 100 : stok,
            penjual: state.profile.group,
            grade: inpGrade.value.trim() || 'Grade A'
          });
          saveState('Mempublikasikan produk AgroMarket: ' + nama);
          close();
          renderMarketView();
          showToast('Produk berhasil dipublikasikan di AgroMarket!');
        }
      }
    ]);
  }

  /* ---------- 14. EDUKASI & ARTIKEL ---------- */
  function renderEdukasiView() {
    const grid = document.getElementById('edu-articles-grid');
    clearChildren(grid);

    const q = (document.getElementById('edu-search').value || '').toLowerCase();
    const filtered = ARTICLES_DATA.filter(function (a) {
      return a.judul.toLowerCase().includes(q) || a.kategori.toLowerCase().includes(q);
    });

    filtered.forEach(function (art) {
      const card = el('article', 'bg-white rounded-2xl p-5 border border-green-900/10 shadow-sm flex flex-col justify-between space-y-4');
      const top = el('div', 'space-y-2');
      const meta = el('div', 'flex items-center justify-between text-[11px]');
      meta.appendChild(el('span', 'px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold', art.kategori));
      meta.appendChild(el('span', 'text-slate-400', art.durasi));
      top.appendChild(meta);

      top.appendChild(el('h3', 'font-bold text-slate-900 text-base leading-snug', art.judul));
      top.appendChild(el('p', 'text-xs text-slate-600 leading-relaxed', art.ringkasan));

      const btnRead = el('button', 'w-full py-2 rounded-xl bg-green-50 hover:bg-green-100 text-agro-primary text-xs font-semibold transition', 'Baca Panduan Lengkap →');
      btnRead.type = 'button';
      btnRead.addEventListener('click', function () {
        openModal(art.judul, function (body) {
          body.appendChild(el('span', 'inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-2', art.kategori + ' • ' + art.durasi));
          body.appendChild(el('p', 'text-sm text-slate-700 leading-relaxed', art.isi));
        }, [{ label: 'Selesai Membaca', className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold' }]);
      });

      card.appendChild(top);
      card.appendChild(btnRead);
      grid.appendChild(card);
    });
  }

  /* ---------- 15. PROFIL, CLOUD BACKEND & ADMIN DASHBOARD ---------- */
  function renderPengaturanView() {
    document.getElementById('prof-name').value = state.profile.name;
    document.getElementById('prof-role').value = state.profile.role;
    document.getElementById('prof-group').value = state.profile.group;
    document.getElementById('prof-region').value = state.profile.region;

    document.getElementById('cfg-supabase-url').value = state.backendConfig.supabaseUrl || '';
    document.getElementById('cfg-gemini-url').value = state.backendConfig.geminiUrl || '';

    document.getElementById('admin-stat-listings').textContent = String(state.market.length);

    const logsBox = document.getElementById('admin-audit-logs');
    clearChildren(logsBox);
    state.auditLogs.forEach(function (line) {
      logsBox.appendChild(el('div', '', line));
    });

    document.getElementById('vercel-json-code').textContent = JSON.stringify(VERCEL_CONFIG_OBJECT, null, 2);
  }

  /* ---------- 16. EVENT LISTENERS INITIALIZATION ---------- */
  function openMobileDrawer() {
    document.getElementById('mobile-drawer').classList.remove('hidden');
  }
  function closeMobileDrawer() {
    document.getElementById('mobile-drawer').classList.add('hidden');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderLandingMarketPreview();

    document.getElementById('btn-enter-demo-top').addEventListener('click', function () { enterWorkspace('dashboard'); });
    document.getElementById('btn-hero-start').addEventListener('click', function () { enterWorkspace('dashboard'); });
    document.getElementById('btn-hero-ai').addEventListener('click', function () { enterWorkspace('agroai'); });
    document.getElementById('btn-landing-to-market').addEventListener('click', function () { enterWorkspace('market'); });
    document.getElementById('btn-landing-to-edu').addEventListener('click', function () { enterWorkspace('edukasi'); });

    document.getElementById('btn-back-landing').addEventListener('click', backToLanding);
    document.getElementById('btn-mobile-landing').addEventListener('click', backToLanding);
    document.getElementById('mobile-menu-btn').addEventListener('click', openMobileDrawer);
    document.getElementById('mobile-drawer-close').addEventListener('click', closeMobileDrawer);
    document.getElementById('mobile-drawer-backdrop').addEventListener('click', closeMobileDrawer);

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);

    document.querySelectorAll('[data-nav-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchView(btn.getAttribute('data-nav-target'));
      });
    });

    function showNotificationsModal() {
      openModal('Pengingat & Notifikasi Sistem', function (body) {
        state.jadwal.forEach(function (j) {
          body.appendChild(el('p', 'text-xs p-2.5 rounded-xl bg-agro-cream border border-green-900/10', '• [' + j.status + '] ' + j.judul + ' (' + j.tanggal + ')'));
        });
      }, [{ label: 'Tutup', className: 'px-4 py-2 rounded-xl bg-agro-primary text-white text-xs font-semibold' }]);
    }
    document.getElementById('desktop-notif-btn').addEventListener('click', showNotificationsModal);
    document.getElementById('mobile-notif-btn').addEventListener('click', showNotificationsModal);

    document.getElementById('global-search-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        const val = e.target.value.trim();
        if (!val) return;
        document.getElementById('lahan-search').value = val;
        switchView('lahan');
        showToast('Menampilkan hasil pencarian untuk "' + val + '"');
      }
    });

    document.getElementById('weather-city-select').addEventListener('change', renderWeatherWidget);

    document.getElementById('btn-open-add-lahan').addEventListener('click', function () { openLahanFormModal(null); });
    document.getElementById('lahan-search').addEventListener('input', renderLahanView);
    document.getElementById('lahan-filter-irigasi').addEventListener('change', renderLahanView);

    document.getElementById('btn-open-add-tanaman').addEventListener('click', openAddTanamanModal);
    document.querySelectorAll('.phase-filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentPhaseFilter = btn.getAttribute('data-phase');
        document.querySelectorAll('.phase-filter-btn').forEach(function (b) {
          b.className = 'phase-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-green-900/15 text-slate-700';
        });
        btn.className = 'phase-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-agro-primary text-white';
        renderTanamanView();
      });
    });

    document.getElementById('btn-open-add-jadwal').addEventListener('click', openAddJadwalModal);
    document.getElementById('jadwal-filter-status').addEventListener('change', renderJadwalView);
    document.getElementById('cal-prev-month').addEventListener('click', function () {
      currentCalMonth--;
      if (currentCalMonth < 0) { currentCalMonth = 11; currentCalYear--; }
      renderMonthlyCalendar();
    });
    document.getElementById('cal-next-month').addEventListener('click', function () {
      currentCalMonth++;
      if (currentCalMonth > 11) { currentCalMonth = 0; currentCalYear++; }
      renderMonthlyCalendar();
    });

    document.getElementById('agroai-chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('agroai-chat-input');
      const txt = input.value;
      input.value = '';
      handleSendChat(txt);
    });

    document.querySelectorAll('.quick-prompt-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleSendChat(btn.textContent);
      });
    });

    document.getElementById('btn-clear-chat').addEventListener('click', function () {
      state.chatHistory = [{ sender: 'ai', text: 'Riwayat percakapan direset. Ada yang bisa AgroAI bantu untuk lahan Anda?' }];
      saveState();
      renderChatMessages();
    });

    document.getElementById('btn-trigger-upload').addEventListener('click', function () {
      document.getElementById('plant-photo-input').click();
    });

    document.getElementById('plant-photo-input').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        showToast('Format file harus JPG, PNG, atau WebP.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        document.getElementById('plant-photo-preview').src = ev.target.result;
        showToast('Foto tanaman berhasil dimuat untuk analisis.');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('btn-run-plant-analysis').addEventListener('click', runPlantAnalyzer);

    document.getElementById('btn-open-add-panen').addEventListener('click', openAddPanenModal);
    document.getElementById('btn-open-add-transaksi').addEventListener('click', openAddTransaksiModal);

    document.getElementById('market-search').addEventListener('input', renderMarketView);
    document.getElementById('market-category-filter').addEventListener('change', renderMarketView);
    document.getElementById('btn-open-cart').addEventListener('click', openCartModal);
    document.getElementById('btn-open-add-market').addEventListener('click', openAddMarketModal);

    document.getElementById('edu-search').addEventListener('input', renderEdukasiView);

    document.getElementById('profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      state.profile.name = document.getElementById('prof-name').value.trim() || state.profile.name;
      state.profile.role = document.getElementById('prof-role').value;
      state.profile.group = document.getElementById('prof-group').value.trim() || state.profile.group;
      state.profile.region = document.getElementById('prof-region').value.trim() || state.profile.region;
      saveState('Memperbarui profil pengguna: ' + state.profile.name);
      updateProfileBadge();
      renderPengaturanView();
      showToast('Profil petani berhasil diperbarui.');
    });

    document.getElementById('backend-config-form').addEventListener('submit', function (e) {
      e.preventDefault();
      state.backendConfig.supabaseUrl = document.getElementById('cfg-supabase-url').value.trim();
      state.backendConfig.geminiUrl = document.getElementById('cfg-gemini-url').value.trim();
      saveState('Memperbarui endpoint proxy backend.');
      showToast('Endpoint backend berhasil disimpan secara aman.');
    });

    document.getElementById('btn-export-json').addEventListener('click', function () {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'agrosmart-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('File backup JSON berhasil diunduh.');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', function () {
      openModal('Reset Seluruh Data Demo?', function (body) {
        body.appendChild(el('p', '', 'Seluruh perubahan data lokal akan dikembalikan ke data awal demo AgroSmart. Lanjutkan?'));
      }, [
        { label: 'Batal' },
        {
          label: 'Ya, Reset Data',
          className: 'px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold',
          onClick: function (close) {
            localStorage.removeItem(STORAGE_KEY);
            state = structuredClone(DEFAULT_STATE);
            saveState('Reset data demo ke konfigurasi awal.');
            close();
            switchView('dashboard');
            showToast('Data demo berhasil di-reset.', 'warning');
          }
        }
      ]);
    });

    document.getElementById('btn-copy-vercel').addEventListener('click', function () {
      const text = JSON.stringify(VERCEL_CONFIG_OBJECT, null, 2);
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Konfigurasi vercel.json berhasil disalin ke clipboard!');
    });

    window.addEventListener('resize', function () {
      if (state.activeView === 'dashboard') {
        drawFinanceCanvasChart();
      }
    });
  });
})();