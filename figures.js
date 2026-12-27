// Small line drawings, one per topic. A topic picks its drawing with `figure` in content.js.
// Canvas is 120 x 90. Classes: "mark" = the key line, "fill" = solid,
// "mark-fill" = the key solid shape, "faint" = background line.
const line = (d, cls = "") => `<path pathLength="1" class="${cls}" d="${d}"/>`;
const dot = (x, y, r, cls = "") => `<circle pathLength="1" class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const box = (x, y, w, h, cls = "") => `<rect pathLength="1" class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`;
const each = (list, draw) => list.map(draw).join("");

const FIGURES = {
  // One present state, three imagined futures, one chosen.
  "world-model": line("M25 45C44 45 44 18 60 18") + line("M25 45C44 45 44 72 60 72") + line("M25 45H60", "mark")
    + dot(16, 45, 8, "fill") + box(62, 10, 16, 16) + box(62, 37, 16, 16, "mark") + box(62, 64, 16, 16)
    + line("M80 45H95", "mark") + dot(104, 45, 7, "mark-fill"),
  // Decide, act, read the result, repeat.
  agent: dot(60, 16, 9) + dot(94, 68, 9, "mark-fill") + dot(26, 68, 9)
    + line("M73 20C87 27 94 39 94 54") + line("M88 48L94 55L100 48")
    + line("M81 74C68 81 52 81 40 75") + line("M48 71L39 74L45 82")
    + line("M26 55C26 39 33 27 47 20") + line("M38 19L48 19L44 28"),
  // Several attempts; only the one that checks out is rewarded.
  reward: line("M10 20H28M36 20H54M62 20H80") + line("M96 14L108 26M108 14L96 26")
    + line("M10 45H28M36 45H54M62 45H80") + line("M96 39L108 51M108 39L96 51")
    + line("M10 70H28M36 70H54M62 70H80", "mark") + line("M95 70L101 77L111 62", "mark"),
  // Skill on task A after task B begins, with replay (yellow) and without.
  forgetting: line("M14 10V78H110") + line("M50 14V78", "faint") + line("M20 28H50C68 28 70 64 106 66") + line("M50 28C68 28 78 36 106 36", "mark"),
  // A fixed-size state handed along the sequence.
  recurrent: each([16, 38, 60, 82, 104], (x) => dot(x, 72, 4, "fill") + line(`M${x} 64V46`) + box(x - 7, 28, 14, 14, "mark"))
    + each([23, 45, 67, 89], (x) => line(`M${x} 35H${x + 8}`, "mark")),
  // A router wakes two experts out of six.
  experts: each([0, 1, 2, 3, 4, 5], (i) => {
    const on = i === 1 || i === 4;
    return line(`M27 45L82 ${10 + i * 14}`, on ? "mark" : "faint") + box(84, 5 + i * 14, 24, 10, on ? "mark-fill" : "");
  }) + dot(18, 45, 9, "fill"),
  // A big frozen matrix plus two thin trained ones.
  adapter: box(8, 15, 60, 60) + line("M23 15V75M38 15V75M53 15V75M8 30H68M8 45H68M8 60H68", "faint")
    + box(80, 15, 8, 60, "mark-fill") + box(93, 15, 20, 8, "mark-fill"),
  // Masked cells filled in over three passes, in no fixed order.
  denoise: each([[2], [2, 0, 5], [2, 0, 5, 1, 3, 4]], (filled, row) => each([0, 1, 2, 3, 4, 5], (i) => {
    const fresh = filled.includes(i) && (row === 0 || filled.indexOf(i) >= [1, 1, 3][row]);
    return box(11 + i * 17, 10 + row * 28, 13, 13, fresh ? "mark-fill" : filled.includes(i) ? "fill" : "");
  })),
  // An arm reaching for a block.
  robot: line("M12 82H46") + line("M29 82L38 44L72 22L88 42") + dot(38, 44, 5, "fill") + dot(72, 22, 5, "fill")
    + line("M78 56V44H98V56") + box(81, 67, 14, 14, "mark-fill"),
  // Premises above the bar, conclusion below, checked.
  proof: line("M14 16H50") + line("M70 16H106") + line("M8 30H112") + line("M38 44H82") + line("M46 68L56 78L76 56", "mark"),
  // One document pulled from the shelf to support an answer.
  retrieval: each([0, 1, 2, 4], (i) => box(8 + i * 13, 28, 9, 50)) + box(47, 12, 9, 50, "mark-fill")
    + line("M66 18C86 18 95 26 95 42", "mark") + line("M89 37L95 44L101 37", "mark") + line("M80 58H110M80 68H110M80 78H98"),
  // One unit among many, given a name.
  feature: each([0, 1, 2, 3], (r) => each([0, 1, 2, 3, 4], (c) => (r === 1 && c === 4 ? "" : dot(12 + c * 14, 15 + r * 20, 3.5))))
    + dot(68, 35, 7, "mark-fill") + line("M79 35H88", "mark") + line("M94 29H114M94 41H107", "mark"),
  // Used when a topic has no drawing yet: a page of notes.
  page: box(34, 8, 52, 74) + line("M44 24H76M44 38H76M44 52H76") + line("M44 66H62", "mark"),
};

const figure = (name) =>
  `<svg class="figure" viewBox="0 0 120 90" aria-hidden="true" focusable="false">${FIGURES[name] || FIGURES.page}</svg>`;
