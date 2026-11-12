// Copies the live story-reel puppet kit from the Remotion project into skills/story-reel/kit.
// Usage: node scripts/sync-story-kit.mjs [path-to-remotion-project]
import { cpSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const project = process.argv[2] ?? join(homedir(), "remotion-motion-graphics");
const from = join(project, "src", "story-kit");
const to = join(repo, "skills", "story-reel", "kit");

if (!existsSync(join(from, "reel.tsx"))) {
  console.error(`No story kit at ${from}`);
  process.exit(1);
}
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log(`Synced ${from} -> ${to}`);
