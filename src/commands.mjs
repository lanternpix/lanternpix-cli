import fs from "node:fs";
import path from "node:path";
import {
  buildTsxFromSvg,
  downloadBuffer,
  getAsset,
  searchAssets,
  toComponentName,
} from "./api.mjs";

const ALLOWED_FORMATS = new Set(["svg", "tsx", "png", "webp", "pdf"]);

const COLLECTIONS = [
  ["ui-navigation-icons", "UI & Navigation SVG Icons"],
  ["ecommerce-finance-icons", "E-Commerce & Finance SVG Icons"],
  ["social-communication-icons", "Social Media & Communication SVG Icons"],
  ["security-cloud-icons", "Security, Cloud & Files SVG Icons"],
  ["media-hardware-icons", "Media, Audio & Hardware SVG Icons"],
  ["ai-developer-icons", "AI, Code & Developer SVG Icons"],
  ["zodiac-astrology-2027", "2027 Zodiac & Astrology Vectors (All 12 Signs)"],
  ["notion-saas-illustrations", "Notion-Style & Isometric SaaS Illustrations"],
  ["cozy-planner-stickers", "Cozy Planner, GoodNotes & Kindle Stickers"],
  ["printable-coloring-pages", "Printable A4 Coloring Pages (SVG & PDF)"],
];

export function printHelp(version) {
  console.log(`lanternpix v${version} — Search and download 16,600+ SVG icons, React TSX & CC0 vectors

Usage:
  lanternpix search <query> [--category <name>] [--limit <n>] [--lang <en|ja|es|de|fr>]
  lanternpix add <slug> [--format <svg|tsx|png|webp|pdf>] [--out <dir>]
  lanternpix info <slug> [--lang <en|ja|es|de|fr>]
  lanternpix collections

Examples:
  npx lanternpix search arrow --category icons --limit 10
  npx lanternpix add heroicons-arrow-left-start-on-rectangle-icon --format tsx --out ./src/icons
  npx lanternpix add astro-botanical-aries-2027 --format svg --out ./public/assets
  npx lanternpix info notion-ai-assistant-spark-bot

Dataset & Web:
  https://lanternpix.com/en/most-common-icons
  https://lanternpix.com/en/collections`);
}

export async function runSearch(query, flags) {
  if (!query) {
    throw new Error('Missing search query. Example: lanternpix search arrow --category icons');
  }
  const items = await searchAssets({
    query,
    category: flags.category || "",
    lang: flags.lang || "en",
    limit: flags.limit || 12,
  });

  if (items.length === 0) {
    console.log(`No assets found for "${query}".`);
    return;
  }

  console.log(`Found ${items.length} result(s) for "${query}":\n`);
  for (const item of items) {
    console.log(`  ${item.slug}`);
    console.log(`    ${item.title}  [${item.category} · ${item.license}]`);
  }
  console.log(`\nInstall any item with:\n  npx lanternpix add <slug> --format tsx`);
}

export async function runInfo(slug, flags) {
  if (!slug) {
    throw new Error("Missing asset slug. Example: lanternpix info notion-ai-assistant-spark-bot");
  }
  const asset = await getAsset(slug, flags.lang || "en");
  console.log(`Slug:        ${asset.slug}`);
  console.log(`Title:       ${asset.title}`);
  console.log(`Category:    ${asset.category}`);
  console.log(`License:     ${asset.license}`);
  console.log(`Dimensions:  ${asset.width}x${asset.height}`);
  console.log(`Tags:        ${asset.tags || "-"}`);
  console.log(`Page:        https://lanternpix.com/${flags.lang || "en"}/asset/${asset.slug}`);
  if (asset.cdn_urls) {
    console.log("CDN URLs:");
    for (const [fmt, url] of Object.entries(asset.cdn_urls)) {
      if (url) console.log(`  ${fmt.padEnd(5)} ${url}`);
    }
  }
}

export async function runAdd(slug, flags) {
  if (!slug) {
    throw new Error("Missing asset slug. Example: lanternpix add <slug> --format tsx");
  }
  const format = (flags.format || "svg").toLowerCase();
  if (!ALLOWED_FORMATS.has(format)) {
    throw new Error(`Unsupported format "${format}". Choose one of: svg, tsx, png, webp, pdf`);
  }

  const outDir = path.resolve(process.cwd(), flags.out || "./lanternpix-assets");
  fs.mkdirSync(outDir, { recursive: true });

  const asset = await getAsset(slug, flags.lang || "en");

  if (format === "tsx") {
    let tsxCode = asset.react_tsx;
    if (!tsxCode) {
      let svgText = asset.svg_inline;
      if (!svgText && asset.cdn_urls?.svg) {
        svgText = (await downloadBuffer(asset.cdn_urls.svg)).toString("utf8");
      }
      if (!svgText) {
        throw new Error(`SVG source unavailable for "${slug}"`);
      }
      tsxCode = buildTsxFromSvg(asset.slug, svgText, asset.license);
    }
    const fileName = `${toComponentName(asset.slug)}.tsx`;
    const filePath = path.join(outDir, fileName);
    fs.writeFileSync(filePath, tsxCode, "utf8");
    console.log(`Saved React component (${asset.license}): ${filePath}`);
    return;
  }

  if (format === "svg") {
    let svgBytes;
    if (asset.svg_inline) {
      svgBytes = Buffer.from(asset.svg_inline.trim() + "\n", "utf8");
    } else if (asset.cdn_urls?.svg) {
      svgBytes = await downloadBuffer(asset.cdn_urls.svg);
    } else {
      throw new Error(`SVG unavailable for "${slug}"`);
    }
    const filePath = path.join(outDir, `${asset.slug}.svg`);
    fs.writeFileSync(filePath, svgBytes);
    console.log(`Saved SVG (${asset.license}, ${svgBytes.length} bytes): ${filePath}`);
    return;
  }

  const cdnUrl = asset.cdn_urls?.[format];
  if (!cdnUrl) {
    throw new Error(`Format "${format}" is not available for "${slug}"`);
  }
  const bytes = await downloadBuffer(cdnUrl);
  const filePath = path.join(outDir, `${asset.slug}.${format}`);
  fs.writeFileSync(filePath, bytes);
  console.log(`Saved ${format.toUpperCase()} (${asset.license}, ${bytes.length} bytes): ${filePath}`);
}

export function runCollections() {
  console.log("LanternPix Curated Collections:\n");
  for (const [slug, title] of COLLECTIONS) {
    console.log(`  ${title}`);
    console.log(`    https://lanternpix.com/en/collections/${slug}`);
  }
  console.log("\nLive Icon Frequency Dataset:");
  console.log("  https://lanternpix.com/en/most-common-icons");
}
