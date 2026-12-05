// The stack: an exploded, layered 3D view of the systems Christopher builds.
// Models on top, agents, MCP servers, then the tools and data they reach.
// Signals travel real request paths for three example runs. Illustrative, not live.
import * as THREE from '/vendor/three.module.min.js';

const stage = document.getElementById('stage');
const canvasHost = document.getElementById('stage-canvas');
const labelHost = document.getElementById('stage-labels');
const caption = document.getElementById('stage-caption');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const INK = 0x1c1c1a, PAPER = 0xfbfbf8, SIDE = 0xe9e9e3, ACCENT = 0xff5a1f, TINT = 0xffe3d6;
const GAP = 4.3, PW = 16, PD = 7.4, PT = 0.24, ZS = 0.66, DS = 0.82;

const LAYERS = ['Tools & data', 'MCP servers', 'Agents', 'Models'];
// [layer, x, z, w, d, h]
const NODES = {
  llm:     { at: [3, -2.6, -0.6, 3.4, 2.4, 1.3], title: 'LLM', sub: 'Plans and reasons', desc: 'The language model the agents call to plan, reason and explain.' },
  edge:    { at: [3, 4.6, 1.8, 2.4, 1.9, 0.9], title: 'Embedded model', sub: 'Fine-tuned for devices', desc: 'Specialised models fine-tuned for inference on embedded hardware, part of my work at Bosch.' },
  coder:   { at: [2, -4.8, -1.8, 3.0, 2.1, 1.1], title: 'Coding agent', sub: 'Writes, debugs, reviews', desc: 'Coding agents for code generation, debugging and repository analysis. My current work at Bosch Global Software Technologies.' },
  nimbus:  { at: [2, 1.6, -2.4, 3.2, 2.2, 1.1], title: 'Nimbus agents', sub: 'Research · architecture · migration · cost', desc: 'Four specialist agents that plan a cloud migration from 3,233 real customer stories.', link: '/nimbus/', linkText: 'Read the Nimbus case study' },
  tutor:   { at: [2, 5.4, 2.6, 2.6, 1.9, 1.0], title: 'Math tutor', sub: 'Checks its own steps', desc: 'A tutoring agent that catches its own mistakes and sends every explanation for human review.', link: '/math-tutor/', linkText: 'Walk through a correction' },
  search:  { at: [2, -2.2, 3.0, 2.8, 1.9, 1.0], title: 'AI search agent', sub: 'Brand share in AI answers', desc: 'Asks four AI assistants the same question and measures which brands they recommend.', link: '/share-of-ai-search/', linkText: 'See how share is scored' },
  mcpRepo: { at: [1, -4.8, -1.4, 2.8, 1.9, 0.8], title: 'Repo MCP server', sub: 'Files · git · tests', desc: 'An MCP server that gives the agent safe access to the repository: read files, apply patches, run tests.' },
  mcpTel:  { at: [1, 0.8, 2.6, 2.8, 1.9, 0.8], title: 'Telemetry MCP server', sub: 'Device signals', desc: 'An MCP server that exposes embedded telemetry to models as structured tools.' },
  mcpApi:  { at: [1, 5.0, -1.8, 2.6, 1.9, 0.8], title: 'API MCP server', sub: 'Internal services', desc: 'MCP servers that wrap internal APIs so agents can call them as tools.' },
  repo:    { at: [0, -4.8, -1.8, 2.8, 2.1, 1.0], title: 'Git repo', sub: 'Code and test suite', desc: 'The codebase the coding agent works on, including its tests.' },
  pg:      { at: [0, 1.6, -2.6, 3.2, 2.3, 1.5], title: 'PostgreSQL', sub: 'pgvector · 3,233 stories', desc: 'Nimbus’s story store. Vector search and full-text search run in the same database and are merged by rank.', link: '/nimbus/', linkText: 'How the search works' },
  ecu:     { at: [0, 0.8, 3.0, 2.2, 1.7, 0.55], title: 'Device', sub: 'Embedded telemetry', desc: 'Embedded hardware producing the telemetry the agents read.' },
  apis:    { at: [0, 5.4, -1.2, 2.4, 1.8, 0.9], title: 'REST APIs', sub: 'Enterprise data', desc: 'Company APIs and data the agents reach through MCP.' },
  llmApis: { at: [0, -2.2, 3.1, 2.8, 1.8, 0.9], title: 'LLM APIs', sub: 'ChatGPT · Gemini · Perplexity · Claude', desc: 'The four assistants the AI search agent queries and compares.' },
};
const LINKS = [['coder', 'llm'], ['coder', 'mcpRepo'], ['mcpRepo', 'repo'], ['nimbus', 'llm'], ['nimbus', 'pg'], ['tutor', 'llm'], ['search', 'llmApis'], ['coder', 'mcpTel'], ['mcpTel', 'ecu'], ['coder', 'mcpApi'], ['mcpApi', 'apis'], ['edge', 'ecu']];

const RUNS = {
  test: { name: 'Fix a failing test', hops: [
    ['coder', 'llm', 'The coding agent asks the model for a plan.'],
    ['llm', 'coder', 'Plan: find the failing test, read the code, patch it, run the tests.'],
    ['coder', 'mcpRepo', 'It calls the repo MCP server instead of touching files directly.'],
    ['mcpRepo', 'repo', 'The server reads the code, applies the patch and runs the test suite.'],
    ['repo', 'coder', 'Test results come back to the agent.'],
    ['coder', 'llm', 'The model reviews the change and writes a summary for a person to approve.'],
  ] },
  nimbus: { name: 'Plan a migration', hops: [
    ['nimbus', 'pg', 'Nimbus searches 3,233 customer stories two ways: by meaning and by exact name.'],
    ['pg', 'nimbus', 'The two result lists are merged by rank into one shortlist.'],
    ['nimbus', 'llm', 'Four specialist agents plan the architecture, the migration steps and the cost.'],
    ['llm', 'nimbus', 'Nimbus returns a plan and a diagram for AWS, Azure or Google Cloud.'],
  ] },
  device: { name: 'Read device telemetry', hops: [
    ['coder', 'mcpTel', 'The agent asks the telemetry MCP server for recent device signals.'],
    ['mcpTel', 'ecu', 'The server reads the device’s telemetry.'],
    ['ecu', 'coder', 'Signals come back as structured data the model can use.'],
    ['coder', 'llm', 'The model explains what happened, in plain language.'],
  ] },
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  stage.classList.add('no-webgl');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
canvasHost.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);

scene.add(new THREE.HemisphereLight(0xffffff, 0xcfcfc8, 1.9));
const sun = new THREE.DirectionalLight(0xffffff, 1.1);
sun.position.set(-9, 26, 14);
scene.add(sun);

// Soft contact shadow under each part, so parts sit on their own layer only.
const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.filter = 'blur(18px)'; g.fillStyle = 'rgba(30,30,26,0.55)'; g.fillRect(48, 48, 160, 160);
  const t = new THREE.CanvasTexture(c); return t;
})();
const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 });

// Grid texture for the plates, drawn once.
function gridTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 694;
  const g = c.getContext('2d');
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(28,28,26,0.09)'; g.lineWidth = 2;
  const step = c.width / PW;
  for (let x = step; x < c.width; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
  for (let y = step; y < c.height; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const grid = gridTexture();
const inkLine = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.85 });
const plateY = i => i * GAP;

LAYERS.forEach((name, i) => {
  const geo = new THREE.BoxGeometry(PW, PT, PD);
  const side = new THREE.MeshStandardMaterial({ color: SIDE, roughness: 0.95, emissive: 0xffffff, emissiveIntensity: 0.12 });
  const top = new THREE.MeshStandardMaterial({ color: 0xffffff, map: grid, roughness: 0.95, emissive: 0xffffff, emissiveIntensity: 0.28, emissiveMap: grid });
  const plate = new THREE.Mesh(geo, [side, side, top, side, side, side]);
  plate.position.set(0, plateY(i) - PT / 2, 0);
  scene.add(plate);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), inkLine);
  e.position.copy(plate.position);
  scene.add(e);
});

// Nodes
const meshes = [];
for (const [id, n] of Object.entries(NODES)) {
  const [layer, x, z0, w, d0, h] = n.at;
  const z = z0 * ZS, d = d0 * DS;
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0.18 });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, plateY(layer) + h / 2, z);
  m.userData.id = id;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, d * 1.6), shadowMat);
  sh.rotation.x = -Math.PI / 2; sh.position.set(x + 0.35, plateY(layer) + 0.012, z + 0.3);
  scene.add(sh);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: INK }));
  m.add(edges);
  scene.add(m);
  n.mesh = m; n.edges = edges; n.top = new THREE.Vector3(x, plateY(layer) + h, z); n.bottom = new THREE.Vector3(x, plateY(layer), z); n.layer = layer;
  meshes.push(m);
}

// Path between two nodes: out of the facing side, across mid-gap, into the other node.
function pathPoints(a, b) {
  const A = NODES[a], B = NODES[b];
  const up = B.layer > A.layer;
  const start = (up ? A.top : A.bottom).clone();
  const end = (up ? B.bottom : B.top).clone();
  const midY = up ? plateY(A.layer) + A.at[5] + 0.9 : plateY(A.layer) - 0.9 - PT;
  const pts = [start, new THREE.Vector3(start.x, midY, start.z), new THREE.Vector3(end.x, midY, end.z), end];
  if (Math.abs(start.x - end.x) < 0.01 && Math.abs(start.z - end.z) < 0.01) return [start, end];
  return pts;
}

// Static connectors, dashed
const dashMat = new THREE.LineDashedMaterial({ color: INK, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.55 });
for (const [a, b] of LINKS) {
  const g = new THREE.BufferGeometry().setFromPoints(pathPoints(a, b));
  const l = new THREE.Line(g, dashMat); l.computeLineDistances(); scene.add(l);
}

// Active path (accent tube) + travelling signal
const accentMat = new THREE.MeshBasicMaterial({ color: ACCENT, depthTest: false, transparent: true, opacity: 0.95 });
let activeTube = null;
const signal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshBasicMaterial({ color: ACCENT, depthTest: false }));
signal.renderOrder = 10;
const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,90,31,0.55)'); r.addColorStop(1, 'rgba(255,90,31,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, depthWrite: false, depthTest: false, transparent: true }));
halo.renderOrder = 9;
halo.scale.set(1.6, 1.6, 1);
signal.add(halo);
signal.visible = false;
scene.add(signal);

function setActive(ids) {
  for (const [id, n] of Object.entries(NODES)) {
    const on = ids.includes(id);
    n.mesh.material.color.set(on ? TINT : PAPER);
    n.edges.material.color.set(on ? ACCENT : INK);
    n.label.classList.toggle('on', on);
  }
}

// Labels (real HTML text, projected each frame)
const plateLabels = LAYERS.map((name, i) => {
  const el = document.createElement('div'); el.className = 'plabel'; el.textContent = `0${i + 1}  ${name}`;
  labelHost.append(el); return { el, p: new THREE.Vector3(-PW / 2, plateY(i), PD / 2) };
});
for (const [id, n] of Object.entries(NODES)) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'nlabel';
  el.innerHTML = `<b>${n.title}</b><span>${n.sub}</span>`;
  el.addEventListener('click', () => select(id));
  el.addEventListener('mouseenter', () => hover(id));
  el.addEventListener('mouseleave', () => hover(null));
  labelHost.append(el);
  n.label = el;
}

// Camera orbit
let yaw = 0.6, pitch = 0.36, yawBase = 0.6, dragging = false, lastX = 0, lastY = 0, interacted = false;
// Fit the whole stack in view for the current angle and screen shape.
const TOP = plateY(LAYERS.length - 1) + 1.6;
const corners = [];
for (const x of [-PW / 2, PW / 2]) for (const y of [-PT, TOP]) for (const z of [-PD / 2, PD / 2]) corners.push(new THREE.Vector3(x, y, z));
const center = new THREE.Vector3(0, TOP / 2, 0), right = new THREE.Vector3(), upv = new THREE.Vector3(), fwd = new THREE.Vector3();
let aspect = 1;
function placeCamera() {
  const r = 60;
  camera.position.set(center.x + r * Math.cos(pitch) * Math.sin(yaw), center.y + r * Math.sin(pitch), center.z + r * Math.cos(pitch) * Math.cos(yaw));
  camera.lookAt(center);
  camera.updateMatrixWorld();
  right.setFromMatrixColumn(camera.matrixWorld, 0); upv.setFromMatrixColumn(camera.matrixWorld, 1);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of corners) { const d = c.clone().sub(center); const px = d.dot(right), py = d.dot(upv); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  const pad = 1.04, ew = (x1 - x0) * pad, eh = (y1 - y0) * pad + 0.9;
  const hgt = Math.max(eh, ew / aspect), wid = hgt * aspect, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + 0.35;
  camera.left = cx - wid / 2; camera.right = cx + wid / 2; camera.top = cy + hgt / 2; camera.bottom = cy - hgt / 2;
  camera.updateProjectionMatrix();
}
function resize() {
  const w = canvasHost.clientWidth, h = canvasHost.clientHeight;
  renderer.setSize(w, h, false);
  aspect = w / h;
  stage.classList.toggle('compact', w < 620);
}
new ResizeObserver(resize).observe(canvasHost);
resize();

const el = renderer.domElement;
el.addEventListener('pointerdown', e => { dragging = true; interacted = true; lastX = e.clientX; lastY = e.clientY; el.setPointerCapture(e.pointerId); stage.classList.add('dragging'); });
el.addEventListener('pointermove', e => {
  if (dragging) {
    yaw -= (e.clientX - lastX) * 0.006; pitch = Math.min(0.95, Math.max(0.22, pitch + (e.clientY - lastY) * 0.004));
    yawBase = yaw; lastX = e.clientX; lastY = e.clientY; return;
  }
  const hit = pick(e); hover(hit); el.style.cursor = hit ? 'pointer' : 'grab';
});
el.addEventListener('pointerup', e => { const moved = Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY); dragging = false; stage.classList.remove('dragging'); const hit = pick(e); if (hit && moved < 4) select(hit); });
el.addEventListener('pointerleave', () => hover(null));

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  const r = el.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(meshes, false)[0];
  return h ? h.object.userData.id : null;
}

let hovered = null;
function hover(id) {
  if (hovered === id) return;
  if (hovered && NODES[hovered]) NODES[hovered].label.classList.remove('hover');
  hovered = id;
  if (id) NODES[id].label.classList.add('hover');
}

// Detail panel
const panel = document.getElementById('stage-detail');
function select(id) {
  const n = NODES[id];
  stopRun();
  setActive([id]);
  activeTubeClear();
  panel.innerHTML = `<p class="d-k">${LAYERS[n.layer]}</p><p class="d-t">${n.title}</p><p class="d-b">${n.desc}</p>` + (n.link ? `<a class="d-a" href="${n.link}">${n.linkText} →</a>` : '');
  panel.hidden = false; caption.hidden = true;
}

// Runs
let run = null, hop = 0, t0 = 0, curve = null, timer = 0;
function activeTubeClear() { if (activeTube) { scene.remove(activeTube); activeTube.geometry.dispose(); activeTube = null; } signal.visible = false; }
function startRun(key) {
  panel.hidden = true; caption.hidden = false;
  document.querySelectorAll('[data-run]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.run === key)));
  run = RUNS[key]; hop = -1; nextHop();
}
function stopRun() { run = null; clearTimeout(timer); document.querySelectorAll('[data-run]').forEach(b => b.setAttribute('aria-pressed', 'false')); }
function nextHop() {
  if (!run) return;
  hop = (hop + 1) % run.hops.length;
  const [a, b, text] = run.hops[hop];
  activeTubeClear();
  const pts = pathPoints(a, b);
  const path = new THREE.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  curve = path;
  activeTube = new THREE.Mesh(new THREE.TubeGeometry(path, 64, 0.05, 8, false), accentMat);
  activeTube.renderOrder = 8;
  scene.add(activeTube);
  setActive([a, b]);
  caption.innerHTML = `<span class="c-n">${run.name} · step ${hop + 1} of ${run.hops.length}</span>${text}`;
  signal.visible = !reduce; t0 = performance.now();
  if (reduce) { signal.position.copy(pts[pts.length - 1]); }
  timer = setTimeout(nextHop, reduce ? 4200 : 3000);
}
document.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => { interacted = true; startRun(b.dataset.run); }));

// Render loop
const v = new THREE.Vector3();
function frame(now) {
  if (!dragging && !reduce && !interacted) yaw = yawBase + Math.sin(now / 4200) * 0.12;
  placeCamera();
  if (run && signal.visible && curve) {
    const p = Math.min(1, (now - t0) / 1500), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    curve.getPointAt(e, signal.position);
  }
  renderer.render(scene, camera);
  const w = canvasHost.clientWidth, h = canvasHost.clientHeight;
  for (const n of Object.values(NODES)) {
    v.copy(n.top).project(camera);
    n.label.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(-50%, calc(-100% - 6px))`;
  }
  for (const pl of plateLabels) {
    v.copy(pl.p).project(camera);
    pl.el.style.transform = `translate(${(v.x + 1) / 2 * w + 10}px, ${(1 - v.y) / 2 * h}px) translateY(-190%)`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
startRun('test');
stage.classList.add('ready');
