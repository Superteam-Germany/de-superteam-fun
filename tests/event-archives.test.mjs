import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parse } from "node-html-parser";

for (const name of ["buildstation", "breakpoint"]) {
  const page = parse(readFileSync(new URL("../public/site/" + name + ".html", import.meta.url), "utf8"));

  test(name + " identifies the archive in HTML, search descriptions and structured data", () => {
    const description = page.querySelector('meta[name="description"]').getAttribute("content");
    assert.match(description, /archive/i);
    assert.match(description, /2026/);
    for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      assert.equal(page.querySelector(selector).getAttribute("content"), description);
    }
    const schema = JSON.parse(page.querySelector('script[type="application/ld+json"]').text);
    const webPage = schema["@graph"]?.find((item) => item["@type"] === "WebPage") ?? schema;
    assert.equal(webPage.description, description);
    assert.match(page.querySelector("body").text, /submissions closed|Breakpoint 2026 has ended/i);
    if (name === "buildstation") {
      assert.deepEqual(
        page.querySelectorAll("[data-count]").map((el) => el.text),
        ["300+", "50+", "15+", "20+"],
      );
      assert.equal(page.querySelector('[role="timer"]'), null);
    } else {
      assert.equal(page.querySelector("[data-discount-copy]"), null);
      assert.ok(page.querySelector('a[href="https://luma.com/SuperteamGermany"]'));
    }
  });
}
