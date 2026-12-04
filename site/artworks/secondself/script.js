{
  const TWIST = 0.75;
  const SPREAD = 0.16;
  const FLOW = 0.3;
  const HAZE = 1.6;
  const LENS = 130;
  const FIG = 10;
  const WIDEN = 1.2;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('room'), ctx = canvas.getContext('2d');
  const { cols, rows, walls } = WALLS, N = walls.length, CELL = FIG / rows;
  const SR = SELF.length, SC = SELF[0].length, fw = FIG * SC / SR;
  const spans = [];
  for (let r = 0; r < SR; r++) {
    const row = SELF[r], out = [];
    let c = 0;
    while (c < SC) { if (row[c] !== '1') { c++; continue; } let e = c; while (e < SC && row[e] === '1') e++; out.push([c / SC * fw - fw / 2, e / SC * fw - fw / 2]); c = e; }
    spans.push(out);
  }
  const spansAt = v => spans[Math.min(SR - 1, Math.max(0, Math.floor(v * SR)))];
  const dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric' });
  const dates = typeof ARCHIVE !== 'undefined' ? ARCHIVE : [];
  const R = walls.map((w, k) => ({
    name: w.name, slug: w.slug, likes: w.likes, k, hover: 0,
    lines: Math.round(26 + Math.sqrt(w.likes) * 4.2),
    dots: w.lit.map(([c, r, rel], i) => {
      const e = dates[k] && dates[k][i];
      return { s: (c - cols / 2 + 0.5) * CELL, v: (r + 0.5) / rows, rel, date: e ? dayFmt.format(new Date(e[0] * 1000)) : '' };
    })
  }));
  function place(k, s, v, t) {
    const kk = k - (N - 1) / 2;
    const th = kk * SPREAD + TWIST * (v - 0.5) + 0.12 * Math.sin(v * 3 + k * 1.3);
    const w = s * WIDEN;
    const fx = kk * 0.12 * Math.cos(v * 2.4 + k), fz = kk * 0.45;
    const sway = FLOW * (0.9 * Math.sin(v * 4.6 + t * 0.4 + k * 0.9) + 0.45 * Math.sin(w * 0.9 + t * 0.3 + k + v * 2));
    const lift = FLOW * 0.35 * Math.sin(w * 1.3 + t * 0.35 + k * 2);
    return [w * Math.cos(th) + fx + sway * 0.5, FIG * (1 - v) + lift * Math.abs(w) / 3, w * Math.sin(th) + fz + sway];
  }
  let yaw = 0.24, pitch = 0.06, vyaw = 0, vpitch = 0, dist = 30, F = 1, cx = 0, cy = 0, cam;
  function setCamera() {
    const c = [0, FIG / 2, 0];
    const pos = [c[0] + dist * Math.sin(yaw) * Math.cos(pitch), c[1] + dist * Math.sin(pitch), c[2] - dist * Math.cos(yaw) * Math.cos(pitch)];
    let f = c.map((v, i) => v - pos[i]); const fl = Math.hypot(...f); f = f.map(v => v / fl);
    let r = [f[2], 0, -f[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
    cam = { pos, f, r, u: [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]] };
  }
  function project(p) {
    const d0 = p[0] - cam.pos[0], d1 = p[1] - cam.pos[1], d2 = p[2] - cam.pos[2];
    const z = d0 * cam.f[0] + d1 * cam.f[1] + d2 * cam.f[2];
    if (z < 0.5) return null;
    return [cx + F * (d0 * cam.r[0] + d1 * cam.r[1] + d2 * cam.r[2]) / z, cy - F * (d0 * cam.u[0] + d1 * cam.u[1] + d2 * cam.u[2]) / z, z];
  }
  const scene = document.createElement('canvas'), sctx = scene.getContext('2d');
  const small = document.createElement('canvas'), mctx = small.getContext('2d');
  const fog = document.createElement('canvas'), gctx = fog.getContext('2d');
  const lens = document.createElement('canvas'), lctx = lens.getContext('2d');
  const glowC = document.createElement('canvas'), octx = glowC.getContext('2d');
  const RESIN = [98, 112, 132];
  function spr(size, a) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    const rc = RESIN.join(','); g.addColorStop(0, 'rgba(' + rc + ',' + a + ')'); g.addColorStop(0.35, 'rgba(' + rc + ',' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(' + rc + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, size, size); return c;
  }
  const ORB = spr(96, 1), PIN = spr(24, 1);
  const gt = document.createElement('canvas'); gt.width = gt.height = 128;
  { const g = gt.getContext('2d'), im = g.createImageData(128, 128);
    for (let i = 0; i < im.data.length; i += 4) { const n = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); }
  const grain = ctx.createPattern(gt, 'repeat');
  let dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = scene.width = lens.width = Math.round(innerWidth * dpr);
    canvas.height = scene.height = lens.height = Math.round(innerHeight * dpr);
    small.width = fog.width = glowC.width = Math.round(canvas.width / 2);
    small.height = fog.height = glowC.height = Math.round(canvas.height / 2);
    cx = canvas.width / 2; cy = canvas.height / 2;
    F = Math.min(canvas.height * 0.78, canvas.width * (canvas.width < canvas.height ? 0.95 : 0.62)) * dist / (FIG * 1.15);
  }
  window.addEventListener('resize', resize);
  resize();
  let pts = [];
  function drawSculpture(t) {
    sctx.clearRect(0, 0, scene.width, scene.height);
    octx.clearRect(0, 0, glowC.width, glowC.height);
    pts = [];
    sctx.lineCap = 'round';
    const order = R.map(r => [r, project(place(r.k, 0, 0.5, t))]).sort((a, b) => (b[1] ? b[1][2] : 0) - (a[1] ? a[1][2] : 0));
    for (const [rb] of order) {
      const c0 = project(place(rb.k, 0, 0.5, t)), depth = c0 ? Math.max(0.45, Math.min(1.25, (dist + 1.5 - (c0[2] - dist) * 2.2) / dist)) : 1;
      rb.depth = depth;
      const a = (0.2 + 0.2 * rb.hover) * depth;
      sctx.strokeStyle = 'rgba(92,106,126,' + a + ')';
      sctx.lineWidth = Math.max(0.6, dpr * 0.7);
      const BANDS = 32;
      for (let j = 0; j < BANDS; j++) {
        const v0 = j / BANDS, v1 = (j + 1) / BANDS, sp = spansAt((v0 + v1) / 2);
        for (const [s0, s1] of sp) {
          const A = project(place(rb.k, s0, v0, t)), B = project(place(rb.k, s1, v0, t)), C = project(place(rb.k, s1, v1, t)), Dp = project(place(rb.k, s0, v1, t));
          if (!A || !B || !C || !Dp) continue;
          const pa = place(rb.k, s0, v0, t), pb = place(rb.k, s1, v0, t);
          const facing = Math.abs(pb[2] - pa[2]) / (Math.hypot(pb[0] - pa[0], pb[2] - pa[2]) + 1e-6);
          const tone = 0.045 + 0.06 * facing;
          sctx.fillStyle = 'rgba(96,110,130,' + (tone * depth) + ')';
          sctx.beginPath(); sctx.moveTo(A[0], A[1]); sctx.lineTo(B[0], B[1]); sctx.lineTo(C[0], C[1]); sctx.lineTo(Dp[0], Dp[1]); sctx.closePath(); sctx.fill();
        }
      }
      sctx.beginPath();
      for (let j = 1; j < rb.lines; j++) {
        const v = j / rb.lines;
        for (const [s0, s1] of spansAt(v)) {
          let first = true;
          for (let q = 0; q <= 8; q++) {
            const p = project(place(rb.k, s0 + (s1 - s0) * q / 8, v, t)); if (!p) { first = true; continue; }
            first ? sctx.moveTo(p[0], p[1]) : sctx.lineTo(p[0], p[1]); first = false;
          }
        }
      }
      sctx.stroke();
      const dim = Math.min(1, Math.sqrt(260 / rb.likes)) * (1 + 0.7 * rb.hover) * rb.depth;
      rb.dots.forEach((d, i) => {
        const p = project(place(rb.k, d.s, d.v, t)); if (!p) return;
        pts.push([p[0], p[1], rb, d]);
        const u = F * CELL / p[2];
        if (d.rel === 2) {
          const r = u * 5.5 * (reduced ? 1 : 0.85 + 0.15 * Math.sin(t * 0.6 + i * 2.1));
          octx.globalAlpha = Math.min(1, 0.22 * dim);
          octx.drawImage(ORB, p[0] / 2 - r / 4, p[1] / 2 - r / 4, r / 2, r / 2);
        } else {
          const r = u * (d.rel === 1 ? 1.0 : 0.75);
          sctx.globalAlpha = Math.min(1, (d.rel === 1 ? 0.55 : 0.28) * dim);
          sctx.drawImage(PIN, p[0] - r, p[1] - r, r * 2, r * 2);
          sctx.globalAlpha = 1;
        }
      });
      octx.globalAlpha = 1;
    }
  }
  const cloud = document.createElement('canvas');
  const steps = Array.from({ length: 7 }, () => document.createElement('canvas'));
  function blur(src, dst, r) {
    if (dst.width !== small.width || dst.height !== small.height) { dst.width = small.width; dst.height = small.height; }
    const f = Math.max(1 / 64, Math.min(1, 2 / Math.max(1, r)));
    let w = dst.width, h = dst.height, from = src, fw = src.width, fh = src.height, i = 0;
    while (w * 0.5 >= dst.width * f && i < steps.length) {
      w = Math.max(1, Math.round(w * 0.5)); h = Math.max(1, Math.round(h * 0.5));
      const c = steps[i++]; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.clearRect(0, 0, w, h); x.drawImage(from, 0, 0, fw, fh, 0, 0, w, h);
      from = c; fw = w; fh = h;
    }
    const d = dst.getContext('2d'); d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high';
    d.clearRect(0, 0, dst.width, dst.height);
    d.drawImage(from, 0, 0, fw, fh, 0, 0, dst.width, dst.height);
  }
  let px = -1e4, py = -1e4, lensOn = 0;
  function composite(t) {
    const W = canvas.width, H = canvas.height;
    const flo = project([0, 0, 0]), horizon = flo ? flo[1] - F * 1.2 / flo[2] : H * 0.8;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#d9dadc'); bg.addColorStop(Math.max(0.05, Math.min(0.95, horizon / H)), '#e9e9e8'); bg.addColorStop(1, '#f1f1ef');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const key = ctx.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.3, H * 0.2, Math.max(W, H) * 0.8);
    key.addColorStop(0, 'rgba(255,255,255,0.55)'); key.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = key; ctx.fillRect(0, 0, W, H);
    if (flo) {
      ctx.save();
      ctx.translate(flo[0] + F * 1.2 / flo[2], flo[1] + F * 0.1 / flo[2]); ctx.scale(1, 0.14);
      const rr = F * 4.2 / flo[2], g = ctx.createRadialGradient(0, 0, 0, 0, 0, rr);
      g.addColorStop(0, 'rgba(70,74,84,0.42)'); g.addColorStop(0.55, 'rgba(70,74,84,0.16)'); g.addColorStop(1, 'rgba(70,74,84,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    blur(glowC, small, small.height / 90);
    blur(scene, fog, small.height / 60 * HAZE);
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.5; ctx.drawImage(fog, 0, 0, W, H);
    blur(fog, cloud, small.height / 4);
    ctx.globalAlpha = 0.8; ctx.drawImage(cloud, 0, 0, W, H); ctx.drawImage(cloud, 0, 0, W, H);
    const rod = Math.max(3, Math.round(4 * dpr));
    ctx.globalAlpha = 0.07;
    for (let x = 0; x < W; x += rod) {
      const off = Math.sin(x * 0.11 + t * 0.2) * rod * 1.6 + Math.sin(x * 0.023) * rod * 3;
      ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(scene, x, 0, rod, H, x + off, 0, rod, H);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(small, 0, 0, W, H);
    if (lensOn > 0.01) {
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, W, H); lctx.drawImage(scene, 0, 0);
      lctx.globalCompositeOperation = 'destination-in';
      const r = LENS * dpr, g = lctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(0,0,0,' + lensOn + ')'); g.addColorStop(0.6, 'rgba(0,0,0,' + lensOn * 0.6 + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1; ctx.drawImage(lens, 0, 0);
    }
    ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
    v.addColorStop(0, 'rgba(60,62,68,0)'); v.addColorStop(1, 'rgba(60,62,68,0.16)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.05; ctx.fillStyle = grain; ctx.save(); ctx.translate((t * 37 % 1) * 64 | 0, (t * 53 % 1) * 64 | 0);
    ctx.fillRect(-64, -64, W + 128, H + 128); ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawDates() {
    if (lensOn < 0.05 || dragging) return;
    const reach = LENS * dpr * 0.85, near = [];
    for (const [x, y, rb, d] of pts) {
      if (!d.date || (hovered && rb !== hovered)) continue;
      const dist = Math.hypot(x - px, y - py);
      if (dist < reach) near.push([dist, x, y, d.date]);
    }
    if (!near.length) return;
    near.sort((a, b) => a[0] - b[0]);
    const fs = Math.round(9.5 * dpr), pad = 2 * dpr, lift = 5 * dpr, placed = [];
    ctx.font = fs + 'px Helvetica, "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (const [dist, x, y, label] of near) {
      if (placed.length >= 48) break;
      const w = ctx.measureText(label).width + pad * 2, h = fs + pad;
      const bx = x - w / 2, by = y - lift - h;
      if (placed.some(([qx, qy, qw, qh]) => bx < qx + qw && bx + w > qx && by < qy + qh && by + h > qy)) continue;
      placed.push([bx, by, w, h]);
      const a = lensOn * Math.max(0, 1 - (dist / reach) ** 2);
      ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#f3f2ef'; ctx.fillRect(bx, by, w, h);
      ctx.globalAlpha = a; ctx.fillStyle = '#111';
      ctx.fillText(label, x, y - lift - pad);
      ctx.beginPath(); ctx.arc(x, y, 1.3 * dpr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  let hovered = null, inside = false;
  function frame(now) {
    const t = reduced ? 0 : now / 1000;
    if (!dragging) { yaw += vyaw; pitch += vpitch; vyaw = 0; vpitch = 0; }
    pitch = Math.max(-0.5, Math.min(0.7, pitch));
    setCamera();
    for (const rb of R) rb.hover += ((rb === hovered ? 1 : 0) - rb.hover) * 0.12;
    lensOn += ((inside ? 1 : 0) - lensOn) * 0.08;
    drawSculpture(t);
    composite(t);
    drawDates();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  let dragging = false, moved = 0, lx = 0, ly = 0;
  function ribbonAt(x, y) {
    let best = null, bd = 22 * dpr;
    for (const [qx, qy, rb] of pts) { const d = Math.hypot(qx - x, qy - y); if (d < bd) { bd = d; best = rb; } }
    return best;
  }
  canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    px = e.clientX * dpr; py = e.clientY * dpr; inside = true;
    if (dragging) {
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.006; pitch += dy * 0.004;
    }
    hovered = dragging ? null : ribbonAt(px, py);
    canvas.style.cursor = dragging ? 'grabbing' : hovered ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerup', e => {
    dragging = false;
    if (moved < 6) { const rb = ribbonAt(e.clientX * dpr, e.clientY * dpr); if (rb) location.href = 'archive.html#' + rb.slug; }
  });
  canvas.addEventListener('pointerleave', () => { inside = false; hovered = null; });
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') vyaw = 0.06; else if (e.key === 'ArrowRight') vyaw = -0.06;
    else if (e.key === 'ArrowUp') vpitch = -0.04; else if (e.key === 'ArrowDown') vpitch = 0.04;
  });
  const nav = document.getElementById('layers');
  for (const rb of R) {
    const a = document.createElement('a'); a.href = 'archive.html#' + rb.slug; a.textContent = rb.name + ', ' + rb.likes + ' likes';
    a.addEventListener('focus', () => { hovered = rb; }); a.addEventListener('blur', () => { if (hovered === rb) hovered = null; });
    nav.append(a);
  }
}
