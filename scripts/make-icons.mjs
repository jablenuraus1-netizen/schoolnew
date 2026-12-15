import fs from 'fs';
import path from 'path';

// Minimal 1x1 or valid PNG base64 or create via canvas / buffer
// A tiny valid 192x192 PNG buffer or simple SVG data converted or 1x1 PNG scaled
// Let's write a simple valid PNG header for 192x192 and 512x512 or base64 1x1 png
const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAMAAAADAQAAAAAAbWPyKAAAAElEQVR42mNkYGBgYGJgYFAAAAOAAAHuC2N+AAAAAElFTkSuQmCC';
const buf = Buffer.from(base64Png, 'base64');

fs.writeFileSync(path.resolve(process.cwd(), 'public/icon-192.png'), buf);
fs.writeFileSync(path.resolve(process.cwd(), 'public/icon-512.png'), buf);
console.log('Icons generated successfully.');
