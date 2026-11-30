/**
 * main.js — Interactividad general
 * Cafetería Villa Café
 */

/* ========================================
   TOAST NOTIFICATION
   ======================================== */
function showToast(msg, duration = 2800) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}
window.showToast = showToast; // exponer globalmente

/* ========================================
   NAVBAR — Scroll + Hamburger
   ======================================== */
(function initNavbar() {
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const navMenu     = document.getElementById('navMenu');
  const navLinks    = document.querySelectorAll('.navbar__link');

  if (!navbar) return;

  /* Sombra al hacer scroll */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
    updateActiveLink();
    toggleBackToTop();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Hamburger */
  hamburger?.addEventListener('click', () => {
    const open = navMenu?.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(open));
    // Animar líneas
    const spans = hamburger.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  /* Cerrar menú al hacer clic en enlace */
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu?.classList.remove('open');
      const spans = hamburger?.querySelectorAll('span') || [];
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  /* Active link según sección visible */
  const sections = document.querySelectorAll('section[id]');
  function updateActiveLink() {
    const scrollMid = window.scrollY + window.innerHeight / 2;
    sections.forEach(sec => {
      const link = document.querySelector(`.navbar__link[href="#${sec.id}"]`);
      if (!link) return;
      const inView = sec.offsetTop <= scrollMid && sec.offsetTop + sec.offsetHeight > scrollMid;
      link.classList.toggle('active', inView);
    });
  }
})();

/* ========================================
   BACK TO TOP
   ======================================== */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

function toggleBackToTop() {
  const btn = document.getElementById('backToTop');
  if (btn) btn.classList.toggle('visible', window.scrollY > 400);
}

/* ========================================
   SCROLL REVEAL
   ======================================== */
(function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ========================================
   FILTROS DEL CATÁLOGO
   ======================================== */
(function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards      = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;

      cards.forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.style.display = match ? '' : 'none';
      });
    });
  });
})();

/* ========================================
   GALERÍA LIGHTBOX
   ======================================== */
(function initLightbox() {
  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lightboxImg');
  const lbClose   = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.gallery__item');

  if (!lightbox || !lbImg) return;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gallery__img');
      if (!img) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  lbClose?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
})();

/* ========================================
   FORMULARIO DE CONTACTO
   ======================================== */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = form.querySelector('[name="nombre"]')?.value.trim();
    const message = form.querySelector('[name="mensaje"]')?.value.trim();
    const phone   = form.querySelector('[name="telefono"]')?.value.trim();

    if (!name || !message) {
      showToast('⚠️ Por favor completa los campos requeridos');
      return;
    }

    const WA_NUMBER = '573118362926';
    let text = `¡Hola! Soy *${name}*`;
    if (phone) text += ` (📞 ${phone})`;
    text += `.\n\n${message}`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/${WA_NUMBER}?text=${encoded}`, '_blank');

    form.reset();
    showToast('✅ ¡Mensaje enviado por WhatsApp!');
  });
})();

/* ========================================
   SMOOTH SCROLL para anclas internas
   ======================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')) || 70;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});
