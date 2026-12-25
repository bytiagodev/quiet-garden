const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);

// WebP stores its size in the header, so the test can compare it with the page.
function webpSize(file) {
  const b = fs.readFileSync(path.join(root, file));
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file} is stored as ${kind}`);
}

test("every file the page asks for is in the repository", () => {
  const files = [
    ...all(html, /\b(?:src|href)="(?!https?:|#)([^"]+)"/g),
    ...all(html, /content="https:\/\/bytiagodev\.github\.io\/quiet-garden\/([^"]+)"/g),
    ...all(css, /url\(([^)]+)\)/g),
  ];
  assert.ok(files.length >= 13);
  for (const file of files) assert.ok(fs.existsSync(path.join(root, file)), file);
});

test("every image has a description and its true size", () => {
  const images = all(html, /<img ([^>]+)>/g);
  assert.strictEqual(images.length, 9);
  for (const image of images) {
    const [file] = all(image, /src="([^"]+)"/g);
    const size = [Number(all(image, /width="(\d+)"/g)[0]), Number(all(image, /height="(\d+)"/g)[0])];
    assert.match(image, /alt="[^"]{12,}"/, file);
    assert.deepStrictEqual(size, webpSize(file), file);
  }
});

test("each menu link leads to a part of the page", () => {
  for (const id of all(html, /href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test("each line in the soil is as long as its label says", () => {
  const plants = html.split('class="plant"').slice(1);
  assert.strictEqual(plants.length, 8);
  for (const plant of plants) {
    const drawn = Number(all(plant, /--cm: (\d+)/g)[0]);
    const label = all(plant, /class="depth"[^>]*>.*?<span>([^<]+)<\/span>/g)[0];
    if (label === "Just under the soil") assert.ok(drawn <= 3, label);
    else assert.strictEqual(label, `${drawn} cm`);
  }
});

test("no line is deeper than the space its row leaves for it", () => {
  const [autumn, spring] = [html.split('id="autumn"')[1].split('id="spring"')[0], html.split('id="spring"')[1]];
  const deepest = (part) => Math.max(...all(part, /--cm: (\d+)/g).map(Number));
  assert.strictEqual(deepest(autumn), Number(css.match(/\.bed \{[^}]*--deepest: (\d+)/)[1]));
  assert.strictEqual(deepest(spring), Number(css.match(/\.bed--spring \{[^}]*--deepest: (\d+)/)[1]));
});

test("text and background colours are far enough apart to read", () => {
  const colour = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
  const pairs = [
    [colour("ink"), colour("yellow")], [colour("ink"), colour("green")], [colour("ink"), "#ffffff"],
    ["#ffffff", colour("soil")], ["#ffffff", colour("leaf")], [colour("yellow"), colour("soil")],
  ];
  for (const [text, ground] of pairs) assert.ok(contrast(text, ground) >= 4.5, `${text} on ${ground}`);
});

test("the page loads nothing from other sites and needs no script", () => {
  assert.doesNotMatch(html, /<script/);
  assert.doesNotMatch(html, /\bsrc="https?:/);
  assert.doesNotMatch(css, /https?:/);
});
