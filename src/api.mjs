const API_BASE = (process.env.LANTERNPIX_API_URL || "https://lanternpix.com").replace(/\/$/, "");
const USER_AGENT = "lanternpix-cli/1.0.0 (+https://lanternpix.com)";

export async function searchAssets({ query = "", category = "", lang = "en", limit = 12 } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category && category !== "all") params.set("category", category);
  params.set("lang", lang);
  params.set("limit", String(Math.min(50, Math.max(1, Number(limit) || 12))));

  const res = await fetch(`${API_BASE}/api/v1/search?${params.toString()}`, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Search request failed (${res.status})`);
  }
  const data = await res.json();
  if (!data?.ok || !Array.isArray(data.items)) {
    throw new Error("Unexpected response from LanternPix search API");
  }
  return data.items;
}

export async function getAsset(slug, lang = "en") {
  const safeSlug = encodeURIComponent(slug.trim());
  const res = await fetch(`${API_BASE}/api/v1/asset/${safeSlug}?lang=${encodeURIComponent(lang)}`, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
  });
  if (res.status === 404) {
    throw new Error(`Asset not found: "${slug}"`);
  }
  if (!res.ok) {
    throw new Error(`Asset request failed (${res.status})`);
  }
  const data = await res.json();
  if (!data?.ok) {
    throw new Error(`Unexpected response for asset "${slug}"`);
  }
  return data;
}

export async function downloadBuffer(url) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) {
    throw new Error(`Download failed (${res.status}): ${url}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export function toComponentName(slug) {
  const raw = slug
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("");
  const safe = raw || "LanternPixAsset";
  return /^[0-9]/.test(safe) ? `Icon${safe}` : safe;
}

export function buildTsxFromSvg(slug, svgText, license = "MIT") {
  const name = toComponentName(slug);
  const cleaned = svgText
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\bclass=/g, "className=")
    .replace(/\bstroke-width=/g, "strokeWidth=")
    .replace(/\bstroke-linecap=/g, "strokeLinecap=")
    .replace(/\bstroke-linejoin=/g, "strokeLinejoin=")
    .replace(/\bfill-rule=/g, "fillRule=")
    .replace(/\bclip-rule=/g, "clipRule=")
    .replace(/\bfill-opacity=/g, "fillOpacity=")
    .replace(/\bstroke-opacity=/g, "strokeOpacity=")
    .replace(/<svg\b([^>]*)>/i, "<svg$1 {...props}>")
    .trim();

  return [
    `// Source: https://lanternpix.com/en/asset/${slug}`,
    `// License: ${license}`,
    `import type { SVGProps } from "react";`,
    ``,
    `export function ${name}(props: SVGProps<SVGSVGElement>) {`,
    `  return (`,
    `    ${cleaned}`,
    `  );`,
    `}`,
    ``,
  ].join("\n");
}
