/**
 * hero-canvas.js
 * Hardware-accelerated grid node canvas for the hero section.
 * Uses requestAnimationFrame with canvas 2D — no layout thrashing.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Brand palette
  const COLORS = {
    node:       'rgba(255, 200, 1, 0.55)',
    nodeGlow:   'rgba(255, 200, 1, 0.12)',
    nodeDim:    'rgba(17, 76, 90, 0.9)',
    edge:       'rgba(17, 76, 90, 0.6)',
    edgeActive: 'rgba(255, 200, 1, 0.18)',
    pulse:      'rgba(255, 153, 50, 0.6)',
  };

  const GRID_GAP  = 72;
  const NODE_R    = 2.2;
  const GLOW_R    = 16;

  let W, H, cols, rows;
  let nodes    = [];
  let edges    = [];
  let particles = [];
  let raf;
  let tick = 0;

  // Mouse position for parallax
  let mouse = { x: 0, y: 0 };

  // ── Build grid ────────────────────────────────────────────────
  function buildGrid() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;

    cols = Math.ceil(W / GRID_GAP) + 2;
    rows = Math.ceil(H / GRID_GAP) + 2;

    nodes = [];
    edges = [];

    const offsetX = (W % GRID_GAP) / 2;
    const offsetY = (H % GRID_GAP) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        nodes.push({
          x:       offsetX + c * GRID_GAP,
          y:       offsetY + r * GRID_GAP,
          r:       Math.random() < 0.06 ? NODE_R * 1.8 : NODE_R,
          bright:  Math.random() < 0.06,
          phase:   Math.random() * Math.PI * 2,
          speed:   0.3 + Math.random() * 0.5,
        });
      }
    }

    // Horizontal + vertical edges (sparse)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (c < cols - 1 && Math.random() < 0.35) {
          edges.push({ a: idx, b: idx + 1 });
        }
        if (r < rows - 1 && Math.random() < 0.35) {
          edges.push({ a: idx, b: idx + cols });
        }
      }
    }
  }

  // ── Emit a particle along a random edge ───────────────────────
  function emitParticle() {
    if (edges.length === 0) return;
    const edge = edges[Math.floor(Math.random() * edges.length)];
    const na = nodes[edge.a];
    const nb = nodes[edge.b];
    particles.push({
      ax: na.x, ay: na.y,
      bx: nb.x, by: nb.y,
      t:   0,
      speed: 0.006 + Math.random() * 0.008,
      color: Math.random() < 0.7 ? COLORS.edgeActive : COLORS.pulse,
    });
  }

  // ── Draw frame ────────────────────────────────────────────────
  function draw() {
    ctx.clearRect(0, 0, W, H);
    tick++;

    const mx = mouse.x || W / 2;
    const my = mouse.y || H / 2;
    const parallaxStrength = 0.012;

    // ── Edges
    for (const e of edges) {
      const na = nodes[e.a];
      const nb = nodes[e.b];
      ctx.beginPath();
      ctx.moveTo(na.x, na.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.strokeStyle = COLORS.edge;
      ctx.lineWidth   = 0.5;
      ctx.stroke();
    }

    // ── Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += p.speed;
      if (p.t >= 1) { particles.splice(i, 1); continue; }
      const px = p.ax + (p.bx - p.ax) * p.t;
      const py = p.ay + (p.by - p.ay) * p.t;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    // ── Nodes
    for (const n of nodes) {
      const alpha = 0.3 + 0.35 * Math.sin(tick * 0.012 * n.speed + n.phase);
      const px = n.x + (mx - W / 2) * parallaxStrength;
      const py = n.y + (my - H / 2) * parallaxStrength;

      if (n.bright) {
        const grad = ctx.createRadialGradient(px, py, 0, px, py, GLOW_R);
        grad.addColorStop(0, COLORS.nodeGlow);
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(px, py, GLOW_R, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(px, py, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.bright
        ? `rgba(255, 200, 1, ${alpha + 0.2})`
        : `rgba(17, 76, 90, ${alpha + 0.5})`;
      ctx.fill();
    }

    // ── Emit particles periodically
    if (tick % 18 === 0) emitParticle();

    raf = requestAnimationFrame(draw);
  }

  // ── Mouse tracking
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  // ── Resize handler (debounced)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(raf);
      buildGrid();
      draw();
    }, 150);
  }, { passive: true });

  // ── Init
  buildGrid();
  draw();

})();
