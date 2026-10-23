#!/usr/bin/env node
// Read-only checks. File targets are validated; anchor existence and semantic ownership are not.
import { readFile, readdir, realpath, stat } from 'node:fs/promises';
import path from 'node:path';

async function findVault(start) {
  let dir = path.resolve(start);
  while (true) {
    if (await stat(path.join(dir, '.obsidian')).then(s => s.isDirectory(), () => false)) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function inside(root, file) {
  const rel = path.relative(root, file);
  return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

async function indexFiles(root) {
  const files = new Set();
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if (entry.isFile()) files.add(file);
    }
  }
  await walk(root);
  return files;
}

// Keep offsets and newlines intact so diagnostics use saved-file line numbers.
function maskExamples(text) {
  const blank = s => s.replace(/[^\n]/g, ' ');
  let fence = null;
  text = text.split('\n').map(line => {
    const match = line.match(/^\s*(?:>\s*)*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (match && match[1][0] === fence.char && match[1].length >= fence.length && !match[2].trim()) fence = null;
      return blank(line);
    }
    if (match) {
      fence = { char: match[1][0], length: match[1].length };
      return blank(line);
    }
    return line;
  }).join('\n');
  return text.replace(/<!--[\s\S]*?-->|%%[\s\S]*?%%/g, blank)
    .replace(/(`+)([^`]|(?!\1)`)*?\1/g, blank);
}

function resolveTarget(target, source, root, files) {
  const anchor = target.search(/[#^]/);
  const name = (anchor < 0 ? target : target.slice(0, anchor)).trim();
  if (!name) return { matches: [source] };
  const variants = p => [p, `${p}.md`];
  const explicitRelative = /^\.\.?\//.test(name);
  const candidates = explicitRelative
    ? variants(path.resolve(path.dirname(source), name))
    : [...variants(path.resolve(root, name)), ...variants(path.resolve(path.dirname(source), name))];
  for (const candidate of candidates) {
    if (inside(root, candidate) && files.has(candidate)) return { matches: [candidate] };
  }
  if (explicitRelative || name.startsWith('/')) return { matches: [] };
  // Obsidian also accepts shortest unique paths, including attachment basenames.
  const suffixes = variants(name);
  return { matches: [...files].filter(file => suffixes.some(suffix => {
    const rel = path.relative(root, file).split(path.sep).join('/');
    return rel === suffix || rel.endsWith(`/${suffix}`);
  })) };
}

async function main() {
  const inputs = process.argv.slice(2);
  if (!inputs.length) throw new Error('Usage: node scripts/check-note.mjs <path>… (optional OBSIDIAN_VAULT_PATH)');
  let parseDocument, isMap;
  try { ({ parseDocument, isMap } = await import('yaml')); }
  catch { throw new Error('Missing yaml dependency. Run npm ci --prefix <skill-directory>.'); }

  const rootHint = process.env.OBSIDIAN_VAULT_PATH || await findVault(process.cwd())
    || await findVault(path.dirname(path.resolve(inputs[0])));
  if (!rootHint) throw new Error('Vault root not found (.obsidian). Set OBSIDIAN_VAULT_PATH explicitly.');
  const root = await realpath(rootHint);
  if (!await stat(path.join(root, '.obsidian')).then(s => s.isDirectory(), () => false)) {
    throw new Error(`Not a vault root (.obsidian missing): ${root}`);
  }
  console.log(`Vault: ${root}`);
  const files = await indexFiles(root);
  const seenPaths = new Set();
  const seenTitles = new Map();
  let errors = 0;
  let linkCount = 0;
  let checked = 0;
  for (const input of inputs) {
    let file = path.isAbsolute(input) ? input : path.resolve(root, input);
    const problems = [];
    try {
      file = await realpath(file);
      if (!inside(root, file)) throw new Error('note is outside the vault');
      if (!/\.md$/i.test(file)) throw new Error('expected a Markdown note (.md)');
      if (seenPaths.has(file)) throw new Error('duplicate requested target (same file)');
      seenPaths.add(file);
      const title = path.basename(file, path.extname(file)).normalize('NFKC').toLowerCase();
      if (seenTitles.has(title)) problems.push(`potential duplicate concept title; also requested ${seenTitles.get(title)}`);
      else seenTitles.set(title, path.relative(root, file));
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file)).replace(/\r\n/g, '\n');
      checked++;
      let frontmatter = 'absent';
      if (text.split('\n')[0].trimEnd() === '---') {
        const lines = text.split('\n');
        const end = lines.findIndex((line, i) => i > 0 && /^(---|\.\.\.)\s*$/.test(line));
        if (end < 0) problems.push('1: unclosed YAML frontmatter');
        else {
          const doc = parseDocument(lines.slice(1, end).join('\n'), { strict: true, uniqueKeys: true });
          for (const error of doc.errors) problems.push(`YAML: ${error.message.split('\n')[0]}`);
          if (doc.contents && !isMap(doc.contents)) {
            problems.push('1: frontmatter must be a YAML property mapping');
          }
          frontmatter = 'parsed';
        }
      }
      let count = 0;
      const visible = maskExamples(text);
      for (const match of visible.matchAll(/(?<!!)\[\[([^\]\n]+)\]\]|!\[\[([^\]\n]+)\]\]/g)) {
        // A backslash-escaped opening bracket is a literal example.
        let backslashes = 0;
        for (let i = match.index - 1; i >= 0 && visible[i] === '\\'; i--) backslashes++;
        if (backslashes % 2) continue;
        const raw = match[1] ?? match[2];
        const target = raw.replace(/\\\|/g, '|').split('|')[0].trim();
        const line = visible.slice(0, match.index).split('\n').length;
        count++;
        const { matches } = resolveTarget(target, file, root, files);
        if (!target) problems.push(`${line}: empty WikiLink target`);
        else if (!matches.length) problems.push(`${line}: unresolved [[${raw}]]`);
        else if (matches.length > 1) problems.push(`${line}: ambiguous [[${raw}]] (${matches.length} files); use a specific path`);
      }
      linkCount += count;
      console.log(`${problems.length ? 'FAIL' : 'OK'} ${path.relative(root, file)}: UTF-8; frontmatter ${frontmatter}; ${count} link target(s)`);
    } catch (error) { problems.push(error.message); }
    for (const problem of problems) console.log(`ERROR ${path.relative(root, file)}:${problem}`);
    errors += problems.length;
  }
  console.log(`${errors ? 'FAIL' : 'PASS'}: ${checked}/${inputs.length} note(s) read; ${linkCount} WikiLink/embed target(s); ${errors} error(s). Checks: existence, UTF-8, YAML, target resolution, duplicate paths/titles. Anchors and semantic duplicates require review.`);
  process.exitCode = errors ? 1 : 0;
}

main().catch(error => { console.error(`ERROR: ${error.message}`); process.exitCode = 1; });
