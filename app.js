// ═══════════════════════════════════════════════════════════════
// BESTLINK — APP LOGIC
// ═══════════════════════════════════════════════════════════════

// ── 1. Render Service Cards ──
function renderGigs() {
  const grid = document.getElementById('gig-grid');
  if (!grid) return;
  grid.innerHTML = SERVICES.map(s => `
    <a href="${buildFiverrUrl(s.fiverr)}" target="_blank" rel="noopener sponsored"
       class="glass rounded-2xl p-6 block group">
      <div class="flex items-start justify-between mb-4">
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br ${s.grad} flex items-center justify-center text-3xl">${s.emoji}</div>
        <div class="flex items-center gap-1 text-amber-400 text-sm"><span>★</span><span class="font-bold">${s.rating}</span></div>
      </div>
      <span class="text-xs text-gray-500 uppercase tracking-wider">${s.cat}</span>
      <h3 class="text-lg font-bold mt-1 mb-2">${s.title}</h3>
      <p class="text-gray-400 text-sm mb-4 leading-relaxed">${s.desc}</p>
      <div class="flex items-center justify-between pt-4 border-t border-white/5">
        <div><span class="text-bl-green font-bold text-lg">${s.price}</span><span class="text-gray-500 text-xs ml-2">· ${s.delivery}</span></div>
        <span class="text-bl-green text-sm font-semibold group-hover:translate-x-1 transition-transform">Browse →</span>
      </div>
    </a>
  `).join('');
}

// ── 2. Render Category Grid ──
function renderCats() {
  const grid = document.getElementById('cat-grid');
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map(c => `
    <a href="${buildGoLink(c.slug)}" class="glass rounded-2xl p-6 text-center group block">
      <div class="text-4xl mb-3 group-hover:scale-110 transition-transform">${c.emoji}</div>
      <h3 class="font-bold text-sm">${c.name}</h3>
      <p class="text-gray-500 text-xs mt-1">/go/${c.slug}</p>
    </a>
  `).join('');
}

// ── 3. Render Footer Links ──
function renderFooter() {
  const fs = document.getElementById('footer-services');
  if (fs) {
    fs.innerHTML = SERVICES.slice(0,5).map(s =>
      `<li><a href="${buildFiverrUrl(s.fiverr)}" target="_blank" rel="noopener sponsored" class="hover:text-white">${s.title}</a></li>`
    ).join('');
  }
  const fc = document.getElementById('footer-cats');
  if (fc) {
    fc.innerHTML = CATEGORIES.slice(0,5).map(c =>
      `<li><a href="${buildGoLink(c.slug)}" class="hover:text-white">${c.name}</a></li>`
    ).join('');
  }
}

// ── 4. Render FAQ ──
function renderFAQ() {
  const container = document.getElementById('faq-list');
  if (!container) return;
  container.innerHTML = FAQS.map((f,i) => `
    <div class="glass rounded-2xl overflow-hidden reveal">
      <button class="faq-btn w-full flex items-center justify-between p-6 text-left" data-i="${i}">
        <span class="font-semibold">${f.q}</span>
        <span class="faq-icon text-bl-indigo text-xl transition-transform">+</span>
      </button>
      <div class="faq-answer hidden px-6 pb-6 text-gray-400 text-sm leading-relaxed">${f.a}</div>
    </div>
  `).join('');
  document.querySelectorAll('.faq-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ans = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      ans.classList.toggle('hidden');
      icon.textContent = ans.classList.contains('hidden') ? '+' : '−';
    });
  });
}

// ── 5. Scroll Reveal ──
function initReveal() {
  const obs = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ── 6. Nav Scroll Effect ──
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('bg-bl-bg/80','backdrop-blur-lg','border-b','border-white/5');
    } else {
      nav.classList.remove('bg-bl-bg/80','backdrop-blur-lg','border-b','border-white/5');
    }
  });
}

// ── 7. Mobile Menu ──
function initMobile() {
  const toggle = document.getElementById('m-toggle');
  const menu = document.getElementById('m-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    menu.classList.toggle('hidden');
    menu.classList.toggle('flex');
  });
}

// ── 8. Init ──
document.addEventListener('DOMContentLoaded', () => {
  renderGigs();
  renderCats();
  renderFooter();
  renderFAQ();
  initReveal();
  initNav();
  initMobile();
});
