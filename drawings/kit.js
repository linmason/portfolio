// What every drawing is made of. DESIGN.md, section 10, says why it looks like this.
// Each article with drawings has its own file beside this one.

const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ink = '#14130F', graphite = '#6B6862', text = '#A6A39C';     // what matters, supporting, lines of text
const paper = '#F7F6F3', ground = '#D5D2CA', behind = '#8F8C85';   // a page, the ground and pictures, anything behind a page

const data = file => `data:${{ '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' }[path.extname(file)]};base64,` +
  fs.readFileSync(path.resolve(__dirname, file)).toString('base64');

/* on the picture, in the pixels it has on the site */
const box = (x, y, w, h, style = '', inside = '') =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${inside}</div>`;
const label = (words, x, y, size = 14, color = ink) =>
  `<div style="position:absolute;left:${x}px;top:${y}px;font:500 ${size}px/1.2 Urbanist;color:${color};white-space:nowrap">${words}</div>`;
const svg = (x, y, w, [width, height], shapes) =>                   // a drawing of width × height, shown w wide
  `<svg style="position:absolute;left:${x}px;top:${y}px" width="${w}" height="${w * height / width}" viewBox="0 0 ${width} ${height}">${shapes}</svg>`;

/* the screens that capture.js takes */
const image = (file, x, y, w, h, scale) => {
  if (!fs.existsSync(path.resolve(__dirname, file))) throw new Error(`No drawings/${file}. Take the screens first: node drawings/capture.js`);
  return box(x, y, w, h, `background:url(${data(file)}) 0 0/${scale ? scale + 'px auto' : 'cover'}`);
};
const desktop = (name, x, y, w, h = w * 860 / 1440, scale) => image(`screens/desktop-${name}.png`, x, y, w, h, scale);
const phone = (name, x, y, w, gap = 0) =>                           // gap: ground around a phone that stands in front of a window
  box(x, y, w, w * 717 / 402, `box-shadow:0 0 0 ${gap}px ${behind}`, image(`screens/phone-${name}.png`, 0, 0, w, w * 717 / 402));

/* inside a drawing */
const block = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const line = (d, width = 2, color = ink, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${more}/>`;

// Draws the pictures into a folder, written from the top of the repository. Each is [width, height, () => what's on it, ground].
// Names ending in -phone are saved at three times their size, the others at twice.
async function draw(folder, pictures) {
  const only = process.argv.slice(2), browser = await chromium.launch();
  try {
    await Promise.all(Object.entries(pictures).filter(([name]) => !only.length || only.includes(name)).map(async ([name, [width, height, contents, color = ground]]) => {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: name.endsWith('-phone') ? 3 : 2 });
      await page.setContent(`<style>@font-face{font-family:Urbanist;src:url(${data('../assets/fonts/urbanist.woff2')});font-weight:100 900}
        body{margin:0;background:${color};overflow:hidden;-webkit-font-smoothing:antialiased}</style>${contents()}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.resolve(__dirname, '..', folder, `${name}.jpg`), type: 'jpeg', quality: 88 });
      console.log(`${folder}/${name}.jpg`);
    }));
  } finally { await browser.close(); }
}

module.exports = { ink, graphite, text, paper, ground, behind, box, label, svg, image, desktop, phone, block, line, draw };
