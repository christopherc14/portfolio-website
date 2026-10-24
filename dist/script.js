document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('christopherc142003@gmail.com');status.textContent='Email copied.';}catch{status.textContent='Select and copy: christopherc142003@gmail.com';}setTimeout(()=>{status.textContent='';},6000);});

// Add each live HTTPS demo URL here when the project is ready.
const PROJECT_DEMOS = {
  'nimbus': null,
  'ai-search': null,
  'math-tutor': null,
};

// Keep the section navigation oriented as visitors move through the page.
if ('IntersectionObserver' in window) {
  const navigationLinks = [...document.querySelectorAll('nav a[href^="#"]')];
  const sectionObserver = new IntersectionObserver((entries) => {
    const current = entries.find(entry => entry.isIntersecting);
    if (!current) return;
    navigationLinks.forEach(link => {
      if (link.hash === `#${current.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
  navigationLinks.forEach(link => {
    const section = document.querySelector(link.hash);
    if (section) sectionObserver.observe(section);
  });
}
document.querySelectorAll('[data-demo]').forEach((slot) => {
  const demoUrl = PROJECT_DEMOS[slot.dataset.demo];
  if (!demoUrl) return;
  try {
    const url = new URL(demoUrl);
    if (url.protocol !== 'https:') return;
    const link = document.createElement('a');
    link.className = 'live-demo-link';
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', 'Open live application (opens in a new tab)');
    link.textContent = 'Open live app ↗';
    slot.replaceWith(link);
  } catch { /* Omit the live link until a valid URL is supplied. */ }
});
