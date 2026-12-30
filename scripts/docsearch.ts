// Builds the Algolia DocSearch records for the site from the HTML Hugo writes
// to public/, and replaces the contents of the index the site searches.
//
// It stands in for the legacy algolia/docsearch-scraper, whose Docker image
// is no longer published. The records keep that scraper's shape, which the
// DocSearch search box Docsy renders reads, and the index settings are the
// ones it applied.
//
//   pnpm docsearch --dry-run   # count the records it would send, page by page
//   pnpm docsearch             # needs ALGOLIA_APPLICATION_ID and ALGOLIA_API_KEY

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { algoliasearch } from "algoliasearch";
import type { IndexSettings } from "algoliasearch";
import { parse } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

type Element = DefaultTreeAdapterTypes.Element;
type Node = DefaultTreeAdapterTypes.Node;

// Must match params.search.algolia.indexName in hugo.toml.
export const INDEX_NAME = "manael";

const SITE_ORIGIN = "https://manael.org";
const LEVELS = ["lvl0", "lvl1", "lvl2", "lvl3", "lvl4", "lvl5", "lvl6"] as const;
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
// Blocks of text that each make one record. A table row is one block, so that
// a value reads together with its name.
const TEXT_TAGS = new Set(["li", "p", "tr"]);
const TEXT_CLASSES = ["lead"];
// Elements whose text does not run on into the text next to them.
const BLOCKS = new Set(["br", "dd", "div", "dt", "li", "p", "td", "th", "tr"]);
// Parts of the page body that are not its own text: the page metadata, and
// the list of child pages on a section page, which repeats their titles.
const EXCLUDED_CLASSES = ["article-meta", "section-index"];
const STRIP_CHARS = " .,;:#";

type Level = (typeof LEVELS)[number];
type Hierarchy = Record<Level, string | null>;

export interface DocSearchRecord {
  anchor: string | null;
  content: string | null;
  content_camel: string | null;
  hierarchy: Hierarchy;
  hierarchy_camel: Hierarchy[];
  hierarchy_radio: Hierarchy;
  hierarchy_radio_camel: Hierarchy;
  lang: string | null;
  no_variables: boolean;
  objectID: string;
  tags: string[];
  type: Level | "content";
  url: string;
  url_without_anchor: string;
  url_without_variables: string;
  weight: { level: number; page_rank: number; position: number };
}

const emptyHierarchy = (): Hierarchy => ({
  lvl0: null,
  lvl1: null,
  lvl2: null,
  lvl3: null,
  lvl4: null,
  lvl5: null,
  lvl6: null,
});

const isElement = (node: Node): node is Element => "tagName" in node;

const attribute = (element: Element, name: string): string | null =>
  element.attrs.find((attr) => attr.name === name)?.value ?? null;

const hasClass = (element: Element, names: string[]): boolean => {
  const classes = attribute(element, "class")?.split(/\s+/u) ?? [];
  return names.some((name) => classes.includes(name));
};

const childrenOf = (node: Node): Node[] => ("childNodes" in node ? node.childNodes : []);

// Each element under `node`, in document order. `descend` decides whether to
// look inside an element as well.
const elementsIn = function* elementsIn(
  node: Node,
  descend: (element: Element) => boolean,
): Generator<Element> {
  for (const child of childrenOf(node)) {
    if (isElement(child)) {
      yield child;
      if (descend(child)) {
        yield* elementsIn(child, descend);
      }
    }
  }
};

const findFirst = (node: Node, test: (element: Element) => boolean): Element | null => {
  for (const element of elementsIn(node, () => true)) {
    if (test(element)) {
      return element;
    }
  }
  return null;
};

// The text of a node, with a space between blocks such as table cells.
const textOf = (node: Node): string => {
  if (node.nodeName === "#text" && "value" in node) {
    return node.value;
  }
  const inner = childrenOf(node).map(textOf).join("");
  return isElement(node) && BLOCKS.has(node.tagName) ? ` ${inner} ` : inner;
};

const strip = (text: string): string => {
  let start = 0;
  let end = text.length;
  while (start < end && STRIP_CHARS.includes(text[start])) {
    start += 1;
  }
  while (end > start && STRIP_CHARS.includes(text[end - 1])) {
    end -= 1;
  }
  return text.slice(start, end);
};

const normalize = (text: string): string => strip(text.replaceAll(/\s+/gu, " ").trim());

const isText = (element: Element): boolean =>
  TEXT_TAGS.has(element.tagName) || hasClass(element, TEXT_CLASSES);

const isExcluded = (element: Element): boolean => hasClass(element, EXCLUDED_CLASSES);

// A heading or a block of text is not looked inside: a paragraph in a list
// item, or a nested list, is already part of the outer block's text.
const descend = (element: Element): boolean =>
  !(HEADINGS.has(element.tagName) || isText(element) || isExcluded(element));

// Only the deepest heading set so far, as the legacy scraper's
// `hierarchy_radio`: it lets an exact title match rank above a page that only
// sits under that title.
const radioOf = (hierarchy: Hierarchy, type: Level | "content"): Hierarchy => {
  const radio = emptyHierarchy();
  if (type === "content") {
    return radio;
  }
  const deepest = LEVELS.findLast((level) => hierarchy[level] !== null);
  if (deepest !== undefined) {
    radio[deepest] = hierarchy[deepest];
  }
  return radio;
};

/**
 * Returns the records for one page: one for each heading and one for each
 * block of text in the page body, each carrying the headings it sits under.
 * A page without breadcrumbs (the home page and the taxonomy lists) has no
 * section to name it by and yields none.
 */
export const buildRecords = (html: string, url: string): DocSearchRecord[] => {
  const document = parse(html);
  const body = findFirst(document, (element) => hasClass(element, ["td-content"]));
  // The first breadcrumb links to the home page and has no text: the section is
  // the one after it.
  const breadcrumb = findFirst(
    document,
    (element) =>
      hasClass(element, ["td-breadcrumbs__item"]) &&
      !hasClass(element, ["td-breadcrumbs__item--home"]),
  );
  const section = breadcrumb === null ? "" : normalize(textOf(breadcrumb));
  if (body === null || section === "") {
    return [];
  }
  const root = findFirst(document, (element) => element.tagName === "html");
  const lang = root === null ? null : attribute(root, "lang");

  const records: DocSearchRecord[] = [];
  const current: Hierarchy = { ...emptyHierarchy(), lvl0: section };
  const anchors: Record<Level, string | null> = emptyHierarchy();
  let position = 0;

  for (const element of elementsIn(body, descend)) {
    const isHeading = HEADINGS.has(element.tagName);
    if (isExcluded(element) || !(isHeading || isText(element))) {
      continue;
    }
    position += 1;
    const text = normalize(textOf(element));
    if (text === "") {
      continue;
    }

    let type: Level | "content" = "content";
    if (isHeading) {
      const depth = Number(element.tagName.slice(1));
      type = LEVELS[depth];
      current[type] = text;
      anchors[type] = attribute(element, "id");
      for (const level of LEVELS.slice(depth + 1)) {
        current[level] = null;
        anchors[level] = null;
      }
    }

    const hierarchy = { ...current };
    const anchor =
      LEVELS.toReversed()
        .map((level) => anchors[level])
        .find((value) => value !== null) ?? null;
    const recordUrl = anchor === null ? url : `${url}#${anchor}`;
    const content = type === "content" ? text : null;
    const radio = radioOf(hierarchy, type);
    const objectID = createHash("sha1")
      .update(JSON.stringify({ hierarchy, position, url: recordUrl }))
      .digest("hex");

    records.push({
      anchor,
      content,
      content_camel: content,
      hierarchy,
      hierarchy_camel: [hierarchy],
      hierarchy_radio: radio,
      hierarchy_radio_camel: radio,
      lang,
      no_variables: true,
      objectID,
      tags: [],
      type,
      url: recordUrl,
      url_without_anchor: url,
      url_without_variables: recordUrl,
      weight: {
        level: type === "content" ? 0 : 100 - LEVELS.indexOf(type) * 10,
        page_rank: 0,
        position,
      },
    });
  }

  return records;
};

// The legacy scraper's default settings for these levels, with the
// `custom_settings` the site's DocSearch configuration added to them.
export const INDEX_SETTINGS: IndexSettings = {
  advancedSyntax: true,
  allowTyposOnNumericTokens: false,
  attributeCriteriaComputedByMinProximity: true,
  attributeForDistinct: "url",
  attributesForFaceting: ["language", "version", "type", "lang"],
  attributesToHighlight: ["hierarchy", "hierarchy_camel", "content"],
  attributesToRetrieve: ["hierarchy", "content", "anchor", "url", "url_without_anchor", "type"],
  attributesToSnippet: ["content:10"],
  camelCaseAttributes: ["hierarchy", "hierarchy_radio", "content"],
  customRanking: ["desc(weight.page_rank)", "desc(weight.level)", "asc(weight.position)"],
  distinct: true,
  highlightPostTag: "</span>",
  highlightPreTag: '<span class="algolia-docsearch-suggestion--highlight">',
  ignorePlurals: true,
  minProximity: 1,
  minWordSizefor1Typo: 3,
  minWordSizefor2Typos: 7,
  ranking: ["words", "filters", "typo", "attribute", "proximity", "exact", "custom"],
  removeWordsIfNoResults: "allOptional",
  searchableAttributes: [
    ...LEVELS.flatMap((level) => [
      `unordered(hierarchy_radio_camel.${level})`,
      `unordered(hierarchy_radio.${level})`,
    ]),
    ...LEVELS.flatMap((level) => [
      `unordered(hierarchy_camel.${level})`,
      `unordered(hierarchy.${level})`,
    ]),
    "content",
  ],
  separatorsToIndex: "_",
};

const locations = (xml: string): string[] =>
  [...xml.matchAll(/<loc>(?<loc>[^<]+)<\/loc>/gu)].map(({ groups }) => groups?.loc.trim() ?? "");

// The page URLs listed in the built sitemap, following the per-language
// sitemaps the root sitemap index points to.
const pageUrls = async (publicDir: string): Promise<string[]> => {
  const root = await readFile(path.join(publicDir, "sitemap.xml"), "utf-8");
  if (!root.includes("<sitemapindex")) {
    return locations(root);
  }
  const sitemaps = await Promise.all(
    locations(root).map((loc) => readFile(path.join(publicDir, new URL(loc).pathname), "utf-8")),
  );
  return sitemaps.flatMap(locations);
};

export const collectRecords = async (publicDir: string): Promise<DocSearchRecord[]> => {
  const urls = await pageUrls(publicDir);
  const pages = await Promise.all(
    urls.map(async (url) => {
      const { origin, pathname } = new URL(url);
      if (origin !== SITE_ORIGIN) {
        throw new Error(`${url} is not on ${SITE_ORIGIN}`);
      }
      const file = path.join(publicDir, pathname, pathname.endsWith("/") ? "index.html" : "");
      return buildRecords(await readFile(file, "utf-8"), url);
    }),
  );
  return pages.flat();
};

const main = async (): Promise<void> => {
  const { values } = parseArgs({
    options: {
      "dry-run": { type: "boolean" },
      public: { default: "public", type: "string" },
    },
  });
  const records = await collectRecords(values.public);
  const perPage = Map.groupBy(records, (record) => record.url_without_anchor);
  for (const [url, pageRecords] of perPage) {
    console.log(`${String(pageRecords.length).padStart(4)}  ${url}`);
  }
  console.log(`${records.length} records from ${perPage.size} pages`);
  // A theme update that changes the page markup could leave nothing to
  // index; replacing the index then would empty the site's search.
  if (records.length === 0) {
    throw new Error("No records were built from the site; check the selectors against public/");
  }

  if (values["dry-run"]) {
    return;
  }

  const { ALGOLIA_API_KEY: apiKey, ALGOLIA_APPLICATION_ID: appId } = process.env;
  if (!(appId && apiKey)) {
    throw new Error("Set ALGOLIA_APPLICATION_ID and ALGOLIA_API_KEY, or pass --dry-run");
  }
  const client = algoliasearch(appId, apiKey);
  // Set the settings first: replaceAllObjects copies them, with the rules and
  // synonyms, to the index that then replaces this one.
  const { taskID } = await client.setSettings({
    indexName: INDEX_NAME,
    indexSettings: INDEX_SETTINGS,
  });
  await client.waitForTask({ indexName: INDEX_NAME, taskID });
  await client.replaceAllObjects({
    indexName: INDEX_NAME,
    objects: records as unknown as Record<string, unknown>[],
  });
  console.log(`Replaced the records in ${INDEX_NAME}`);
};

if (import.meta.main) {
  await main();
}
