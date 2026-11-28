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

  // Hero agent window: play the run step by step, loop while it's on screen.
  const agent = document.getElementById('agent');
  if (agent && !reduce && 'IntersectionObserver' in window) {
    const steps = [...agent.querySelectorAll('.agent-steps li')];
    const reply = agent.querySelector('.msg.bot');
    let timers = [], visible = false, running = false;
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const reset = () => { timers.forEach(clearTimeout); timers = []; steps.forEach(s => s.classList.remove('show', 'done')); reply.classList.remove('show'); };
    const run = () => {
      reset(); running = true;
      let t = 500;
      steps.forEach(s => { at(t, () => s.classList.add('show')); t += 900; at(t, () => s.classList.add('done')); t += 150; });
      at(t + 200, () => reply.classList.add('show'));
      at(t + 6000, () => { running = false; if (visible) run(); });
    };
    agent.classList.add('play');
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !running) run();
    }, { threshold: 0.3 }).observe(agent);
  }

  // Count the highlight numbers up once.
  const nums = document.querySelectorAll('[data-count]');
  if (nums.length && !reduce && 'IntersectionObserver' in window) {
    const fmt = new Intl.NumberFormat('en-US');
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt.format(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    nums.forEach(n => io.observe(n));
  }

  // About statement lights up word by word as it scrolls through the screen.
  const statement = document.getElementById('statement');
  if (statement && !reduce) {
    const words = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', statement.textContent.trim());
    statement.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    const spans = [...statement.querySelectorAll('.w')];
    let queued = false;
    const light = () => {
      queued = false;
      const r = statement.getBoundingClientRect();
      const start = innerHeight * 0.85, end = innerHeight * 0.35;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.5)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle('lit', i < n));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
    addEventListener('resize', light);
    light();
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
