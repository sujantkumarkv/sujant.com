# sujant.xyz

A personal site written in Markdown. A small Node.js build generates HTML, CSS, feeds, and static files for any host that serves directory indexes.

## Develop locally

Use Node.js 24.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:3000/`. The dev server includes drafts and rebuilds and reloads the browser when you save changes under `content/` or `static/`. If a build fails, it reports the error in the terminal and keeps serving the last successful preview. Stop it with Ctrl+C. If port 3000 is busy, run `PORT=3001 npm run dev`.

## Test and preview the public build

```sh
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000/` to preview the public output. `npm run build:drafts` is available for a one-off draft build in `.preview/`.

Publish the contents of `dist/` at the site's root. Set the host’s unknown-path response to `404.html` with HTTP status 404. The repository does not contain the hosting configuration.

## Write

- Create or edit one file in [content/posts](content/posts/). The filename sets the URL. Set `draft: true` until the post is ready.
- Update [content/reading.md](content/reading.md) for the Reading List.
- Put images in `static/assets/` and attachments in `static/files/`. Use URLs starting with `/assets/` or `/files/`.
- Open [tools/image-to-ascii.html](tools/image-to-ascii.html) locally to turn a photo into text for an `ascii` Markdown fence.

See the [writing guide](instruction-to-write.md) for metadata and editorial conventions, the [migration report](MIGRATION.md) for URL compatibility, and the [historical codebase guide](CODEBASE.md) for the previous Hugo implementation.
