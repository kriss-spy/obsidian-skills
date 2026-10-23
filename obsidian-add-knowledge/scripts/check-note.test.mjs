import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-note.mjs', import.meta.url));
async function fixture(t, entries) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'check-note-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, '.obsidian'));
  for (const [name, text] of Object.entries(entries)) {
    await mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await writeFile(path.join(root, name), text);
  }
  return (...inputs) => spawnSync(process.execPath, [script, ...inputs], {
    cwd: root, env: { ...process.env, OBSIDIAN_VAULT_PATH: root }, encoding: 'utf8',
  });
}

test('resolves relative, root, shortest path, aliases, anchors, blocks and attachments', async t => {
  const run = await fixture(t, {
    'topic/note.md': '---\ncreated: 2026-10-23\nlinks: [https://example.org]\n---\n[[../target|name]] [[target#Heading]] [[target#^id]] [[#Local]] [[^id]] ![[image.png|400]] [[deep/unique]] [[target.md]]\n',
    'target.md': '# Heading\ntext ^id', 'assets/image.png': 'attachment',
    'elsewhere/deep/unique.md': '',
  });
  const result = run('topic/note.md');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /8 WikiLink\/embed target/);
});

test('reports a broken target on the saved-file line; ignores code and comments', async t => {
  const run = await fixture(t, {
    'note.md': '---\ntags: [test]\n---\n`[[inline example]]`\n```md\n[[fenced example]]\n```\n<!-- [[comment]] -->\n%% [[hidden]] %%\n\\[[escaped]]\n[[missing|label]]\n',
  });
  const result = run('note.md');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /note.md:11: unresolved \[\[missing\|label\]\]/);
  assert.match(result.stdout, /1 error\(s\)/);
});

test('rejects malformed, duplicate-key, unclosed and non-mapping frontmatter', async t => {
  const run = await fixture(t, {
    'syntax.md': '---\nlinks: [broken\n---\n',
    'keys.md': '---\ntags: []\ntags: []\n---\n',
    'unclosed.md': '---\ncreated: today\n',
    'sequence.md': '---\n[]\n---\n',
    'scalar.md': '---\nhello\n---\n',
    'empty.md': '---\n---\n',
  });
  for (const name of ['syntax', 'keys', 'unclosed', 'sequence', 'scalar']) {
    const result = run(`${name}.md`);
    assert.equal(result.status, 1, `${name}: ${result.stdout}`);
  }
  assert.equal(run('empty.md').status, 0);
});

test('rejects invalid UTF-8, missing notes and repeated or same-title targets', async t => {
  const run = await fixture(t, {
    'invalid.md': Buffer.from([0xc3, 0x28]),
    'note.md': '', 'other/note.md': '',
  });
  for (const inputs of [['invalid.md'], ['missing.md'], ['note.md', './note.md'], ['note.md', 'other/note.md']]) {
    const result = run(...inputs);
    assert.equal(result.status, 1, result.stdout);
  }
});

test('fails ambiguous bare links and vault escapes; accepts an explicit owner', async t => {
  const run = await fixture(t, {
    'note.md': '[[shared]] [[../../outside]]',
    'a/shared.md': '', 'b/shared.md': '', 'good.md': '[[a/shared]]',
  });
  const result = run('note.md');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /ambiguous/);
  assert.match(result.stdout, /unresolved/);
  assert.equal(run('good.md').status, 0);
});

test('discovers the vault from an absolute note when run outside it', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'check-note-discovery-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, '.obsidian'));
  await writeFile(path.join(root, 'note.md'), 'plain text');
  const env = { ...process.env };
  delete env.OBSIDIAN_VAULT_PATH;
  const result = spawnSync(process.execPath, [script, path.join(root, 'note.md')], { cwd: os.tmpdir(), env, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, new RegExp(`Vault: ${root}`));
});
