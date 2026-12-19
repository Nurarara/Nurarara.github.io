'use strict';
const LAT = 51.5074,
  LON = -0.1278,
  RADIUS = 30,
  CITY = 'London';
const FEED_URL = `https://london-sky-feed.nurarara.chatgpt.site/v2/point/${LAT}/${LON}/${RADIUS}`;
const $ = (id) => document.getElementById(id),
  body = document.body,
  canvas = $('radar'),
  c = canvas.getContext('2d');
const tau = Math.PI * 2,
  rad = tau / 360,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const reduced = matchMedia('(prefers-reduced-motion: reduce)'),
  portrait = matchMedia('(max-aspect-ratio:11/10)');
const project = (lat, lon) => [(lon - LON) * 60 * Math.cos(LAT * rad), (LAT - lat) * 60];
const airports = [
  ['Heathrow', 51.47, -0.454],
  ['London City', 51.505, 0.05],
  ['Gatwick', 51.154, -0.182],
  ['Luton', 51.875, -0.368],
  ['Stansted', 51.886, 0.239],
];
const plate = document.createElement('canvas'),
  map = new Image(),
  bg = plate.getContext('2d');
let w,
  h,
  x0,
  y0,
  r,
  scale,
  dpr,
  selected,
  planes = [],
  replay = false,
  clean = false;
function circle(ctx, x, y, r, color, fill = false, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function resize() {
  w = innerWidth;
  h = innerHeight;
  dpr = devicePixelRatio || 1;
  const small = portrait.matches;
  x0 = w * (small || clean ? 0.5 : 0.704);
  y0 = h * (small && !clean ? 0.525 : 0.5);
  r = clean
    ? Math.min(w * 0.465, h * 0.405)
    : small
      ? Math.min(w * 0.46, h * 0.254)
      : Math.min(w * 0.258, h * 0.404);
  scale = r / RADIUS;
  for (const ctx of [c, bg]) {
    ctx.canvas.width = w * dpr;
    ctx.canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const glow = bg.createRadialGradient(x0, y0, 0, x0, y0, r * 1.64);
  glow.addColorStop(0, '#102848');
  glow.addColorStop(0.6, '#081627');
  glow.addColorStop(1, '#040914');
  bg.fillStyle = glow;
  bg.fillRect(0, 0, w, h);
  bg.save();
  bg.translate(x0, y0);
  if (map.naturalWidth && CITY === 'London') {
    const size = 84 * scale;
    bg.save();
    bg.globalAlpha = 0.76;
    bg.globalCompositeOperation = 'screen';
    const mask = document.createElement('canvas');
    mask.width = mask.height = Math.ceil(r * 2.8 * dpr);
    const g = mask.getContext('2d'),
      m = mask.width / 2;
    g.drawImage(map, 0, 0, 2 * m, 2 * m);
    const grad = g.createRadialGradient(m, m, 0, m, m, m);
    grad.addColorStop(0, '#000');
    grad.addColorStop(0.57, '#000c');
    grad.addColorStop(1, '#0000');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = grad;
    g.fillRect(0, 0, m * 2, m * 2);
    bg.drawImage(mask, -size / 2, -size / 2, size, size);
    bg.restore();
  }
  for (let i = 0; i < 180; i++) {
    bg.rotate(tau / 180);
    bg.fillStyle = i % 5 ? '#93c9ee45' : '#b7e3ff95';
    bg.fillRect(-0.5, -r - 3, 1, i % 5 ? 3 : 8);
  }
  bg.strokeStyle = '#86b5dc30';
  bg.setLineDash([3, 6]);
  for (let i = 0; i < 4; i++) {
    bg.rotate(tau / 8);
    bg.beginPath();
    bg.moveTo(0, -r);
    bg.lineTo(0, r);
    bg.stroke();
  }
  bg.rotate(Math.PI);
  bg.setLineDash([]);
  bg.textAlign = 'center';
  bg.font = (small ? 9 : 11) + 'px monospace';
  for (let i = 1; i <= 3; i++) {
    circle(bg, 0, 0, (r * i) / 3, '#7eafd05c');
    bg.fillStyle = '#8caac5';
    bg.fillText(Math.round((RADIUS * i) / 3) + ' NM', 0, (-r * i) / 3 + 15);
  }
  bg.fillStyle = '#d9edff';
  bg.fillText('N', 0, -r - 10);
  if (CITY === 'London')
    for (const [name, lat, lon] of airports) {
      const [a, b] = project(lat, lon),
        x = a * scale,
        y = b * scale;
      circle(bg, x, y, 3, '#b6cbdd');
      circle(bg, x, y, 1, '#c1dff7', true);
      bg.font = (small ? 9 : 11) + 'px Arial';
      bg.fillStyle = '#afc4d8';
      bg.fillText(name, x, y + 15);
    }
  circle(bg, 0, 0, 5, '#fff8');
  circle(bg, 0, 0, 2, '#fff', true);
  bg.restore();
}
map.onload = resize;
map.src = 'london.webp';
onresize = resize;
resize();
const jet = new Path2D(
  'M0 -9 Q1.5 -8 1.5 -3 L8 2 V3 L1.4 1.5 L1 6 L3.5 8 V9 L0 8 L-3.5 9 V8 L-1 6 L-1.4 1.5 L-8 3 V2 L-1.5 -3 Q-1.5 -8 0 -9',
);
function color(alt) {
  const k = clamp(alt / 40000) * 2,
    mid = [255, 118, 174],
    end = k < 1 ? [255, 184, 80] : [100, 230, 255];
  return 'rgb(' + mid.map((v, i) => Math.round(v + (end[i] - v) * Math.abs(k - 1))).join(',') + ')';
}
function position(p, now) {
  const age = (now - p.at) / 1000,
    dt = Math.min(14, age),
    ease = Math.exp(-age * 1.65);
  return [p.x + p.vx * dt + p.dx * ease, p.y + p.vy * dt + p.dy * ease];
}
function ingest(frame, reset = false) {
  if (reset) for (const p of planes) release(p);
  const now = performance.now(),
    old = new Map((reset ? [] : planes).map((p) => [p.hex, p])),
    next = new Map();
  for (const a of frame.ac) {
    if (!a.hex || !Number.isFinite(a.lat) || !Number.isFinite(a.lon) || a.alt_baro === 'ground')
      continue;
    const [x, y] = project(a.lat, a.lon),
      dist = Math.hypot(x, y);
    if (dist > RADIUS) continue;
    const prev = old.get(a.hex),
      [px, py] = prev ? position(prev, now) : [x, y];
    const angle = (a.track || 0) * rad,
      v = (a.gs || 0) / 3600,
      alt = Number.isFinite(a.alt_baro) ? a.alt_baro : 0;
    const p = Object.assign(
      prev || { trail: [], ring: -1e5, chime: old.size > 0 },
      { flight: null, gs: null, t: null, alt_baro: null },
      a,
      {
        x,
        y,
        dist,
        angle,
        at: now,
        dx: px - x,
        dy: py - y,
        vx: v * Math.sin(angle),
        vy: -v * Math.cos(angle),
        ink: color(alt),
        label: a.flight?.trim() || a.hex.toUpperCase(),
        degree: Math.round(clamp(alt / 40000) * 20),
        motion: a.baro_rate > 500 ? 1 : a.baro_rate < -500 ? -1 : 0,
      },
    );
    next.set(a.hex, p);
  }
  planes = [...next.values()].sort((a, b) => a.dist - b.dist);
  const nearest = planes.slice(0, 24);
  for (const p of old.values()) if (!nearest.includes(p)) release(p);
  $('count').textContent = planes.length;
  $('caption').textContent =
    (planes.length === 1 ? 'plane' : 'planes') + ' above ' + CITY + (replay ? '' : ' right now');
  $('time').textContent = new Date(frame.now).toISOString().slice(11, 19) + ' UTC';
  if (selected) inspect(next.get(selected));
}
let last = 0;
function draw(now) {
  requestAnimationFrame(draw);
  if (now - last < (reduced.matches ? 250 : 15)) return;
  last = now;
  c.drawImage(plate, 0, 0, w, h);
  c.save();
  c.translate(x0, y0);
  const small = portrait.matches;
  if (!reduced.matches) {
    c.save();
    c.rotate((now / 15000) * tau);
    if (c.createConicGradient) {
      const g = c.createConicGradient(0, 0, 0);
      g.addColorStop(0, '#69efe600');
      g.addColorStop(0.91, '#69efe600');
      g.addColorStop(1, '#69efe619');
      circle(c, 0, 0, r, g, true);
      c.fillStyle = '#85f9e855';
      c.fillRect(0, 0, r, 1);
    }
    c.restore();
  }
  const busy = [];
  for (const p of planes) {
    const [a, b] = position(p, now),
      x = a * scale,
      y = b * scale;
    p.sx = x + x0;
    p.sy = y + y0;
    if (!p.trail.length || now - p.trail.at(-1)[2] >= 1000) p.trail.push([a, b, now]);
    while (p.trail.length && p.trail[0][2] < now - 90000) p.trail.shift();
    const start = p.trail[0],
      grad = c.createLinearGradient(start[0] * scale, start[1] * scale, x, y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, p.ink);
    c.beginPath();
    for (const [u, v] of p.trail) c.lineTo(u * scale, v * scale);
    c.lineTo(x, y);
    c.strokeStyle = grad;
    c.lineWidth = 1.6;
    c.stroke();
    const t = (now - p.ring) / 1550;
    if (!reduced.matches && t >= 0 && t < 1) {
      c.globalAlpha = 1 - t;
      circle(c, x, y, 8 + 29 * t, p.ink);
      c.globalAlpha = 1;
    }
    if (selected === p.hex) circle(c, x, y, 15, 'white');
    c.save();
    c.translate(x, y);
    c.rotate(p.angle);
    const s = small ? 0.71 : 1;
    c.scale(s, s);
    c.shadowColor = p.ink;
    c.shadowBlur = 10 * dpr;
    c.fillStyle = p.ink;
    c.fill(jet);
    c.fill(jet);
    circle(c, 0, 0, 1.3, 'white', true);
    c.restore();
    if (clean) continue;
    const tx = x + (x > r * 0.74 ? -56 : 10),
      ty = y - 7;
    if (
      !planes.some(
        (q) =>
          q !== p &&
          Math.abs((q.sx ?? 0) - x0 - tx - 21) < 27 &&
          Math.abs((q.sy ?? 0) - y0 - ty + 4) < 10,
      ) &&
      !busy.some(([i, j]) => Math.abs(i - tx) < 54 && Math.abs(j - ty) < 15) &&
      (!small || busy.length < 10)
    ) {
      busy.push([tx, ty]);
      c.font = (small ? 9 : 11) + 'px monospace';
      c.fillStyle = p.ink;
      c.fillText(p.label, tx, ty);
    }
  }
  c.restore();
}
requestAnimationFrame(draw);

// A shared eighth-note clock. Each of the nearest aircraft owns one channel.
let ac,
  bus,
  master,
  wet,
  muted = false,
  pulse = false,
  beat = 0,
  nextTick = 0;
const grid = 60 / 90 / 2;
const hz = (d) => 73.41619 * 2 ** (Math.floor(d / 5) + [0, 2, 4, 7, 9][d % 5] / 12);
const pitch = (d) => ['D', 'E', 'F♯', 'A', 'B'][d % 5] + (2 + Math.floor(d / 5));
function gain(value, dest) {
  const node = ac.createGain();
  node.gain.value = value;
  node.connect(dest);
  return node;
}
function osc(freq, type, out, t, end) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.connect(out);
  o.start(t);
  o.stop(end);
  return o;
}
function release(p) {
  if (!p.channel) return;
  const node = p.channel;
  node.gain.setTargetAtTime(0, ac.currentTime, 0.18);
  setTimeout(() => node.disconnect(), 1500);
  delete p.channel;
  delete p.due;
}
function play(p, t) {
  const f = hz(p.degree),
    end = t + 1.8;
  if (!p.channel) p.channel = gain(1, bus);
  const pan = ac.createStereoPanner();
  pan.pan.value = clamp(p.x / RADIUS, -1, 1);
  pan.connect(p.channel);
  const env = gain(0, pan),
    vol = (0.085 - (0.055 * p.dist) / RADIUS) * (p.motion === 1 ? 0.83 : 1);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(vol, t + 0.014);
  env.gain.exponentialRampToValueAtTime(0.00001, end);
  if (p.motion < 0) {
    const bell = osc(f, 'sine', env, t, end),
      fm = gain(f * 0.74, bell.frequency);
    fm.gain.setTargetAtTime(0, t, 0.18);
    osc(f * 2.01, 'sine', fm, t, end);
  } else {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(env);
    filter.frequency.setValueAtTime(f * (p.motion ? 7 : 2.1), t);
    filter.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.31);
    osc(f, 'triangle', filter, t, end);
  }
  if (p.chime) {
    for (let i = 0; i < 3; i++) {
      const s = t + i * 0.08,
        ch = gain(0.014, pan);
      ch.gain.setTargetAtTime(0.00001, s, 0.2);
      osc(hz((p.degree % 5) + 13 + i), 'sine', ch, s, end);
    }
    p.chime = false;
  }
  p.ring = performance.now() + (t - ac.currentTime) * 1000;
}
function schedule() {
  if (ac.state !== 'running') return;
  if (nextTick < ac.currentTime) nextTick = ac.currentTime + 0.025;
  while (nextTick < ac.currentTime + 0.11) {
    const t = nextTick;
    for (const p of planes.slice(0, 24)) {
      const interval = 6 - 4 * clamp(((p.gs ?? 250) - 150) / 400);
      if (p.due == null) p.due = beat + (p.chime ? 0 : Math.floor((Math.random() * interval) / grid));
      if (beat >= p.due) {
        play(p, t);
        p.due = beat + Math.round(interval / grid) * (pulse ? 1 : 2);
      }
    }
    if (pulse && beat % 8 === 0 && planes.length) {
      const env = gain(0.05 + 0.1 * clamp(planes.length / 50), bus);
      env.gain.setTargetAtTime(0.00001, t, 0.074);
      const kick = osc(115, 'sine', env, t, t + 0.55);
      kick.frequency.setTargetAtTime(46, t, 0.035);
    }
    nextTick += grid;
    beat++;
  }
}
function initAudio() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const resume = ac.resume();
  master = gain(0.65, ac.destination);
  bus = ac.createDynamicsCompressor();
  bus.threshold.value = -20;
  bus.ratio.value = 4;
  bus.connect(master);
  wet = gain(0.75, master);
  const reverb = ac.createConvolver(),
    n = Math.floor(ac.sampleRate * 3.8),
    buffer = ac.createBuffer(2, n, ac.sampleRate);
  for (let j = 0; j < 2; j++) {
    const data = buffer.getChannelData(j);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  }
  reverb.buffer = buffer;
  bus.connect(reverb);
  reverb.connect(wet);
  const drone = gain(0, bus);
  drone.gain.setTargetAtTime(0.033, ac.currentTime, 0.6);
  for (const cents of [-4, 4]) {
    const o = ac.createOscillator();
    o.frequency.value = hz(5);
    o.detune.value = cents;
    o.connect(drone);
    o.start();
  }
  setInterval(schedule, 40);
  return resume;
}
$('start').onclick = async () => {
  try {
    await (ac ? ac.resume() : initAudio());
    schedule();
    $('start').hidden = $('hint').hidden = true;
    $('controls').hidden = false;
  } catch {
    $('hint').textContent = 'Audio unavailable. Tap to retry.';
  }
};
function level() {
  master.gain.setTargetAtTime(muted ? 0 : $('volume').value / 100, ac.currentTime, 0.025);
  $('waves').setAttribute('d', muted ? 'M16 9l6 6m0-6-6 6' : 'M16 9q3 3 0 6m3-9q6 6 0 12');
  $('mute').ariaLabel = muted ? 'Unmute' : 'Mute';
}
$('mute').onclick = () => {
  muted = !muted;
  level();
};
$('volume').oninput = () => {
  muted = false;
  level();
};
function mode(value) {
  pulse = value;
  wet.gain.setTargetAtTime(pulse ? 0.28 : 0.75, ac.currentTime, 0.15);
  for (const p of planes) delete p.due;
  $('pulse').setAttribute('aria-pressed', pulse);
  $('calm').setAttribute('aria-pressed', !pulse);
}
$('pulse').onclick = () => mode(true);
$('calm').onclick = () => mode(false);
function inspect(p) {
  selected = p?.hex;
  $('card').hidden = !p;
  if (!p) return;
  $('flight').textContent = p.label;
  $('type').textContent = p.t || '';
  $('details').textContent = [
    (p.alt_baro?.toLocaleString('en-GB') ?? '–') + ' ft',
    (p.gs ?? '–') + ' kt',
    p.motion > 0 ? 'Climbing' : p.motion < 0 ? 'Descending' : 'Level',
  ].join(' · ');
  $('note').textContent =
    pitch(p.degree) + '  /  ' + (p.motion > 0 ? 'Bright pluck' : p.motion < 0 ? 'Bell' : 'Warm pluck');
  $('note').style.color = p.ink;
}
function record(value) {
  clean = value;
  inspect();
  body.classList.toggle('clean', clean);
  resize();
}
canvas.onclick = (e) => {
  if (clean) return record(false);
  const dist = (p) => Math.hypot(p.sx - e.clientX, p.sy - e.clientY);
  inspect(planes.filter((p) => dist(p) < 22).sort((a, b) => dist(a) - dist(b))[0]);
};
$('close').onclick = () => inspect();
$('record').onclick = () => record(true);
onkeydown = (e) => {
  if (e.key === 'Escape') record(false);
};
$('full').onclick = async () => {
  const root = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  } catch {
    record(true);
  }
};

// Polls are serialized. The deadline survives switching between sources.
let failures = 0,
  deadline = 0,
  timer,
  epoch = 0,
  frames,
  index = 0;
function label(text) {
  $('status').textContent = text;
  body.classList.toggle('replay', replay);
  $('credit').textContent = (replay ? 'Replay' : 'Live') + ' data: adsb.lol (ODbL)';
}
function switchSource(useReplay) {
  clearTimeout(timer);
  epoch++;
  replay = useReplay;
  failures = 0;
  for (const p of planes) release(p);
  planes = [];
  inspect();
  $('count').textContent = '–';
  $('time').textContent = CITY;
  $('caption').textContent = 'Looking for flights';
  if (replay) runReplay(epoch);
  else poll(epoch);
}
async function runReplay(id) {
  label('Replay');
  try {
    if (!frames) frames = (await (await fetch('sample.json')).json()).frames;
    if (id !== epoch) return;
    index = 0;
    const step = () => {
      if (id !== epoch) return;
      ingest(frames[index], index === 0);
      index = (index + 1) % frames.length;
      timer = setTimeout(step, 10000);
    };
    step();
  } catch {
    if (id === epoch) {
      label('Offline');
      $('caption').textContent = 'Reconnect to load flights';
    }
  }
}
async function poll(id) {
  if (id !== epoch) return;
  const wait = deadline - Date.now();
  if (wait > 0) {
    label('Waiting');
    timer = setTimeout(() => poll(id), wait);
    return;
  }
  if (navigator.onLine === false) return switchSource(true);
  const controller = new AbortController(),
    stop = setTimeout(() => controller.abort(), 8500);
  deadline = Date.now() + 10000;
  if (!planes.length) label('Tuning in');
  try {
    const res = await fetch(FEED_URL, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) throw Error();
    const frame = await res.json();
    if (id !== epoch) return;
    if (
      !Array.isArray(frame.ac) ||
      !Number.isFinite(frame.now) ||
      Math.abs(Date.now() - frame.now) > 90000
    )
      throw Error();
    ingest(frame);
    label('Live');
    failures = 0;
  } catch {
    if (id !== epoch) return;
    failures++;
    deadline = Date.now() + (failures === 1 ? 20000 : 40000);
    if (failures >= 3) return switchSource(true);
    label('Retry ' + failures + '/3');
    if (!planes.length) $('caption').textContent = 'Tap status for replay';
  } finally {
    clearTimeout(stop);
  }
  timer = setTimeout(() => poll(id), Math.max(0, deadline - Date.now()));
}
$('source').onclick = () => switchSource(!replay);
addEventListener('offline', () => {
  if (!replay) switchSource(true);
});
switchSource(location.search.includes('replay') || !navigator.onLine);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
