// Hero trace viewer.
// Three illustrative agent runs, drawn the way a tracing tool would draw them.
// Nothing here calls a model; the spans are hand-written to show the shape of the work.
(() => {
  const root = document.getElementById('trace');
  if (!root) return;

  const RUNS = {
    debug: {
      id: 'run_7f3a', total: 9.4,
      task: 'test_parse_frame fails after the CAN schema change. Find out why and fix it.',
      spans: [
        { k: 'agent', n: 'agent.run', note: 'coding-agent', d: 0, s: 0, t: 9.4, in: 'task + repository', out: 'Patched telemetry/parser.py. 14 tests pass.' },
        { k: 'model', n: 'plan', d: 1, s: 0.05, t: 0.85, in: 'task, repo map', out: '1  find the failing test\n2  read the parser and the schema\n3  patch, then run the tests' },
        { k: 'mcp', n: 'repo.search', note: 'parse_frame', d: 1, s: 0.95, t: 0.35, in: 'query: "parse_frame"', out: '3 hits  telemetry/parser.py:42  tests/test_parser.py:17' },
        { k: 'mcp', n: 'fs.read', note: 'parser.py', d: 1, s: 1.35, t: 0.3, in: 'telemetry/parser.py', out: '212 lines' },
        { k: 'mcp', n: 'fs.read', note: 'can_v2.json', d: 1, s: 1.4, t: 0.25, in: 'schema/can_v2.json', out: '"dlc" moved from byte 4 to byte 5' },
        { k: 'model', n: 'reason', d: 1, s: 1.75, t: 1.55, in: 'parser + schema diff', out: 'The parser still reads dlc at offset 4. The schema change shifted it by one byte.' },
        { k: 'mcp', n: 'fs.apply_patch', note: '−1 +3', d: 1, s: 3.35, t: 0.3, in: 'telemetry/parser.py  −1 +3', out: 'applied' },
        { k: 'tool', n: 'pytest', note: '-k parse', d: 1, s: 3.7, t: 3.8, in: 'pytest tests/ -k parse', out: '14 passed in 3.71s' },
        { k: 'model', n: 'summarize', d: 1, s: 7.55, t: 1.8, in: 'diff + test results', out: 'Root cause: a hard-coded byte offset went stale after the schema change. Offsets are now read from the schema.' },
      ],
    },
    telemetry: {
      id: 'run_c219', total: 6.4,
      task: 'Why did node 3 reset at 14:02?',
      spans: [
        { k: 'agent', n: 'agent.run', note: 'telemetry-agent', d: 0, s: 0, t: 6.4, in: 'question', out: 'Watchdog reset caused by a CPU load spike.' },
        { k: 'model', n: 'plan', d: 1, s: 0.05, t: 0.6, in: 'question', out: 'pull reset reason and load around 14:02, check fault codes, look up the reset type' },
        { k: 'mcp', n: 'telemetry.query', note: 'load', d: 1, s: 0.7, t: 1.3, in: 'node=3  13:55–14:05  reset_reason, cpu_load', out: 'reset_reason=WDG  cpu_load 98% at 14:01:57' },
        { k: 'mcp', n: 'telemetry.query', note: 'dtc', d: 1, s: 0.7, t: 0.8, in: 'node=3  13:55–14:05  dtc', out: 'no fault codes in window' },
        { k: 'retrieval', n: 'docs.search', note: 'watchdog', d: 1, s: 2.05, t: 0.6, in: '"watchdog reset" "cpu load"', out: '2 passages  watchdog timeout 50 ms' },
        { k: 'model', n: 'reason', d: 1, s: 2.7, t: 1.9, in: 'telemetry + passages', out: 'Load stayed above 95% for 400 ms. The watchdog task starved and the 50 ms timeout fired.' },
        { k: 'model', n: 'answer', d: 1, s: 4.65, t: 1.7, in: 'findings', out: 'Node 3 reset at 14:02:01 on a watchdog timeout. The cause was a CPU load spike. No fault codes were logged.' },
      ],
    },
    docs: {
      id: 'run_44be', total: 5.0,
      task: 'What is the Azure counterpart to Amazon SQS, and who has migrated between them?',
      spans: [
        { k: 'agent', n: 'agent.run', note: 'nimbus', d: 0, s: 0, t: 5.0, in: 'question', out: 'Azure Service Bus queues, with two cited customer stories.' },
        { k: 'model', n: 'route', d: 1, s: 0.05, t: 0.45, in: 'question', out: 'researcher agent' },
        { k: 'retrieval', n: 'hybrid.search', d: 1, s: 0.55, t: 1.05, in: 'k=20 per retriever', out: '40 candidates fused to 8' },
        { k: 'retrieval', n: 'vector', note: 'pgvector', d: 2, s: 0.6, t: 0.7, in: 'cosine similarity on story embeddings', out: '20 candidates' },
        { k: 'retrieval', n: 'full_text', note: 'tsvector', d: 2, s: 0.6, t: 0.4, in: '"SQS" & "Service Bus"', out: '20 candidates' },
        { k: 'retrieval', n: 'rrf.fuse', d: 2, s: 1.35, t: 0.25, in: 'k=60', out: 'top 8 stories' },
        { k: 'model', n: 'answer', d: 1, s: 1.65, t: 3.3, in: '8 stories', out: 'Azure Service Bus queues are the closest match for SQS. Two customer stories describe the move. Both are cited in the answer.' },
      ],
    },
  };

  const SPEED = 1.5;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const list = root.querySelector('#trace-spans');
  const ticks = root.querySelector('#trace-ticks');
  const inspect = root.querySelector('#trace-inspect');
  const status = root.querySelector('#trace-status');
  const taskEl = root.querySelector('#trace-task');
  const idEl = root.querySelector('#trace-id');
  const body = root.querySelector('.trace-body');
  const playhead = document.createElement('div');
  playhead.className = 'playhead';
  body.append(playhead);

  let run = RUNS.debug, rows = [], raf = 0, t0 = 0, now = 0, selected = -1, playing = false;
  const fmt = s => s < 1 ? `${Math.round(s * 1000)}ms` : `${s.toFixed(2)}s`;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function build() {
    taskEl.textContent = run.task;
    idEl.textContent = run.id;
    ticks.replaceChildren();
    const step = run.total > 8 ? 2 : 1;
    for (let s = 0; s <= run.total + 0.001; s += step) {
      const tick = el('span', '', `${s}s`);
      tick.style.left = `${(s / run.total) * 100}%`;
      ticks.append(tick);
    }
    list.replaceChildren();
    rows = run.spans.map((sp, i) => {
      const li = el('li', 'span');
      li.dataset.kind = sp.k;
      li.style.setProperty('--d', sp.d);
      li.style.setProperty('--x', `${(sp.s / run.total) * 100}%`);
      if ((sp.s + sp.t) / run.total > 0.78 && sp.k !== 'agent') li.classList.add('late');
      const btn = el('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${sp.k} span ${sp.n}${sp.note ? ' ' + sp.note : ''}, ${fmt(sp.t)}`);
      const name = el('span', 'span-name');
      name.append(el('span', 'glyph'), el('b', '', sp.n));
      if (sp.note) name.append(el('i', '', sp.note));
      const lane = el('span', 'lane');
      lane.append(el('span', 'bar'), el('span', 'dur', fmt(sp.t)));
      btn.append(name, lane);
      btn.addEventListener('click', () => { finish(); select(i); });
      btn.addEventListener('keydown', e => {
        const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const next = rows[(i + d + rows.length) % rows.length];
        finish(); next.btn.focus(); select(rows.indexOf(next));
      });
      li.append(btn);
      list.append(li);
      return { li, btn, sp };
    });
  }

  function paint(t) {
    now = t;
    let latest = 0;
    rows.forEach((r, i) => {
      const { sp, li } = r;
      const started = t >= sp.s;
      li.classList.toggle('on', started);
      const shown = started ? Math.min(sp.t, t - sp.s) : 0;
      li.style.setProperty('--w', `${(shown / run.total) * 100}%`);
      li.classList.toggle('live', started && t < sp.s + sp.t);
      if (started && sp.k !== 'agent') latest = i;
    });
    body.style.setProperty('--t', Math.min(1, t / run.total));
    if (playing) show(latest, t);
    status.classList.toggle('done', t >= run.total);
    status.textContent = t >= run.total ? `done in ${fmt(run.total)} · ${run.spans.length} spans` : `running ${t.toFixed(1)}s`;
  }

  function show(i, t = Infinity) {
    const sp = run.spans[i];
    if (!sp) return;
    rows.forEach(r => r.li.removeAttribute('aria-current'));
    rows[i].li.setAttribute('aria-current', 'true');
    const done = t >= sp.s + sp.t;
    const head = el('div', 'insp-head');
    head.style.setProperty('--kc', `var(--k-${sp.k})`);
    head.append(el('span', 'insp-kind', sp.k), el('span', 'insp-name', sp.n + (sp.note ? ` · ${sp.note}` : '')), el('span', 'insp-time', `+${fmt(sp.s)} · ${fmt(sp.t)}`));
    const io = el('div', 'insp-io');
    io.append(el('span', 'k', 'in'), el('p', '', sp.in), el('span', 'k', 'out'), el('p', done ? 'out' : 'out pending', done ? sp.out : '…'));
    inspect.replaceChildren(head, io);
  }

  function select(i) { selected = i; show(i); }

  function frame(ts) {
    if (!t0) t0 = ts;
    const t = ((ts - t0) / 1000) * SPEED;
    if (t >= run.total) { finish(); return; }
    paint(t);
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (!playing && now >= run.total) return;
    cancelAnimationFrame(raf);
    playing = false;
    root.classList.remove('running');
    paint(run.total);
    select(selected >= 0 ? selected : run.spans.length - 1);
  }

  function play() {
    cancelAnimationFrame(raf);
    selected = -1; t0 = 0; now = 0;
    if (reduce.matches) { playing = false; paint(run.total); select(run.spans.length - 1); return; }
    playing = true;
    root.classList.add('running');
    paint(0);
    raf = requestAnimationFrame(frame);
  }

  root.querySelectorAll('[data-scenario]').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('[data-scenario]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    run = RUNS[b.dataset.scenario];
    build(); play();
  }));
  root.querySelector('#trace-replay').addEventListener('click', play);

  build();
  paint(0);
  status.textContent = 'ready';
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => { if (!playing && now === 0) play(); }, reduce.matches ? 0 : 500); }
    }, { threshold: 0.35 });
    io.observe(root);
  } else play();
})();
