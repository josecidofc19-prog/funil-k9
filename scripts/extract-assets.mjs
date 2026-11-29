import fs from 'fs';
import path from 'path';

const logPath = 'C:/Users/joaov/.gemini/antigravity/brain/7d8d829b-ded6-4006-b472-cc72c69b3d1c/.system_generated/steps/246/output.txt';
const outDir = path.resolve('public/sites/woofz/images');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const raw = fs.readFileSync(logPath, 'utf8');
const jsonStart = raw.indexOf('{');
const cutPos = raw.indexOf('### Ran Playwright code');
const jsonText = cutPos !== -1 ? raw.slice(jsonStart, cutPos).trim() : raw.slice(jsonStart);
const lastBrace = jsonText.lastIndexOf('}');
const validJson = jsonText.slice(0, lastBrace + 1);

const data = JSON.parse(validJson);
console.log('Found assets keys:', data.assetsKeys);

for (const [key, item] of Object.entries(data.assets || {})) {
  if (item.base64) {
    const ext = item.mime.includes('svg') ? 'svg' : item.mime.includes('jpeg') ? 'jpg' : 'png';
    const filename = `${key}.${ext}`;
    const filePath = path.join(outDir, filename);
    fs.writeFileSync(filePath, Buffer.from(item.base64, 'base64'));
    console.log(`Saved ${filename}`);
  }
}

// Also save SVGs
const svgsDir = path.resolve('public/sites/woofz/icons');
if (!fs.existsSync(svgsDir)) {
  fs.mkdirSync(svgsDir, { recursive: true });
}

for (const svg of data.svgs || []) {
  const filePath = path.join(svgsDir, `${svg.name}.svg`);
  fs.writeFileSync(filePath, svg.html, 'utf8');
}
console.log('SVGs saved to icons directory');
