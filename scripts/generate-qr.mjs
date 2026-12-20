import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const targetUrl = process.argv[2] || 'exp://q3mallg-anonymous-8081.exp.direct';

await QRCode.toFile(path.join(rootDir, 'ikimiz_qr.png'), targetUrl, {
  width: 420,
  margin: 2,
  color: { dark: '#182538', light: '#FAF7F0' },
});

const svg = await QRCode.toString(targetUrl, {
  type: 'svg',
  width: 320,
  margin: 2,
  color: { dark: '#182538', light: '#FAF7F0' },
});

const html = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>İkimiz — Expo Go QR Bağlantısı</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#F3EFE4;color:#182538;font-family:system-ui,-apple-system,sans-serif;padding:24px;">
  <div style="background:#FAF7F0;padding:28px;border-radius:20px;border:1px solid rgba(24,37,56,0.16);text-align:center;max-width:420px;width:100%;box-shadow:0 8px 24px rgba(24,37,56,0.08);">
    <h2 style="margin:0 0 8px;font-size:20px;">İkimiz — Expo Go Bağlantısı</h2>
    <p style="margin:0 0 18px;font-size:13px;color:#47586E;line-height:1.5;">
      Telefonundaki <strong>Expo Go</strong> uygulamasıyla bu QR kodu tarat veya aşağıdaki adresi <em>Enter URL manually</em> kısmına yapıştır.
    </p>
    <div style="display:flex;justify-content:center;">${svg}</div>
    <p style="margin:18px 0 0;font-family:monospace;font-size:13px;background:#EFEADF;padding:12px;border-radius:10px;word-break:break-all;border:1px solid rgba(24,37,56,0.10);">${targetUrl}</p>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(rootDir, 'qr-kod.html'), html, 'utf8');
console.log('QR_GENERATED_OK:', targetUrl);
