import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const cssPath = path.join(rootDir, 'node_modules', 'leaflet', 'dist', 'leaflet.css');
const jsPath = path.join(rootDir, 'node_modules', 'leaflet', 'dist', 'leaflet.js');
const outPath = path.join(rootDir, 'src', 'utils', 'leafletInline.ts');

if (!fs.existsSync(cssPath) || !fs.existsSync(jsPath)) {
  console.error('Leaflet dist files not found. Run npm install --save-dev leaflet@1.9.4 first.');
  process.exit(1);
}

const rawCss = fs.readFileSync(cssPath, 'utf8');
// Strip relative image URLs so Android WebView never attempts broken relative asset loads.
const cleanCss = rawCss
  .replace(/background-image:\s*url\([^)]*\);?/g, 'background-image: none;')
  .replace(/url\(images\/[^)]*\)/g, 'none');

const rawJs = fs.readFileSync(jsPath, 'utf8');
// Prevent </script> inside inline HTML script tags from terminating the tag early.
const safeJs = rawJs.replace(/<\/script/gi, '<\\/script');

const tsOutput = `// Auto-generated from leaflet@1.9.4 by scripts/build-leaflet-inline.mjs
// Bundled offline so FreeLeafletMap never depends on external CDN scripts.

export const LEAFLET_INLINE_CSS: string = ${JSON.stringify(cleanCss)};

export const LEAFLET_INLINE_JS: string = ${JSON.stringify(safeJs)};
`;

fs.writeFileSync(outPath, tsOutput, 'utf8');
const sizeKb = Math.round(Buffer.byteLength(tsOutput, 'utf8') / 1024);
console.log(`Generated ${outPath} (${sizeKb} KB)`);
