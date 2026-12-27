// The hero background: a 2-12-12-1 neural network trained live with Adam.
// The colours show what it currently predicts for every spot on the canvas.
(() => {
  const canvas = document.getElementById("field");
  const hero = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const status = document.getElementById("net-status");
  const pauseButton = document.getElementById("net-pause");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SIZES = [2, 12, 12, 1];
  const MAX_STEPS = 2400;
  // Predicted blue to predicted orange. All are light enough for dark text.
  const BANDS = [[104, 176, 255], [143, 198, 255], [184, 219, 255], [222, 237, 255], [255, 240, 214], [255, 214, 160], [255, 181, 128], [255, 148, 104]];
  const GW = 72, GH = 44, IW = 600, IH = 368;
  const grid = new Float32Array(GW * GH);
  const small = document.createElement("canvas");
  small.width = IW; small.height = IH;
  const smallCtx = small.getContext("2d");
  const image = smallCtx.createImageData(IW, IH);
  const pixels = new Uint32Array(image.data.buffer);
  const bands = new Uint8Array(GW * GH);
  const PAINT = BANDS.map(([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
  const COL = Array.from({ length: IW }, (_, x) => Math.floor((x / (IW - 1)) * (GW - 1.001)));
  const FRAC = COL.map((c, x) => (x / (IW - 1)) * (GW - 1.001) - c);

  let layers, points, step, paused = false, visible = true, frame = 0, aspect = 1.6;

  const reset = () => {
    step = 0;
    layers = SIZES.slice(1).map((n, l) => {
      const m = SIZES[l], size = n * (m + 1); // the last column is the bias
      const w = Float64Array.from({ length: size }, () => (Math.random() * 2 - 1) * Math.sqrt(3 / m));
      return { n, m, w, g: new Float64Array(size), a: new Float64Array(size), b: new Float64Array(size), out: new Float64Array(n), d: new Float64Array(n) };
    });
  };

  // Raw score: above 0 leans orange, below 0 leans blue.
  const score = (x, y) => {
    let input = [x * 1.6, y * 1.6];
    layers.forEach((L, l) => {
      for (let i = 0; i < L.n; i++) {
        const row = i * (L.m + 1);
        let s = L.w[row + L.m];
        for (let j = 0; j < L.m; j++) s += L.w[row + j] * input[j];
        L.out[i] = l < layers.length - 1 ? Math.tanh(s) : s;
      }
      input = L.out;
    });
    return input[0];
  };
  const forward = (x, y) => 1 / (1 + Math.exp(-score(x, y)));
  // Scores where the prediction crosses 1/8, 2/8 ... 7/8.
  const EDGES = [1, 2, 3, 4, 5, 6, 7].map((k) => Math.log(k / (8 - k)));

  const train = () => {
    layers.forEach((L) => L.g.fill(0));
    for (const p of points) {
      layers[2].d[0] = forward(p.x, p.y) - p.kind;
      for (let l = 2; l >= 0; l--) {
        const L = layers[l], prev = l ? layers[l - 1].out : [p.x * 1.6, p.y * 1.6];
        for (let i = 0; i < L.n; i++) {
          const row = i * (L.m + 1);
          for (let j = 0; j < L.m; j++) L.g[row + j] += L.d[i] * prev[j];
          L.g[row + L.m] += L.d[i];
        }
        if (l) for (let j = 0; j < L.m; j++) {
          let s = 0;
          for (let i = 0; i < L.n; i++) s += L.d[i] * L.w[i * (L.m + 1) + j];
          layers[l - 1].d[j] = s * (1 - prev[j] * prev[j]);
        }
      }
    }
    step++;
    const ca = 1 - 0.9 ** step, cb = 1 - 0.999 ** step;
    for (const L of layers) for (let k = 0; k < L.w.length; k++) {
      const g = L.g[k] / points.length + 0.0004 * L.w[k];
      L.a[k] = 0.9 * L.a[k] + 0.1 * g;
      L.b[k] = 0.999 * L.b[k] + 0.001 * g * g;
      L.w[k] -= 0.012 * (L.a[k] / ca) / (Math.sqrt(L.b[k] / cb) + 1e-8);
    }
  };

  const scatter = () => {
    const wide = aspect > 1;
    const spin = Math.random() * Math.PI * 2;
    points = [];
    // An orange cluster wrapped by blue points: no straight line can split them.
    // Kept clear of the headline: right side on wide screens, lower part on phones.
    const cx = wide ? aspect * 0.56 : 0, cy = wide ? -0.12 : 0.36, sx = wide ? Math.min(1, aspect * 0.6) : aspect * 1.15, sy = wide ? 1 : 0.42;
    for (let i = 0; i < 26; i++) {
      const t = spin + (i / 26) * Math.PI * 1.55, r = 0.56 + Math.random() * 0.12;
      points.push({ x: cx + Math.cos(t) * r * sx, y: cy + Math.sin(t) * r * sy, kind: 0 });
    }
    for (let i = 0; i < 18; i++) {
      const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.3;
      points.push({ x: cx + Math.cos(t) * r * sx, y: cy + Math.sin(t) * r * sy, kind: 1 });
    }
    reset();
  };

  const draw = () => {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      grid[j * GW + i] = score(((i / (GW - 1)) * 2 - 1) * aspect, (j / (GH - 1)) * 2 - 1);
    }
    const bandOf = (v) => { let b = 0; while (b < 7 && v > EDGES[b]) b++; return b; };
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) bands[j * GW + i] = bandOf(grid[j * GW + i]);
    for (let y = 0, k = 0; y < IH; y++) {
      const gy = (y / (IH - 1)) * (GH - 1.001), j = gy | 0, fy = gy - j;
      for (let x = 0; x < IW; x++, k++) {
        const o = j * GW + COL[x], b = bands[o];
        // Most cells are one flat colour, so only blend where the corners differ.
        if (b === bands[o + 1] && b === bands[o + GW] && b === bands[o + GW + 1]) { pixels[k] = PAINT[b]; continue; }
        const fx = FRAC[x], top = grid[o] + (grid[o + 1] - grid[o]) * fx, low = grid[o + GW] + (grid[o + GW + 1] - grid[o + GW]) * fx;
        pixels[k] = PAINT[bandOf(top + (low - top) * fy)];
      }
    }
    smallCtx.putImageData(image, 0, 0);
    const W = canvas.width, H = canvas.height, r = 6 * devicePixelRatio;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, W, H);
    ctx.lineWidth = 2 * devicePixelRatio;
    ctx.strokeStyle = "#fff";
    for (const p of points) {
      const x = ((p.x / aspect + 1) / 2) * W, y = ((p.y + 1) / 2) * H;
      ctx.beginPath();
      if (p.kind) ctx.rect(x - r, y - r, r * 2, r * 2); else ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = p.kind ? "#c2330a" : "#1446d8";
      ctx.fill();
      ctx.stroke();
    }
    const right = points.filter((p) => (forward(p.x, p.y) > 0.5) === !!p.kind).length;
    status.textContent = `After ${step.toLocaleString("en")} steps it sorts ${right} of ${points.length} points correctly.`;
  };

  // With reduced motion, learn out of sight and show only the finished map.
  const settle = () => { for (let i = 0; i < 700; i++) train(); draw(); };
  const wake = () => { if (calm) settle(); else if (!frame) frame = requestAnimationFrame(tick); };
  let limit = MAX_STEPS;
  function tick() {
    frame = 0;
    if (paused || !visible) return;
    for (let i = 0; i < 4; i++) train();
    if ((step / 4) % 2 < 1 || step >= limit) draw(); // every other frame keeps scrolling light
    if (step < limit) frame = requestAnimationFrame(tick);
  }

  const resize = () => {
    const { width, height } = hero.getBoundingClientRect();
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    const next = width / height;
    if (points) points.forEach((p) => { p.x *= next / aspect; });
    aspect = next;
    if (points) draw();
  };

  let pressed = [0, 0];
  hero.addEventListener("pointerdown", (event) => { pressed = [event.clientX, event.clientY]; });
  hero.addEventListener("click", (event) => {
    if (event.target.closest("a, button, label, input, h1, p")) return;
    // Letting go after dragging to select text is not a request for a new point.
    if (Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 6) return;
    const box = hero.getBoundingClientRect();
    points.push({
      x: (((event.clientX - box.left) / box.width) * 2 - 1) * aspect,
      y: ((event.clientY - box.top) / box.height) * 2 - 1,
      kind: Number(document.querySelector("input[name=kind]:checked").value),
    });
    if (points.length > 160) points.shift();
    limit = step + 1500;
    draw();
    if (!paused) wake();
  });
  const setPaused = (value) => {
    paused = value;
    pauseButton.textContent = paused ? "Resume learning" : "Pause learning";
  };
  document.getElementById("net-new").addEventListener("click", () => { limit = MAX_STEPS; setPaused(false); scatter(); draw(); wake(); });
  pauseButton.addEventListener("click", () => {
    setPaused(!paused);
    if (!paused) { limit = Math.max(limit, step + 600); wake(); }
  });
  pauseButton.hidden = calm;

  resize();
  scatter();
  for (let i = 0; i < 40; i++) train();
  draw();
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !paused && step < limit) wake(); }).observe(hero);
  wake();
})();
