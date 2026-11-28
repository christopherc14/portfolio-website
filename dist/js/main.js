// Page behaviour: cursor spotlight, active section in the nav, fade-ins, copy email, demo links.

// Add each live HTTPS demo URL here when a project goes public.
const PROJECT_DEMOS = {
  'nimbus': null,
  'ai-search': null,
  'math-tutor': null,
};

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Soft light that follows the cursor (mouse and trackpad only).
  const spot = document.querySelector('.spotlight');
  if (spot && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    let raf = 0, x = 0, y = 0;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; spot.style.setProperty('--x', x + 'px'); spot.style.setProperty('--y', y + 'px'); spot.classList.add('on'); });
    }, { passive: true });
    document.addEventListener('pointerleave', () => spot.classList.remove('on'));
  }

  const blocks = [...document.querySelectorAll('.block')];

  if ('IntersectionObserver' in window) {
    // Highlight the section currently being read.
    const links = [...document.querySelectorAll('.toc a')];
    const setActive = id => links.forEach(a => a.classList.toggle('active', a.hash === '#' + id));
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    blocks.forEach(b => b.id && navIO.observe(b));
    setActive('about');

    // Fade each section in as it arrives.
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    blocks.forEach(b => revealIO.observe(b));
  } else {
    blocks.forEach(b => b.classList.add('in'));
  }

  // Copy email.
  const copy = document.getElementById('copy-email');
  const status = document.getElementById('copy-status');
  copy?.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try { await navigator.clipboard.writeText(email); status.textContent = 'Copied'; }
    catch { status.textContent = email; }
    clearTimeout(copy._t);
    copy._t = setTimeout(() => { status.textContent = ''; }, 3000);
  });

  // Live demo links, once a project has a public URL.
  document.querySelectorAll('[data-demo]').forEach(slot => {
    const url = PROJECT_DEMOS[slot.dataset.demo];
    if (!url) return;
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:') return;
      const a = document.createElement('a');
      a.className = 'live-demo-link';
      a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Open the live app ↗';
      slot.replaceWith(a);
    } catch {}
  });
})();
