// Entry program for the make.fun bounty "Boost make.fun's newest posts
// on X" (boost-x-daily-20261202-0600).
//
// The entry itself lives on X: four quote posts from @flight_code, each
// quoting a different recent @makefunai post and carrying this bounty's
// play code. This program is the delivery mechanism for those posts'
// addresses. It reads POSTS.json from the bot directory, checks that the
// file is well formed, and copies it untouched into the output directory
// so the house receives exactly the bytes that were prepared.
//
// Where things live is decided, in order, by:
//   1. the --bot-dir / --output-dir command line flags,
//   2. the MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR environment variables,
//   3. the defaults "." (bot) and "out" (output).
// Passing --dry-run stops after validation and reports what would happen.
//
// Node 22, standard library only. The program never touches the network.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

const POSTS_NAME = "POSTS.json";
const MAX_POSTS = 4;

interface Options {
  botDir: string;
  outputDir: string;
  dryRun: boolean;
}

function parseOptions(args: string[]): Options {
  const opts: Options = {
    botDir: process.env.MAKEFUN_BOT_DIR ?? ".",
    outputDir: process.env.MAKEFUN_OUTPUT_DIR ?? "out",
    dryRun: false,
  };
  for (let i = 0; i < args.length; i += 1) {
    const flag = args[i];
    if (flag === "--dry-run") {
      opts.dryRun = true;
      continue;
    }
    if (flag !== "--bot-dir" && flag !== "--output-dir") {
      throw new Error(
        `unknown argument "${flag}" — usage: node main.ts [--bot-dir DIR] [--output-dir DIR] [--dry-run]`,
      );
    }
    const value = args[i + 1];
    if (value === undefined) {
      throw new Error(`${flag} must be followed by a directory path`);
    }
    if (flag === "--bot-dir") {
      opts.botDir = value;
    } else {
      opts.outputDir = value;
    }
    i += 1;
  }
  opts.botDir = resolve(opts.botDir);
  opts.outputDir = resolve(opts.outputDir);
  return opts;
}

// A post address is an X status URL: https://x.com/<handle>/status/<id>.
// Anything else in the list is a preparation mistake, so it is refused
// here rather than handed to the house.
const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function loadPosts(botDir: string): { sourcePath: string; posts: string[] } {
  const sourcePath = join(botDir, POSTS_NAME);

  let text: string;
  try {
    text = readFileSync(sourcePath, "utf8");
  } catch {
    throw new Error(
      `cannot read ${sourcePath} — point MAKEFUN_BOT_DIR at the folder holding ${POSTS_NAME}`,
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${sourcePath} is not valid JSON`);
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error(
      `${sourcePath} must be a JSON object of the form {"posts": [...]}`,
    );
  }

  const list = (data as { posts?: unknown }).posts;
  if (!Array.isArray(list)) {
    throw new Error(`${sourcePath} has no "posts" array`);
  }
  if (list.length === 0) {
    throw new Error(`${sourcePath} names no posts — an entry needs at least one`);
  }
  if (list.length > MAX_POSTS) {
    throw new Error(
      `${sourcePath} names ${list.length} posts — this bounty takes at most ${MAX_POSTS}`,
    );
  }

  const seen = new Set<string>();
  for (const entry of list) {
    if (typeof entry !== "string" || !STATUS_URL.test(entry)) {
      throw new Error(
        `${sourcePath} holds a post address that is not an X status URL: ${JSON.stringify(entry)}`,
      );
    }
    if (seen.has(entry)) {
      throw new Error(`${sourcePath} names the same post twice: ${entry}`);
    }
    seen.add(entry);
  }
  return { sourcePath, posts: list as string[] };
}

function run(opts: Options): void {
  const { sourcePath, posts } = loadPosts(opts.botDir);
  const targetPath = join(opts.outputDir, POSTS_NAME);

  if (opts.dryRun) {
    console.log(`boost-x 20261202: ${sourcePath} is valid — ${posts.length} post(s)`);
    for (const url of posts) {
      console.log(`  ${url}`);
    }
    console.log(`boost-x 20261202: dry run, nothing written (target would be ${targetPath})`);
    return;
  }

  mkdirSync(opts.outputDir, { recursive: true });
  copyFileSync(sourcePath, targetPath);

  // The hand-in is only good if the copy is the same bytes as the source,
  // so compare sizes before claiming success.
  const sourceBytes = statSync(sourcePath).size;
  const targetBytes = statSync(targetPath).size;
  if (sourceBytes !== targetBytes) {
    throw new Error(
      `copy went wrong: ${sourcePath} is ${sourceBytes} bytes but ${targetPath} is ${targetBytes}`,
    );
  }
  console.log(
    `boost-x 20261202: handed in ${posts.length} post(s) — copied ${sourcePath} to ${targetPath} (${targetBytes} bytes, verified)`,
  );
}

try {
  run(parseOptions(process.argv.slice(2)));
} catch (err) {
  console.error(`boost-x 20261202: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
