// Copy email. That is all the page needs beyond the Nimbus canvas.
(() => {
  const btn = document.getElementById('copy');
  const out = document.getElementById('copied');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const email = btn.dataset.email;
    try { await navigator.clipboard.writeText(email); out.textContent = 'Copied'; }
    catch { out.textContent = email; }
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { out.textContent = ''; }, 3000);
  });
})();
