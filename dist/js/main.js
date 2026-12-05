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

  // Light inside each project card follows the cursor.
  document.querySelectorAll('.glow').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

  // "I build ___." rotates through what I work on.
  const rot = document.getElementById('rot');
  if (rot) {
    const words = ['coding agents', 'MCP servers', 'RAG systems', 'multi-agent tools'];
    rot.setAttribute('aria-label', words.join(', '));
    let i = 0;
    const word = rot.querySelector('.rot-word');
    word.setAttribute('aria-hidden', 'true');
    // Reserve the width of the longest word so the line never jumps.
    const sizer = document.createElement('span');
    sizer.className = 'rot-word';
    sizer.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    rot.append(sizer);
    let widths = [];
    const measure = () => { widths = words.map(w => { sizer.textContent = w; return Math.ceil(sizer.getBoundingClientRect().width); }); fit(); };
    const fit = () => { if (widths[i]) rot.style.width = widths[i] + 'px'; };
    rot.style.transition = reduce ? 'none' : 'width .45s cubic-bezier(.2,.7,.2,1)';
    measure();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
    addEventListener('resize', measure);
    if (!reduce) setInterval(() => {
      word.classList.add('out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        word.textContent = words[i];
        fit();
        word.classList.remove('out');
        word.classList.add('in-start');
        word.offsetWidth; // restart the transition
        word.classList.remove('in-start');
      }, 450);
    }, 2600);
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
