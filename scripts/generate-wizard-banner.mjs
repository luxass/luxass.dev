// Run with `node scripts/generate-wizard-banner.mjs`. The site serves the checked-in PNG.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Use Astro's installed renderer without depending on pnpm's directory layout.
const sharp = createRequire(import.meta.resolve("astro"))("sharp");
const output = fileURLToPath(new URL("../public/little-wizard.png", import.meta.url));

// Draw on a 375 × 125 pixel grid and render each pixel at 4× its original size.
const width = 375;
const height = 125;
const scale = 4;
const moonX = 205;
const silhouette = "#171932";

// Keep the seed and drawing order stable so the same stars, ripples and trees reappear.
let seed = 12345;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

function randomInt(limit) {
  return Math.floor(random() * limit);
}

function repeat(count, draw) {
  return Array.from({ length: count }, (_, index) => draw(index)).join("");
}

function rect(x, y, w, h, color) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
}

function path(points, color) {
  return `<path d="${points}" fill="${color}"/>`;
}

function drawSky() {
  const colors = ["#11132e", "#353768", "#9b71a3", "#fcaa8e"];
  const stops = colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("");
  const stars = repeat(115, () => rect(randomInt(width), randomInt(58), 1, 1, random() < 0.35 ? "#fff5ce" : "#a59dcf"));
  const sparkles = repeat(7, () => {
    const x = randomInt(width);
    const y = randomInt(34) + 8;
    return rect(x - 1, y, 3, 1, "#eee1ff") + rect(x, y - 1, 1, 3, "#eee1ff");
  });
  const clouds = repeat(21, () => {
    const x = randomInt(390) - 20;
    const y = randomInt(28) + 40;
    const base = rect(x, y, randomInt(34) + 6, 1, "#a882ae");
    const top = rect(x + 7, y - 1, randomInt(16) + 3, 1, "#a882ae");
    return `<g opacity="0.36">${base}${top}</g>`;
  });

  return `
    <defs><linearGradient id="sky" x2="0%" y2="100%">${stops}</linearGradient></defs>
    ${rect(0, 0, width, 88, "url(#sky)")}
    ${stars}${sparkles}
    <circle cx="${moonX}" cy="32" r="10" fill="#ffedbc"/>
    <circle cx="${moonX + 5}" cy="28" r="9" fill="#303161"/>
    ${clouds}`;
}

function drawMountains() {
  const colors = ["#725782", "#46416f"];
  return repeat(colors.length, (layer) => {
    const ridge = repeat(width + 1, (x) => {
      const hills = 5 * Math.sin(x / 22 + layer) + 3 * Math.sin(x / 10) + 1.2 * Math.sin(x / 4);
      const y = Math.floor(69 + layer * 9 + hills + random() * 1.5);
      return ` L${x} ${y}`;
    });
    return path(`M0 94${ridge}V94Z`, colors[layer]);
  });
}

function drawLake() {
  const ripples = repeat(270, () => rect(randomInt(width), 82 + randomInt(43), randomInt(10) + 1, 1, "#756394"));
  const moonlight = repeat(60, () => {
    const y = 82 + randomInt(41);
    const x = moonX - 5 + Math.trunc((random() - 0.5) * (y - 67));
    return rect(x, y, randomInt(12) + 2, 1, "#c088ae");
  });
  return rect(0, 82, width, 43, "#554e84") + ripples + moonlight;
}

function drawPine(x, y, size) {
  const trunk = rect(x - 1, y - size, 2, size, silhouette);
  const branches = repeat(4, (tier) => {
    const base = y - size + Math.floor((size * (tier + 1)) / 4);
    const radius = Math.floor(size * (0.07 + tier * 0.024));
    return path(`M${x} ${base - Math.floor(size * 0.42)}L${x + radius} ${base}h-${radius * 2}Z`, silhouette);
  });
  return trunk + branches;
}

function drawShore() {
  const leftForest = repeat(60, () => {
    const x = randomInt(167);
    return drawPine(x, 84 + Math.floor(x / 5), Math.floor((1 - x / 185) * random() * 34 + 8));
  });
  const rightForest = repeat(24, () => drawPine(325 + randomInt(54), 91, 15 + randomInt(48)));
  return [
    leftForest,
    path("M0 77L44 88 71 91 96 102 131 107 159 118 173 125H0Z M0 81L170 115 189 125H0Z", silhouette),
    path("M375 73L346 76 331 80 319 84 279 84 273 87 255 89 244 94 231 97 220 107 194 117 180 125H375Z", silhouette),
    rightForest,
    drawPine(21, 90, 55),
    drawPine(42, 94, 34),
    drawPine(69, 99, 29),
  ].join("");
}

function drawWizard() {
  return [
    // Cloak and face
    path("M279 84L282 69H290L297 84Z", "#7757aa"),
    path("M280 83L283 70H285L284 83Z", "#a98bdb"),
    rect(282, 64, 8, 7, "#342743"),
    rect(281, 66, 2, 4, "#ffcb94"),
    rect(282, 66, 1, 1, silhouette),
    // Hat, band and brim
    path("M276 65H296L291 62 287 54 290 51 285 52 280 62Z", "#483779"),
    rect(281, 61, 10, 2, "#d7a254"),
    rect(276, 64, 18, 1, "#b893e6"),
    // Staff, light and hand
    rect(276, 68, 1, 17, "#b77053"),
    rect(275, 67, 3, 4, "#f8b864"),
    rect(275, 66, 3, 3, "#fff5a6"),
    rect(278, 73, 4, 2, "#ffcf94"),
  ].join("");
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}"
    viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">
  ${drawSky()}
  ${drawMountains()}
  ${drawLake()}
  ${drawShore()}
  ${drawWizard()}
  ${repeat(20, () => rect(236 + randomInt(130), 90 + randomInt(32), 1, 1, "#efbb7f"))}
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(output);
