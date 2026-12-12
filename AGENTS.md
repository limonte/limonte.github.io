# AGENTS.md

Personal site, served at https://limonte.dev by GitHub Pages from `main`.

## Keep the PDF in sync with the CV

`Limon Monte.pdf` in the repo root is the CV page (`/cv/`) printed to PDF. It is committed, not generated: the build only copies it into `dist`.

When a change alters what `/cv/` prints, regenerate the PDF and commit it in the same PR. That covers the content and `print:` classes in `cv/index.html`, `src/cv.scss` and `tailwind.config.js`.

1. Run `bun run build`, then `bun run preview`.
2. Open `http://localhost:4173/cv/` in a Chromium browser and wait for the web font (`document.fonts.ready`).
3. Print it to `Limon Monte.pdf` with print media, A4, no margins, background graphics on, no header or footer. With Playwright:

   ```js
   await page.emulateMedia({ media: 'print' });
   await page.pdf({ path: 'Limon Monte.pdf', format: 'A4', printBackground: true });
   ```

4. Check the result: exactly one page, set in Source Code Pro, white background. A screen-media PDF (black background) is wrong.
5. Check its links: `grep -a localhost "Limon Monte.pdf"` must print nothing. A relative link on the page ends up pointing at the local server, so links on the CV page that print must be absolute.

The GitHub star count on the page is fetched live, so it changes between PDFs.
