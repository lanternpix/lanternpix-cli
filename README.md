# lanternpix

Zero-dependency CLI to search and copy SVG icons, React TSX components, CC0 illustrations, backgrounds, patterns, and printable A4 PDFs directly from [LanternPix](https://lanternpix.com) into your project.

No API key or account is required.

## Quick start

```bash
# Search icons, illustrations, or printables
npx lanternpix search arrow --category icons --limit 10

# Add a React TSX component directly into your project
npx lanternpix add heroicons-arrow-left-start-on-rectangle-icon --format tsx --out ./src/icons

# Download a clean SVG or 2048px transparent PNG
npx lanternpix add astro-botanical-aries-2027 --format svg --out ./public/assets
npx lanternpix add notion-ai-assistant-spark-bot --format png --out ./public/assets

# Inspect metadata, license, and CDN URLs
npx lanternpix info notion-ai-assistant-spark-bot

# List curated collections and the icon frequency dataset
npx lanternpix collections
```

## Commands

| Command | Description |
| --- | --- |
| `lanternpix search <query>` | Search 16,600+ verified assets (`--category`, `--limit`, `--lang`) |
| `lanternpix add <slug>` | Save an asset as `svg`, `tsx`, `png`, `webp`, or `pdf` (`--format`, `--out`) |
| `lanternpix info <slug>` | Show license, dimensions, tags, and CDN URLs |
| `lanternpix collections` | Print curated thematic collections and dataset links |

## Public API & Datasets

- Most Common Open-Source SVG Icons Dataset: https://lanternpix.com/en/most-common-icons
- Curated Collections: https://lanternpix.com/en/collections
- OpenAPI 3.1 Spec: https://lanternpix.com/openapi.json
- LLM Index: https://lanternpix.com/llms.txt

## Licenses

Each downloaded file retains its upstream license (`CC0`, `MIT`, or `Apache-2.0`), printed directly in the CLI output and React TSX header comment.

## License

MIT
