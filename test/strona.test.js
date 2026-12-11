import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { strona, TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening", () => {
  const html = strona(TRENINGI);
  assert.match(html, /2026-12-08 · bieg · 32 min/);
  assert.match(html, /2026-12-10 · rower · 55 min/);
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("suma: strona z TRENINGI pokazuje akapit po liście", () => {
  const html = strona(TRENINGI);
  assert.ok(html.indexOf("</ul>") < html.indexOf('<p id="suma">Suma: 87 min</p>'));
});

test("suma: liczona z przekazanej listy, pusta daje 0", () => {
  const lista = [10, 20, 5].map((minuty) => ({ data: "2026-12-01", rodzaj: "bieg", minuty }));
  assert.match(strona(lista), /<p id="suma">Suma: 35 min<\/p>/);
  assert.match(strona([]), /<p id="suma">Suma: 0 min<\/p>/);
});

test("suma: GET / zwraca 200 z sumą", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/"));
  assert.equal(odpowiedz.status, 200);
  assert.match(await odpowiedz.text(), /Suma: 87 min/);
});
