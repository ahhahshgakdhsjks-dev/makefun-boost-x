// Boost-X entry for make.fun (Node 22, standard library only).
//
// The entry itself is the four X posts listed in POSTS.json: each one quotes
// a different recent post from @makefunai, from the one public account
// @olannr0, with make.fun and the play code in its own words, and the same
// account liked each make.fun post it answers. This program only hands the
// list over: it reads POSTS.json from the repository root and writes the
// same bytes to /output/POSTS.json, then exits 0. Nothing it writes is
// scored; the house reads POSTS.json from the repository and the posts'
// reposts, quotes and likes from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POSTS.json');
const target = join(outputDir, 'POSTS.json');

mkdirSync(outputDir, { recursive: true });

try {
  const listed = readFileSync(source, 'utf8');
  // A malformed list must fail loudly instead of handing in bad bytes, and
  // the bounty takes 1 to 4 posts: more than 4 is refused outright.
  const parsed = JSON.parse(listed) as { posts?: unknown };
  if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
    throw new Error('POSTS.json must hold a "posts" list of 1 to 4 addresses');
  }
  for (const address of parsed.posts) {
    if (typeof address !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(address)) {
      throw new Error(`not a post address: ${String(address)}`);
    }
  }
  writeFileSync(target, listed, 'utf8');
} catch (error) {
  console.error(`POSTS.json could not be handed over from ${source}: ${(error as Error).message}`);
  process.exit(1);
}
