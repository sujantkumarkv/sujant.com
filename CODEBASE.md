# sujant.com codebase guide

This is the historical Hugo guide for revision `634ef95`. For the current static build and authoring workflow, see [the README](README.md).

This repository builds a personal blog with Hugo and the PaperMod theme. Hugo reads [`hugo.toml`](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml) and [`content/posts/`](content/posts/), renders the site with the pinned theme, and copies files from [`static/`](static/) into the output directory. A static host can serve the resulting HTML, XML, CSS, and media. The project code described in the posts lives elsewhere. This repository has no application server, database, package manifest, or site deployment workflow.

## Where to start

| Task | Read first |
| --- | --- |
| Edit a post or draft a new one | [Post inventory](#post-inventory), [editorial guide](instruction-to-write.md), and [default archetype](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/archetypes/default.md) |
| Change the greeting, social icons, navigation, or domain | [`hugo.toml`](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L1-L31) and [rendering and browser behavior](#rendering-and-browser-behavior) |
| Change an image or favicon | [Static files and the image converter](#static-files-and-the-image-converter) |
| Diagnose Hugo, missing routes, or stale HTML | [Build and verification](#build-and-verification) and [checked-in output](#checked-in-output) |

## Site configuration and routes

- [`hugo.toml` lines 1–4](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L1-L4) set the canonical base URL to `https://sujant.com/`, the language to `en-us`, the site title, and the PaperMod theme. The checkout's directory name has no bearing on public URLs.
- [Lines 6–19](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L6-L19) supply the home introduction, including Markdown emphasis and the wave emoji, and the email, X, and GitHub social links. [Lines 21–31](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L21-L31) declare Home and Posts in that order through menu weights.
- [`archetypes/default.md`](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/archetypes/default.md#L1-L5) is the input to `hugo new content posts/<slug>.md`. It uses the filename to create a title, substitutes Hugo's creation timestamp, and sets `draft = true`. Existing posts use TOML front matter with `title`, `date`, and `draft`. The filename supplies the slug because the posts have no URL or slug overrides. A file at `content/posts/<slug>.md` becomes `posts/<slug>/index.html` and is served at `/posts/<slug>/`.
- Hugo assembles `/`, the `/posts/` section, the empty `/categories/` and `/tags/` taxonomy indexes, RSS feeds, `/sitemap.xml`, and `/404.html`. The checked-in first-page pagination redirects are under `/page/1/` and `/posts/page/1/`. No source post defines categories or tags. Configuration leaves search, archives, and profile mode unused.

## Rendering and browser behavior

[`.gitmodules`](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/.gitmodules#L1-L3) names `themes/PaperMod` and its upstream. The parent gitlink pins [PaperMod commit `33e48f98920c60ec80ca8b34191caf6c74803cf5`](https://github.com/adityatelange/hugo-PaperMod/tree/33e48f98920c60ec80ca8b34191caf6c74803cf5). The project has no local `layouts/` overrides. References below point to the pinned theme so they can be followed even when the local submodule is empty.

1. **Page shell.** `baseof.html` checks Hugo's minimum version, emits the document shell, and delegates to head, header, the current layout's `main` block, and footer. The header uses the site title as its home link and renders `menu.main`. [Base layout](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/baseof.html), [header](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/partials/header.html)
2. **Home and lists.** `list.html` starts with the current section's regular pages and subsections. On home it selects regular pages from `mainSections` and applies the theme's `hiddenInHomeList` filter. Here Hugo infers `posts` as the main section. The layout paginates and puts the configured home info above the cards on page one. The home-info partial passes the title and intro through `markdownify` and renders social icons. Cards use the title, plain-text summary, metadata, and permalink. [List layout](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/list.html#L41-L94), [home info](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/partials/home_info.html)
3. **Individual posts.** `single.html` displays the title and metadata, renders Hugo's Markdown content with anchored headings by default, and has conditional sections for covers, contents, post navigation, sharing, and comments. The markup image hook passes through the destination, alt text and optional title to a lazy-loading `img`. Hugo's embedded `twitter` shortcode used in `notes.md` fetches oEmbed data at build time. The archived rendered examples contain quote markup and a browser script from `platform.twitter.com`. [Single template](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/single.html), [image hook](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/_markup/render-image.html), [rendered embed](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/posts/notes/index.html#L143-L145)
4. **Metadata and CSS.** The head selects page or site metadata, emits canonical and alternate output links, and uses Hugo Pipes to concatenate and minify theme CSS. Theme variables, reset, common components, syntax highlighting, scrollbar styles, and responsive rules feed the main stylesheet. Optional project overrides belong under `assets/css/extended/` and are bundled after the theme styles. Fingerprinting adds the hash in the CSS URL and the integrity attribute. SEO partials run in production, and the default development robots meta is `noindex, nofollow`. [Head template](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/partials/head.html)
5. **Browser state.** The theme initializes light or dark mode using the saved `pref-theme` or the system preference. Toggling changes the body class and persists the selection. It also saves the menu's horizontal scroll position, scrolls to anchors with reduced-motion support, and reveals the back-to-top link after 800 pixels. These scripts are emitted inline. The optional search layout instead loads a Fuse.js bundle and a generated JSON index. [Rendered theme initialization](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/index.html#L63-L73), [rendered footer scripts](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/index.html#L255-L308), [search script](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/assets/js/fastsearch.js)
6. **RSS and taxonomy.** PaperMod's RSS template selects regular pages for home or a section and the current page collection for other feed contexts. Items use the publish date, permalink, and description or summary, with full text optional. The taxonomy template lists terms alphabetically with counts. [RSS template](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/rss.xml#L33-L81), [terms template](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/_default/terms.html)

## Post inventory

Every row uses `/posts/<filename without .md>/`. The order below matches the expected production date order, followed by the draft.

| Source | Status | What to read there |
| --- | --- | --- |
| [`staffchahiye.md`](content/posts/staffchahiye.md#L7-L33) | Public | HoReCa recruiting project. WhatsApp-first flow, voice agents feeding a role and location matcher, and the telephony, seasonality, and operating costs that limited scale. |
| [`illegaltradingfund.md`](content/posts/illegaltradingfund.md#L7-L35) | Public | Personal account of pooled trading, investor involvement, and shutdown. Links to the related journal entry in `notes`. |
| [`notes.md`](content/posts/notes.md#L7-L147) | Public | A single reverse-chronological journal. Each entry starts with a `>* ddmonyy` marker. Contains five tweet shortcodes and four local images. The dates inside the body do not create routes or determine list order. |
| [`timeseries.md`](content/posts/timeseries.md#L7-L57) | Public | Hemavathi basin forecasting write-up. Data overview at lines 7–21, encoder–decoder model and GluonTS at lines 24–38, LagLlama zero-shot and fine-tuning at lines 40–55. Source code is linked from the article. |
| [`saasattempts.md`](content/posts/saasattempts.md#L7-L23) | Public | Prompt marketplace, ChatGPT UI, and Shortkut Chrome extension experiments. The two local screenshots are linked to X posts. |
| [`cryptoarc.md`](content/posts/cryptoarc.md#L7-L23) | Public | Gitcoin and DAO tooling, two frontend projects, ETHCC with a local photo, and a Raspberry Pi election experiment. |
| [`legalpilot.md`](content/posts/legalpilot.md#L7-L47) | Public | Legal RAG exploration. Proposed retrieval and generation design at lines 12–21, evaluation and data preparation at lines 23–35, fine-tuning and launch at lines 37–47. Models, data, and projects mentioned in the text are external. |
| [`why.md`](content/posts/why.md#L7-L9) | Public | Short placeholder with a date-only front matter value. |
| [`lawofmiddlereality.md`](content/posts/lawofmiddlereality.md#L1-L14) | Draft | Essay about perceived extremes and how societies adapt to change. Included when explicitly building drafts. |

For prose changes, [`instruction-to-write.md`](instruction-to-write.md) contains the author voice, post forms, formatting, and editorial checks. The [notes format](instruction-to-write.md#L83-L105) and [publishing checklist](instruction-to-write.md#L165-L173) are the quickest entry points. Its examples describe a writing pattern. Follow each existing post's actual structure when editing it.

## Static files and the image converter

- [`static/assets/`](static/assets/) contains 33 WebP files grouped by topic. The 28 image URLs in current Markdown each resolve to a file here. The distinct referenced images are distributed across `cryptoarc` (1), `legalpilot` (11), `notes` (4), `saasattempts` (2), and `timeseries` (10). The five unused WebPs are `legalpilot/get_embd.webp`, `notes/yacine_endurance.webp`, both images under `lowlevel/`, and `mlx/mlx_start.webp`. Hugo copies the whole static tree, so an unreferenced file can still be present in a fresh build.
- [`static/favicon.ico`](static/favicon.ico) maps to `/favicon.ico`. The theme also declares root URLs for 16px and 32px PNG icons, an Apple touch icon, and a Safari mask icon by default. This checkout supplies only the root ICO from source. The older nested [favicon package](https://github.com/sujantkumarkv/sujant.com/tree/634ef95c220863b98662d6e29424edbb24926638/public/favicon_io) contains additional sizes, the manifest and [Twemoji attribution](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/favicon_io/about.txt). Its manifest declares Android icon paths at the root.
- [`resume.pdf`](resume.pdf) is a one-page résumé at repository root. It is outside the Hugo content and static trees, so a clean build does not produce a résumé URL. The [site menu](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/hugo.toml#L21-L31) has no résumé entry.
- [`png2webp.py`](png2webp.py#L1-L21) is a standalone Pillow script. It lists one directory, selects names ending in lowercase `.png`, opens each through PIL, writes a same-basename WebP at quality 90, and deletes the PNG after saving. The bottom-level call targets `./static/assets/notes` relative to the working directory and runs on import as well as direct execution. The loop is nonrecursive and unguarded. It can overwrite a same-stem WebP, and a later exception leaves earlier conversions in place. The [PNG-to-ICO example](png2webp.py#L23-L34) is commented out. Hugo does not invoke this script.
- `assets/` has only tracked macOS metadata. Additional `.DS_Store` files live at the root and under `static/` and `public/`. The tracked `.gitignore` and `.hugo_build.lock` are empty. `.gitignore` currently provides no protection against accidentally adding regenerated files.

## Checked-in output

[`public/`](https://github.com/sujantkumarkv/sujant.com/tree/634ef95c220863b98662d6e29424edbb24926638/public) is a tracked Hugo 0.139.0 preview. Its [home head](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/index.html#L4-L19) has localhost canonical URLs and livereload. The [home feed](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/index.xml), [Posts feed](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/posts/index.xml), and [sitemap](https://github.com/sujantkumarkv/sujant.com/blob/634ef95c220863b98662d6e29424edbb24926638/public/sitemap.xml) list the six older public posts. They predate `illegaltradingfund` and `staffchahiye`. The HTML for the home, Posts, two taxonomies, page-one redirects, and 404 shows the earlier output shape.

The directories `public/posts/aisaas/`, `aisass/`, `deepshardtasks/`, `lowlevel/`, `lowlevelarc/`, and `mlx/` hold orphaned HTML with no matching current Markdown. The `lowlevelarc` and `mlx` pages reference three WebPs missing from this snapshot that do exist under `static/`. `public/assets/` also retains PNG originals, renamed duplicates, retired WebPs, and one fingerprinted theme stylesheet. `public/Unconfirmed 293803.crdownload` is a ZIP whose eight entries match the contents of `public/favicon_io/` byte for byte.

Use the source files for changes to the site. To determine whether an output is stale, compare the current source with a fresh destination. Building into the tracked output tree can leave old files beside newly rendered ones.

## Build and verification

Initialize the pinned theme in a checkout with network and Git write access. Run Hugo from the repository root. PaperMod declares a Hugo minimum of 0.112.4, while the snapshot itself records 0.139.0. The minimum is a theme version requirement, not a verified production toolchain for this checkout.

```sh
git submodule update --init --recursive
hugo server
hugo server --buildDrafts
hugo --destination "$(mktemp -d)"
```

In a temporary copy at repository revision `634ef95`, Hugo 0.139.0 reported two independent production build problems. The five tweet embeds needed requests to `publish.twitter.com`, where DNS was unavailable in the build environment. The production SEO path also produced a `.Site.Social` deprecation error from the pinned theme. Both SEO templates contain legacy fallbacks. Emitting some output files before the error did not make the build successful. [Open Graph fallback](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/partials/templates/opengraph.html#L45-L55), [Twitter cards fallback](https://github.com/adityatelange/hugo-PaperMod/blob/33e48f98920c60ec80ca8b34191caf6c74803cf5/layouts/partials/templates/twitter_cards.html#L19-L29)

A development build with a temporary local tweet shortcode stub passed. It produced the eight public post routes and eight RSS items, and the draft build included the ninth post. This checked local routing and filtering. Live embed rendering and a successful production build remain unverified.

For a content or asset change, check the post route, its home and Posts entries, the feed, and any new root-relative image URLs in the fresh build. For a theme or deployment change, also check the base URL, production metadata, and every referenced favicon path. No automated project test suite or deploy command is tracked.

## File inventory

The inspected site revision has 198 Git entries, including the theme gitlink. There are nine Markdown posts, 38 entries under `static/`, and 140 tracked snapshot files under `public/`. The other entries are the root configuration and helper files, archetype, editorial guide, résumé, and filesystem metadata described above. To enumerate exact image filenames and inspect the pinned vendor tree after submodule initialization, use the repository manifests.

```sh
git ls-files
git ls-files -s themes/PaperMod
git -C themes/PaperMod ls-files
```
