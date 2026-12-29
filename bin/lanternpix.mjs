#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { printHelp, runAdd, runCollections, runInfo, runSearch } from "../src/commands.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "..", "package.json"), "utf8"));

function parseArgv(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "-h" || token === "--help") {
      flags.help = true;
    } else if (token === "-v" || token === "--version") {
      flags.version = true;
    } else if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("-")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(token);
    }
  }
  return { command: positionals[0] || "", args: positionals.slice(1), flags };
}

async function main() {
  const { command, args, flags } = parseArgv(process.argv.slice(2));

  if (flags.version) {
    console.log(pkg.version);
    return;
  }
  if (flags.help || !command || command === "help") {
    printHelp(pkg.version);
    return;
  }

  if (command === "search") {
    await runSearch(args.join(" "), flags);
  } else if (command === "add") {
    await runAdd(args[0], flags);
  } else if (command === "info") {
    await runInfo(args[0], flags);
  } else if (command === "collections") {
    runCollections();
  } else {
    throw new Error(`Unknown command "${command}". Run "lanternpix --help" for usage.`);
  }
}

main().catch((err) => {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
