# Ahsan · Web Application Developer

35 interactive browser projects in seven categories. Built with plain JavaScript, CSS and HTML.

![Portfolio overview](desktop.png)

## Run locally

Download the repository ZIP, extract it and open **index.html** in a modern browser. No dependencies or build step are required. Search by keyword, filter by category, or open a project by adding a fragment such as `#p17` to the address. Clipboard access and SHA-256 need a secure browser context.

## Project directory

### Graphics

- `#p1` **Waveform** — Shape layered waves and export a PNG.
- `#p2` **Seed spiral** — Explore how the golden angle arranges seeds.
- `#p3` **Orbit plotter** — Trace curves with two rotating arms.
- `#p4` **Terrain lab** — Build a landscape from intersecting frequencies.
- `#p5` **Kaleidoscope** — Draw mirrored patterns with a finger or mouse.

### Design

- `#p6` **Color chords** — Generate five related colors from a base hue.
- `#p7` **Gradient editor** — Blend two colors and copy the CSS.
- `#p8` **Contrast check** — Measure text contrast against a background.
- `#p9` **Type scale** — Preview a modular scale for headings and body text.
- `#p10` **Pixel studio** — Paint a 16 × 16 sprite and save it as an image.

### Productivity

- `#p11` **Day list** — Check off tasks and track daily progress.
- `#p12` **Focus timer** — Run a distraction-free countdown.
- `#p13` **Pocket notebook** — Write and search notes stored on this device.
- `#p14` **Habit week** — Track seven days of progress for each habit.
- `#p15` **Task lanes** — Move work from backlog to doing to done.

### Data

- `#p16` **Table lens** — Import CSV, search records and sort columns.
- `#p17` **Bar studio** — Turn labeled values into a downloadable chart.
- `#p18` **Number brief** — Find the median, spread and average of a dataset.
- `#p19` **Heat grid** — Visualize a matrix of values as a heatmap.
- `#p20` **Choice board** — Rank alternatives using weighted scores.

### Developer

- `#p21` **JSON desk** — Validate, format and compact JSON.
- `#p22` **Pattern test** — Find matches with a JavaScript regular expression.
- `#p23` **Line compare** — Compare two texts line by line.
- `#p24` **Base64 codec** — Encode and decode Unicode text.
- `#p25` **SHA-256 lab** — Hash text or a local file and compare fingerprints.

### Everyday

- `#p26` **Unit switch** — Convert length, weight and temperature.
- `#p27` **World clock** — Compare local times across cities.
- `#p28` **Date distance** — Count elapsed days and weekdays.
- `#p29` **Split table** — Share a bill and distribute every last cent.
- `#p30` **Word meter** — Measure words, characters and reading time.

### Games

- `#p31` **Pairs** — Match eight hidden pairs in as few turns as possible.
- `#p32` **Light grid** — Switch off the board by toggling neighbors.
- `#p33` **Tile shift** — Slide eight numbers into order.
- `#p34` **Quick tap** — Hit as many moving targets as you can in 15 seconds.
- `#p35` **Mine map** — Clear safe squares using neighboring mine counts.

## Architecture

- **studio.js** manages navigation, search, procedural artwork and project lifecycle.
- **projects.js** implements the 35 projects. Each temporary clock or worker is released on project change.
- **style.css** handles responsive layout, keyboard focus and reduced motion.

Files are processed locally. Notes, habits and task lists use browser storage. Clearing site data removes these records.

[Phone preview](mobile.png) · [GitHub profile](https://github.com/ahsankjeen-ui)
