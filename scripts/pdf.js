// Prints the built /cv/ page to dist/Limon Monte.pdf with headless Chrome, so the PDF cannot drift from the page.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { preview } from 'vite';

const chrome =
  process.env.CHROME_BIN ??
  (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const file = 'dist/Limon Monte.pdf';

const server = await preview();
try {
  // async on purpose: this process serves the page Chrome prints
  // virtual-time-budget: wait for the web font before printing
  await promisify(execFile)(chrome, [
    '--headless',
    '--no-pdf-header-footer',
    '--virtual-time-budget=10000',
    `--print-to-pdf=${file}`,
    `${server.resolvedUrls.local[0]}cv/`,
  ]);
} finally {
  await server.close();
}

const pdf = readFileSync(file, 'latin1');
const pages = pdf.match(/\/Type\s*\/Page\b/g)?.length;
if (pages !== 1) throw new Error(`The CV must fit one page, got ${pages}: shorten cv/index.html`);
if (!pdf.includes('SourceCodePro')) throw new Error('The CV was printed without its web font');
console.log(`✓ ${file} (${Math.round(pdf.length / 1024)} kB, 1 page)`);
