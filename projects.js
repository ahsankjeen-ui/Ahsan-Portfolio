function el(tag, text = "", parent = app, cl = "") {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = cl;
  parent.append(n);
  return n;
}
const row = () => el("div", "", app, "row"),
  out = () => el("div", "", app, "result"),
  button = (name, fn, p = app) => {
    let b = el("button", name, p);
    b.onclick = fn;
    return b;
  };
function field(name, value = "", type = "text", parent = app) {
  const l = el("label", name, parent),
    a = el(
      type === "area" ? "textarea" : Array.isArray(type) ? "select" : "input",
      "",
      l,
    );
  if (Array.isArray(type)) for (const item of type) el("option", item, a);
  else if (type !== "area") a.type = type;
  if (type === "number") a.step = "any";
  if (type !== "file") a.value = value;
  return a;
}
function live(fields, fn) {
  const update = () => {
    try {
      fn();
    } catch (e) {
      let r = app.querySelector(".result");
      if (r) r.textContent = e.message;
    }
  };
  fields.forEach((n) => (n.oninput = update));
  update();
}
function save(c, p) {
  button(
    "Save PNG",
    () => {
      let a = document.createElement("a");
      a.href = c.toDataURL();
      a.download = "Ahsan-" + current + ".png";
      a.click();
    },
    p,
  );
}
const canvas = (w = 900, h = 510) => {
  let c = el("canvas");
  c.width = w;
  c.height = h;
  return c;
};
function run(id) {
  if (id < 5) {
    let c = canvas(),
      r = row(),
      a = field(
        ["", "Amplitude", "Angle offset", "Arm speed", "Elevation"][id],
        50,
        "range",
        r,
      ),
      b = field(
        ["", "Depth", "Seed size", "Orbit speed", "Frequency"][id],
        50,
        "range",
        r,
      );
    button(
      "Shuffle",
      () => {
        a.value = Math.random() * 100;
        b.value = Math.random() * 100;
        a.oninput();
      },
      r,
    );
    save(c, r);
    live([a, b], () => draw(c, id, +a.value, +b.value));
    return;
  }
  if (id === 5 || id === 10) {
    const c = canvas(640, 640),
      g = c.getContext("2d"),
      r = row(),
      color = field("Ink", "#16533d", "color", r),
      mirror = id === 5;
    const size = mirror
      ? field("Mirrors", "8", ["4", "6", "8", "12", "16"], r)
      : null;
    let last = null,
      undo = [];
    function clear() {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 640, 640);
    }
    clear();
    c.style.border = "1px solid #ccc";
    c.style.maxHeight = "48vh";
    c.style.width = "min(48vh,100%)";
    c.style.margin = "auto";
    function paint(e) {
      const d = c.getBoundingClientRect(),
        x = ((e.clientX - d.left) * 640) / d.width,
        y = ((e.clientY - d.top) * 640) / d.height;
      g.fillStyle = g.strokeStyle = color.value;
      if (!mirror)
        g.fillRect(Math.floor(x / 40) * 40, Math.floor(y / 40) * 40, 40, 40);
      else {
        g.save();
        g.translate(320, 320);
        for (let i = 0; i < +size.value; i++) {
          g.rotate(tau / size.value);
          g.lineWidth = 7;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(...(last || [x - 320, y - 320]));
          g.lineTo(x - 320, y - 320);
          g.stroke();
        }
        g.restore();
      }
      last = [x - 320, y - 320];
    }
    function snapshot() {
      undo.push(g.getImageData(0, 0, 640, 640));
      if (undo.length > 12) undo.shift();
    }
    c.onpointerdown = (e) => {
      snapshot();
      c.setPointerCapture(e.pointerId);
      last = null;
      paint(e);
    };
    c.onpointermove = (e) => {
      if (c.hasPointerCapture(e.pointerId)) paint(e);
    };
    button(
      "Undo",
      () => {
        if (undo.length) g.putImageData(undo.pop(), 0, 0);
      },
      r,
    );
    button(
      "Clear",
      () => {
        snapshot();
        clear();
      },
      r,
    );
    save(c, r);
    return;
  }
  if (id <= 9) {
    const r = row(),
      v = el("div", "", app, "grid"),
      o = out();
    if (id === 9) {
      const a = field("Base px", 16, "number", r),
        b = field(
          "Scale ratio",
          "1.25",
          ["1.125", "1.2", "1.25", "1.333", "1.414"],
          r,
        );
      v.style.display = "block";
      live([a, b], () => {
        v.replaceChildren();
        if (+a.value < 8 || +a.value > 32) throw Error("Choose 8–32 px.");
        const sizes = Array.from({ length: 5 }, (_, i) =>
          Math.round(a.value * b.value ** i),
        );
        sizes.forEach((s, i) => {
          let n = el(
            "div",
            ["Body", "Lead", "Subtitle", "Title", "Hero"][i] + " · " + s + "px",
            v,
          );
          n.style.cssText = "overflow-wrap:anywhere;font-size:" + s + "px";
        });
        o.textContent = sizes
          .map((s, i) => "--size-" + i + ": " + s + "px;")
          .join("\n");
      });
      return;
    }
    let a = field("Base", "#14493d", "color", r),
      b =
        id === 6
          ? field("Hue step", 35, "range", r)
          : field("Second", "#d5f99a", "color", r),
      angle = id === 7 ? field("Degrees", 120, "number", r) : null;
    const rgb = (h) =>
        h
          .slice(1)
          .match(/../g)
          .map((x) => parseInt(x, 16)),
      lum = (h) =>
        rgb(h)
          .map((x) => x / 255)
          .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
          .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
    live([a, b, angle].filter(Boolean), () => {
      v.replaceChildren();
      if (id === 6) {
        let [x, y, z] = rgb(a.value),
          h = (Math.atan2(Math.sqrt(3) * (y - z), 2 * x - y - z) * 360) / tau;
        let sw = [],
          ctx = document.createElement("canvas").getContext("2d");
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i
            ? "hsl(" + (h + i * b.value) + " 60% 46%)"
            : a.value;
          let col = ctx.fillStyle;
          sw.push(col);
          let n = el("div", col, v, "swatch");
          n.style.background = col;
          n.style.color = lum(col) > 0.18 ? "#111" : "white";
        }
        o.textContent = sw.join("  ");
      }
      if (id === 7) {
        let css =
          "linear-gradient(" +
          +angle.value +
          "deg, " +
          a.value +
          ", " +
          b.value +
          ")";
        v.style.cssText = "height:230px;border-radius:12px;background:" + css;
        o.textContent = "background: " + css + ";";
      }
      if (id === 8) {
        let n = el("div", "Read this sample", v, "visual");
        n.style.color = a.value;
        n.style.background = b.value;
        let [x, y] = [lum(a.value), lum(b.value)].sort((a, b) => b - a),
          ratio = (x + 0.05) / (y + 0.05);
        o.textContent =
          ratio.toFixed(2) +
          ":1 · WCAG AA normal text " +
          (ratio >= 4.5 ? "passes" : "fails") +
          " · large text " +
          (ratio >= 3 ? "passes" : "fails");
      }
    });
    button("Copy result", async (e) => {
      try {
        await navigator.clipboard.writeText(o.textContent);
        e.target.textContent = "Copied";
      } catch {
        getSelection().selectAllChildren(o);
      }
    });
    return;
  }
  if (id === 12) {
    const r = row(),
      a = field("Minutes", 25, "number", r),
      v = el("div", "25:00", app, "visual big");
    let timer,
      end,
      left = 1500;
    function show() {
      v.textContent = left
        ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
        : "Done!";
    }
    function stop() {
      clearInterval(timer);
      timer = null;
      b.textContent = "Start";
    }
    const b = button(
      "Start",
      () => {
        if (timer) return stop();
        if (left <= 0) reset();
        end = Date.now() + left * 1000;
        b.textContent = "Pause";
        timer = setInterval(() => {
          left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
          show();
          if (!left) stop();
        }, 200);
      },
      r,
    );
    function reset() {
      stop();
      left = Math.round(Math.min(180, Math.max(0.0167, +a.value || 1)) * 60);
      show();
    }
    a.onchange = reset;
    button("Reset", reset, r);
    cleanup = stop;
    return;
  }
  if (id <= 15) {
    let day = new Date(),
      start = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate() - ((day.getDay() + 6) % 7),
      );
    const key =
      "ahsan-project-" +
      id +
      (id === 14 ? start.toDateString() : id === 11 ? day.toDateString() : "");
    let data = [];
    try {
      data = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {}
    const msg = el(
        "small",
        "Saved in this browser" +
          (id === 14 ? " · Week of " + start.toDateString() : ""),
      ),
      r = row(),
      a = field(
        id === 13 ? "New note" : id === 14 ? "New habit" : "New task",
        "",
        id === 13 ? "area" : "text",
        r,
      ),
      list = el("div");
    const search = id === 13 ? field("Search notes", "", "search", r) : null;
    function refresh() {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        msg.textContent = "Storage unavailable · changes last until close";
      }
      list.replaceChildren();
      if (!data.length) el("p", "Add your first item above.", list);
      if (id === 11)
        el(
          "strong",
          data.filter((x) => x.done).length + " / " + data.length + " complete",
          list,
        );
      const lanes = ["Backlog", "Doing", "Done"];
      for (let lane = 0; lane < (id === 15 ? 3 : 1); lane++) {
        if (id === 15) el("h3", lanes[lane], list);
        data.forEach((x, i) => {
          if (
            x.lane !== lane ||
            (search &&
              !x.text.toLowerCase().includes(search.value.toLowerCase()))
          )
            return;
          let n = el("div", "", list, "tile");
          n.style.margin = "8px 0";
          if (id === 11) {
            let c = el("input", "", n);
            c.type = "checkbox";
            c.checked = x.done;
            c.onchange = () => {
              x.done = c.checked;
              refresh();
            };
            c.setAttribute("aria-label", "Complete task");
          }
          const t = el("span", x.text, n);
          if (x.done) t.style.textDecoration = "line-through";
          if (id === 13)
            button(
              "Edit",
              () => {
                let v = prompt("Edit note", x.text);
                if (v?.trim()) {
                  x.text = v.trim();
                  refresh();
                }
              },
              n,
            );
          if (id === 14)
            ["M", "T", "W", "T", "F", "S", "S"].forEach((l, j) => {
              let b = button(
                l,
                () => {
                  x.days[j] = !x.days[j];
                  refresh();
                },
                n,
              );
              b.setAttribute("aria-pressed", !!x.days[j]);
              b.style.padding = "6px 9px";
            });
          if (id === 15) {
            if (lane)
              button(
                "←",
                () => {
                  x.lane--;
                  refresh();
                },
                n,
              );
            if (lane < 2)
              button(
                "→",
                () => {
                  x.lane++;
                  refresh();
                },
                n,
              );
          }
          button(
            "Delete",
            () => {
              data.splice(i, 1);
              refresh();
            },
            n,
          );
        });
      }
    }
    function add() {
      if (!a.value.trim()) return;
      data.push({ text: a.value.trim(), done: false, days: [], lane: 0 });
      a.value = "";
      if (search) search.value = "";
      refresh();
    }
    button("Add", add, r);
    if (search) search.oninput = refresh;
    else
      a.onkeydown = (e) => {
        if (e.key === "Enter") add();
      };
    refresh();
    return;
  }
  if (id <= 25) return desk(id);
  if (id <= 30) return utility(id);
  game(id);
}

function desk(id) {
  const examples = [
    "Name,Points\nSara,14\nAli,22\nMei,18",
    "Jan,45\nFeb,92\nMar,67\nApr,80",
    "22, 16, 8, 19, 18, 25",
    "12 25 60 80\n19 30 65 90\n44 70 80 100",
    "Weights,3,2,1\nPlan A,7,9,4\nPlan B,9,7,8",
    '{"project":"GEFA","platforms":["web","Android"]}',
    "Ticket AB-100 and CD-202",
    "Hello\nVersion 1",
    "Hello, world!",
    "hello",
  ];
  let info = [
    "CSV with a header row",
    "Label, value per line",
    "Numbers separated by spaces or commas",
    "One row per line",
    "First row contains weights. Then one option and its scores per row.",
    "JSON input",
    "Text",
    "Original text",
    "Text or Base64",
    "Text to hash",
  ];
  const a = field(info[id - 16], examples[id - 16], "area"),
    r = row(),
    o = out();
  const lines = () =>
    a.value
      .trim()
      .split(/\r?\n/)
      .filter((x) => x.trim());
  const num = (x) => {
    if (!x.trim() || !Number.isFinite(+x)) throw Error("Enter valid numbers.");
    return +x;
  };
  const fmt = (x) => Number(x.toFixed(4));
  if (id === 16) {
    const file = field("Open CSV", "", "file", r),
      q = field("Search", "", "search", r);
    file.accept = ".csv,text/csv";
    file.onchange = async () => {
      if (!file.files.length) return;
      if (file.files[0].size > 1000000) {
        o.textContent = "Choose a CSV under 1 MB.";
        return;
      }
      a.value = await file.files[0].text();
      update();
    };
    let sort = -1,
      dir = 1;
    const update = () => {
      const rows = [];
      let line = [],
        str = "",
        quoted = false;
      for (let i = 0; i < a.value.length; i++) {
        let c = a.value[i];
        if (c === '"') {
          if (quoted && a.value[i + 1] === '"') {
            str += '"';
            i++;
          } else quoted = !quoted;
        } else if (!quoted && [",", "\n"].includes(c)) {
          line.push(str.trim());
          str = "";
          if (c === "\n") {
            rows.push(line);
            line = [];
          }
        } else str += c;
      }
      if (line.length || str) rows.push([...line, str.trim()]);
      if (quoted || !rows.length) {
        o.textContent = "Check the CSV and quotation marks.";
        return;
      }
      const headers = rows.shift(),
        data = rows.filter((x) =>
          x.join(" ").toLowerCase().includes(q.value.toLowerCase()),
        );
      if (sort >= 0)
        data.sort(
          (x, y) =>
            dir *
            String(x[sort]).localeCompare(String(y[sort]), "en", {
              numeric: true,
            }),
        );
      o.textContent = data.length + " records · showing up to 100";
      o.style.overflow = "auto";
      const table = el("table", "", o),
        head = el("tr", "", table);
      headers.forEach((h, i) =>
        button(
          h + (i === sort ? (dir > 0 ? " ↑" : " ↓") : ""),
          () => {
            dir = sort === i ? -dir : 1;
            sort = i;
            update();
          },
          el("th", "", head),
        ),
      );
      data.slice(0, 100).forEach((x) => {
        let tr = el("tr", "", table);
        x.forEach((y) => el("td", y, tr));
      });
    };
    live([a, q], update);
    return;
  }
  if (id === 17) {
    let c = canvas(),
      col = field("Bar color", "#00684c", "color", r);
    save(c, r);
    live([a, col], () => {
      const g = c.getContext("2d");
      g.fillStyle = "#f3eee4";
      g.fillRect(0, 0, 900, 510);
      const arr = lines().map((x) => {
        let [k, v] = x.split(",");
        return [k, num(v || "")];
      });
      if (!arr.length || arr.length > 15 || arr.some((x) => x[1] < 0))
        throw Error("Enter 1–15 non-negative values.");
      let max = Math.max(...arr.map((x) => x[1])) || 1,
        w = 820 / arr.length;
      g.font = "22px Arial";
      g.textAlign = "center";
      arr.forEach(([k, v], i) => {
        let x = 40 + w * (i + 0.5),
          h = (360 * v) / max;
        g.fillStyle = col.value;
        g.fillRect(x - w * 0.36, 430 - h, w * 0.72, h);
        g.fillStyle = "#193b34";
        g.fillText(k, x, 470, w * 0.9);
        g.fillText(v, x, 415 - h, w * 0.9);
      });
      o.textContent = "Total · " + fmt(arr.reduce((s, x) => s + x[1], 0));
    });
    return;
  }
  if (id === 18 || id === 19)
    return live([a], () => {
      let matrix = lines().map((x) =>
          x
            .trim()
            .split(/[\s,]+/)
            .map(num),
        ),
        arr = matrix.flat().sort((x, y) => x - y),
        n = arr.length;
      if (!n) throw Error("Add numbers to start.");
      if (id === 18) {
        let avg = arr.reduce((s, v) => s + v, 0) / n;
        o.textContent =
          "Count     " +
          n +
          "\nMean      " +
          fmt(avg) +
          "\nMedian    " +
          fmt((arr[Math.floor(n / 2)] + arr[Math.floor((n - 1) / 2)]) / 2) +
          "\nRange     " +
          fmt(arr[n - 1] - arr[0]) +
          "\nMin / Max " +
          arr[0] +
          " / " +
          arr[n - 1] +
          "\nPopulation SD  " +
          fmt(Math.sqrt(arr.reduce((s, v) => s + (v - avg) ** 2, 0) / n));
        return;
      }
      if (n > 400 || matrix.some((x) => x.length !== matrix[0].length))
        throw Error("Use equal row sizes with up to 400 cells.");
      o.replaceChildren();
      o.style.display = "grid";
      o.style.gridTemplateColumns =
        "repeat(" + matrix[0].length + ",minmax(44px,1fr))";
      o.style.overflow = "auto";
      matrix.flat().forEach((x) => {
        let k = (x - arr[0]) / (arr[n - 1] - arr[0] || 1);
        el("div", x, o).style.cssText =
          "padding:8px;text-align:center;background:hsl(162 62% " +
          (94 - k * 70) +
          "%);color:" +
          (k > 0.56 ? "white" : "black");
      });
    });
  if (id === 20)
    return live([a], () => {
      let rows = lines().map((x) => x.split(",")),
        weights = rows.shift()?.slice(1).map(num) || [],
        sum = weights.reduce((s, x) => s + x, 0);
      if (!rows.length || sum <= 0 || weights.some((x) => x < 0))
        throw Error("Add positive weights and options.");
      o.textContent = rows
        .map(([key, ...x]) => {
          if (x.length !== weights.length)
            throw Error("Each option needs one score per weight.");
          return [key, x.reduce((s, v, i) => s + num(v) * weights[i], 0) / sum];
        })
        .sort((x, y) => y[1] - x[1])
        .map(([k, v], i) => i + 1 + ". " + k + "   " + fmt(v))
        .join("\n");
    });
  if (id === 21) {
    let compact = false;
    live(
      [a],
      () =>
        (o.textContent = JSON.stringify(
          JSON.parse(a.value),
          null,
          compact ? 0 : 2,
        )),
    );
    button(
      "Toggle compact",
      () => {
        compact = !compact;
        a.oninput();
      },
      r,
    );
    return;
  }
  if (id === 22) {
    const pattern = field("Pattern", "[A-Z]{2}-[0-9]+", "text", r),
      flags = field("Flags", "g", ["g", "gi", "gm", "gim"], r);
    let worker;
    cleanup = () => worker?.terminate();
    live([a, pattern, flags], () => {
      worker?.terminate();
      const url = URL.createObjectURL(
        new Blob(
          [
            'onmessage=({data:[s,p,f]})=>{try{const hits=[];for(let m of s.matchAll(new RegExp(p,f))){hits.push(m.index+" · "+m[0]);if(hits.length>=100)break}postMessage(hits)}catch(e){postMessage([e.message])}}',
          ],
          { type: "text/javascript" },
        ),
      );
      worker = new Worker(url);
      URL.revokeObjectURL(url);
      let own = worker;
      o.textContent = "Matching…";
      let timer = setTimeout(() => {
        if (own === worker) {
          own.terminate();
          o.textContent = "Pattern timed out.";
        }
      }, 800);
      worker.onmessage = (e) => {
        clearTimeout(timer);
        if (own === worker) o.textContent = e.data.join("\n") || "No matches";
      };
      worker.postMessage([a.value, pattern.value, flags.value]);
    });
    return;
  }
  if (id === 23) {
    let b = field("Revised text", "Hello\nVersion 2", "area", r);
    live([a, b], () => {
      let x = a.value.split("\n"),
        y = b.value.split("\n");
      o.textContent =
        Array.from({ length: Math.max(x.length, y.length) }, (_, i) =>
          x[i] === y[i]
            ? ""
            : "Line " + (i + 1) + "\n− " + (x[i] ?? "") + "\n+ " + (y[i] ?? ""),
        )
          .filter(Boolean)
          .join("\n") || "Identical";
    });
    return;
  }
  if (id === 24) {
    const m = field("Direction", "Encode", ["Encode", "Decode"], r);
    live([a, m], () => {
      o.textContent =
        m.value === "Encode"
          ? btoa(
              Array.from(new TextEncoder().encode(a.value), (n) =>
                String.fromCharCode(n),
              ).join(""),
            )
          : new TextDecoder("utf8", { fatal: true }).decode(
              Uint8Array.from(atob(a.value), (c) => c.charCodeAt(0)),
            );
    });
    return;
  }
  const file = field("Or select a file", "", "file", r),
    expected = field("Expected digest (optional)", "", "text", r);
  let version = 0;
  async function hash() {
    let i = ++version;
    try {
      let bytes = file.files[0]
        ? await file.files[0].arrayBuffer()
        : new TextEncoder().encode(a.value);
      const h = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
        (v) => v.toString(16).padStart(2, "0"),
      ).join("");
      if (version === i)
        o.textContent =
          h +
          (expected.value.trim()
            ? h === expected.value.trim().toLowerCase()
              ? " · Match"
              : " · Different"
            : "");
    } catch {
      o.textContent = "Open locally or over HTTPS to hash this input.";
    }
  }
  a.oninput = () => {
    file.value = "";
    hash();
  };
  expected.oninput = file.onchange = hash;
  hash();
}
function utility(id) {
  const r = row(),
    o = out();
  if (id === 26) {
    const units = {
      Length: { m: 1, km: 1000, ft: 0.3048, mi: 1609.344 },
      Mass: { kg: 1, g: 0.001, lb: 0.45359237 },
      Temperature: { C: 1, F: 1, K: 1 },
    };
    let kind = field("Measure", "Length", Object.keys(units), r),
      x = field("Amount", 1, "number", r),
      a = field("From", "", [], r),
      b = field("To", "", [], r);
    kind.onchange = () => {
      for (let s of [a, b]) {
        s.replaceChildren();
        Object.keys(units[kind.value]).forEach((k) => el("option", k, s));
      }
      b.selectedIndex = 1;
      x.oninput();
    };
    live([x, a, b], () => {
      let u = units[kind.value],
        n = +x.value,
        res = (n * u[a.value]) / u[b.value];
      if (kind.value === "Temperature") {
        let c =
          a.value === "K"
            ? n - 273.15
            : a.value === "F"
              ? ((n - 32) * 5) / 9
              : n;
        res =
          b.value === "K" ? c + 273.15 : b.value === "F" ? (c * 9) / 5 + 32 : c;
      }
      o.textContent = Number(res.toPrecision(10)) + " " + b.value;
    });
    kind.onchange();
    return;
  }
  if (id === 27) {
    const zones = [
      "Asia/Karachi",
      "Europe/London",
      "Asia/Tokyo",
      "America/New_York",
      "Australia/Sydney",
      "Asia/Dubai",
      "Europe/Berlin",
      "America/Los_Angeles",
    ];
    const a = field("City 1", zones[0], zones, r),
      b = field("City 2", zones[1], zones, r);
    function update() {
      o.textContent = [a, b]
        .map(
          (x) =>
            x.value.replaceAll("_", " ") +
            "\n" +
            new Date().toLocaleString("en-GB", {
              timeZone: x.value,
              dateStyle: "full",
              timeStyle: "medium",
            }),
        )
        .join("\n\n");
    }
    live([a, b], update);
    let i = setInterval(update, 1000);
    cleanup = () => clearInterval(i);
    return;
  }
  if (id === 28) {
    let date = (n) =>
        new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10),
      a = field("From", date(0), "date", r),
      b = field("Until", date(30), "date", r);
    live([a, b], () => {
      let d = Math.min(a.valueAsNumber, b.valueAsNumber),
        n = Math.abs(a.valueAsNumber - b.valueAsNumber) / 86400000;
      if (!isFinite(n)) throw Error("Select both dates.");
      let work = Math.floor(n / 7) * 5;
      for (let i = 0; i < n % 7; i++)
        if ((new Date(d).getUTCDay() + i + 6) % 7 < 5) work++;
      o.textContent =
        n +
        " days · " +
        work +
        " weekdays\nEnd date excluded. Holidays included.";
    });
    return;
  }
  if (id === 29) {
    const a = field("Bill", 100, "number", r),
      b = field("Tip %", 10, "number", r),
      n = field("People", 3, "number", r);
    live([a, b, n], () => {
      let k = +n.value;
      if (k < 1 || !Number.isInteger(k) || +a.value < 0 || +b.value < 0)
        throw Error("Check amounts and group size.");
      let total = Math.round(+a.value * (100 + +b.value)),
        extra = total % k,
        each = Math.floor(total / k);
      o.textContent =
        "Total " +
        (total / 100).toFixed(2) +
        "\n" +
        (k - extra) +
        " × " +
        (each / 100).toFixed(2) +
        (extra ? "\n" + extra + " × " + ((each + 1) / 100).toFixed(2) : "");
    });
    return;
  }
  let a = field(
    "Your text",
    "Every idea starts with a single word.",
    "area",
    r,
  );
  live([a], () => {
    const n = a.value.trim().split(/\s+/).filter(Boolean).length;
    o.textContent =
      n +
      " words · " +
      Array.from(a.value).length +
      " characters · " +
      Math.ceil(n / 220) +
      " min read";
  });
}

function game(id) {
  const r = row(),
    msg = out(),
    board = el("div", "", app, "board"),
    width = [4, 5, 3, 4, 6][id - 31],
    count = width ** 2;
  board.style.gridTemplateColumns = "repeat(" + width + ",1fr)";
  let timer,
    done,
    moves,
    values,
    found,
    first,
    busy,
    score,
    active,
    end,
    bombs,
    flags,
    flagMode = false;
  const cells = Array.from({ length: count }, (_, i) => {
    let n = button("", () => play(i), board);
    n.setAttribute("aria-label", "Square " + (i + 1));
    return n;
  });
  const random = (n) => Math.floor(Math.random() * n);
  function neighbors(i, diagonal = false) {
    let list = [];
    for (let j = 0; j < count; j++) {
      let a = Math.abs((i % width) - (j % width)),
        b = Math.abs(Math.floor(i / width) - Math.floor(j / width));
      if (i !== j && (diagonal ? Math.max(a, b) === 1 : a + b === 1))
        list.push(j);
    }
    return list;
  }
  function toggle(i) {
    for (let j of [i, ...neighbors(i)]) values[j] = !values[j];
  }
  function slide(i) {
    let j = values.indexOf(0);
    if (!neighbors(i).includes(j)) return false;
    [values[i], values[j]] = [0, values[i]];
    return true;
  }
  function nearby(i) {
    return neighbors(i, true).filter((j) => bombs.has(j)).length;
  }
  function reset() {
    clearInterval(timer);
    done = busy = false;
    moves = score = 0;
    found = new Set();
    flags = new Set();
    bombs = new Set();
    first = active = -1;
    end = 0;
    values = cells.map((_, i) => i);
    if (id === 31) {
      values = Array.from("★◇♣●☀▲♥✿★◇♣●☀▲♥✿");
      for (let i = count - 1; i > 0; i--) {
        let j = random(i + 1);
        [values[i], values[j]] = [values[j], values[i]];
      }
    }
    if (id === 32) {
      values.fill(false);
      for (let i = 0; i < 11; i++) toggle(random(count));
    }
    if (id === 33) {
      values.push(values.shift());
      for (let i = 0; i < 101; i++) {
        let opts = neighbors(values.indexOf(0));
        slide(opts[random(opts.length)]);
      }
    }
    if (id === 34) active = random(count);
    paint();
  }
  function paint() {
    cells.forEach((n, i) => {
      let seen = found.has(i),
        text = "",
        lit = false,
        off = false;
      if (id === 31) {
        lit = seen || first === i;
        text = lit ? values[i] : "?";
      }
      if (id === 32) {
        lit = values[i];
        text = lit ? "●" : "·";
      }
      if (id === 33) {
        lit = !!values[i];
        text = values[i] || "";
        off = !lit;
      }
      if (id === 34) {
        lit = i === active && !done;
        text = lit ? "●" : "";
      }
      if (id === 35) {
        lit = flags.has(i);
        off = seen;
        text =
          done && bombs.has(i) ? "✹" : lit ? "⚑" : seen ? nearby(i) || "·" : "";
      }
      n.textContent = text;
      n.className = lit ? "lit" : off ? "off" : "";
      n.disabled = done || busy;
    });
    if (id === 34)
      msg.textContent =
        (done
          ? "Time up"
          : end
            ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) + "s"
            : "Tap the dot to start") +
        " · " +
        score +
        " hits";
    else if (id === 35)
      msg.textContent =
        (done
          ? found.size === count - 6
            ? "Cleared!"
            : "Mine hit"
          : flagMode
            ? "Flag mode"
            : "Reveal mode") +
        " · " +
        flags.size +
        " flags · 6 mines";
    else
      msg.textContent =
        (done ? "Solved! · " : "") + moves + (id === 31 ? " turns" : " moves");
  }
  function play(i) {
    if (done || busy) return;
    if (id === 31) {
      if (found.has(i) || first === i) return;
      if (first < 0) first = i;
      else {
        moves++;
        if (values[i] === values[first]) {
          found.add(first);
          found.add(i);
          first = -1;
          done = found.size === count;
        } else {
          busy = true;
          found.add(i);
          timer = setTimeout(() => {
            found.delete(i);
            first = -1;
            busy = false;
            paint();
          }, 700);
        }
      }
    }
    if (id === 32) {
      moves++;
      toggle(i);
      done = !values.some(Boolean);
    }
    if (id === 33 && slide(i)) {
      moves++;
      done = values.every((x, j) => x === (j + 1) % count);
    }
    if (id === 34 && active === i) {
      if (!end) {
        end = Date.now() + 15000;
        timer = setInterval(() => {
          if (Date.now() >= end) {
            done = true;
            clearInterval(timer);
          }
          paint();
        }, 100);
      }
      if (Date.now() < end) {
        score++;
        active = (i + 1 + random(count - 1)) % count;
      }
    }
    if (id === 35) {
      if (found.has(i)) return;
      if (flagMode) {
        if (flags.has(i)) flags.delete(i);
        else flags.add(i);
      } else if (!flags.has(i)) {
        if (!bombs.size)
          while (bombs.size < 6) {
            let n = random(count);
            if (n !== i && !neighbors(i, true).includes(n)) bombs.add(n);
          }
        if (bombs.has(i)) done = true;
        else {
          function reveal(j) {
            if (found.has(j) || flags.has(j)) return;
            found.add(j);
            if (!nearby(j)) neighbors(j, true).forEach(reveal);
          }
          reveal(i);
          done = found.size === count - 6;
        }
      }
    }
    paint();
  }
  button("New game", reset, r);
  if (id === 35)
    button(
      "Toggle flag mode",
      () => {
        flagMode = !flagMode;
        paint();
      },
      r,
    );
  cleanup = () => clearInterval(timer);
  reset();
}
openProject();
