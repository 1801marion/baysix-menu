(() => {
  const toggle = document.querySelector('.nav__toggle');
  const overlay = document.getElementById('menu-overlay');
  const closeBtn = overlay.querySelector('.menu-overlay__close');
  let lastFocus = null;

  function openMenu() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    // next frame so the opacity transition runs
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    document.body.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeMenu({ restoreFocus = true } = {}) {
    overlay.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!overlay.classList.contains('is-open')) overlay.hidden = true; }, 250);
    if (restoreFocus && lastFocus) lastFocus.focus();
  }

  toggle.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', () => closeMenu());

  // Close first (unlocking page scroll), then jump to the chosen section.
  overlay.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      closeMenu({ restoreFocus: false });
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {
      // keep focus inside the overlay
      const focusables = overlay.querySelectorAll('a, button');
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Leaving mobile width with the menu open: close it.
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
    if (e.matches && overlay.classList.contains('is-open')) closeMenu({ restoreFocus: false });
  });

  // Highlight the section currently in view.
  const links = [...document.querySelectorAll('.nav__links a, .menu-overlay__list a')];
  const sections = [...new Set(links.map((a) => a.getAttribute('href')))]
    .map((h) => document.querySelector(h))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  const onScroll = () => {
    const navH = document.querySelector('.nav').offsetHeight;
    const y = navH + window.innerHeight * 0.25;
    let current = null;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= y) current = s.id;
    }
    if (current) setActive(current);
    else links.forEach((a) => a.removeAttribute('aria-current'));
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();
})();
