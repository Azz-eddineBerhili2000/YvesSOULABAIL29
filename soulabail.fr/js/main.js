/* Yves Soulabail — site interactions */

(function () {
  'use strict';

  // 1. Topbar scroll state
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    const onScroll = () => {
      if (window.scrollY > 12) topbar.classList.add('is-scrolled');
      else topbar.classList.remove('is-scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile nav toggle
  const navToggle = document.querySelector('.nav__toggle');
  const nav = document.querySelector('.nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('is-open');
      nav.classList.toggle('is-open');
    });
    nav.querySelectorAll('.nav__link').forEach(l => {
      l.addEventListener('click', () => {
        navToggle.classList.remove('is-open');
        nav.classList.remove('is-open');
      });
    });
  }

  // 3. Reveal-on-scroll
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
  }

  // 4. Articles filter + search (only runs on articles page)
  const filterBar = document.querySelector('[data-filters]');
  const searchInput = document.querySelector('[data-search]');
  const articleItems = document.querySelectorAll('[data-article]');

  if (filterBar && articleItems.length) {
    let activeCat = 'all';
    let query = '';
    const apply = () => {
      articleItems.forEach(card => {
        const cat = card.dataset.category || '';
        const txt = (card.textContent || '').toLowerCase();
        const matchCat = activeCat === 'all' || cat === activeCat;
        const matchQ = query === '' || txt.includes(query);
        card.style.display = (matchCat && matchQ) ? '' : 'none';
      });
      const empty = document.querySelector('[data-empty]');
      if (empty) {
        const visible = Array.from(articleItems).some(a => a.style.display !== 'none');
        empty.style.display = visible ? 'none' : 'block';
      }
    };
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter');
      if (!btn) return;
      filterBar.querySelectorAll('.filter').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCat = btn.dataset.cat || 'all';
      apply();
    });
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value.toLowerCase().trim();
        apply();
      });
    }
  }

  // 5. Smooth-scroll for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 6. Year stamp
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // 6b. Animated number counters
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const duration = parseInt(el.dataset.duration || '1400', 10);
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        // ease-out-quart
        const eased = 1 - Math.pow(1 - t, 4);
        const v = target * eased;
        el.textContent = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('fr-FR');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const co = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { animate(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(el => co.observe(el));
  }

  // 6c. Magnetic hover for CTAs
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width/2;
      const y = e.clientY - r.top - r.height/2;
      el.style.transform = `translate(${x*0.12}px, ${y*0.12}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // 7. Contact form (mailto fallback — no backend)
  const form = document.querySelector('[data-contact]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const subject = encodeURIComponent('[soulabail.fr] ' + (data.get('sujet') || 'Prise de contact'));
      const body = encodeURIComponent(
        `Nom : ${data.get('nom') || ''}\n` +
        `Société : ${data.get('societe') || ''}\n` +
        `Email : ${data.get('email') || ''}\n` +
        `Téléphone : ${data.get('telephone') || ''}\n\n` +
        `${data.get('message') || ''}`
      );
      window.location.href = `mailto:soulabail@orange.fr?subject=${subject}&body=${body}`;
      const note = form.querySelector('[data-form-note]');
      if (note) note.textContent = 'Votre client mail va s’ouvrir avec le message pré-rempli.';
    });
  }
})();
