const lines=document.querySelector('#network-lines');
const nodes=document.querySelector('#network-nodes');
const ns='http://www.w3.org/2000/svg';
const points=[];
for(let i=0;i<18;i++){const angle=i*Math.PI*2/18;const radius=i%3===0?178:i%3===1?125:155;points.push([250+Math.cos(angle)*radius,250+Math.sin(angle)*radius*.92]);}
points.push([250,250],[211,191],[305,211],[295,310],[192,299]);
points.forEach((p,i)=>{points.forEach((q,j)=>{if(j>i && Math.hypot(p[0]-q[0],p[1]-q[1])<170 && (i+j)%3!==0){const el=document.createElementNS(ns,'line');el.setAttribute('x1',p[0]);el.setAttribute('y1',p[1]);el.setAttribute('x2',q[0]);el.setAttribute('y2',q[1]);el.setAttribute('opacity',i%2?'.4':'.65');lines.appendChild(el);}});const el=document.createElementNS(ns,'circle');el.setAttribute('cx',p[0]);el.setAttribute('cy',p[1]);el.setAttribute('r',i%4===0?'4':'2.5');el.setAttribute('fill',i%4===0?'#d7beff':'#9a80c5');nodes.appendChild(el);});
document.querySelector('#copy-email').addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText('christopherc142003@gmail.com');status.textContent='Email copied. Let’s connect!';}catch{status.textContent='Select and copy: christopherc142003@gmail.com';}setTimeout(()=>{status.textContent='';},6000);});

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
document.querySelectorAll('[data-demo]').forEach((button) => {
  const demoUrl = PROJECT_DEMOS[button.dataset.demo];
  if (!demoUrl) return;
  try {
    const url = new URL(demoUrl);
    if (url.protocol !== 'https:') return;
    const link = document.createElement('a');
    link.className = 'demo-button';
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', button.getAttribute('aria-label').replace(': demo coming soon', ': view live demo (opens in a new tab)'));
    link.textContent = 'View live demo ↗';
    button.parentElement.querySelector('.demo-note').remove();
    button.replaceWith(link);
  } catch { /* Keep the coming-soon state until a valid URL is supplied. */ }
});
