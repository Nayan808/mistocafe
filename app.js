/* ============================================================
   MISTOCAFE — app.js
   Handles: nav scroll, mobile menu, menu tabs, scroll reveal,
            reservation modal, form submission, active nav sync
   ============================================================ */

(function () {
  'use strict';

  /* ---- Cached DOM --------------------------------------------- */
  const navbar       = document.getElementById('navbar');
  const hamburger    = document.getElementById('hamburger');
  const navLinks     = document.getElementById('navLinks');
  const allNavLinks  = document.querySelectorAll('.nav-link');
  const menuTabs     = document.querySelectorAll('.menu-tab');
  const menuPanels   = document.querySelectorAll('.menu-panel');
  const modal        = document.getElementById('reservationModal');
  const modalClose   = document.getElementById('modalClose');
  const reserveBtn   = document.getElementById('reserveBtn');
  const reserveBtn2  = document.getElementById('reserveBtn2');
  const resForm      = document.getElementById('reservationForm');
  const sections     = document.querySelectorAll('section[id]');

  /* ---- Utility ------------------------------------------------- */
  function debounce(fn, delay) {
    let t;
    return function (...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), delay); };
  }

  /* ============================================================
     NAVBAR — scroll behaviour
     ============================================================ */
  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    highlightActiveNav();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ============================================================
     MOBILE HAMBURGER
     ============================================================ */
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    hamburger.classList.toggle('open', isOpen);
  });

  // Close mobile menu when a link is clicked
  navLinks.addEventListener('click', (e) => {
    if (e.target.matches('.nav-link')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    }
  });

  /* ============================================================
     ACTIVE NAV LINK based on scroll position
     ============================================================ */
  function highlightActiveNav() {
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    allNavLinks.forEach((link) => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}` || (current === 'about-brief' && href === '#home')) {
        link.classList.add('active');
      }
    });
  }

  /* ============================================================
     MENU TABS
     ============================================================ */
  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Deactivate all
      menuTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      menuPanels.forEach((p) => p.classList.remove('active'));

      // Activate clicked
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const panel = document.getElementById(`panel-${target}`);
      if (panel) panel.classList.add('active');
    });
  });

  /* ============================================================
     RESERVATION MODAL
     ============================================================ */
  function openModal(e) {
    e && e.preventDefault();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('res-date').setAttribute('min', today);
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (reserveBtn)  reserveBtn.addEventListener('click', openModal);
  if (reserveBtn2) reserveBtn2.addEventListener('click', openModal);
  if (modalClose)  modalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });

  /* ---- Form submission ---------------------------------------- */
  resForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simple validation
    const required = resForm.querySelectorAll('[required]');
    let valid = true;
    required.forEach((field) => {
      field.style.borderColor = '';
      if (!field.value.trim()) {
        field.style.borderColor = '#a61a0e';
        valid = false;
      }
    });

    if (!valid) {
      const firstErr = resForm.querySelector('[required]:not([value])');
      if (firstErr) firstErr.focus();
      return;
    }

    // Simulate success
    const submitBtn = resForm.querySelector('[type="submit"]');
    submitBtn.textContent = '✓ Request Sent!';
    submitBtn.style.background = '#4a8c7e';
    submitBtn.disabled = true;

    setTimeout(() => {
      closeModal();
      resForm.reset();
      submitBtn.textContent = 'Request Reservation';
      submitBtn.style.background = '';
      submitBtn.disabled = false;
    }, 2500);
  });

  /* ============================================================
     SCROLL REVEAL
     ============================================================ */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  // Add reveal class to all major content blocks
  const revealTargets = document.querySelectorAll(
    '.intro-inner, .dual-card, .menu-card, .taproom-inner, .patio-inner, ' +
    '.about-content, .visit-card, .dual-concept'
  );

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger dual cards
    if (el.classList.contains('dual-card')) {
      el.style.transitionDelay = `${i % 2 === 0 ? 0 : 0.2}s`;
    }
    if (el.classList.contains('visit-card')) {
      el.style.transitionDelay = `${(i % 3) * 0.1}s`;
    }
    revealObserver.observe(el);
  });

  /* ============================================================
     SMOOTH NAV CLICK
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 16;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     HERO PARALLAX — subtle
     ============================================================ */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    window.addEventListener(
      'scroll',
      debounce(() => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          heroBg.style.transform = `scale(1.05) translateY(${scrollY * 0.15}px)`;
        }
      }, 5),
      { passive: true }
    );
  }

  /* ============================================================
     HAMBURGER ICON ANIMATION
     ============================================================ */
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .nav-hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .nav-hamburger.open span:nth-child(2) { opacity: 0; transform: scaleX(0); }
    .nav-hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
    .nav-hamburger span { transition: transform 0.3s ease, opacity 0.3s ease; transform-origin: center; }
  `;
  document.head.appendChild(styleEl);

})();
