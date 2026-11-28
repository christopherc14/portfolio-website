// Page behaviour: nav border, reveals, agent-step highlight, copy email, demo links.

// Add each live HTTPS demo URL here when a project goes public.
const PROJECT_DEMOS = {
  'nimbus': null,
  'ai-search': null,
  'math-tutor': null,
};

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hairline under the nav once the page scrolls.
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Fade sections in as they arrive.
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(n => io.observe(n));
  } else {
    reveals.forEach(n => n.classList.add('in'));
  }

  // Walk through the four agent steps while they are on screen.
  const steps = [...document.querySelectorAll('.steps li')];
  if (steps.length && !reduce && 'IntersectionObserver' in window) {
    let i = 0, timer = 0;
    const show = () => { steps.forEach((s, j) => s.classList.toggle('on', j === i)); i = (i + 1) % steps.length; };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) { show(); timer = setInterval(show, 1600); }
    }, { threshold: 0.4 }).observe(document.getElementById('loop'));
  }

  // Copy email.
  const copy = document.getElementById('copy-email');
  const status = document.getElementById('copy-status');
  copy?.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try { await navigator.clipboard.writeText(email); status.textContent = 'Email copied.'; }
    catch { status.textContent = email; }
    clearTimeout(copy._t);
    copy._t = setTimeout(() => { status.textContent = ''; }, 4000);
  });

  // Live demo links, once a project has a public URL.
  document.querySelectorAll('[data-demo]').forEach(slot => {
    const url = PROJECT_DEMOS[slot.dataset.demo];
    if (!url) return;
    try {
      const u = new URL(url);
      if (u.protocol !== 'https:') return;
      const a = document.createElement('a');
      a.className = 'more live-demo-link';
      a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Open the live app';
      slot.replaceWith(a);
    } catch {}
  });
})();
