import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";

import { INDEX_NAME, buildRecords } from "./docsearch.ts";

const page = (body: string, breadcrumbs = ["Docs", "Usage"]): string => `<!doctype html>
<html lang="en"><body>
<nav class="td-breadcrumbs"><ol><li class="td-breadcrumbs__item td-breadcrumbs__item--home"><a href="/" title="Manael"></a></li>${breadcrumbs
  .map((item) => `<li class="td-breadcrumbs__item">${item}</li>`)
  .join("")}</ol></nav>
<div class="td-content">${body}</div>
</body></html>`;

const PAGE_URL = "https://manael.org/docs/usage/configuration/";

describe("buildRecords", () => {
  it("names the section after the first breadcrumb below the home page", () => {
    const [record] = buildRecords(page("<h1>Configuration</h1>"), PAGE_URL);
    assert.deepEqual(record.hierarchy, {
      lvl0: "Docs",
      lvl1: "Configuration",
      lvl2: null,
      lvl3: null,
      lvl4: null,
      lvl5: null,
      lvl6: null,
    });
    assert.equal(record.type, "lvl1");
    assert.equal(record.url, PAGE_URL);
    assert.equal(record.lang, "en");
  });

  it("places text under the headings before it, with the closest anchor", () => {
    const records = buildRecords(
      page(`<h1>Configuration</h1>
        <h2 id="flags">Flags</h2><p>First.</p>
        <h3 id="avif">AVIF</h3><p>Second.</p>
        <h2 id="env">Environment</h2><p>Third.</p>`),
      PAGE_URL,
    );
    const third = records.find((record) => record.content === "Third");
    assert.equal(third?.url, `${PAGE_URL}#env`);
    assert.equal(third?.url_without_anchor, PAGE_URL);
    assert.equal(third?.hierarchy.lvl2, "Environment");
    assert.equal(third?.hierarchy.lvl3, null);
    const second = records.find((record) => record.content === "Second");
    assert.equal(second?.hierarchy.lvl3, "AVIF");
    assert.equal(second?.anchor, "avif");
  });

  it("sets only the deepest heading in hierarchy_radio, and none for text", () => {
    const records = buildRecords(
      page('<h1>Configuration</h1><h2 id="a">A</h2><p>Text</p>'),
      PAGE_URL,
    );
    const heading = records.find((record) => record.type === "lvl2");
    assert.equal(heading?.hierarchy_radio.lvl2, "A");
    assert.equal(heading?.hierarchy_radio.lvl1, null);
    const text = records.find((record) => record.type === "content");
    assert.ok(Object.values(text?.hierarchy_radio ?? {}).every((value) => value === null));
  });

  it("indexes a table row as one block with its cells apart", () => {
    const records = buildRecords(
      page(
        `<h1>Configuration</h1><table><tr><td><code>PORT</code></td><td>Port number</td></tr></table>`,
      ),
      PAGE_URL,
    );
    assert.ok(records.some((record) => record.content === "PORT Port number"));
  });

  it("does not repeat text nested in another block, or index the page metadata", () => {
    const records = buildRecords(
      page(`<h1>Usage</h1><header class="article-meta"><p>Last modified</p></header>
        <ul><li><p>Outer</p><ul><li>Inner</li></ul></li></ul>
        <div class="section-index"><p>Child page</p></div>`),
      PAGE_URL,
    );
    assert.deepEqual(
      records.filter((record) => record.type === "content").map((record) => record.content),
      ["Outer Inner"],
    );
  });

  it("gives each record a distinct objectID", () => {
    const records = buildRecords(page("<h1>Same</h1><p>Same</p><p>Same</p>"), PAGE_URL);
    assert.equal(new Set(records.map((record) => record.objectID)).size, records.length);
  });

  it("skips a page without a section or a page body", () => {
    assert.deepEqual(buildRecords(page("<h1>Categories</h1>", []), PAGE_URL), []);
    assert.deepEqual(buildRecords("<html><body><h1>Manael</h1></body></html>", PAGE_URL), []);
  });
});

it("writes to the index the site searches", async () => {
  const config = await readFile(new URL("../hugo.toml", import.meta.url), "utf-8");
  assert.match(config, new RegExp(`indexName\\s*=\\s*"${INDEX_NAME}"`, "u"));
});
