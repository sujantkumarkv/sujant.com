import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://sujant.com';
const name = 'sujānt kumār kv';
const markdown = new MarkdownIt({ html: false, typographer: false });
const legacyPosts = ['deepshardtasks', 'lowlevel', 'lowlevelarc', 'mlx'];
const redirects = {
  '/page/1/': '/',
  '/posts/page/1/': '/posts/',
  '/posts/aisaas/': '/posts/saasattempts/',
  '/posts/aisass/': '/posts/saasattempts/',
};

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const imageRule = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('loading', 'lazy');
  return imageRule(tokens, index, options, env, renderer);
};

function readPost(source, slug) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid post filename');
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const end = lines.indexOf('---', 1);
  if (lines[0] !== '---' || end < 0) throw new Error('Missing metadata delimiters');
  const fields = new Map();
  for (const line of lines.slice(1, end)) {
    const separator = line.indexOf(':');
    const key = line.slice(0, separator);
    if (separator < 0 || !['title', 'date', 'draft'].includes(key) || fields.has(key)) {
      throw new Error(`Invalid metadata line: ${line}`);
    }
    fields.set(key, line.slice(separator + 1).trim());
  }

  const title = fields.get('title');
  const date = fields.get('date');
  const draft = fields.get('draft');
  if (!title || !date || !['true', 'false'].includes(draft)) throw new Error('Expected title, date, and draft');
  const day = date.slice(0, 10);
  const midnight = new Date(`${day}T00:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.test(date)
      || !Number.isFinite(+midnight) || midnight.toISOString().slice(0, 10) !== day || !Number.isFinite(Date.parse(date))) {
    throw new Error(`Invalid date: ${date}`);
  }

  return { title, date, day, instant: Date.parse(date), draft: draft === 'true',
    route: `/posts/${slug}/`, body: lines.slice(end + 1).join('\n') };
}

function page(title, route, body, noindex = false, redirect) {
  const nav = [['/', 'Home'], ['/posts/', 'Posts'], ['/reading/', 'Reading List']];
  const links = nav.map(([href, label]) => {
    const current = href === route ? ' aria-current="page"' : '';
    const section = href !== '/' && route.startsWith(href) ? ' class="section"' : '';
    return `<a href="${href}"${current}${section}>${label}</a>`;
  }).join('\n');
  const feed = route.startsWith('/posts/') ? '/posts/index.xml' : '/index.xml';
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title === name ? name : `${title} | ${name}`)}</title>
<link rel="canonical" href="${origin}${redirect ?? route}">
<link rel="stylesheet" href="/site.css">
<link rel="icon" href="/favicon.ico">
<link rel="alternate" type="application/rss+xml" title="RSS" href="${feed}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${redirect ? `<meta http-equiv="refresh" content="0; url=${redirect}">` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<a class="brand" href="/">${name}</a>
<nav aria-label="Main navigation">${links}</nav>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer>
<a href="mailto:sujantdev@gmail.com">Email</a>
<a href="https://x.com/sujantkumarkv">X</a>
<a href="https://github.com/sujantkumarkv">GitHub</a>
</footer>
</body>
</html>
`;
}

function postList(posts) {
  return `<ul class="post-list">
${posts.map(post => `<li><a href="${post.route}">${escape(post.title)}${post.draft ? ' (Draft)' : ''}</a> ${postTime(post)}</li>`).join('\n')}
</ul>`;
}

function postTime({ date, day }) {
  return `<time datetime="${date}">${day}</time>`;
}

function rss(title, feed, route, posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(title)}</title>
<link>${origin}${route}</link>
<description>${escape(title)}</description>
<language>en-US</language>
<atom:link href="${origin}${feed}" rel="self" type="application/rss+xml"/>
${posts.map(post => `<item>
<title>${escape(post.title)}</title>
<link>${origin}${post.route}</link>
<guid>${origin}${post.route}</guid>
<pubDate>${new Date(post.instant).toUTCString()}</pubDate>
<description>${escape(post.description)}</description>
</item>`).join('\n')}
</channel></rss>
`;
}

function renderMarkdown(body, route, references) {
  const tokens = markdown.parse(body, {});
  const inline = tokens.flatMap(token => token.children ?? []);
  for (const token of inline) {
    for (const attribute of ['href', 'src']) {
      const value = token.attrGet(attribute);
      if (!value) continue;
      const url = new URL(value, origin + route);
      if (url.origin === origin) references.push({ route, value, path: decodeURIComponent(url.pathname) });
    }
  }
  const description = tokens
    .filter(token => token.type === 'inline' || token.type === 'fence' || token.type === 'code_block')
    .map(token => token.children?.map(child => child.content).filter(Boolean).join(' ') ?? token.content)
    .find(text => text.trim());
  return { html: markdown.renderer.render(tokens, markdown.options, {}), description: description?.trim() ?? '' };
}

async function exists(path) {
  try { return await stat(path); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

export async function build(project, { drafts = false } = {}) {
  const target = join(project, drafts ? '.preview' : 'dist');
  const stage = await mkdtemp(join(project, '.site-build-'));
  const output = join(stage, 'output');
  const backup = join(stage, 'previous');
  let keepBackup = false;
  const references = [];
  try {
    await cp(join(project, 'static'), output, {
      recursive: true,
      filter: path => !path.endsWith('/.DS_Store'),
    });
    const put = async (route, body) => {
      const path = join(output, route, route.endsWith('/') ? 'index.html' : '');
      if (await exists(path)) throw new Error(`Conflicting output route: ${route}`);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, body);
    };
    const renderPage = (title, route, body, noindex = false, redirect) =>
      put(route, page(title, route, body, drafts || noindex, redirect));

    const postsDirectory = join(project, 'content/posts');
    const posts = [];
    for (const file of (await readdir(postsDirectory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      if (!file.isFile() || !file.name.endsWith('.md')) continue;
      try {
        const post = readPost(await readFile(join(postsDirectory, file.name), 'utf8'), file.name.slice(0, -3));
        if (legacyPosts.some(slug => post.route === `/posts/${slug}/`) || Object.hasOwn(redirects, post.route)) {
          throw new Error(`Reserved post route: ${post.route}`);
        }
        if (!drafts && post.draft) continue;
        Object.assign(post, renderMarkdown(post.body, post.route, references));
        posts.push(post);
      } catch (error) {
        throw new Error(`content/posts/${file.name}: ${error.message}`, { cause: error });
      }
    }
    posts.sort((a, b) => b.instant - a.instant || a.route.localeCompare(b.route, 'en'));

    for (const post of posts) {
      await renderPage(post.title, post.route, `<article>
<h1>${escape(post.title)}</h1>
${postTime(post)}${post.draft ? ' <strong>Draft</strong>' : ''}
<div class="post-body">${post.html}</div>
</article>`);
    }
    const list = postList(posts);
    await renderPage(name, '/', `<h1>${name}</h1>
<p class="intro">I write about what I build and what I’m learning.</p>
<pre class="motif" aria-hidden="true">  +-------------------+
  | &gt;_                |
  |          .----.   |
  |       .--+    |   |
  |       '-------'   |
  +-------------------+</pre>
<h2>Posts</h2>
${list}`);
    await renderPage('Posts', '/posts/', `<h1>Posts</h1>\n${list}`);
    const reading = await readFile(join(project, 'content/reading.md'), 'utf8');
    await renderPage('Reading List', '/reading/', `<h1>Reading List</h1>\n${renderMarkdown(reading, '/reading/', references).html}`);
    await renderPage('Page not found', '/404.html', '<h1>Page not found</h1><p><a href="/">Home</a> · <a href="/posts/">Posts</a></p>', true);
    for (const [from, to] of Object.entries(redirects)) {
      await renderPage('Page moved', from, `<h1>Page moved</h1><p><a href="${to}">Continue to the current page</a>.</p>`, true, to);
    }
    for (const slug of legacyPosts) {
      await renderPage('Post unavailable', `/posts/${slug}/`, '<h1>Post unavailable</h1><p>This post is no longer available. <a href="/posts/">Browse posts</a>.</p>', true);
    }

    const publicPosts = posts.filter(post => !post.draft);
    await put('/index.xml', rss(name, '/index.xml', '/', publicPosts));
    await put('/posts/index.xml', rss(`Posts | ${name}`, '/posts/index.xml', '/posts/', publicPosts));
    for (const [slug, title] of [['categories', 'Categories'], ['tags', 'Tags']]) {
      await renderPage(title, `/${slug}/`, `<h1>${title}</h1>`);
      await put(`/${slug}/index.xml`, rss(title, `/${slug}/index.xml`, `/${slug}/`, []));
    }

    const sitemap = ['/', '/posts/', '/reading/', ...publicPosts.map(post => post.route)];
    await put('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(route => `<url><loc>${origin}${route}</loc></url>`).join('\n')}
</urlset>
`);
    for (const file of ['shortkutauth.webp', 'shortkutlaunch.webp']) {
      await put(`/assets/aisaas/${file}`, await readFile(join(output, 'assets/saasattempts', file)));
    }
    for (const reference of references) {
      const path = resolve(output, '.' + reference.path);
      if (path !== output && !path.startsWith(output + '/')) {
        throw new Error(`${reference.route}: invalid local path ${reference.value}`);
      }
      const entry = await exists(path);
      if (entry?.isFile() || (entry?.isDirectory() && (await exists(join(path, 'index.html')))?.isFile())) continue;
      throw new Error(`${reference.route}: missing local destination ${reference.value}`);
    }

    const hadPrevious = Boolean(await exists(target));
    if (hadPrevious) await rename(target, backup);
    try {
      await rename(output, target);
    } catch (error) {
      if (hadPrevious) {
        try { await rename(backup, target); }
        catch (restoreError) {
          keepBackup = true;
          throw new AggregateError([error, restoreError], `Previous output remains at ${backup}`);
        }
      }
      throw error;
    }
    return target;
  } finally {
    if (!keepBackup) await rm(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const output = await build(root, { drafts: process.argv.includes('--drafts') });
    console.log(`Built ${output}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

