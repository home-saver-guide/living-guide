#!/usr/bin/env node
// Renders Pinterest pin images (1000x1500 JPG) for posts that have a `pin:` block
// in their front matter. Output: assets/pins/<lang>/<post file name>-<variant>.jpg
//   variant 1 = light design with title, subtitle and "inside this guide" points
//   variant 2 = bold design with the hook line (only when pin.hook is set)
// Existing images are kept unless --force is given.
//
// Usage (from the repo root):  node _tools/pins/make_pins.js [--lang en] [--force] [--only <file-stem>]
// Needs Node with Playwright (preinstalled in Claude cloud sessions) and python3 with PyYAML.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const LANG = opt('--lang', 'en');
const ONLY = opt('--only', null);
const FORCE = args.includes('--force');

const PALETTE = [
  { accent: '#D9643A', dark: '#7A2E14' }, // terracotta
  { accent: '#2F6F62', dark: '#163A33' }, // teal
  { accent: '#3C5A99', dark: '#1B2B4F' }, // blue
  { accent: '#B5473F', dark: '#5C1F1A' }, // brick
  { accent: '#6B4E9B', dark: '#33224F' }, // plum
  { accent: '#B9831A', dark: '#5A3E08' }, // mustard
];

function frontMatter(file) {
  const py = 'import sys,yaml,json\n' +
    't=open(sys.argv[1],encoding="utf-8").read()\n' +
    'p=t.split("---",2)\n' +
    'print(json.dumps(yaml.safe_load(p[1]) if len(p)>2 else {}, default=str))';
  return JSON.parse(execFileSync('python3', ['-I', '-c', py, file], { encoding: 'utf8' }));
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const font = (f) => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const FONTS = `
@font-face{font-family:'Serif';src:url(data:font/ttf;base64,${font('DMSerifDisplay-Regular.ttf')}) format('truetype');}
@font-face{font-family:'Sans';src:url(data:font/ttf;base64,${font('Inter.ttf')}) format('truetype');font-weight:100 900;}`;

function pickColors(stem) {
  let h = 0;
  for (const c of stem) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

const footer = (c) => `
  <div class="foot" style="background:${c.dark}">
    <span class="brand">Living Guide</span>
    <span class="cta">Read the free guide &rarr;</span>
  </div>`;

function htmlV1(pin, title, c) {
  const pts = (pin.points || []).slice(0, 4).map((p) =>
    `<li><span class="ck" style="background:${c.accent}">&#10003;</span><span>${esc(p)}</span></li>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1000px;height:1500px;background:#F7F1E8;font-family:'Sans';color:#1F2D2B;position:relative;overflow:hidden}
  .wrap{position:absolute;left:70px;right:70px;top:80px;bottom:190px;display:flex;flex-direction:column}
  .kick{align-self:flex-start;background:${c.accent};color:#fff;font-weight:700;font-size:26px;letter-spacing:.14em;text-transform:uppercase;padding:14px 26px;border-radius:999px}
  h1{font-family:'Serif';font-weight:400;font-size:124px;line-height:1.03;margin-top:48px;letter-spacing:-.01em}
  .sub{font-size:42px;line-height:1.32;color:#4A5A57;margin-top:34px;font-weight:500}
  .card{margin-top:auto;background:#fff;border-radius:30px;padding:40px 44px;box-shadow:0 14px 40px rgba(60,40,20,.12)}
  .card h2{font-size:26px;letter-spacing:.16em;text-transform:uppercase;color:${c.accent};font-weight:800;margin-bottom:20px}
  ul{list-style:none} li{display:flex;align-items:center;gap:24px;font-size:38px;font-weight:600;line-height:1.25;padding:13px 0}
  .ck{flex:none;width:52px;height:52px;border-radius:50%;color:#fff;font-size:29px;display:flex;align-items:center;justify-content:center}
  .blob{position:absolute;right:-160px;top:-160px;width:460px;height:460px;border-radius:50%;background:${c.accent};opacity:.13}
  .foot{position:absolute;left:0;right:0;bottom:0;height:150px;display:flex;align-items:center;justify-content:space-between;padding:0 70px;color:#fff}
  .brand{font-family:'Serif';font-size:50px} .cta{font-size:30px;font-weight:700}
  </style></head><body>
  <div class="blob"></div>
  <div class="wrap" id="wrap">
    <div class="kick">${esc(pin.kicker || 'Save money at home')}</div>
    <h1 id="fit">${esc(pin.headline || title)}</h1>
    ${pin.sub ? `<div class="sub">${esc(pin.sub)}</div>` : ''}
    ${pts ? `<div class="card"><h2>Inside this guide</h2><ul>${pts}</ul></div>` : ''}
  </div>${footer(c)}</body></html>`;
}

function htmlV2(pin, c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1000px;height:1500px;background:${c.dark};font-family:'Sans';color:#FBF4EA;position:relative;overflow:hidden}
  .ring{position:absolute;border-radius:50%;border:70px solid ${c.accent};opacity:.35}
  .r1{width:720px;height:720px;left:-300px;bottom:40px} .r2{width:420px;height:420px;right:-170px;top:110px;opacity:.25}
  .wrap{position:absolute;left:80px;right:80px;top:110px;bottom:200px;display:flex;flex-direction:column;justify-content:center}
  .kick{align-self:flex-start;border:3px solid #FBF4EA;font-weight:700;font-size:26px;letter-spacing:.14em;text-transform:uppercase;padding:12px 24px;border-radius:999px}
  h1{font-family:'Serif';font-weight:400;font-size:118px;line-height:1.02;margin-top:50px}
  .sub{font-size:40px;line-height:1.35;margin-top:44px;font-weight:500;color:#F1E2CF}
  .bar{width:120px;height:10px;background:${c.accent};border-radius:6px;margin-top:48px}
  .foot{position:absolute;left:0;right:0;bottom:0;height:150px;display:flex;align-items:center;justify-content:space-between;padding:0 80px;color:#fff;background:${c.accent} !important}
  .brand{font-family:'Serif';font-size:50px} .cta{font-size:30px;font-weight:700}
  </style></head><body>
  <div class="ring r1"></div><div class="ring r2"></div>
  <div class="wrap" id="wrap">
    <div class="kick">${esc(pin.kicker || 'Save money at home')}</div>
    <h1 id="fit">${esc(pin.hook)}</h1>
    <div class="bar"></div>
    ${pin.hook_sub ? `<div class="sub">${esc(pin.hook_sub)}</div>` : ''}
  </div>${footer(c)}</body></html>`;
}

// Shrinks the headline until the content column fits inside its box.
async function fit(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const wrap = document.getElementById('wrap');
    const h1 = document.getElementById('fit');
    let size = parseFloat(getComputedStyle(h1).fontSize);
    const over = () => wrap.scrollHeight > wrap.clientHeight + 1;
    while (over() && size > 64) { size -= 4; h1.style.fontSize = size + 'px'; }
    if (over()) {
      const sub = document.querySelector('.sub');
      if (sub) sub.style.fontSize = '34px';
      const lis = document.querySelectorAll('li');
      lis.forEach((li) => { li.style.fontSize = '32px'; li.style.padding = '9px 0'; });
    }
    if (over()) throw new Error('pin text does not fit: shorten headline/sub/points');
  });
}

(async () => {
  const dir = path.join(ROOT, LANG, '_posts');
  const outDir = path.join(ROOT, 'assets', 'pins', LANG);
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 });
  let made = 0;
  for (const f of files) {
    const stem = f.replace(/\.md$/, '');
    if (ONLY && stem !== ONLY) continue;
    const fm = frontMatter(path.join(dir, f));
    if (!fm.pin) continue;
    const c = pickColors(stem);
    const jobs = [[1, htmlV1(fm.pin, fm.title, c)]];
    if (fm.pin.hook) jobs.push([2, htmlV2(fm.pin, c)]);
    for (const [v, html] of jobs) {
      const out = path.join(outDir, `${stem}-${v}.jpg`);
      if (fs.existsSync(out) && !FORCE) continue;
      await page.setContent(html, { waitUntil: 'load' });
      await fit(page);
      await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
      console.log('made', path.relative(ROOT, out));
      made++;
    }
  }
  await browser.close();
  console.log(`done: ${made} image(s)`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
