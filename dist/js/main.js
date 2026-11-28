// Page behaviour: theme, Bengaluru clock, copy email, section nav, reveals, scroll progress.

// Add each live HTTPS demo URL here when a project goes public.
const PROJECT_DEMOS = {
  'nimbus': null,
  'ai-search': null,
  'math-tutor': null,
};

(() => {
  const html = document.documentElement;

  // Theme toggle. The stored choice is applied before first paint in <head>.
  const themeBtn = document.getElementById('theme');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const current = () => html.dataset.theme || (dark.matches ? 'dark' : 'light');
  const label = () => { themeBtn.querySelector('.theme-label').textContent = current() === 'dark' ? 'light' : 'dark'; };
  themeBtn.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    label();
  });
  dark.addEventListener('change', label);
  label();

  // Local time in Bengaluru.
  const clock = document.getElementById('clock');
  const clockFoot = document.getElementById('clock-foot');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const tick = () => {
    const t = fmt.format(new Date());
    if (clock) clock.textContent = t;
    if (clockFoot) clockFoot.textContent = `${t} IST`;
  };
  tick();
  setInterval(tick, 15000);

  // Copy email.
  const copy = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  copy?.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try { await navigator.clipboard.writeText(email); copyStatus.textContent = 'Copied.'; }
    catch { copyStatus.textContent = email; }
    clearTimeout(copy._t);
    copy._t = setTimeout(() => { copyStatus.textContent = ''; }, 4000);
  });

  // Header border, scroll progress.
  const head = document.querySelector('.site-head');
  const bar = document.querySelector('.progress span');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = html.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    head.classList.toggle('scrolled', scrollY > 8);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    // Mark the section in view in the nav.
    const links = [...document.querySelectorAll('.site-head nav a[href^="#"]')];
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.hash === `#${e.target.id}` ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(a => { const s = document.querySelector(a.hash); if (s) navIO.observe(s); });

    // Reveal on scroll.
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('[data-reveal]').forEach(n => revealIO.observe(n));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(n => n.classList.add('in'));
  }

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
      a.textContent = 'Open live app ↗';
      slot.replaceWith(a);
    } catch {}
  });

  console.log('%cchristopher-c.me', 'font: 600 14px monospace', '\nHand-built static site. No framework, no trackers. Source: github.com/christopherc14');
})();
