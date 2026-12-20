// Checks every relative link and image in the repository's Markdown files, including #section anchors.
// Web, email and Expo links are skipped. Run: npm run check:links
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skipDirs = new Set(['node_modules', '.git', '.expo', 'dist']);

function markdownFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return skipDirs.has(entry.name) ? [] : markdownFiles(full);
    return entry.name.endsWith('.md') ? [full] : [];
  });
}

// Removes fenced code blocks and inline code, which can contain bracket syntax that is not a link.
function withoutCode(text) {
  return text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
}

// GitHub's heading anchors: lower case, punctuation dropped, spaces turned into hyphens, repeats numbered.
function anchors(file) {
  const seen = new Map();
  const found = new Set();
  for (const line of withoutCode(fs.readFileSync(file, 'utf8')).split('\n')) {
    const heading = /^#{1,6}\s+(.+?)\s*#*\s*$/.exec(line);
    if (!heading) continue;
    const text = heading[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '');
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    found.add(count ? `${base}-${count}` : base);
  }
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/<a\s+(?:name|id)="([^"]+)"/g)) found.add(match[1]);
  return found;
}

function targets(text) {
  const links = [];
  for (const match of text.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) links.push(match[1]);
  for (const match of text.matchAll(/^\s*\[[^\]]+\]:\s*(\S+)/gm)) links.push(match[1]);
  for (const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) links.push(match[1]);
  return links;
}

const anchorCache = new Map();
const problems = [];
let checked = 0;

for (const file of markdownFiles(root)) {
  const text = withoutCode(fs.readFileSync(file, 'utf8'));
  for (const link of targets(text)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(link)) continue; // https:, mailto:, exp: and other schemes
    checked++;
    const [rawPath, anchor] = link.split('#');
    const target = rawPath ? path.resolve(path.dirname(file), decodeURIComponent(rawPath)) : file;
    const where = path.relative(root, file);
    if (!fs.existsSync(target)) {
      problems.push(`${where}: missing ${link}`);
      continue;
    }
    if (anchor && target.endsWith('.md')) {
      if (!anchorCache.has(target)) anchorCache.set(target, anchors(target));
      if (!anchorCache.get(target).has(decodeURIComponent(anchor))) problems.push(`${where}: no section #${anchor} in ${path.relative(root, target)}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} broken of ${checked} relative links.`);
  process.exit(1);
}
console.log(`All ${checked} relative links resolve.`);
