const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { doorSign, euros, total } = require("../shop.js");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const goods = [...html.matchAll(/data-id="(\w+)" data-name="([^"]+)" data-cents="(\d+)"/g)].map(([, id, name, cents]) => ({ id, name, cents: Number(cents) }));

// 27 December 2026 is a Sunday.
const at = (day, hour, minute = 0) => new Date(2026, 11, 27 + day, hour, minute);

test("the door sign says open only during opening hours", () => {
  assert.deepEqual(doorSign(at(2, 10)), { open: true, text: "Open until 18:00" });
  assert.equal(doorSign(at(2, 17, 59)).open, true);
  assert.equal(doorSign(at(2, 18)).open, false);
  assert.deepEqual(doorSign(at(6, 13, 59)), { open: true, text: "Open until 14:00" });
  assert.equal(doorSign(at(6, 14)).open, false);
});

test("a closed sign says when the shop opens next", () => {
  assert.equal(doorSign(at(2, 9)).text, "Closed. Opens today at 10:00");
  assert.equal(doorSign(at(2, 20)).text, "Closed. Opens tomorrow at 10:00");
  assert.equal(doorSign(at(6, 14)).text, "Closed. Opens on Tuesday at 10:00");
  assert.equal(doorSign(at(0, 12)).text, "Closed. Opens on Tuesday at 10:00");
  assert.equal(doorSign(at(1, 23)).text, "Closed. Opens tomorrow at 10:00");
});

test("the hours printed on the page match the door sign", () => {
  const printed = html.match(/<dl class="hours">[\s\S]*?<\/dl>/)[0];
  for (const [label, day] of [["Tuesday to Friday", 2], ["Saturday", 6]]) {
    const [, opens, closes] = printed.match(new RegExp(label + "</dt><dd>(\\d+):00 to (\\d+):00"));
    assert.equal(doorSign(at(day, Number(opens))).open, true);
    assert.equal(doorSign(at(day, Number(opens) - 1)).open, false);
    assert.equal(doorSign(at(day, Number(closes) - 1)).open, true);
    assert.equal(doorSign(at(day, Number(closes))).open, false);
  }
});

test("prices show cents only when there are any", () => {
  assert.equal(euros(1600), "€16");
  assert.equal(euros(350), "€3.50");
  assert.equal(euros(0), "€0");
});

test("the basket adds up", () => {
  const byId = Object.fromEntries(goods.map((g) => [g.id, g]));
  assert.equal(total({ poppy: 3, rose: 1 }, byId), 1650);
  assert.equal(total({}, byId), 0);
});

test("the price on the page is the price in the basket", () => {
  assert.equal(goods.length, 7);
  for (const { id, cents } of goods) {
    const start = html.indexOf(`data-id="${id}"`);
    if (id === "rose") {
      assert.ok(html.includes(`<p class="board-price">${euros(cents)} a stem</p>`));
      continue;
    }
    assert.ok(html.slice(start, start + 900).includes(`<p class="price">${euros(cents)}</p>`), id);
    const dialog = html.slice(html.indexOf(`<dialog id="d-${id}"`));
    assert.ok(dialog.slice(0, dialog.indexOf("</dialog>")).includes(`<p class="price">${euros(cents)}</p>`), id);
  }
});

test("every button and menu link leads somewhere", () => {
  const ids = new Set([...html.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]));
  for (const [, id] of html.matchAll(/data-open="([\w-]+)"/g)) assert.ok(ids.has(id), id);
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) assert.ok(ids.has(id), id);
  for (const [, id] of html.matchAll(/data-add="(\w+)"/g)) assert.ok(goods.some((g) => g.id === id), id);
});

test("every picture on the page exists, and no picture is left over", () => {
  const used = new Set([...html.matchAll(/images\/[\w-]+\.\w+/g)].map((m) => m[0]));
  const kept = fs.readdirSync(path.join(root, "images")).map((f) => "images/" + f);
  assert.deepEqual([...used].sort(), kept.sort());
});
