const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } },
};
const COLOURS = ["blue", "orange", "yellow", "pink", "green", "lilac"];
const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const drawing = (t) => { const box = el("div"); box.innerHTML = figure(t.figure); return box.firstChild; };

const topics = TOPICS.map((t, i) => ({
  ...t, i, id: slug(t.title), colour: `var(--${COLOURS[i % COLOURS.length]})`,
  text: [t.title, t.tag, t.what, t.why, t.paper, t.build].join(" ").toLowerCase(),
}));
const byId = (id) => topics.find((t) => t.id === id);
let studied = new Set(store.get("vedai-studied", []).filter(byId));
let current = null;

/* Topic list */
for (const t of topics) {
  const item = el("li");
  t.link = Object.assign(el("a"), { href: `#${t.id}` });
  t.paperLink = TOPICS[t.i].link;
  t.link.style.setProperty("--c", t.colour);
  t.tick = el("span");
  t.link.append(drawing(t), el("span", t.title), t.tick);
  item.append(t.link);
  t.item = item;
  $("list").append(item);
}

const showProgress = () => {
  for (const t of topics) {
    t.tick.innerHTML = studied.has(t.id) ? '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg><span class="sr-only">Studied</span>' : "";
  }
  $("progress").max = topics.length;
  $("progress").value = studied.size;
  $("progress-text").textContent = `${studied.size} of ${topics.length} studied`;
};

/* Demo controls */
const controls = (box) => ({
  button(text, run) {
    const b = Object.assign(el("button", text), { type: "button" });
    b.addEventListener("click", run);
    box.append(b);
    return b;
  },
  choice(names, run) {
    const all = names.map((name) => this.button(name, () => pick(name)));
    const pick = (name) => { all.forEach((b, i) => b.setAttribute("aria-pressed", names[i] === name)); run(name); };
    pick(names[0]);
  },
  range(text, min, max, step, value, run) {
    const wrap = el("label"), number = el("span"), input = el("input");
    Object.assign(input, { type: "range", min, max, step });
    input.value = value;
    const update = () => run(Number(input.value));
    if (text.startsWith("Block")) wrap.append(text, input); // position needs no number
    else {
      wrap.append(`${text}: `, number, input);
      number.textContent = value;
      input.addEventListener("input", () => { number.textContent = input.value; });
    }
    input.addEventListener("input", update);
    box.append(wrap);
    update();
    return input;
  },
  text(text, value, run) {
    const wrap = el("label", text), input = el("input");
    Object.assign(input, { type: "text", value, autocomplete: "off" });
    input.addEventListener("input", () => run(input.value));
    wrap.append(input);
    box.append(wrap);
    run(value);
  },
});

const buildDemo = (t) => {
  const box = el("div", "", "demo"), stage = el("div", "", "stage"), say = el("output", "", "say"), panel = el("div", "", "controls");
  const demo = DEMOS[t.figure];
  if (!demo) { stage.append(drawing(t)); box.append(stage); return box; }
  box.append(el("h4", demo.ask), stage, panel, say);
  demo.run(stage, controls(panel), (text) => { say.textContent = text; });
  return box;
};

/* The longer notes under the open topic */
const outside = (text, href) => {
  const link = Object.assign(el("a", text), { href, target: "_blank", rel: "noopener" });
  link.append(el("span", " (opens in a new tab)", "sr-only"));
  return link;
};
const showNotes = (t) => {
  const box = $("deeper"), g = GUIDE[t.figure];
  box.replaceChildren();
  if (!g) return;
  const part = (title, cls, ...nodes) => { const s = el("section", "", cls); s.append(el("h4", title), ...nodes); box.append(s); };
  const list = (items) => { const ul = el("ul"); ul.append(...items.map((nodes) => { const li = el("li"); li.append(...nodes); return li; })); return ul; };
  part("How it works", "wide", ...g.how.map((p) => el("p", p)));
  part("Where it is now", "", list(g.now.map(([text, link]) => [`${text} `, outside("Source", link)])));
  part("What is still hard", "", el("p", g.hard));
  part("How to read the first paper", "", el("p", g.first));
  const [title, by, link, why] = g.next;
  const nextPaper = el("p");
  nextPaper.append(outside(title, link), ` (${by}). ${why}`);
  part("Read this next", "", nextPaper);
  part("Learn it free", "wide learn", list(g.learn.map(([kind, name, href, note]) => [el("b", kind, "kind"), outside(name, href), el("span", note)])));
  part("You understand it when", "wide test", el("p", g.check));
};

/* The open topic */
const open = (t, focus) => {
  current = t;
  topics.forEach((o) => (o === t ? o.link.setAttribute("aria-current", "true") : o.link.removeAttribute("aria-current")));
  const list = $("list");
  if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.item.offsetLeft - list.offsetLeft - 28, behavior: "smooth" });

  const box = $("exhibit"), words = el("div"), title = el("h3", t.title), why = el("p", "", "why"), facts = el("dl", "", "facts");
  title.id = "exhibit-title";
  title.tabIndex = -1;
  why.append(el("b", "Why it matters: "), t.why);
  const paper = Object.assign(el("a", t.paper), { href: t.paperLink, target: "_blank", rel: "noopener" });
  paper.append(el("span", " (opens in a new tab)", "sr-only"));
  for (const [name, value] of [["Read first", paper], ["Build this", t.build], ["Area", t.tag]]) {
    const row = el("div"), detail = el("dd");
    detail.append(value);
    row.append(el("dt", name), detail);
    facts.append(row);
  }
  words.append(title, el("p", t.what, "what"), why, facts);

  const actions = el("div", "", "actions"), left = el("div", "", "row"), ui = controls(left);
  const mark = Object.assign(el("button"), { type: "button" });
  const label = () => { mark.textContent = studied.has(t.id) ? "Studied. Undo" : "Mark as studied"; mark.setAttribute("aria-pressed", studied.has(t.id)); };
  mark.addEventListener("click", () => {
    if (!studied.delete(t.id)) studied.add(t.id);
    store.set("vedai-studied", [...studied]);
    label();
    showProgress();
  });
  label();
  const go = (by) => () => { location.hash = topics[(t.i + by + topics.length) % topics.length].id; $("exhibit-title").focus({ preventScroll: true }); };
  ui.button("Previous", go(-1));
  ui.button("Next topic", go(1));
  actions.append(mark, left);

  box.style.setProperty("--c", t.colour);
  box.replaceChildren(words, buildDemo(t), actions);
  $("deeper").style.setProperty("--c", t.colour);
  showNotes(t);
  box.classList.remove("open");
  void box.offsetWidth; // restart the opening animation
  box.classList.add("open");
  if (focus) title.focus({ preventScroll: true });
};

const follow = () => {
  const t = byId(location.hash.slice(1));
  if (!t) return;
  if (t !== current) open(t);
  const top = $("exhibit").getBoundingClientRect().top;
  if (top < 0 || top > innerHeight * 0.55) $("topics").querySelector(".studio").scrollIntoView();
};
// A second click on the same link does not change the address, so follow it here too.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (link && link.hash === location.hash && byId(link.hash.slice(1))) follow();
});

/* Filter */
const search = $("search");
const filter = () => {
  const q = search.value.trim().toLowerCase();
  let shown = 0;
  for (const t of topics) { t.item.hidden = !t.text.includes(q); shown += !t.item.hidden; }
  $("empty").hidden = shown > 0;
  $("count").textContent = q ? `Showing ${shown} of ${topics.length} topics` : "";
};
const saveFilter = () => {
  try {
    const url = new URL(location.href), q = search.value.trim();
    if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  } catch { /* some browsers refuse this for files opened from disk */ }
};
search.addEventListener("input", () => { filter(); saveFilter(); });
$("filter").addEventListener("submit", (event) => {
  event.preventDefault();
  const first = topics.find((t) => !t.item.hidden);
  if (first) location.hash = first.id;
});
$("clear").addEventListener("click", () => { search.value = ""; filter(); saveFilter(); search.focus(); });
$("surprise").addEventListener("click", () => {
  const fresh = topics.filter((t) => t !== current && !studied.has(t.id));
  const pool = fresh.length ? fresh : topics.filter((t) => t !== current);
  location.hash = pool[Math.floor(Math.random() * pool.length)].id;
});

/* Papers by year, read from the "(2018)" at the end of each paper */
const year = (t) => Number((t.paper.match(/\((\d{4})\)/) || [])[1]) || 0;
[...topics].sort((a, b) => year(a) - year(b)).forEach((t) => {
  const item = el("li"), link = Object.assign(el("a"), { href: `#${t.id}` });
  link.style.setProperty("--c", t.colour);
  link.append(el("span", String(year(t) || "Undated"), "year"), drawing(t), el("span", t.paper.replace(/\s*\(\d{4}\)/, ""), "paper"), el("span", t.title, "topic"));
  item.append(link);
  $("timeline").append(item);
});

/* Paths and basics */
const byFigure = (name) => topics.find((t) => t.figure === name);
for (const path of PATHS) {
  const item = el("li"), links = el("p", "", "row");
  for (const t of path.topics.map(byFigure).filter(Boolean)) {
    const link = Object.assign(el("a", t.title, "chip"), { href: `#${t.id}` });
    link.style.setProperty("--c", t.colour);
    links.append(link);
  }
  const words = el("div");
  words.append(el("h3", path.title), el("p", path.note));
  item.append(words, links);
  $("path-list").append(item);
}
for (const [name, href, note] of BASICS) {
  const item = el("li");
  item.append(outside(name, href), el("span", note));
  $("basics-list").append(item);
}

/* Notes */
NOTES.forEach((n) => {
  const note = el("article", "", "note");
  note.append(el("h3", n.title), el("p", n.text));
  $("notes").append(note);
});

/* Light or dark */
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let theme = store.get("vedai-theme", null);
const paint = () => {
  const dark = theme ? theme === "dark" : systemDark.matches;
  document.documentElement.style.colorScheme = theme || "";
  $("theme").textContent = dark ? "Light mode" : "Dark mode";
};
$("theme").addEventListener("click", () => {
  theme = (theme ? theme === "dark" : systemDark.matches) ? "light" : "dark";
  store.set("vedai-theme", theme);
  paint();
});
systemDark.addEventListener("change", paint);

search.value = new URLSearchParams(location.search).get("q") || "";
filter();
paint();
showProgress();
open(byId(location.hash.slice(1)) || topics[0]);
follow();
addEventListener("hashchange", follow);
