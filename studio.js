const notes = [
  "Canvas draws 54 closed curves from a shared polar equation. Changing depth offsets each path independently, and PNG export captures the current frame.",
  "Each seed advances by the golden angle plus a controlled offset. A square-root radius distributes seeds across the disk.",
  "Two circular motions combine into one path. Integer frequencies make the curve close cleanly at the end of each cycle.",
  "A Gaussian elevation profile and two wave functions give each contour a different shape. The sliders change height and spacing.",
  "Pointer capture keeps strokes continuous. Canvas rotations repeat the same stroke around a central axis.",
  "The starting RGB color sets the palette direction. Each swatch uses its relative luminance to select a readable label color.",
  "The live preview and exported CSS use the same gradient string, so the browser renders the exact blend you copy.",
  "The calculation converts sRGB channels to linear light and uses the unrounded luminance ratio for each threshold.",
  "A geometric progression generates five font sizes. The output includes CSS custom properties for reuse in a stylesheet.",
  "Pointer coordinates map to a fixed 16 × 16 grid even as the canvas resizes. A bounded undo history limits memory use.",
  "Tasks are stored under a date-specific key. The completion count is derived from the current list after every edit.",
  "The countdown uses an end timestamp to avoid accumulating interval drift when a browser tab loses focus.",
  "Notes are saved locally and filtered as you type. Text is rendered as plain content rather than interpreted as HTML.",
  "Each week has its own storage key based on the local Monday. Daily checkmarks persist across visits in the same browser.",
  "Each task has a lane index. Forward and back actions move one record without duplicating it across columns.",
  "The parser tracks quoted fields and escaped quotes. Numeric-aware sorting and a 100-row preview keep large tables manageable.",
  "Bars scale against the largest input value. The chart is drawn at a fixed export resolution independent of screen width.",
  "Sorted values support both even and odd sample sizes. Standard deviation uses the entire input population.",
  "Values are normalized across the matrix. Each cell retains a numeric label so color is never the only signal.",
  "Each score is multiplied by its weight and divided by the total weight. Changing priorities immediately updates the ranking.",
  "Native JSON parsing validates the input. Both compact and indented output are generated from the same parsed value.",
  "Matching runs in a separate browser worker with a time limit and a cap of 100 results to keep the interface responsive.",
  "The comparison tracks line positions and displays both versions of each changed line, including added or missing lines.",
  "TextEncoder and TextDecoder preserve Unicode through a byte-based Base64 conversion.",
  "The Web Crypto API hashes bytes locally. A version counter prevents an older asynchronous result from replacing a newer one.",
  "Length and mass conversions share base units. Temperature uses separate formulas for scales with different zero points.",
  "The browser’s internationalization API handles regional formatting and daylight saving changes for each selected city.",
  "UTC date values avoid partial days caused by clock changes. Whole weeks are counted directly before checking the remaining days.",
  "The total is rounded to cents before division. Remaining cents are distributed across the group to preserve the exact total.",
  "The meter counts Unicode code points, whitespace-separated words and reading time at 220 words per minute.",
  "A Fisher–Yates shuffle randomizes the pairs. Input is locked while a mismatched pair is visible.",
  "Each move inverts a cell and its horizontal and vertical neighbors. Starting from a cleared grid guarantees a solution.",
  "The board starts solved and is shuffled with legal moves, so each starting position remains reachable.",
  "The first successful tap starts the clock. Each subsequent target moves to a different square.",
  "Mine placement waits for the first reveal and protects its neighbors. Empty areas expand until numbered boundaries are reached.",
];
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("#modal"),
  tau = Math.PI * 2;
const groups = [
  "Graphics",
  "Design",
  "Productivity",
  "Data",
  "Developer",
  "Everyday",
  "Games",
];
const catalog = `Waveform|Shape layered waves and export a PNG.
Seed spiral|Explore how the golden angle arranges seeds.
Orbit plotter|Trace curves with two rotating arms.
Terrain lab|Build a landscape from intersecting frequencies.
Kaleidoscope|Draw mirrored patterns with a finger or mouse.
Color chords|Generate five related colors from a base hue.
Gradient editor|Blend two colors and copy the CSS.
Contrast check|Measure text contrast against a background.
Type scale|Preview a modular scale for headings and body text.
Pixel studio|Paint a 16 × 16 sprite and save it as an image.
Day list|Check off tasks and track daily progress.
Focus timer|Run a distraction-free countdown.
Pocket notebook|Write and search notes stored on this device.
Habit week|Track seven days of progress for each habit.
Task lanes|Move work from backlog to doing to done.
Table lens|Import CSV, search records and sort columns.
Bar studio|Turn labeled values into a downloadable chart.
Number brief|Find the median, spread and average of a dataset.
Heat grid|Visualize a matrix of values as a heatmap.
Choice board|Rank alternatives using weighted scores.
JSON desk|Validate, format and compact JSON.
Pattern test|Find matches with a JavaScript regular expression.
Line compare|Compare two texts line by line.
Base64 codec|Encode and decode Unicode text.
SHA-256 lab|Hash text or a local file and compare fingerprints.
Unit switch|Convert length, weight and temperature.
World clock|Compare local times across cities.
Date distance|Count elapsed days and weekdays.
Split table|Share a bill and distribute every last cent.
Word meter|Measure words, characters and reading time.
Pairs|Match eight hidden pairs in as few turns as possible.
Light grid|Switch off the board by toggling neighbors.
Tile shift|Slide eight numbers into order.
Quick tap|Hit as many moving targets as you can in 15 seconds.
Mine map|Clear safe squares using neighboring mine counts.`
  .split("\n")
  .map((x, i) => ({
    id: i + 1,
    group: groups[Math.floor(i / 5)],
    title: x.split("|")[0],
    desc: x.split("|")[1],
  }));
const colors = [
  ["#cef2ad", "#064838", "#72bd53"],
  ["#ffd3ae", "#af3615", "#ff7149"],
  ["#ced7ff", "#233f99", "#7083ef"],
  ["#fce9a5", "#633718", "#f2a826"],
  ["#edcef7", "#663587", "#c479dd"],
  ["#bde7e8", "#075467", "#33bbc2"],
];
function draw(c, id, a = 50, b = 50, t = 0) {
  const g = c.getContext("2d"),
    w = c.width,
    h = c.height,
    [bg, ink, bright] = colors[(id - 1) % 6];
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(w / 2, h / 2);
  g.scale(w / 600, w / 600);
  const dot = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  };
  const line = (pts, col = ink, l = 2) => {
    g.strokeStyle = col;
    g.lineWidth = l;
    g.beginPath();
    for (let p of pts) g.lineTo(...p);
    g.stroke();
  };
  const rect = (x, y, u, v, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, u, v, 6);
    g.fill();
  };
  if (id === 1) {
    for (let i = 0; i < 54; i++) {
      const z = i / 53,
        p = [];
      for (let j = 0; j <= 450; j++) {
        let x = (j / 450) * tau,
          r =
            110 +
            a * 0.75 * Math.sin(3 * x + z * 2 + t) +
            26 * Math.cos(x * 2 - z * 5);
        p.push([
          1.4 * r * Math.cos(x + z * 0.72),
          0.75 * r * Math.sin(x + z * 0.72) + (z - 0.5) * b * 1.5,
        ]);
      }
      line(p, ink, 1.25);
    }
  } else if (id === 2) {
    for (let i = 0; i < 540; i++) {
      const r = Math.sqrt(i) * 5.7,
        x = (i * (137.508 + (a - 50) * 0.02) * tau) / 360;
      dot(
        r * Math.cos(x),
        r * Math.sin(x),
        1.6 + b * 0.035,
        i % 7 ? ink : bright,
      );
    }
  } else if (id === 3) {
    const points = [];
    for (let i = 0; i <= 5400; i++) {
      let x = (i * tau) / 5400,
        f = 2 + Math.round(a / 4),
        v = 1 + Math.round(b / 7);
      points.push([
        86 * Math.cos(f * x) + 55 * Math.cos(v * x),
        86 * Math.sin(f * x) - 55 * Math.sin(v * x),
      ]);
    }
    line(points, ink, 2);
  } else if (id === 4) {
    for (let i = 0; i < 36; i++) {
      let p = [];
      for (let j = -200; j <= 200; j++) {
        let y =
          i * 5 -
          26 -
          (20 + a) *
            Math.exp((-j * j) / 9500) *
            (1 + 0.38 * Math.cos((j * b) / 490 + i / 9)) +
          8 * Math.sin(i * 0.4 + j / 22);
        p.push([j, y]);
      }
      line(p, ink, 1.7);
    }
  } else if (id === 5) {
    for (let i = 0; i < 16; i++) {
      g.rotate(tau / 16);
      g.strokeStyle = ink;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(68, 0, 70, 28, 0.5, 0, tau);
      g.stroke();
      dot(110, 15, 7, bright);
    }
  } else if (id === 6) {
    for (let j = 0; j < 12; j++) {
      g.rotate(tau / 12);
      dot(90, 0, 35, "hsl(" + j * 30 + " 70% 48%)");
    }
  } else if (id === 9) {
    g.fillStyle = ink;
    g.textAlign = "center";
    g.font = "italic 165px Georgia";
    g.fillText("Aa", 0, 56);
  } else if (id === 7) {
    for (let i = -3; i < 4; i++) {
      g.save();
      g.rotate(i * 0.25);
      rect(
        -40,
        -128,
        80,
        205,
        "hsl(" + (id * 52 + i * 22) + " 70% " + (50 + i * 7) + "%)",
      );
      g.restore();
    }
    dot(0, 51, 11, bg);
  } else if (id === 8) {
    dot(-56, 0, 95, ink);
    dot(56, 0, 95, bright);
  } else if ([10, 18, 19, 31, 32, 33, 35].includes(id)) {
    for (let i = 0; i < 25; i++) {
      const x = ((i % 5) - 2) * 52,
        y = (Math.floor(i / 5) - 2) * 52,
        col = Math.cos(i * id) > 0 ? ink : bright;
      if (id === 31 || id === 35) dot(x, y, 21, col);
      else rect(x - 23, y - 23, 46, 46, col);
    }
  } else if (id === 11 || id === 13) {
    g.rotate(-0.14);
    rect(-94, -111, 188, 222, ink);
    for (let j = 0; j < 5; j++) {
      if (id === 11) dot(-60, -66 + j * 32, 8, bright);
      rect(id === 11 ? -40 : -67, -70 + j * 32, j === 4 ? 62 : 110, 8, bg);
    }
  } else if (id === 15) {
    for (let j = 0; j < 3; j++) {
      rect(j * 100 - 145, -95, 92, 190, ink);
      for (let k = 0; k <= j; k++)
        rect(j * 100 - 135, k * 46 - 70, 72, 34, k % 2 ? bright : bg);
    }
  } else if ([16, 17, 20, 23].includes(id)) {
    for (let j = 0; j < 7; j++) {
      let v = 54 + Math.abs(Math.sin(id * j + 1)) * 165;
      if (id % 2) rect(j * 43 - 146, 106 - v, 34, v, j % 3 ? ink : bright);
      else rect(-114, j * 34 - 113, v, 25, j % 3 ? ink : bright);
    }
  } else if ([12, 27, 34].includes(id)) {
    for (let i = 0; i < 60; i++) {
      g.rotate(tau / 60);
      rect(-2, -128, 4, i % 5 ? 11 : 23, ink);
    }
    if (id === 34) {
      dot(0, 0, 80, bright);
      dot(0, 0, 40, ink);
    } else {
      line(
        [
          [-45, -55],
          [0, 0],
          [75, -25],
        ],
        ink,
        12,
      );
      dot(0, 0, 13, bright);
    }
  } else {
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 106px monospace";
    g.rotate(-0.13);
    g.fillText(
      {
        14: "7/7",
        21: "{ }",
        22: ".*?",
        24: "64=",
        25: "#256",
        26: "⇄",
        28: "31d",
        29: "÷",
        30: "Aa",
      }[id] || "+",
      0,
      0,
    );
    line(
      [
        [-130, 75],
        [130, 75],
      ],
      bright,
      7,
    );
  }
  g.restore();
}
let category = "All",
  current = 0,
  cleanup = () => {};
const order = [
  1, 7, 12, 21, 17, 31, 5, 28, 23, 6, 15, 27, 2, 19, 34, 13, 8, 22, 29, 4, 33,
  10, 20, 26, 11, 35, 24, 3, 16, 30, 14, 25, 32, 9, 18,
];
function render() {
  const list = order
    .map((n) => catalog[n - 1])
    .filter(
      (p) =>
        (category === "All" || category === p.group) &&
        [p.title, p.desc, p.group]
          .join(" ")
          .toLowerCase()
          .includes($("#search").value.toLowerCase().trim()),
    );
  $("#gallery").innerHTML =
    list
      .map(
        (p) =>
          '<a class="card" href="#p' +
          p.id +
          '"><div class="cover"><canvas width="720" height="414" data-art="' +
          p.id +
          '"></canvas><small>' +
          String(p.id).padStart(2, "0") +
          " / " +
          p.group +
          '</small><span class="arrow">↗</span></div><h3>' +
          p.title +
          "</h3><p>" +
          p.desc +
          "</p></a>",
      )
      .join("") || "<p>No matches. Try another category or keyword.</p>";
  document
    .querySelectorAll("[data-art]")
    .forEach((c) => draw(c, +c.dataset.art));
}
for (const label of ["All", ...groups]) {
  let btn = document.createElement("button");
  btn.textContent = label;
  btn.setAttribute("aria-pressed", label === "All");
  btn.onclick = () => {
    category = label;
    for (let el of $("#filters").children)
      el.setAttribute("aria-pressed", el === btn);
    render();
  };
  $("#filters").append(btn);
}
$("#search").oninput = render;
function openProject() {
  cleanup();
  cleanup = () => {};
  app.replaceChildren();
  const m = location.hash.match(/^#p(\d+)$/),
    p = m && catalog[+m[1] - 1];
  if (!p) {
    modal.close();
    return;
  }
  current = p.id;
  $("#number").textContent =
    p.group + " / " + String(current).padStart(2, "0") + " of 35";
  $("#title").textContent = p.title;
  $("#desc").textContent = p.desc;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $(".notes").open = false;
  $("#note").textContent = notes[current - 1];
  run(current);
}
function closeProject() {
  history.replaceState(null, "", location.pathname + location.search);
  openProject();
}
$("#prev").onclick = () =>
  (location.hash = "p" + (current === 1 ? 35 : current - 1));
$("#next").onclick = () => (location.hash = "p" + ((current % 35) + 1));
$("#close").onclick = closeProject;
modal.oncancel = (e) => {
  e.preventDefault();
  closeProject();
};
window.onhashchange = openProject;
render();
draw($("#hero"), 1);
$(".poster").onpointermove = (e) => {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    draw($("#hero"), 1, 50, 50, e.offsetX / 160);
};
