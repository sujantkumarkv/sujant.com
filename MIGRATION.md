# Migrate sujant.xyz to a framework-free Markdown blog

Build a white, black, and gray personal site with a compact terminal-inspired header, a list of posts, a dedicated Reading List, and a small piece of original ASCII art. The author writes one Markdown file per post. The build turns Markdown and static assets into ordinary HTML, CSS, and files that a static host can serve directly. A local browser tool converts future images into ASCII text for the author to paste into Markdown.

The existing [codebase guide](CODEBASE.md) describes the Hugo implementation. Use the nine files under [content/posts](content/posts/) and the files under [static](static/) as the content source. [hugo.toml](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L1-L31) supplies the site name, domain, and contact links. The tracked [public directory](https://github.com/sujantkumarkv/sujant.com/tree/634ef95c220863b98662d6e29424edbb24926638/public) is a preview snapshot with localhost URLs, six current posts, and leftover routes. Use it to identify compatibility URLs.

## Target files and build contract

| Path | Responsibility |
| --- | --- |
| `package.json`, `package-lock.json` | Node.js 24, npm commands, and one direct build dependency, `markdown-it`. |
| `scripts/build.mjs` | Discover Markdown, validate inputs, render pages and XML, stage assets, and publish the completed build to a local output directory. |
| `content/posts/<slug>.md` | One Markdown file per post, including its metadata. Keep all nine existing filenames. |
| `content/reading.md` | Markdown body for Reading List. The template supplies its page title. |
| `static/site.css` | Shared stylesheet, emitted at `/site.css`. |
| `static/assets/`, `static/files/`, `static/favicon.ico` | Images, future attachments, and the existing favicon. Their paths relative to `static/` are public URLs. |
| `tools/image-to-ascii.html` | Standalone author tool with inline CSS and JavaScript. Open directly in a browser. |
| `dist/`, `.preview/` | Public and draft-enabled output respectively. Ignore both directories and `node_modules/` in Git. |

Use ES modules and the Node standard library for filesystem operations, templating, and XML generation. Pin `markdown-it` exactly and commit its lockfile. Version 15.0.3 is the documented ESM release used as the reference for this plan. Use its normal Markdown parser with HTML and typographic substitutions disabled. Keep its built-in URL validation. Code fences use plain text highlighting through CSS. [Markdown-it documentation](https://markdown-it.github.io/markdown-it/), [v15.0.3 package manifest](https://github.com/markdown-it/markdown-it/blob/15.0.3/package.json)

| Command | Result |
| --- | --- |
| `npm ci` | Install the locked build dependency tree. |
| `npm run build` | Build public pages, assets, feeds, and sitemap into `dist/`. |
| `npm run build:drafts` | Build into `.preview/` with drafts visible on the home and Posts lists and marked “Draft” on their pages. Set `noindex` on every preview HTML page. Keep drafts out of feeds and the sitemap. |
| `npm test` | Run focused regression checks with Node’s built-in test runner. |

Keep `https://sujant.xyz/`, the site title `sujānt kumār kv`, the language `en-US`, and the existing three social links in one builder configuration. Use root-relative internal links and assets. Serve the output at the host root with directory index support. Use absolute production URLs for canonicals, feeds, and the sitemap.

Build in a sibling staging directory. Run source, route, and local link checks before promoting it. Keep the previous output available until promotion succeeds and restore it if promotion fails. Replace the full directory on success so removed pages cannot linger. Fail with the affected file or URL and a concrete message. Build from the repository paths resolved relative to the script, independent of the caller’s working directory. The builder requires no network access after installation.

## Markdown authoring and migration

Convert the existing TOML metadata once. Use a three-field, line-based header. Treat titles as plain text, with the first colon on each line separating the key from the value. The body starts after the second delimiter. Preserve the article bodies except for the five tweet shortcode replacements.

~~~markdown
---
title: A small experiment: what I learned
date: 2026-12-09
draft: true
---

> A short opening thought.

Write the post here. Link to a file with [Project notes](/files/project-notes.pdf).

![A description of the screenshot](/assets/example/screenshot.webp)
~~~

Normalize UTF-8 line endings when parsing. Require each metadata key exactly once and reject unknown keys, empty titles, invalid dates, and values other than `true` or `false` for `draft`. Accept `YYYY-MM-DD` and timestamps with seconds and either `Z` or a numeric offset. Validate the calendar date before converting it to an instant. Date-only values sort as midnight UTC. Sort by descending instant with the filename slug ascending for ties. Display the calendar date from the source date string and put the source date or timestamp in the `time` element. Accept lowercase alphanumeric slugs with single internal hyphens. The slug comes from the filename and conflicts with reserved compatibility routes fail the build.

Render paragraphs, headings, blockquotes, inline code, fenced code, lists, nested lists, links, standalone images, and linked images. Preserve the surrounding link when an image is clickable. Render images with alt text and lazy loading. Escape builder-inserted plain text and attribute values in HTML and XML, including titles and URLs. Keep Markdown inside the article body and use the title field for its single page heading.

In [notes.md](content/posts/notes.md), replace each Hugo shortcode with `[View post on X](https://x.com/sujantkumarkv/status/<id>)`, keeping the same position and ID. The five IDs are `1869500269618516175`, `1873863304730538347`, `1872909923216179640`, `1799415913365799057`, and `1792529016001642823`. Keep the reverse-chronological journal entry markers. The link to Notes in [illegaltradingfund.md](content/posts/illegaltradingfund.md#L27) keeps its current URL.

Copy static images and downloads byte for byte. Retain all 28 distinct image URLs in current posts and their existing image files. Copy the source favicon and link to `/favicon.ico`. Add future downloadable files under `static/files/` and link them with `[label](/files/name.ext)`. Leave [resume.pdf](resume.pdf) at the repository root. Exclude filesystem metadata such as `.DS_Store` and validate local Markdown link and image destinations against the generated routes and files, resolving relative paths against the page URL. Check external URLs syntactically through the parser. External reachability is outside the build.

## Page layout and visual specification

**Shared shell.** Use a header with the site name linking home, then Home, Posts, and Reading List links. Mark the current section with text styling and use `aria-current="page"` for an exact page match. Include a skip link, a single main landmark, and a quiet footer with Email, X, and GitHub text links. Navigation wraps on small screens. Keep visible keyboard focus throughout.

**Home and Posts.** Home opens with the site name, the short introduction “I write about what I build and what I’m learning.”, and the ASCII illustration below. Show all eight published posts under “Posts”, with their title and date in simple rows separated by thin rules. The Posts page uses the same reusable list beneath its page heading. On narrow screens allow dates to sit on their own line. Each row needs one clear title link and no extra controls.

**Article.** Place the title and date above the rendered body. Keep the body in a single reading column. Use modest space between sections, clearly underlined links, a left rule for blockquotes, and pale gray backgrounds for code. Images retain aspect ratio and stay within the column. Give long inline URLs room to wrap. Apply horizontal scrolling to wide code blocks and ASCII art within their own containers.

**Reading List.** Initialize `content/reading.md` with “No entries yet.” Once populated, remove the empty-state sentence and use lists, with optional Markdown headings if the entries need grouping. A typical item is `- [Title](https://example.org/) — Author. A short note.` Entries are maintained in this one file. The page renders through the shared Markdown renderer.

**Design tokens.** Use white `#fff` for the background, `#181818` for text, `#5c5c5c` for secondary labels, `#d9d9d9` for rules, and `#f5f5f5` for code blocks. Use the system monospace stack for the site header, navigation, dates, code, and art, and a system sans-serif stack for article prose. Use a reading width of roughly `68ch`, a base font size of `1rem`, and about `1.65` line height for prose. Give mobile content at least `1rem` side padding. Use a dark focus outline and an underline to identify links without color alone. Keep the page predominantly white and use the monospace details and ASCII for the terminal feel. Load all styles locally.

## ASCII art authoring and conversion

Use this original terminal-inspired motif as the starter art. Present it as a decorative `pre` on Home with `aria-hidden="true"`. Its container should occupy only the space the art needs.

~~~text
  +-------------------+
  | >_                |
  |          .----.   |
  |       .--+    |   |
  |       '-------'   |
  +-------------------+
~~~

For post art, paste text into a fenced block with language `ascii`. Preserve monospace alignment, spaces, and newlines. Use ASCII characters only for the converter output. Put a descriptive caption in the Markdown immediately before or after art that carries meaning.

~~~markdown
The diagram shows the input splitting into two outputs.

```ascii
       .---> A
input -+
       '---> B
```
~~~

Implement the converter as one HTML file. Use a labeled file picker, a labeled columns input from 20 to 100 with default 64, a Convert button, a plain text preview with preserved whitespace, and a Download Text button. Accept locally decoded PNG, JPEG, and WebP files. Decode the image in the browser, paint a white Canvas background before drawing, and sample a grid sized to the chosen columns. Compute rows as the rounded product of columns, source height divided by width, and a `0.5` character aspect factor, with a minimum of one row and a maximum of 200. For each pixel compute brightness as `0.2126R + 0.7152G + 0.0722B`, then map brightness from darkest to lightest over the ramp `@%#*+=-:. `. Join rows with newlines without trimming their spaces. The same string powers preview and UTF-8 `.txt` download.

Show a readable error for unsupported or undecodable files and invalid widths. Clear stale output and disable download when a conversion fails or inputs change. Release temporary object URLs after use. The tool needs no service, CDN, or account and stays outside the public output.

## Routes to preserve

| Route | Output |
| --- | --- |
| `/`, `/posts/`, `/reading/` | Home, the complete Posts index, and Reading List. |
| `/posts/staffchahiye/`, `/posts/illegaltradingfund/`, `/posts/notes/`, `/posts/timeseries/`, `/posts/saasattempts/`, `/posts/cryptoarc/`, `/posts/legalpilot/`, `/posts/why/` | Eight public articles, listed here in the expected display order. |
| `/posts/lawofmiddlereality/` | Draft preview only. |
| `/index.xml`, `/posts/index.xml` | RSS 2.0 with all eight public posts, absolute permalink and GUID, publication date, and a plain-text description. Retain separate channel URLs. Use the first nonempty text-bearing block from the article for the description. |
| `/sitemap.xml` | Canonical Home, Posts, Reading List, and public article URLs. |
| `/page/1/`, `/posts/page/1/` | Static redirects to `/` and `/posts/`. |
| `/posts/aisaas/`, `/posts/aisass/` | Static redirects to `/posts/saasattempts/`. Keep `/assets/aisaas/shortkutauth.webp` and `/assets/aisaas/shortkutlaunch.webp` as copies of the same filenames under `static/assets/saasattempts/`. |
| `/posts/deepshardtasks/`, `/posts/lowlevel/`, `/posts/lowlevelarc/`, `/posts/mlx/` | Render a short `noindex` notice that the post is no longer available, with a link to Posts. The snapshot labels these pages as drafts. |
| `/categories/`, `/tags/`, `/categories/index.xml`, `/tags/index.xml` | Empty taxonomy landing pages and empty RSS channels, kept for compatibility. |
| `/404.html` | Shared-shell page with a “Page not found” heading and links to Home and Posts. Configure the host to send it with HTTP 404 for unknown paths. |

For directory URLs, generate `<path>/index.html`. Give static redirect pages a zero-delay meta refresh, target canonical, `noindex`, and a visible fallback link. Make the fresh output from sources and this explicit route table. Snapshot-only PNGs, unused favicon packages, the old CSS bundle, and the browser download archive have no migration mapping.

## Implementation and rollout order

1. Add the npm scripts, build entry point, shared templates, and stylesheet. Validate a build on the current post inventory before changing the publishing path.
2. Migrate the nine front matter headers and five shortcodes. Add the Reading List file and original art. Verify post titles, order, visibility, images, linked screenshots, and the Notes cross-link.
3. Add the compatibility routes, RSS, sitemap, and copied legacy Shortkut images. Build both output modes in separate destinations.
4. Add the author-only converter. Update the mechanical sections of [instruction-to-write.md](instruction-to-write.md#L9-L24) for the new metadata, tweet links, previews, and file locations. Preserve its editorial guidance. Use [CODEBASE.md](CODEBASE.md) as the historical Hugo reference after the migration.
5. Run the acceptance checks. Preview the public artifact with `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000/`. The local server checks the generated page and asset routes. Check the actual 404 status separately on the deployment host.
6. After parity is verified, retire Hugo configuration, the PaperMod gitlink and submodule configuration, Hugo-specific archetype and lockfile, and tracked generated `public/` output in the migration change. Keep original content, media, and useful authoring tools. Change the site's existing deploy setup to run `npm ci && npm run build` and publish only `dist/`. The repository has no tracked hosting configuration, so identify the active host before changing deployment. Retain the previously deployed artifact and build settings for rollback. After cutover, smoke-test the root, a directly opened post, Reading List, RSS, one redirect, an attachment, and an unknown path on the canonical domain.

## Acceptance checks

| Check | Pass condition |
| --- | --- |
| Reproducible output | A clean install and build succeed. Two builds from the same inputs match. With dependencies installed, a build runs without network access. Removing a fixture post removes its prior generated page. A failed build leaves the previous successful output available. |
| Source and drafts | Eight post pages appear in public output in the table order. The preview contains the ninth post and marks it as a draft. The draft is absent from public HTML and feed and sitemap entries. |
| Markdown regression | A temporary fixture post with a colon in its title, nested lists, a blockquote, fenced code, an image, and a linked PDF renders correctly in both indexes and at its direct URL. Dates sort consistently. A malformed header and missing local asset produce actionable errors. |
| Migration parity | Every compatibility route responds as specified. The two RSS feeds each contain eight public items. All 28 current Markdown image URLs and both legacy Shortkut URLs resolve. No generated public page refers to localhost or loads the Hugo livereload or X widgets script. |
| Reading experience | Home, Posts, Reading List, and a long article work with JavaScript disabled at 320px and desktop widths. Keyboard focus is visible, images stay inside the column, and only wide code or ASCII blocks scroll horizontally. |
| Converter | A photo converts, transparent areas map to white, and an invalid file shows an error and clears the result. The download matches the preview exactly and pasted fenced art renders with its spacing intact. The converter is absent from the published artifact. |
