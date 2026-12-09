import assert from 'node:assert/strict';
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build.mjs';

const source = fileURLToPath(new URL('../', import.meta.url));

async function fixture(t) {
  const project = await mkdtemp(join(tmpdir(), 'sujant-test-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  for (const folder of ['static', 'content']) {
    await cp(join(source, folder), join(project, folder), { recursive: true });
  }
  return project;
}

const read = (output, file) => readFile(join(output, file), 'utf8');

test('builds public and draft outputs with their expected routes, feeds, and assets', async t => {
  const project = await fixture(t);
  const publicSite = await build(project);
  const home = await read(publicSite, 'index.html');
  assert.match(home, /href="\/reading\/">Reading List/);
  const slugs = ['staffchahiye', 'illegaltradingfund', 'notes', 'timeseries', 'saasattempts', 'cryptoarc', 'legalpilot', 'why'];
  assert.deepEqual([...home.matchAll(/<li><a href="\/posts\/([^/]+)\//g)].map(match => match[1]), slugs);
  for (const feed of ['index.xml', 'posts/index.xml']) {
    assert.equal((await read(publicSite, feed)).match(/<item>/g).length, slugs.length);
  }
  await assert.rejects(read(publicSite, 'posts/lawofmiddlereality/index.html'), { code: 'ENOENT' });
  assert.match(await read(publicSite, 'posts/aisaas/index.html'), /content="0; url=\/posts\/saasattempts\/"/);
  assert.match(await read(publicSite, 'posts/mlx/index.html'), /<meta name="robots" content="noindex">/);
  assert.deepEqual(await readFile(join(publicSite, 'assets/aisaas/shortkutauth.webp')),
    await readFile(join(publicSite, 'assets/saasattempts/shortkutauth.webp')));
  assert.match(await read(publicSite, 'posts/notes/index.html'), /View post on X/);
  assert.doesNotMatch(home, /localhost|livereload|<script/);

  const preview = await build(project, { drafts: true });
  assert.match(await read(preview, 'posts/lawofmiddlereality/index.html'), /<strong>Draft<\/strong>/);
  assert.doesNotMatch(await read(preview, 'sitemap.xml'), /lawofmiddlereality/);
  assert.equal(await read(publicSite, 'index.html'), home);
  assert.equal(await read(await build(project), 'index.html'), home);
});

test('renders Markdown and attachments, rejects invalid input, and replaces stale output', async t => {
  const project = await fixture(t);
  const post = join(project, 'content/posts/check.md');
  const header = '---\ntitle: A small test: images & files\ndate: 2024-02-29\ndraft: false\n---\n';
  await mkdir(join(project, 'static/files'));
  await writeFile(join(project, 'static/files/sample.pdf'), '%PDF-1.4\n');
  await writeFile(post, header + '\n> Introduction\n\n- first\n  - nested\n\n~~~ascii\n  >_\n~~~\n\n[![photo](/assets/cryptoarc/ethccparis.webp)](/files/sample.pdf)\n\n<script>ignored</script>\n');
  const output = await build(project);
  const page = await read(output, 'posts/check/index.html');
  assert.match(page, /A small test: images &amp; files/);
  assert.match(page, /<blockquote>/);
  assert.match(page, /<li>nested<\/li>/);
  assert.match(page, /<code class="language-ascii">  &gt;_/);
  assert.match(page, /<a href="\/files\/sample.pdf"><img [^>]*loading="lazy"/);
  assert.doesNotMatch(page, /<script>/);
  await writeFile(post, header.replace('2024-02-29', '2025-02-29'));
  await assert.rejects(build(project), /check\.md: Invalid date/);
  await writeFile(post, header + '\n![Missing](/assets/absent.webp)\n');
  await assert.rejects(build(project), /check\/: missing local destination/);
  assert.equal(await read(output, 'posts/check/index.html'), page);
  await rm(post);
  await build(project);
  await assert.rejects(read(output, 'posts/check/index.html'), { code: 'ENOENT' });
});

