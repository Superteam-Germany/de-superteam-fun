import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parse } from "node-html-parser";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../public/site/home.html");
const page = parse(html);
const root = page.querySelector("#root");

test("plain homepage HTML includes the actual content and one navigation menu", () => {
  assert.match(root.querySelector("h1")?.text ?? "", /Solana Builders/);
  assert.equal(root.querySelectorAll(".team-card h3").length, 5);
  assert.equal(root.querySelectorAll(".expanded-content p").length, 6);
  assert.equal(root.querySelectorAll(".faq-answer").length, 6);
  assert.match(root.querySelector("#faq").text, /You do not need to be an official member/);
  const links = root.querySelectorAll('nav[aria-label="Primary"] a');
  for (const href of ["#what-we-do", "#events", "#team", "#faq", "/buildstation"]) {
    assert.equal(links.filter((a) => a.getAttribute("href") === href).length, 1, href);
  }
  for (const path of ["/blog", "/insights", "https://superteam.fun/earn/grants"]) {
    assert.ok(root.querySelector('a[href="' + path + '"]'), path);
  }
});

test("readers get one final number per metric even without animation", () => {
  assert.deepEqual(
    root.querySelectorAll(".impact-value").map((el) => el.text.trim()),
    ["1,000+", "100+", "€470K+", "€5M+"],
  );
});

test("the public calendar is linked directly alongside the existing Luma embed", () => {
  assert.equal(root.querySelector("#events a")?.getAttribute("href"), "https://luma.com/SuperteamGermany");
  assert.equal(
    root.querySelector("#events iframe")?.getAttribute("src"),
    "https://luma.com/embed/calendar/cal-rMdmYCRWtrzLUwa/events",
  );
});

test("a slow or blocked script cannot send the newsletter address as a URL", () => {
  const form = root.querySelector("#newsletter form");
  assert.equal(form?.getAttribute("method")?.toLowerCase(), "post");
  assert.equal(form.getAttribute("action"), "/api/newsletter");
  assert.ok(form.querySelector("input[type=email][disabled]"));
  assert.ok(form.querySelector("button[type=submit][disabled]"));
});

test("homepage and guide match the same source, with no external script dependency", async () => {
  const { renderBody, renderGuide } = await import("../scripts/render-home.mjs");
  assert.ok(html.includes('<div id="root">' + renderBody() + "</div>"), "Run yarn build:home");
  const guide = read("../public/llms.txt");
  assert.equal(guide, renderGuide(), "Run yarn build:home");
  assert.ok(guide.includes("https://luma.com/SuperteamGermany"));
  assert.ok(guide.includes("https://de.superteam.fun/blog"));
  assert.doesNotMatch(html, /esm\.sh/);
  assert.equal(page.querySelectorAll('link[rel="canonical"]').length, 1);
  assert.equal(page.querySelector('link[rel="canonical"]').getAttribute("href"), "https://de.superteam.fun/");
  const schema = JSON.parse(page.querySelector('script[type="application/ld+json"]').text);
  assert.deepEqual(
    schema["@graph"].map((item) => item["@type"]),
    ["Organization", "WebSite"],
  );
});
