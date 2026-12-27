// One small demo per topic, keyed by the topic's `figure` name in content.js.
// Each gets: stage (where to draw), ui (adds controls) and say (the result line).
// These are toys that show the idea, not the real systems.
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}" ${extra}/>`;
const label = (x, y, text, extra = "") => `<text x="${x}" y="${y}" ${extra}>${text}</text>`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const C = "var(--c)", INK = "#17132b", PALE = "#e6e3f0";

const DEMOS = {
  "world-model": {
    ask: "Imagine more plans before moving",
    run(stage, ui, say) {
      const goal = [9, 1], start = [0, 4], walls = ["4,0", "4,1", "4,2", "4,3", "7,5", "7,4", "7,3"];
      const show = (n) => {
        const rnd = seeded(11);
        const plans = seq(n, () => {
          let [x, y] = start; const path = [[x, y]];
          for (let i = 0; i < 34 && (x !== goal[0] || y !== goal[1]); i++) {
            const [dx, dy] = [[1, 0], [1, 0], [0, 1], [0, -1], [-1, 0]][Math.floor(rnd() * 5)];
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || nx > 9 || ny < 0 || ny > 5 || walls.includes(`${nx},${ny}`)) continue;
            path.push([(x = nx), (y = ny)]);
          }
          return { path, left: Math.abs(x - goal[0]) + Math.abs(y - goal[1]) };
        });
        const best = plans.reduce((a, b) => (b.left < a.left ? b : a));
        const line = (p, s) => `<polyline points="${p.path.map(([x, y]) => `${x * 40 + 20},${y * 40 + 20}`).join(" ")}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${s}/>`;
        stage.innerHTML = svg(400, 240, seq(60, (i) => rect((i % 10) * 40 + 1, Math.floor(i / 10) * 40 + 1, 38, 38, walls.includes(`${i % 10},${Math.floor(i / 10)}`) ? INK : "#f1f0f7")).join("")
          + rect(goal[0] * 40 + 1, goal[1] * 40 + 1, 38, 38, C) + label(380, 33, "Goal", 'text-anchor="middle"')
          + plans.slice(0, 80).map((p) => line(p, `stroke="${INK}" stroke-opacity=".16" stroke-width="2"`)).join("") + line(best, `stroke="${INK}" stroke-width="5"`)
          + `<circle cx="20" cy="180" r="11" fill="${INK}"/>`);
        say(`Out of ${n} imagined ${n === 1 ? "plan" : "plans"}, the best one ${best.left ? `stops ${best.left} squares from the goal` : "reaches the goal"}. No real move was wasted.`);
      };
      ui.range("Plans imagined", 1, 400, 1, 3, show);
    },
  },
  agent: {
    ask: "Step through the loop",
    run(stage, ui, say) {
      const log = [["Task", "How many hours are in 6 weeks, less 8 hours of travel?"], ["Decide", "I need hours in 6 weeks. Use the calculator."], ["Tool", "6 × 7 × 24"], ["Result", String(6 * 7 * 24)], ["Decide", "Now take away the travel."], ["Tool", "1008 − 8"], ["Result", String(1008 - 8)], ["Answer", "1000 hours."]];
      let at = 1;
      const show = () => {
        stage.innerHTML = `<ol class="log">${log.slice(Math.max(0, at - 4), at).map(([k, v]) => `<li><b>${k}</b> ${v}</li>`).join("")}</ol>`;
        next.disabled = at === log.length;
        say(at === log.length ? "Done in two trips round the loop: decide, call a tool, read the result." : `Step ${at} of ${log.length}. The model sees everything above before it decides again.`);
      };
      const next = ui.button("Next step", () => { at++; show(); });
      ui.button("Start again", () => { at = 1; show(); });
      show();
    },
  },
  reward: {
    ask: "Reward correct answers and watch habits change",
    run(stage, ui, say) {
      const ways = [["Guess at once", 0.15], ["Work one step", 0.45], ["Work, then check", 0.9]];
      let pref, tries;
      const odds = () => { const e = pref.map(Math.exp), t = e[0] + e[1] + e[2]; return e.map((v) => v / t); };
      const show = () => {
        stage.innerHTML = svg(400, 210, odds().map((p, i) => label(0, i * 70 + 16, `${ways[i][0]}: right ${ways[i][1] * 100}% of the time`) + rect(0, i * 70 + 25, 400, 26, "#f1f0f7") + rect(0, i * 70 + 25, Math.max(3, p * 400), 26, i === 2 ? C : INK) + label(394, i * 70 + 43, `${Math.round(p * 100)}%`, `text-anchor="end"`)).join(""));
        say(`After ${tries} tries it picks the careful method ${Math.round(odds()[2] * 100)}% of the time.${tries ? " It only ever saw whether each answer was right." : ""}`);
      };
      const practise = (n) => {
        for (let k = 0; k < n; k++) {
          const p = odds(); let r = Math.random(), a = 0;
          while (a < 2 && (r -= p[a]) > 0) a++;
          const gain = (Math.random() < ways[a][1] ? 1 : 0) - p.reduce((s, q, i) => s + q * ways[i][1], 0);
          pref = pref.map((v, i) => v + 0.12 * gain * ((i === a) - p[i]));
        }
        tries += n; show();
      };
      const reset = () => { pref = [1.2, 0.6, 0]; tries = 0; show(); };
      ui.button("Practise 50 times", () => practise(50));
      ui.button("Start again", reset);
      reset();
    },
  },
  forgetting: {
    ask: "Mix old examples back in",
    run(stage, ui, say) {
      const A = [1, 0.5], B = [0.5, 1];
      ui.range("Old examples replayed during task B (%)", 0, 50, 1, 0, (pct) => {
        const w = [0, 0], a = [], b = [];
        const err = (x, y) => w[0] * x[0] + w[1] * x[1] - y;
        const learn = (x, y, rate) => { const e = err(x, y); w[0] -= rate * e * x[0]; w[1] -= rate * e * x[1]; };
        const skill = (e) => Math.max(0, 1 - Math.abs(e));
        for (let t = 0; t <= 100; t++) {
          a.push(skill(err(A, 1))); b.push(skill(err(B, -1)));
          for (let k = 0; k < 6; k++) {
            if (t < 50) learn(A, 1, 0.02);
            else { learn(B, -1, 0.02 * (1 - pct / 100)); learn(A, 1, 0.02 * (pct / 100)); }
          }
        }
        const path = (v) => v.map((s, i) => `${i ? "L" : "M"}${i * 4} ${190 - s * 165}`).join("");
        stage.innerHTML = svg(400, 215, rect(200, 10, 200, 182, "#f1f0f7") + label(0, 210, "Learning task A") + label(200, 210, "Learning task B")
          + `<path d="${path(b)}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/><path d="${path(a)}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${path(a)}" fill="none" stroke="${C}" stroke-width="5"/>`);
        say(`Solid line: task A, ending at ${Math.round(a[100] * 100)}%. Dotted line: task B, ending at ${Math.round(b[100] * 100)}%. ${pct ? "" : "With no replay, A is lost."}`);
      });
    },
  },
  recurrent: {
    ask: "Make the text longer",
    run(stage, ui, say) {
      ui.range("Tokens in the text", 2, 28, 1, 8, (n) => {
        const s = 200 / 28;
        let cells = "";
        for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) cells += rect(c * s, 22 + r * s, s - 1, s - 1, INK, 'rx="1"');
        for (let r = 0; r < n; r++) cells += rect(260, 22 + r * s, 60, s - 1, C);
        stage.innerHTML = svg(400, 226, label(0, 12, "Attention: look back at all") + label(260, 12, "Recurrent: update one memory") + cells);
        const pairs = (n * (n + 1)) / 2;
        say(`Attention makes ${pairs} comparisons. The recurrent layer makes ${n} updates, but must fit everything into a fixed-size memory.`);
      });
    },
  },
  experts: {
    ask: "Send a token through the router",
    run(stage, ui, say) {
      const scores = { "def": [0.9, 0.2, 0.1, 0.7, 0.3, 0.1], "7 × 8": [0.5, 0.95, 0.2, 0.1, 0.3, 0.2], "bonjour": [0.1, 0.1, 0.92, 0.2, 0.2, 0.75], "Paris": [0.1, 0.3, 0.6, 0.2, 0.96, 0.3] };
      ui.choice(Object.keys(scores), (token) => {
        const s = scores[token], top = s.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((v) => v[1]);
        stage.innerHTML = svg(400, 230, s.map((v, i) => { const on = top.includes(i); return `<line x1="90" y1="115" x2="250" y2="${20 + i * 38}" stroke="${INK}" stroke-width="${on ? 5 : 1.5}" opacity="${on ? 1 : 0.3}"/>` + rect(250, 4 + i * 38, 150, 32, on ? C : "#f1f0f7") + label(262, 24 + i * 38, `Expert ${i + 1}${on ? " runs" : ""}`); }).join("")
          + rect(0, 92, 96, 46, INK) + `<text x="48" y="120" text-anchor="middle" style="fill:#fff">${token}</text>`);
        say(`Experts ${top.map((i) => i + 1).sort().join(" and ")} run for “${token}”. The other four stay idle, so only a third of the expert weights are used.`);
      });
    },
  },
  adapter: {
    ask: "Change the adapter size",
    run(stage, ui, say) {
      ui.range("Adapter rank", 1, 64, 1, 8, (r) => {
        const w = Math.max(1.5, (r / 512) * 200);
        stage.innerHTML = svg(400, 215, rect(0, 10, 200, 200, PALE) + label(100, 114, "Frozen: 262,144", 'text-anchor="middle"') + label(218, 114, "+") + rect(240, 10, w, 200, INK) + label(248 + w, 114, "×") + rect(266 + w, 10, 400 - 266 - w, w, INK));
        const n = 2 * 512 * r;
        say(`You train ${n.toLocaleString("en")} numbers in place of 262,144. That is ${((n / 262144) * 100).toFixed(1)}% of this 512 by 512 layer.`);
      });
    },
  },
  denoise: {
    ask: "Fill in the masked words",
    run(stage, ui, say) {
      const words = "a small model can write in any order it likes".split(" "), passes = [[], [2, 9], [1, 4, 7], [0, 3, 6], [5, 8]];
      let at = 0;
      const show = () => {
        const done = passes.slice(0, at + 1).flat();
        stage.innerHTML = `<p class="words">${words.map((w, i) => `<span class="${passes[at].includes(i) ? "new" : done.includes(i) ? "on" : ""}">${done.includes(i) ? w : "&nbsp;"}</span>`).join("")}</p>`;
        next.disabled = at === passes.length - 1;
        say(at ? `Pass ${at} of 4: ${done.length} of ${words.length} words filled. ${at === 4 ? "Writing left to right would take 10 steps." : "The surest words come first, wherever they sit."}` : "Everything starts masked.");
      };
      const next = ui.button("Next pass", () => { at++; show(); });
      ui.button("Start again", () => { at = 0; show(); });
      show();
    },
  },
  robot: {
    ask: "Move the block and the arm follows",
    run(stage, ui, say) {
      let x = 290, y = 150;
      const show = () => {
        const bx = 110, by = 205, L1 = 120, L2 = 110, dx = x - bx, dy = y - by, d = Math.hypot(dx, dy) || 1;
        const reach = Math.min(Math.max(d, 12), L1 + L2 - 0.01);
        const a = Math.atan2(dy, dx) - Math.acos((L1 * L1 + reach * reach - L2 * L2) / (2 * L1 * reach));
        const ex = bx + Math.cos(a) * L1, ey = by + Math.sin(a) * L1, hx = bx + (dx / d) * reach, hy = by + (dy / d) * reach;
        const ok = d <= L1 + L2 && d >= 12;
        stage.innerHTML = svg(400, 230, `<path d="M0 214H400" stroke="${INK}" stroke-width="3"/>` + rect(x - 15, y - 15, 30, 30, C, `stroke="${INK}" stroke-width="2"`)
          + `<path d="M${bx} ${by}L${ex} ${ey}L${hx} ${hy}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
          + [[bx, by], [ex, ey]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="4" fill="#fff"/>`).join("") + `<circle cx="${hx}" cy="${hy}" r="7" fill="${C}" stroke="${INK}" stroke-width="3"/>`);
        say(ok ? "Reached. A robot model has to learn this move from camera images and an instruction." : "Out of reach. Failure cases like this are the ones worth recording.");
      };
      const h = ui.range("Block, left to right", 20, 380, 1, x, (v) => { x = v; show(); });
      const v = ui.range("Block, low to high", 15, 195, 1, 210 - y, (n) => { y = 210 - n; show(); });
      stage.style.cursor = "crosshair";
      stage.onpointermove = (e) => {
        const box = stage.firstChild.getBoundingClientRect();
        if (e.pointerType === "touch") return; // on touch, the sliders leave scrolling alone
        h.value = x = Math.min(380, Math.max(20, ((e.clientX - box.left) / box.width) * 400));
        y = Math.min(195, Math.max(15, ((e.clientY - box.top) / box.height) * 230));
        v.value = 210 - y;
        show();
      };
    },
  },
  proof: {
    ask: "Try to prove it",
    run(stage, ui, say) {
      const tries = {
        "rfl": [false, "Rejected. Lean adds by unfolding the right-hand number, so 0 + n does not simplify by itself."],
        "Nat.zero_add n": [true, "Accepted. This library fact states exactly the goal."],
        "Nat.add_comm n 0": [false, "Rejected. That proves n + 0 = 0 + n, which is a different statement."],
      };
      ui.choice(Object.keys(tries), (t) => {
        const [ok, why] = tries[t];
        stage.innerHTML = `<div class="verdict" style="${ok ? "background:var(--c)" : ""}"><code>theorem (n : Nat) :</code><code>&nbsp;&nbsp;0 + n = n :=</code><code>&nbsp;&nbsp;${t}</code><p style="margin-top:14px"><b>${ok ? "Proof accepted" : "Proof rejected"}</b></p></div>`;
        say(why);
      });
    },
  },
  retrieval: {
    ask: "Search this site’s own notes",
    run(stage, ui, say) {
      const stop = new Set("a an and the of to in it is that for on with how do does what why can from by or not one more i my be as at so".split(" "));
      const terms = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !stop.has(w)).map((w) => w.replace(/(ing|ed|s)$/, ""));
      const docs = TOPICS.map((t) => ({ title: t.title, words: terms([t.title, t.what, t.why, t.build].join(" ")) }));
      const rarity = (w) => Math.log(1 + docs.length / (1 + docs.filter((d) => d.words.includes(w)).length));
      const safe = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
      ui.text("Your question", "How can a robot learn from mistakes?", (q) => {
        const ask = [...new Set(terms(q))];
        const hits = docs.map((d) => ({ d, s: ask.reduce((t, w) => t + (d.words.includes(w) ? rarity(w) : 0), 0) })).filter((h) => h.s).sort((a, b) => b.s - a.s).slice(0, 3);
        stage.innerHTML = svg(400, 200, hits.map((h, i) => rect(0, i * 66 + 24, Math.max(4, (h.s / hits[0].s) * 400), 24, i ? INK : C) + label(0, i * 66 + 16, safe(h.d.title))).join(""));
        say(hits.length ? `Best match: ${hits[0].d.title}. A model would now answer using that note.` : "Nothing matches. A good system should say so and not make up an answer.");
      });
    },
  },
  feature: {
    ask: "Find the unit that means “animal”",
    run(stage, ui, say) {
      const names = ["Animal", "Vehicle", "Plant", "Small"], words = { cat: [1, 0, 0, 0.7], horse: [1, 0, 0, 0], van: [0, 1, 0, 0], rose: [0, 0, 1, 0.6] };
      ui.choice(Object.keys(words), (w) => {
        const f = words[w];
        // Raw units are fixed mixtures of the four features, so every one is a blur of meanings.
        const raw = seq(24, (i) => { const r = seeded(i + 5); return f.reduce((s, v) => s + v * r(), 0) / 1.8; });
        stage.innerHTML = svg(400, 220, label(0, 14, "Raw units: hard to read") + raw.map((v, i) => rect((i % 6) * 31, 26 + Math.floor(i / 6) * 31, 27, 27, INK, `opacity="${(0.07 + v * 0.93).toFixed(2)}"`)).join("")
          + label(230, 14, "Features: easy to name") + f.map((v, i) => rect(230, 26 + i * 31, 27, 27, v ? C : "#f1f0f7") + label(268, 44 + i * 31, names[i])).join(""));
        say(`“${w}” wakes many raw units at once, but only ${f.map((v, i) => (v ? names[i].toLowerCase() : "")).filter(Boolean).join(" and ")} among the features. These features are set by hand here.`);
      });
    },
  },
};
