/* ═══════════════════════════════════════════════════════
   AURUM FINE DINING — MAIN.JS
   Covers: Custom cursor, navbar, hero typing, reveal
   animations, menu tabs/filters, reservation multi-step,
   pre-order cart, owner login, admin dashboard,
   testimonials, availability checker, toast system,
   analytics, table map, CSV export
═══════════════════════════════════════════════════════ */

'use strict';

// ── DATA STORE ────────────────────────────────────────
// Simulated database of reservations (in real life: backend API)
let RESERVATIONS = [
  { id:'AUR-0001', firstName:'Ananya',   lastName:'Krishnamurthy', email:'ananya@example.com', phone:'+91 99001 12345', date:'2025-06-14', time:'19:30', guests:'2', occasion:'Anniversary',         dietary:['vegetarian'], addons:['flowers','champagne'], requests:'Window table please.', status:'confirmed', joinedAt:'2025-06-01 10:22' },
  { id:'AUR-0002', firstName:'Vikram',   lastName:'Mehta',         email:'vikram@example.com', phone:'+91 98765 00001', date:'2025-06-14', time:'20:00', guests:'4', occasion:'Business Dinner',     dietary:[],             addons:[], requests:'', status:'confirmed', joinedAt:'2025-06-02 15:44' },
  { id:'AUR-0003', firstName:'Priya',    lastName:'Sharma',        email:'priya@example.com',  phone:'+91 91234 56789', date:'2025-06-15', time:'19:00', guests:'2', occasion:'Birthday Celebration', dietary:['gluten-free'], addons:['cake'],  requests:'Gluten-free menu.', status:'confirmed', joinedAt:'2025-06-03 09:11' },
  { id:'AUR-0004', firstName:'Rohan',    lastName:'Kapoor',        email:'rohan@example.com',  phone:'+91 87654 32100', date:'2025-06-15', time:'21:00', guests:'6', occasion:'Family Gathering',    dietary:[],             addons:['private'], requests:'Private room preferred.', status:'pending', joinedAt:'2025-06-04 18:30' },
  { id:'AUR-0005', firstName:'Deepa',    lastName:'Nair',          email:'deepa@example.com',  phone:'+91 77665 44332', date:'2025-06-16', time:'18:30', guests:'2', occasion:'Proposal',            dietary:[],             addons:['flowers','champagne','cake','photography'], requests:'Surprise proposal setup.', status:'confirmed', joinedAt:'2025-06-05 12:00' },
  { id:'AUR-0006', firstName:'Sanjay',   lastName:'Patel',         email:'sanjay@example.com', phone:'+91 99887 76655', date:'2025-06-13', time:'20:30', guests:'3', occasion:'',                    dietary:['vegan'],      addons:[], requests:'', status:'cancelled', joinedAt:'2025-06-01 08:00' },
];

let WAITLIST = [
  { id:'WL-0001', firstName:'Meera',  lastName:'Joshi',    email:'meera@example.com', phone:'+91 98001 22334', date:'2025-06-14', guests:'2', joinedAt:'2025-06-05 14:00' },
  { id:'WL-0002', firstName:'Arjun',  lastName:'Singh',    email:'arjun@example.com', phone:'+91 97001 11223', date:'2025-06-15', guests:'4', joinedAt:'2025-06-06 09:30' },
];

// Pre-order cart
let cart = [];

// ── UTILITY ───────────────────────────────────────────
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const today = new Date().toISOString().split('T')[0];

function genId() {
  return 'AUR-' + String(Math.floor(1000 + Math.random() * 9000));
}

function formatDate(d) {
  if (!d) return '—';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

function now() {
  return new Date().toLocaleString('en-IN', { hour12:false });
}

// ── TOAST SYSTEM ──────────────────────────────────────
function showToast(msg, type='success', icon='✦') {
  const tc = $('toastContainer');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icon}</span>${msg}`;
  tc.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(20px)';
    t.style.transition = 'all .3s';
    setTimeout(() => t.remove(), 300);
  }, 3500);
}

// ── CUSTOM CURSOR ─────────────────────────────────────
(function initCursor() {
  const cursor     = $('cursor');
  const cursorRing = $('cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    cursorRing.style.left = rx + 'px';
    cursorRing.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  document.addEventListener('mousedown', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(.5)';
    cursorRing.style.transform = 'translate(-50%,-50%) scale(.8)';
  });
  document.addEventListener('mouseup', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    cursorRing.style.transform = 'translate(-50%,-50%) scale(1)';
  });
})();

// ── NAVBAR ────────────────────────────────────────────
(function initNavbar() {
  const nav = $('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
    const btt = $('backToTop');
    btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive:true });

  $('backToTop').addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

  // Hamburger
  const ham  = $('hamburger');
  const menu = $('mobileMenu');
  ham.addEventListener('click', () => menu.classList.add('open'));
  $('mobileClose').addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
})();

// ── HERO TYPING ───────────────────────────────────────
(function initTyping() {
  const lines = [
    'An extraordinary culinary journey through the finest flavours.',
    'Nine courses. One unforgettable evening.',
    'Where every plate tells a story.',
    'Mumbai\'s most celebrated fine dining experience.'
  ];
  const el = $('heroTyping');
  let li = 0, ci = 0, deleting = false, wait = 0;

  function tick() {
    if (wait > 0) { wait--; setTimeout(tick, 80); return; }
    const line = lines[li];
    if (!deleting) {
      el.textContent = line.slice(0, ++ci);
      if (ci === line.length) { deleting = true; wait = 30; }
      setTimeout(tick, 55);
    } else {
      el.textContent = line.slice(0, --ci);
      if (ci === 0) { deleting = false; li = (li + 1) % lines.length; wait = 8; }
      setTimeout(tick, 30);
    }
  }
  setTimeout(tick, 1200);
})();

// ── SCROLL REVEAL ─────────────────────────────────────
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold:0.12 });
  $$('.reveal, .reveal-left, .reveal-right').forEach(el => observer.observe(el));
})();

// ── STAT COUNTER ANIMATION ────────────────────────────
(function initCounters() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      let current = 0;
      const step = Math.ceil(target / 60);
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current + suffix;
        if (current >= target) clearInterval(timer);
      }, 24);
      observer.unobserve(el);
    });
  }, { threshold:0.5 });
  $$('.stat-num[data-count]').forEach(el => observer.observe(el));
})();

// ── MENU TABS + DIETARY FILTERS ───────────────────────
(function initMenu() {
  let activeTab = 'all';
  let activeDiet = 'all';

  function applyFilters() {
    $$('.menu-card').forEach(card => {
      const cat  = card.dataset.cat || '';
      const diet = card.dataset.diet || '';
      const tabOk  = activeTab === 'all' || cat === activeTab;
      const dietOk = activeDiet === 'all' ||
                     (activeDiet === 'veg'  && diet.includes('veg'))  ||
                     (activeDiet === 'gf'   && diet.includes('gf'))   ||
                     (activeDiet === 'sig'  && diet.includes('sig'));
      card.style.display = (tabOk && dietOk) ? '' : 'none';
    });
  }

  $$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = btn.dataset.filter;
      applyFilters();
    });
  });

  $$('.diet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.diet-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeDiet = btn.dataset.diet;
      applyFilters();
    });
  });

  // View full menu toggle
  let fullOpen = false;
  $('menuToggleBtn').addEventListener('click', () => {
    const fm = document.querySelector('.full-menu');
    if (!fm) return;
    fullOpen = !fullOpen;
    fm.classList.toggle('open', fullOpen);
    $('menuToggleBtn').querySelector('span').textContent = fullOpen ? 'Hide Full Menu' : 'View Full Menu';
  });
})();

// ── PRE-ORDER CART ────────────────────────────────────
(function initCart() {
  function renderCart() {
    const cartEl   = $('preOrderCart');
    const itemsEl  = $('cartItems');
    const countEl  = $('cartCount');
    const totalEl  = $('cartTotal');

    if (cart.length === 0) { cartEl.classList.add('hidden'); return; }
    cartEl.classList.remove('hidden');

    countEl.textContent = cart.length;
    let total = 0;
    itemsEl.innerHTML = cart.map((item, i) => {
      total += item.price;
      return `<div class="cart-item">
        <span>${item.name}</span>
        <span>₹${item.price.toLocaleString('en-IN')}</span>
      </div>`;
    }).join('');
    totalEl.textContent = '₹' + total.toLocaleString('en-IN');
  }

  document.addEventListener('click', e => {
    if (!e.target.classList.contains('add-to-order')) return;
    const btn = e.target;
    cart.push({ name: btn.dataset.name, price: parseInt(btn.dataset.price) });
    renderCart();
    showToast(`${btn.dataset.name} added to pre-order`, 'success', '🍽️');
    btn.textContent = '✓ Added';
    btn.style.background = 'rgba(76,175,80,.15)';
    btn.style.borderColor = 'rgba(76,175,80,.5)';
    btn.style.color = '#81c784';
    setTimeout(() => { btn.textContent = '+ Add'; btn.style = ''; }, 2000);
  });

  $('cartClear').addEventListener('click', () => {
    cart = [];
    renderCart();
  });

  $('cartAddToRes').addEventListener('click', () => {
    const reqEl = $('requests');
    if (reqEl) {
      const preorder = cart.map(i => i.name).join(', ');
      reqEl.value = (reqEl.value ? reqEl.value + '\n' : '') + 'Pre-order: ' + preorder;
    }
    showToast('Pre-order attached to your reservation form!', 'success', '✓');
    document.querySelector('#reservation').scrollIntoView({ behavior:'smooth' });
    setTimeout(() => { cart = []; renderCart(); }, 800);
  });
})();

// ── AVAILABILITY CHECKER ──────────────────────────────
(function initAvailability() {
  // Set min date to today
  $$('#availDate, #resDate').forEach(el => el.setAttribute('min', today));

  $('checkAvailBtn').addEventListener('click', () => {
    const date   = $('availDate').value;
    const guests = $('availGuests').value;
    const result = $('availResult');

    if (!date || !guests) {
      result.textContent = 'Please select both date and guest count.';
      result.className = 'avail-result unavailable';
      return;
    }

    // Simulate: dates with many reservations are "full"
    const booked = RESERVATIONS.filter(r => r.date === date && r.status !== 'cancelled').length;
    const maxCovers = 8; // max reservations per night (demo)

    result.className = 'avail-result';
    if (booked >= maxCovers) {
      result.textContent = `⚠ ${formatDate(date)} is fully booked. You may join our waitlist.`;
      result.classList.add('unavailable');
    } else {
      const remaining = maxCovers - booked;
      result.textContent = `✓ ${remaining} table(s) available on ${formatDate(date)} for ${guests} guest(s).`;
      result.classList.add('available');
    }
  });
})();

// ── MULTI-STEP RESERVATION FORM ───────────────────────
(function initReservationForm() {
  let currentStep = 1;

  function goTo(step) {
    $$('.res-step-panel').forEach(p => p.classList.add('hidden'));
    $('resStep' + step).classList.remove('hidden');
    $$('.res-step').forEach((s, i) => {
      s.classList.remove('active', 'done');
      if (i + 1 < step) s.classList.add('done');
      if (i + 1 === step) s.classList.add('active');
    });
    currentStep = step;
  }

  function validateStep1() {
    let valid = true;
    const fields = [
      { id:'firstName', errId:'firstNameErr', msg:'Please enter your first name.' },
      { id:'lastName',  errId:'lastNameErr',  msg:'Please enter your last name.' },
      { id:'email',     errId:'emailErr',     msg:'Please enter a valid email.', pattern:/^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
      { id:'phone',     errId:'phoneErr',     msg:'Please enter a valid phone number.' },
    ];
    fields.forEach(f => {
      const el  = $(f.id);
      const err = $(f.errId);
      const val = el.value.trim();
      if (!val || (f.pattern && !f.pattern.test(val))) {
        err.textContent = f.msg; el.style.borderColor = '#e57373'; valid = false;
      } else {
        err.textContent = ''; el.style.borderColor = '';
      }
    });
    return valid;
  }

  function validateStep2() {
    let valid = true;
    [
      { id:'resDate', errId:'resDateErr', msg:'Please choose a date.' },
      { id:'resTime', errId:'resTimeErr', msg:'Please choose a time.' },
      { id:'guests',  errId:'guestsErr',  msg:'Please choose number of guests.' },
    ].forEach(f => {
      const el = $(f.id), err = $(f.errId);
      if (!el.value) { err.textContent = f.msg; el.style.borderColor = '#e57373'; valid = false; }
      else { err.textContent = ''; el.style.borderColor = ''; }
    });
    return valid;
  }

  function buildReview() {
    const addons = [...$$('[name="addon"]:checked')].map(c => c.value).join(', ') || '—';
    const dietary = [...$$('[name="dietary"]:checked')].map(c => c.value).join(', ') || 'None';
    const occasion = $('occasion').value || '—';
    const rows = [
      { label:'Name',     val: $('firstName').value + ' ' + $('lastName').value },
      { label:'Email',    val: $('email').value },
      { label:'Phone',    val: $('phone').value },
      { label:'Date',     val: formatDate($('resDate').value) },
      { label:'Time',     val: $('resTime').value },
      { label:'Guests',   val: $('guests').value },
      { label:'Occasion', val: occasion },
      { label:'Dietary',  val: dietary },
      { label:'Add-ons',  val: addons },
      { label:'Requests', val: $('requests').value || '—' },
    ];
    $('reviewBox').innerHTML = rows.map(r =>
      `<div class="review-row"><span class="review-label">${r.label}</span><span class="review-val">${r.val}</span></div>`
    ).join('');
  }

  $('step1Next').addEventListener('click', () => { if (validateStep1()) goTo(2); });
  $('step2Back').addEventListener('click', () => goTo(1));
  $('step2Next').addEventListener('click', () => { if (validateStep2()) { buildReview(); goTo(3); } });
  $('step3Back').addEventListener('click', () => goTo(2));

  // Submit
  $('reservationForm').addEventListener('submit', e => {
    e.preventDefault();

    const addons  = [...$$('[name="addon"]:checked')].map(c => c.value);
    const dietary = [...$$('[name="dietary"]:checked')].map(c => c.value);

    const newRes = {
      id:         genId(),
      firstName:  $('firstName').value,
      lastName:   $('lastName').value,
      email:      $('email').value,
      phone:      $('phone').value,
      date:       $('resDate').value,
      time:       $('resTime').value,
      guests:     $('guests').value,
      occasion:   $('occasion').value || '',
      dietary,
      addons,
      requests:   $('requests').value,
      status:     'confirmed',
      joinedAt:   now(),
    };

    RESERVATIONS.push(newRes);

    // Show success
    $('reservationForm').classList.add('hidden');
    const succ = $('formSuccess');
    succ.classList.remove('hidden');
    $('successRef').textContent = 'Reservation Reference: ' + newRes.id;
    showToast('Reservation confirmed! Reference: ' + newRes.id, 'success', '✦');
  });

  // Waitlist join
  $('joinWaitlistBtn') && $('joinWaitlistBtn').addEventListener('click', () => {
    showToast('You have been added to the waitlist. We will contact you shortly.', 'success', '⏳');
    $('waitlistPrompt').classList.add('hidden');
  });
})();

// ── TESTIMONIALS SLIDER ───────────────────────────────
(function initTestimonials() {
  const track = $('tTrack');
  const dots  = $$('.t-dot');
  let current = 0;
  const total = track.querySelectorAll('.t-slide').length;

  function goTo(i) {
    current = (i + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle('active', j === current));
  }

  $('tNext').addEventListener('click', () => goTo(current + 1));
  $('tPrev').addEventListener('click', () => goTo(current - 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // Auto-advance
  setInterval(() => goTo(current + 1), 6000);
})();

// ─────────────────────────────────────────────────────
// ══════════ OWNER LOGIN & ADMIN DASHBOARD ════════════
// ─────────────────────────────────────────────────────

// ── OWNER LOGIN ───────────────────────────────────────
(function initOwnerLogin() {
  const CREDENTIALS = { username:'owner', password:'aurum2025' };

  function openLogin() { $('loginOverlay').classList.remove('hidden'); }
  function closeLogin() { $('loginOverlay').classList.add('hidden'); }

  $('ownerLoginBtn').addEventListener('click', e => { e.preventDefault(); openLogin(); });
  $('mobileOwnerBtn') && $('mobileOwnerBtn').addEventListener('click', e => { e.preventDefault(); openLogin(); });
  $('loginClose').addEventListener('click', closeLogin);
  $('loginOverlay').addEventListener('click', e => { if (e.target === $('loginOverlay')) closeLogin(); });

  $('loginBtn').addEventListener('click', attemptLogin);
  [$('loginUser'), $('loginPass')].forEach(el =>
    el.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); })
  );

  function attemptLogin() {
    const u = $('loginUser').value.trim();
    const p = $('loginPass').value;
    const err = $('loginErr');

    if (u === CREDENTIALS.username && p === CREDENTIALS.password) {
      closeLogin();
      openDashboard();
    } else {
      err.textContent = 'Invalid credentials. Try: owner / aurum2025';
      $('loginPass').value = '';
      $('loginUser').style.borderColor = '#e57373';
      $('loginPass').style.borderColor = '#e57373';
    }
  }
})();

// ── ADMIN DASHBOARD ───────────────────────────────────
function openDashboard() {
  $('adminDashboard').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  initDashboard();
  showToast('Welcome back, Owner!', 'success', '👋');
}

$('adminLogout').addEventListener('click', () => {
  $('adminDashboard').classList.add('hidden');
  document.body.style.overflow = '';
});

// ── DASHBOARD TABS ────────────────────────────────────
$$('.admin-nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    $$('.admin-nav-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    const tab = item.dataset.tab;
    $$('.admin-tab-content').forEach(c => c.classList.remove('active'));
    $('tab-' + tab).classList.add('active');
    // Re-render tab-specific things
    if (tab === 'reservations') renderAllReservations();
    if (tab === 'tables')       renderFloorPlan();
    if (tab === 'waitlist')     renderWaitlist();
    if (tab === 'analytics')    renderAnalytics();
  });
});

// ── INIT DASHBOARD ────────────────────────────────────
function initDashboard() {
  // Greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  $('adminGreeting').textContent = `${greeting}, Owner`;
  $('adminDate').textContent = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  // Stats
  const todayRes = RESERVATIONS.filter(r => r.date === today && r.status !== 'cancelled');
  const todayCovers = todayRes.reduce((s, r) => s + (parseInt(r.guests) || 0), 0);
  animCount($('statToday'), todayCovers);
  $('statTodaySub').textContent = todayRes.length + ' reservation(s)';
  animCount($('statTotal'), RESERVATIONS.filter(r => r.status !== 'cancelled').length);
  animCount($('statWaitlist'), WAITLIST.length);
  const rev = todayCovers * 4200;
  $('statRevenue').textContent = '₹' + rev.toLocaleString('en-IN');

  renderHeatmap();
  renderRecentTable();
  renderAnalytics();
}

function animCount(el, target) {
  let c = 0;
  const step = Math.max(1, Math.floor(target / 50));
  const t = setInterval(() => {
    c = Math.min(c + step, target);
    el.textContent = c;
    if (c >= target) clearInterval(t);
  }, 20);
}

// ── HEATMAP ───────────────────────────────────────────
function renderHeatmap() {
  const container = $('tableHeatmap');
  container.innerHTML = '';
  // 20 tables
  const bookedTables = new Set(
    RESERVATIONS
      .filter(r => r.date === today && r.status !== 'cancelled')
      .map((_, i) => i + 1)
  );
  const vipTables = new Set([3, 7, 15]);

  for (let i = 1; i <= 20; i++) {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    let type = 'free';
    if (vipTables.has(i)) type = 'vip';
    else if (bookedTables.has(i)) type = 'booked';
    cell.classList.add(type);
    cell.innerHTML = `<strong>T${i}</strong><span>${type === 'booked' ? 'Booked' : type === 'vip' ? 'VIP' : 'Free'}</span>`;
    container.appendChild(cell);
  }
}

// ── RECENT TABLE ──────────────────────────────────────
function renderRecentTable() {
  const tbody = $('recentTableBody');
  const recent = [...RESERVATIONS].reverse().slice(0, 6);
  tbody.innerHTML = recent.map(r => `
    <tr>
      <td>${r.firstName} ${r.lastName}</td>
      <td>${formatDate(r.date)}</td>
      <td>${r.time}</td>
      <td>${r.guests}</td>
      <td>${r.occasion || '—'}</td>
      <td><span class="status-badge status-${r.status}">${r.status}</span></td>
      <td>
        ${r.status !== 'cancelled' ? `<button class="action-btn" onclick="changeStatus('${r.id}','cancelled')">Cancel</button>` : ''}
        ${r.status === 'pending' ? `<button class="action-btn" onclick="changeStatus('${r.id}','confirmed')">Confirm</button>` : ''}
      </td>
    </tr>
  `).join('');
}

// ── ALL RESERVATIONS ──────────────────────────────────
function renderAllReservations(filter = '') {
  const tbody     = $('allResTableBody');
  const statusF   = $('filterStatus') ? $('filterStatus').value : 'all';
  let list = [...RESERVATIONS].reverse();

  if (filter) {
    const q = filter.toLowerCase();
    list = list.filter(r =>
      (r.firstName + ' ' + r.lastName).toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
    );
  }
  if (statusF !== 'all') {
    list = list.filter(r => r.status === statusF);
  }

  tbody.innerHTML = list.map(r => `
    <tr>
      <td>${r.firstName} ${r.lastName}</td>
      <td style="font-size:.72rem;color:var(--muted)">${r.email}<br>${r.phone}</td>
      <td>${formatDate(r.date)}</td>
      <td>${r.time}</td>
      <td>${r.guests}</td>
      <td>${r.occasion || '—'}</td>
      <td style="font-size:.72rem;color:var(--muted);max-width:140px;">${r.requests || '—'}</td>
      <td><span class="status-badge status-${r.status}">${r.status}</span></td>
      <td>
        ${r.status === 'pending'   ? `<button class="action-btn" onclick="changeStatus('${r.id}','confirmed')">Confirm</button>` : ''}
        ${r.status !== 'cancelled' ? `<button class="action-btn danger" onclick="changeStatus('${r.id}','cancelled')">Cancel</button>` : ''}
      </td>
    </tr>
  `).join('') || '<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:2rem;">No reservations found.</td></tr>';
}

// Search & filter
$('searchRes') && $('searchRes').addEventListener('input', e => renderAllReservations(e.target.value));
$('filterStatus') && $('filterStatus').addEventListener('change', () => renderAllReservations($('searchRes').value));

// ── CHANGE STATUS ─────────────────────────────────────
window.changeStatus = function(id, newStatus) {
  const res = RESERVATIONS.find(r => r.id === id);
  if (!res) return;
  res.status = newStatus;
  renderRecentTable();
  renderAllReservations($('searchRes') ? $('searchRes').value : '');
  renderHeatmap();
  initDashboard();
  const label = newStatus === 'confirmed' ? 'confirmed' : 'cancelled';
  showToast(`Reservation ${id} ${label}.`, 'success', newStatus === 'confirmed' ? '✓' : '✗');
};

// ── FLOOR PLAN ────────────────────────────────────────
function renderFloorPlan() {
  const fp = $('floorPlan');
  fp.innerHTML = '';
  const layout = [
    { num:1, type:'round', status:'available', seats:2 },
    { num:2, type:'round', status:'occupied',  seats:2 },
    { num:3, type:'round', status:'vip',       seats:4 },
    { num:4, type:'',      status:'available', seats:4 },
    { num:5, type:'',      status:'occupied',  seats:4 },
    { num:6, type:'',      status:'occupied',  seats:6 },
    { num:7, type:'round', status:'vip',       seats:2 },
    { num:8, type:'',      status:'available', seats:4 },
    { num:9, type:'',      status:'available', seats:6 },
    { num:10,type:'round', status:'occupied',  seats:2 },
    { num:11,type:'',      status:'available', seats:4 },
    { num:12,type:'',      status:'occupied',  seats:8 },
    { num:13,type:'round', status:'available', seats:2 },
    { num:14,type:'',      status:'available', seats:4 },
    { num:15,type:'round', status:'vip',       seats:6 },
    { num:16,type:'',      status:'occupied',  seats:4 },
    { num:17,type:'',      status:'available', seats:4 },
    { num:18,type:'round', status:'available', seats:2 },
  ];

  layout.forEach(t => {
    const el = document.createElement('div');
    el.className = `floor-table ${t.type} ${t.status}`;
    el.innerHTML = `<div class="floor-table-num">T${t.num}</div><div class="floor-table-info">${t.seats} seats</div><div class="floor-table-info">${t.status}</div>`;
    el.addEventListener('click', () => {
      const next = { available:'occupied', occupied:'available', vip:'available' }[t.status];
      t.status = next;
      el.className = `floor-table ${t.type} ${next}`;
      el.querySelector('.floor-table-info:last-child').textContent = next;
      showToast(`Table ${t.num} marked as ${next}`, 'success', '🪑');
    });
    fp.appendChild(el);
  });

  // Legend
  const leg = document.createElement('div');
  leg.style.cssText = 'width:100%;font-family:var(--font-ui);font-size:.72rem;color:var(--muted);margin-top:1rem;';
  leg.textContent = '💡 Click any table to toggle its status.';
  fp.appendChild(leg);
}

// ── WAITLIST ──────────────────────────────────────────
function renderWaitlist() {
  const tbody = $('waitlistTableBody');
  const empty = $('waitlistEmpty');

  if (WAITLIST.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  tbody.innerHTML = WAITLIST.map(w => `
    <tr>
      <td>${w.firstName} ${w.lastName}</td>
      <td style="font-size:.72rem;color:var(--muted)">${w.email}<br>${w.phone}</td>
      <td>${formatDate(w.date)}</td>
      <td>${w.guests}</td>
      <td style="font-size:.72rem;color:var(--muted)">${w.joinedAt}</td>
      <td>
        <button class="action-btn" onclick="promoteWaitlist('${w.id}')">Promote</button>
        <button class="action-btn danger" onclick="removeWaitlist('${w.id}')">Remove</button>
      </td>
    </tr>
  `).join('');
}

window.promoteWaitlist = function(id) {
  const idx = WAITLIST.findIndex(w => w.id === id);
  if (idx < 0) return;
  const w = WAITLIST[idx];
  WAITLIST.splice(idx, 1);
  RESERVATIONS.push({
    id: genId(), firstName: w.firstName, lastName: w.lastName,
    email: w.email, phone: w.phone, date: w.date, time: '19:00',
    guests: w.guests, occasion:'', dietary:[], addons:[], requests:'Promoted from waitlist.',
    status:'confirmed', joinedAt: now()
  });
  renderWaitlist();
  showToast(`${w.firstName} ${w.lastName} promoted from waitlist!`, 'success', '✦');
};

window.removeWaitlist = function(id) {
  WAITLIST = WAITLIST.filter(w => w.id !== id);
  renderWaitlist();
  showToast('Guest removed from waitlist.', 'success', '✗');
};

// ── ANALYTICS ─────────────────────────────────────────
function renderAnalytics() {
  // Bar chart — time slot popularity
  const bc = $('barChart');
  if (!bc) return;
  const slots = [
    { label:'6 PM',  val:32 },
    { label:'6:30',  val:48 },
    { label:'7 PM',  val:78 },
    { label:'7:30',  val:92 },
    { label:'8 PM',  val:100 },
    { label:'8:30',  val:87 },
    { label:'9 PM',  val:65 },
    { label:'9:30',  val:41 },
  ];
  bc.innerHTML = slots.map(s => `
    <div class="bar-col">
      <div class="bar-val">${s.val}%</div>
      <div class="bar" style="height:${s.val * 1.1}px;"></div>
      <div class="bar-label">${s.label}</div>
    </div>
  `).join('');

  // Occasion breakdown
  const ob = $('occasionBars');
  if (!ob) return;
  const occasions = [
    { name:'Anniversary',   pct:28 },
    { name:'Birthday',      pct:22 },
    { name:'Business',      pct:18 },
    { name:'Proposal',      pct:12 },
    { name:'Family',        pct:11 },
    { name:'Other',         pct:9  },
  ];
  ob.innerHTML = occasions.map(o => `
    <div class="occ-row">
      <span class="occ-name">${o.name}</span>
      <div class="occ-track"><div class="occ-fill" style="width:${o.pct}%"></div></div>
      <span class="occ-pct">${o.pct}%</span>
    </div>
  `).join('');
}

// ── CSV EXPORT ────────────────────────────────────────
$('exportBtn').addEventListener('click', () => {
  const headers = ['ID','First Name','Last Name','Email','Phone','Date','Time','Guests','Occasion','Dietary','Add-ons','Requests','Status','Booked At'];
  const rows = RESERVATIONS.map(r => [
    r.id, r.firstName, r.lastName, r.email, r.phone,
    r.date, r.time, r.guests, r.occasion,
    r.dietary.join('; '), r.addons.join('; '),
    (r.requests || '').replace(/,/g, ';'), r.status, r.joinedAt
  ].map(v => `"${v}"`).join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type:'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `aurum-reservations-${today}.csv`;
  a.click();
  showToast('Reservation data exported as CSV.', 'success', '📊');
});

// ── OWNER KEYBOARD SHORTCUT ───────────────────────────
// Press Ctrl+Shift+A to open admin login quickly
document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.shiftKey && e.key === 'A') {
    e.preventDefault();
    $('loginOverlay').classList.toggle('hidden');
  }
});

// ── SMOOTH SCROLL FOR ANCHORS ─────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior:'smooth', block:'start' });
    }
  });
});

// ── SET DATE MIN ON FORM ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const dateInputs = $$('input[type="date"]');
  dateInputs.forEach(el => { if (!el.getAttribute('min')) el.setAttribute('min', today); });
});

// ── AVAILABILITY STRIP LIVE UPDATES ──────────────────
(function liveAvailability() {
  const todayCount = RESERVATIONS.filter(r => r.date === today && r.status !== 'cancelled').length;
  const el = $('availTonight');
  if (el) {
    const free = Math.max(0, 20 - todayCount);
    if (free > 5)      el.textContent = `${free} tables available tonight`;
    else if (free > 0) el.textContent = `Only ${free} tables left tonight!`;
    else               el.textContent = `Tonight fully booked`;
  }
})();

console.log('%cAURUM RESTAURANT SYSTEM', 'color:#c9a84c;font-size:1.4rem;font-weight:700;letter-spacing:.2em;');
console.log('%cOwner dashboard: Ctrl+Shift+A — or click "Owner Login" in nav', 'color:#7a7260;font-size:.85rem;');
