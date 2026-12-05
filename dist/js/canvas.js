// Nimbus canvas: two curated example plans drawn as an architecture topology.
// Switching workloads changes the topology in place: shared nodes move, new ones fade in.
// The accent marks the component the "What this means" sentence is about, so the diagram
// and the engineering consequence point at the same thing.
// These are curated examples from the portfolio, not live output from Nimbus.
(() => {
  const svg = document.getElementById('topology');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PLANS = {
    storefront: {
      brief: 'Plan a cloud migration for an e-commerce platform with a containerized API, PostgreSQL, and product images.',
      why: '<span class="k">What this means:</span> every order waits on the API and the database, so the risky step is the database cutover. Nimbus recommends a staged cutover and a tested rollback before production traffic moves.',
      desc: 'Storefront architecture on AWS: shoppers reach an Application Load Balancer, which routes to a containerized API on Amazon ECS. The API reads and writes Amazon RDS for PostgreSQL and stores product images in Amazon S3.',
      nodes: {
        users: { svc: 'Shoppers', role: 'Web and mobile', client: true },
        lb: { svc: 'Load Balancer', role: 'Routes requests' },
        api: { svc: 'Amazon ECS', role: 'Containerized API' },
        db: { svc: 'Amazon RDS', role: 'PostgreSQL' },
        store: { svc: 'Amazon S3', role: 'Product images' },
      },
      edges: [['users', 'lb'], ['lb', 'api'], ['api', 'db'], ['api', 'store']],
      focus: 'db',
      h: { users: [0, 1], lb: [1, 1], api: [2, 1], db: [3, 0], store: [3, 2] },
      v: { users: [1, 0], lb: [1, 1], api: [1, 2], db: [0, 3], store: [2, 3] },
    },
    analytics: {
      brief: 'Design a cloud analytics platform for event ingestion, a data lake, and a managed warehouse.',
      why: '<span class="k">What this means:</span> events no longer wait on a database. The queue absorbs bursts, so ingestion and querying scale separately, and storage cost now depends on how long raw events are kept.',
      desc: 'Event analytics architecture on AWS: application events go into an Amazon SQS queue, land in an Amazon S3 data lake, and are loaded into Amazon Redshift for analysis.',
      nodes: {
        events: { svc: 'App events', role: 'Clicks and orders', client: true },
        queue: { svc: 'Amazon SQS', role: 'Buffers bursts' },
        store: { svc: 'Amazon S3', role: 'Raw data lake' },
        wh: { svc: 'Amazon Redshift', role: 'Warehouse' },
      },
      edges: [['events', 'queue'], ['queue', 'store'], ['store', 'wh']],
      focus: 'queue',
      h: { events: [0, 1], queue: [1, 1], store: [2, 1], wh: [3, 1] },
      v: { events: [1, 0], queue: [1, 1], store: [1, 2], wh: [1, 3] },
    },
  };

  // Layout grids. Horizontal: 4 columns x 3 rows. Vertical: 3 columns x 4 rows.
  const L = {
    h: { W: 780, H: 300, nw: 160, nh: 64, x: c => 2 + c * 205, y: r => 8 + r * 110 },
    v: { W: 360, H: 440, nw: 160, nh: 62, x: c => [10, 100, 190][c], y: r => 6 + r * 112 },
  };
  // In the vertical layout the bottom pair sits side by side, so pull the centre column in.
  const pos = (mode, cell) => {
    const g = L[mode];
    if (mode === 'v') return [cell[0] === 1 ? 100 : cell[0] === 0 ? 10 : 190, g.y(cell[1])];
    return [g.x(cell[0]), g.y(cell[1])];
  };

  let current = 'storefront', mode = null;
  const nodeEls = new Map();
  const defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = '<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arrowhead" d="M0 0L10 5L0 10z"/></marker><marker id="ahc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arrowhead focus" d="M0 0L10 5L0 10z"/></marker>';
  svg.append(defs);
  const edgeLayer = document.createElementNS(NS, 'g');
  const nodeLayer = document.createElementNS(NS, 'g');
  svg.append(edgeLayer, nodeLayer);

  const make = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.append(n); return n; };

  function nodeEl(id) {
    let g = nodeEls.get(id);
    if (g) return g;
    g = make('g', { class: 'node' });
    make('rect', { x: 0, y: 0, rx: 0 }, g);
    make('text', { class: 'svc', x: 14, y: 27 }, g);
    make('text', { class: 'role', x: 14, y: 47 }, g);
    nodeLayer.append(g);
    nodeEls.set(id, g);
    return g;
  }

  function edgePath(a, b, m) {
    const { nw, nh } = L[m];
    if (m === 'h') {
      const x1 = a[0] + nw, y1 = a[1] + nh / 2, x2 = b[0] - 2, y2 = b[1] + nh / 2, mx = (x1 + x2) / 2;
      return y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${mx}V${y2}H${x2}`;
    }
    const x1 = a[0] + nw / 2, y1 = a[1] + nh, x2 = b[0] + nw / 2, y2 = b[1] - 2, my = (y1 + y2) / 2;
    return x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${my}H${x2}V${y2}`;
  }

  function render(animate) {
    const plan = PLANS[current];
    const m = mode, g = L[m];
    svg.setAttribute('viewBox', `0 0 ${g.W} ${g.H}`);
    svg.classList.toggle('vertical', m === 'v');
    const ids = Object.keys(plan.nodes);

    // Nodes leaving the diagram fade out, then are removed.
    for (const [id, el] of nodeEls) {
      if (!plan.nodes[id]) {
        el.classList.add('leaving');
        setTimeout(() => { if (!PLANS[current].nodes[id]) { el.remove(); nodeEls.delete(id); } }, animate ? 450 : 0);
      }
    }

    const at = {};
    ids.forEach(id => {
      const n = plan.nodes[id];
      const isNew = !nodeEls.has(id);
      const el = nodeEl(id);
      const [x, y] = pos(m, plan[m][id]);
      at[id] = [x, y];
      const r = el.querySelector('rect');
      r.setAttribute('width', g.nw); r.setAttribute('height', g.nh);
      el.querySelector('.svc').textContent = n.svc;
      el.querySelector('.role').textContent = n.role;
      el.classList.toggle('client', !!n.client);
      el.classList.remove('leaving');
      el.classList.toggle('focus', id === plan.focus);
      if (isNew && animate) {
        el.style.transition = 'none';
        el.style.transform = `translate(${x}px, ${y + 14}px)`;
        el.classList.add('entering');
        el.getBoundingClientRect();
        el.style.transition = '';
        requestAnimationFrame(() => { el.classList.remove('entering'); el.style.transform = `translate(${x}px, ${y}px)`; });
      } else {
        if (!animate) el.style.transition = 'none';
        el.style.transform = `translate(${x}px, ${y}px)`;
        if (!animate) { el.getBoundingClientRect(); el.style.transition = ''; }
      }
    });

    edgeLayer.replaceChildren();
    plan.edges.forEach(([a, b]) => {
      const focus = b === plan.focus;
      const p = make('path', { class: 'edge' + (focus ? ' focus' : ''), d: edgePath(at[a], at[b], m), 'marker-end': focus ? 'url(#ahc)' : 'url(#ah)' }, edgeLayer);
      if (animate && !reduce) { const len = p.getTotalLength(); p.style.setProperty('--len', len); p.classList.add('draw'); }
    });

    svg.querySelector('desc').textContent = plan.desc;
    document.getElementById('brief').textContent = plan.brief;
    document.getElementById('why').innerHTML = plan.why;
  }

  const pickMode = () => (svg.parentElement.clientWidth < 560 ? 'v' : 'h');
  mode = pickMode();
  render(false);

  document.querySelectorAll('.switch [data-s]').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.s === current) return;
    current = btn.dataset.s;
    document.querySelectorAll('.switch [data-s]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    render(!reduce);
  }));

  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { const m = pickMode(); if (m !== mode) { mode = m; render(false); } }, 120); });
})();
