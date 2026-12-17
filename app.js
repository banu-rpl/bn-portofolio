// ============================================================================
// 1. DATA DUMMY AWAL (Untuk pengujian langsung di browser tanpa backend)
// ============================================================================
const DUMMY_PORTFOLIOS = [
  {
    id: 'dummy-1',
    title: 'Evolusi Taktik High Pressing dalam Sepak Bola Modern',
    category: 'Taktik & Berita',
    summary:
      'Mengenal bagaimana strategi pressing tinggi mengubah cara klub top Eropa merebut bola dan membangun serangan cepat.',
    content:
      'High pressing atau gegenpressing menjadi salah satu pendekatan paling efektif dalam sepak bola modern. Dengan menekan lawan segera setelah kehilangan penguasaan bola, tim berusaha memaksa kesalahan di area berbahaya.\n\nKunci keberhasilan strategi ini terletak pada kekompakan jarak antar lini, komunikasi pemain, serta stamina fisik yang terlatih. Dari sisi logika permainan, setiap pemain memiliki pemicu (pressing trigger) seperti umpan ke sisi lapangan atau kontrol bola lawan yang kurang sempurna.',
    image_url: 'https://placehold.co/600x400?text=High+Pressing+Football',
    created_at: '2026-12-10T09:00:00Z'
  },
  {
    id: 'dummy-2',
    title: 'Profil Pemain Muda: Peran Gelandang Box-to-Box di Era Modern',
    category: 'Profil Pemain',
    summary:
      'Mengupas peran vital gelandang pekerja keras yang menghubungkan lini pertahanan dan lini serang sepanjang 90 menit.',
    content:
      'Gelandang box-to-box dituntut memiliki keseimbangan antara kemampuan bertahan dan visi menyerang. Mereka membantu memutus aliran serangan lawan di depan kotak penalti sendiri, lalu segera naik mendukung serangan tim.\n\nBagi pemain muda, memahami pembacaan ruang (space awareness) dan akurasi umpan progresif adalah fondasi penting untuk berkembang menjadi pengatur ritme permainan yang andal.',
    image_url: 'https://placehold.co/600x400?text=Box-to-Box+Midfielder',
    created_at: '2026-12-11T14:30:00Z'
  },
  {
    id: 'dummy-3',
    title: 'Rekap Hasil Pertandingan & Klasemen Liga Akhir Pekan',
    category: 'Hasil Pertandingan',
    summary:
      'Rangkuman laga sengit akhir pekan yang diwarnai comeback dramatis dan perubahan posisi di papan atas klasemen.',
    content:
      'Pekan pertandingan kali ini menyuguhkan tempo tinggi sejak menit awal. Beberapa tim papan atas berhasil mengamankan tiga poin penting melalui efektivitas serangan balik dan situasi bola mati.\n\nDisiplin menjaga organisasi pertahanan di 15 menit terakhir terbukti menjadi pembeda utama antara tim yang meraih kemenangan dan tim yang kehilangan poin di kandang sendiri.',
    image_url: '',
    created_at: '2026-12-12T18:15:00Z'
  }
];

const PLACEHOLDER_IMAGE = 'https://placehold.co/600x400';

// ============================================================================
// 2. KONFIGURASI SUPABASE
// TODO: INTEGRASI SUPABASE - Ganti nilai placeholder di bawah dengan kredensial
// Project URL dan Anon Public Key dari Dashboard Supabase Anda.
// ============================================================================
const SUPABASE_URL = 'https://gjzkryduxodpovhslgpq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_y3tkGTl7O9wHvRaxBGfZqg_dZMm5e8J';

function isSupabaseConfigured() {
  return (
    typeof window !== 'undefined' &&
    window.supabase &&
    typeof window.supabase.createClient === 'function' &&
    SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
    SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
    SUPABASE_URL.trim() !== '' &&
    SUPABASE_ANON_KEY.trim() !== ''
  );
}

const supabaseClient = isSupabaseConfigured()
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ============================================================================
// 3. PENYIMPANAN & AUTH DUMMY LOKAL (Aktif saat Supabase belum dikonfigurasi)
// ============================================================================
const STORAGE_KEY_DATA = 'banu_portfolio_dummy_items_v1';
const STORAGE_KEY_AUTH = 'banu_portfolio_dummy_auth_v1';
const DUMMY_ADMIN_EMAIL = 'admin@banu.dev';
const DUMMY_ADMIN_PASS = 'admin123';

let inMemoryPortfolios = [...DUMMY_PORTFOLIOS];
let inMemorySession = null;

function readDummyStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DATA);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(DUMMY_PORTFOLIOS));
      return [...DUMMY_PORTFOLIOS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DUMMY_PORTFOLIOS];
  } catch (err) {
    return [...inMemoryPortfolios];
  }
}

function writeDummyStore(items) {
  inMemoryPortfolios = [...items];
  try {
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(items));
  } catch (err) {
    // Abaikan jika localStorage tidak tersedia
  }
}

function readDummySession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    return raw ? JSON.parse(raw) : inMemorySession;
  } catch (err) {
    return inMemorySession;
  }
}

function writeDummySession(session) {
  inMemorySession = session;
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY_AUTH);
    }
  } catch (err) {
    // Abaikan jika localStorage tidak tersedia
  }
}

// ============================================================================
// 4. FUNGSI ASYNC DATA & AUTENTIKASI (Siap Integrasi Supabase)
// ============================================================================

/**
 * Mengambil seluruh daftar konten portofolio dari Supabase atau data dummy.
 */
async function fetchPortfolios() {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('portfolios')
      .select('id, title, category, summary, content, image_url, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message || 'Gagal mengambil data dari Supabase.');
    }
    return data || [];
  }

  return readDummyStore();
}

/**
 * Menambahkan satu item konten baru ke Supabase atau penyimpanan dummy.
 */
async function createPortfolioItem(payload) {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('portfolios')
      .insert([payload])
      .select()
      .single();

    if (error) {
      throw new Error(error.message || 'Gagal menyimpan konten ke Supabase.');
    }
    return data;
  }

  const current = readDummyStore();
  const newItem = {
    id: 'dummy-' + Date.now(),
    title: payload.title,
    category: payload.category,
    summary: payload.summary,
    content: payload.content,
    image_url: payload.image_url || '',
    created_at: new Date().toISOString()
  };
  writeDummyStore([newItem, ...current]);
  return newItem;
}

/**
 * Menghapus item konten berdasarkan ID dari Supabase atau penyimpanan dummy.
 */
async function deletePortfolioItem(id) {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { error } = await supabaseClient.from('portfolios').delete().eq('id', id);
    if (error) {
      throw new Error(error.message || 'Gagal menghapus konten dari Supabase.');
    }
    return true;
  }

  const current = readDummyStore();
  const updated = current.filter((item) => item.id !== id);
  writeDummyStore(updated);
  return true;
}

/**
 * Mengecek sesi admin yang sedang aktif.
 */
async function getActiveSession() {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      throw new Error(error.message || 'Gagal memeriksa sesi login.');
    }
    return data ? data.session : null;
  }

  return readDummySession();
}

/**
 * Login admin menggunakan email & password.
 */
async function loginAdmin(email, password) {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });
    if (error) {
      throw new Error(error.message || 'Email atau password salah.');
    }
    return data.session;
  }

  if (email.trim() === DUMMY_ADMIN_EMAIL && password === DUMMY_ADMIN_PASS) {
    const dummySession = {
      user: { email: DUMMY_ADMIN_EMAIL },
      mode: 'dummy'
    };
    writeDummySession(dummySession);
    return dummySession;
  }

  throw new Error('Email atau password tidak sesuai (Mode tes: admin@banu.dev / admin123).');
}

/**
 * Logout admin dan bersihkan sesi aktif.
 */
async function logoutAdmin() {
  // TODO: INTEGRASI SUPABASE - Aktif otomatis saat SUPABASE_URL & KEY diisi
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw new Error(error.message || 'Gagal logout.');
    }
    return;
  }

  writeDummySession(null);
}

// ============================================================================
// 5. UTILITAS UI & RENDERING AMAN
// ============================================================================

/**
 * Mengatur src gambar beserta fallback otomatis ke PLACEHOLDER_IMAGE.
 */
function applyImageWithFallback(imgEl, url, altText) {
  if (!imgEl) return;

  const cleanUrl = typeof url === 'string' ? url.trim() : '';
  imgEl.alt = altText || 'Gambar portofolio';
  imgEl.onerror = () => {
    if (imgEl.src !== PLACEHOLDER_IMAGE) {
      imgEl.src = PLACEHOLDER_IMAGE;
    }
  };
  imgEl.src = cleanUrl !== '' ? cleanUrl : PLACEHOLDER_IMAGE;
}

// ============================================================================
// 6. LOGIKA HALAMAN PUBLIK (index.html)
// ============================================================================

function openDetailModal(item) {
  const modal = document.getElementById('detail-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalContent = document.getElementById('modal-content');

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalContent) {
    return;
  }

  applyImageWithFallback(modalImage, item.image_url, item.title);
  modalCategory.textContent = item.category || 'Umum';
  modalTitle.textContent = item.title || '';
  modalContent.textContent = item.content || item.summary || '';

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  const modal = document.getElementById('detail-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

function renderPortfolioGrid(items) {
  const grid = document.getElementById('portfolio-grid');
  const statusEl = document.getElementById('portfolio-status');
  if (!grid) return;

  grid.innerHTML = '';

  if (!items || items.length === 0) {
    if (statusEl) {
      statusEl.textContent = 'Belum ada konten yang dipublikasikan.';
    }
    return;
  }

  if (statusEl) {
    statusEl.textContent = '';
  }

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'portfolio-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Baca selengkapnya: ${item.title}`);

    const media = document.createElement('div');
    media.className = 'portfolio-card-media';

    const img = document.createElement('img');
    img.className = 'portfolio-card-image';
    applyImageWithFallback(img, item.image_url, item.title);
    media.appendChild(img);

    const summary = document.createElement('p');
    summary.className = 'portfolio-card-summary';
    summary.textContent = item.summary || '';

    const footer = document.createElement('div');
    footer.className = 'portfolio-card-footer';

    const info = document.createElement('div');
    info.className = 'portfolio-card-info';

    const category = document.createElement('span');
    category.className = 'portfolio-card-category';
    category.textContent = item.category || 'Umum';

    const title = document.createElement('h3');
    title.className = 'portfolio-card-title';
    title.textContent = item.title || '';

    info.appendChild(category);
    info.appendChild(title);

    const actionCircle = document.createElement('span');
    actionCircle.className = 'icon-circle-btn';
    actionCircle.setAttribute('aria-hidden', 'true');
    actionCircle.innerHTML = '&rarr;';

    footer.appendChild(info);
    footer.appendChild(actionCircle);

    card.appendChild(media);
    card.appendChild(summary);
    card.appendChild(footer);

    card.addEventListener('click', () => openDetailModal(item));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetailModal(item);
      }
    });

    grid.appendChild(card);
  });
}

async function initPublicPage() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const publicNav = document.getElementById('public-nav');

  if (mobileMenuBtn && publicNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = publicNav.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    const navLinks = publicNav.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.forEach((item) => item.classList.remove('active'));
        link.classList.add('active');
        publicNav.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const portfolioGrid = document.getElementById('portfolio-grid');
  if (!portfolioGrid) return;

  const statusEl = document.getElementById('portfolio-status');
  if (statusEl) {
    statusEl.textContent = 'Memuat konten...';
  }

  try {
    const items = await fetchPortfolios();
    renderPortfolioGrid(items);
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `Gagal memuat konten: ${err.message}`;
    }
  }

  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const detailModal = document.getElementById('detail-modal');

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeDetailModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeDetailModal);
  }
  if (detailModal) {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !detailModal.classList.contains('hidden')) {
        closeDetailModal();
      }
    });
  }
}

// ============================================================================
// 7. LOGIKA HALAMAN ADMIN & MINI CMS (admin.html)
// ============================================================================

function renderAdminContentList(items) {
  const listEl = document.getElementById('admin-content-list');
  const statusEl = document.getElementById('admin-content-status');
  if (!listEl) return;

  listEl.innerHTML = '';

  if (!items || items.length === 0) {
    if (statusEl) {
      statusEl.textContent = 'Belum ada konten di database.';
    }
    return;
  }

  if (statusEl) {
    statusEl.textContent = `Total konten: ${items.length}`;
  }

  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'admin-content-item';

    const meta = document.createElement('div');
    meta.className = 'admin-item-meta';

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = item.category || 'Umum';

    const title = document.createElement('h3');
    title.textContent = item.title || '';

    const summary = document.createElement('p');
    summary.textContent = item.summary || '';

    meta.appendChild(badge);
    meta.appendChild(title);
    meta.appendChild(summary);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger-outline btn-sm';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.addEventListener('click', async () => {
      const confirmed = window.confirm(`Hapus konten "${item.title}"?`);
      if (!confirmed) return;

      deleteBtn.disabled = true;
      deleteBtn.textContent = 'Menghapus...';
      try {
        await deletePortfolioItem(item.id);
        await refreshAdminList();
      } catch (err) {
        window.alert(`Gagal menghapus konten: ${err.message}`);
        deleteBtn.disabled = false;
        deleteBtn.textContent = 'Hapus';
      }
    });

    row.appendChild(meta);
    row.appendChild(deleteBtn);
    listEl.appendChild(row);
  });
}

async function refreshAdminList() {
  const statusEl = document.getElementById('admin-content-status');
  if (statusEl) {
    statusEl.textContent = 'Memuat daftar konten...';
  }
  try {
    const items = await fetchPortfolios();
    renderAdminContentList(items);
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `Gagal memuat data: ${err.message}`;
    }
  }
}

function updateAdminViewState(session) {
  const loginSection = document.getElementById('login-section');
  const cmsDashboard = document.getElementById('cms-dashboard');
  const userInfo = document.getElementById('cms-user-info');
  const demoHint = document.getElementById('login-demo-hint');

  if (!loginSection || !cmsDashboard) return;

  if (demoHint && isSupabaseConfigured()) {
    demoHint.classList.add('hidden');
  }

  if (session) {
    loginSection.classList.add('hidden');
    cmsDashboard.classList.remove('hidden');
    if (userInfo) {
      const email = session.user && session.user.email ? session.user.email : 'Admin';
      const modeLabel = isSupabaseConfigured() ? 'Supabase Auth' : 'Mode Tes Dummy';
      userInfo.textContent = `Masuk sebagai ${email} (${modeLabel})`;
    }
    refreshAdminList();
  } else {
    cmsDashboard.classList.add('hidden');
    loginSection.classList.remove('hidden');
  }
}

async function initAdminPage() {
  const loginSection = document.getElementById('login-section');
  const cmsDashboard = document.getElementById('cms-dashboard');
  if (!loginSection || !cmsDashboard) return;

  // Auth Guard saat halaman admin dibuka
  try {
    const session = await getActiveSession();
    updateAdminViewState(session);
  } catch (err) {
    updateAdminViewState(null);
  }

  const loginForm = document.getElementById('login-form');
  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginError = document.getElementById('login-error');
  const loginSubmitBtn = document.getElementById('login-submit-btn');

  if (loginForm && loginEmail && loginPassword) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (loginError) {
        loginError.textContent = '';
        loginError.classList.add('hidden');
      }
      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = true;
        loginSubmitBtn.textContent = 'Memproses...';
      }

      try {
        const session = await loginAdmin(loginEmail.value.trim(), loginPassword.value);
        loginForm.reset();
        updateAdminViewState(session);
      } catch (err) {
        if (loginError) {
          loginError.textContent = err.message;
          loginError.classList.remove('hidden');
        }
      } finally {
        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = false;
          loginSubmitBtn.textContent = 'Masuk';
        }
      }
    });
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await logoutAdmin();
        updateAdminViewState(null);
      } catch (err) {
        window.alert(`Gagal logout: ${err.message}`);
      }
    });
  }

  const addContentForm = document.getElementById('add-content-form');
  const inputTitle = document.getElementById('input-title');
  const inputCategory = document.getElementById('input-category');
  const inputImageUrl = document.getElementById('input-image-url');
  const inputSummary = document.getElementById('input-summary');
  const inputContent = document.getElementById('input-content');
  const formFeedback = document.getElementById('form-feedback');
  const addContentBtn = document.getElementById('add-content-btn');

  if (addContentForm && inputTitle && inputCategory && inputSummary && inputContent) {
    addContentForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (formFeedback) {
        formFeedback.textContent = '';
        formFeedback.classList.add('hidden');
      }
      if (addContentBtn) {
        addContentBtn.disabled = true;
        addContentBtn.textContent = 'Menyimpan...';
      }

      const payload = {
        title: inputTitle.value.trim(),
        category: inputCategory.value.trim(),
        image_url: inputImageUrl ? inputImageUrl.value.trim() : '',
        summary: inputSummary.value.trim(),
        content: inputContent.value.trim()
      };

      try {
        await createPortfolioItem(payload);
        addContentForm.reset();
        if (formFeedback) {
          formFeedback.textContent = 'Konten berhasil disimpan!';
          formFeedback.classList.remove('hidden');
        }
        await refreshAdminList();
      } catch (err) {
        if (formFeedback) {
          formFeedback.textContent = `Gagal menyimpan: ${err.message}`;
          formFeedback.classList.remove('hidden');
        }
      } finally {
        if (addContentBtn) {
          addContentBtn.disabled = false;
          addContentBtn.textContent = 'Simpan Konten';
        }
      }
    });
  }
}

// ============================================================================
// 8. INISIALISASI APLIKASI
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('public-page')) {
    initPublicPage();
  }
  if (document.getElementById('admin-page')) {
    initAdminPage();
  }
});
