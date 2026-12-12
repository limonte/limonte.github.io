# limonte.dev

Personal site of Limon Monte.

- [limonte.dev](https://limonte.dev): the landing page, a head whose facets open skill boxes
- [limonte.dev/cv](https://limonte.dev/cv/): the CV, also as a [PDF](https://limonte.dev/Limon%20Monte.pdf)

## Development

Built with Vite, TypeScript and SCSS, with Tailwind on the CV page only. Needs [Bun](https://bun.sh).

```sh
bun install
bun run dev      # dev server
bun run build    # type-check and build into dist/
bun run preview  # serve the build
```

## Deployment

A push to `main` builds the site and publishes `dist` to GitHub Pages, see `.github/workflows/build-and-deploy.yml`.

## The PDF

`Limon Monte.pdf` is committed, not built. When the CV page changes, regenerate it as [AGENTS.md](AGENTS.md) describes.
