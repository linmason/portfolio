// Takes the screens of this site that the drawings use, into drawings/screens/ (not kept in the repository).
// Start the site first, then: node drawings/capture.js [address]
// An article about this site would be left out of the screens, so they don't show themselves. Put its name in leftOut.

const path = require('path');
const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:4000/portfolio-template/').replace(/\/?$/, '/');
const leftOut = /<a class="item" href="[^"]*\/spatial-navigation\/"[\s\S]*?<\/a>/;

(async () => {
  const browser = await chromium.launch();
  const open = async (viewport, deviceScaleFactor) => {
    const page = await (await browser.newContext({ viewport, deviceScaleFactor })).newPage();
    await page.route(base, async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace(leftOut, '') });
    });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    return page;
  };
  const save = (page, name) => page.screenshot({ path: path.join(__dirname, 'screens', name + '.png') });
  const scroll = async (page, y) => {          // exactly there, without clicking into place
    await page.evaluate(y => { document.documentElement.style.scrollSnapType = 'none'; scrollTo(0, y); }, y);
    await page.waitForTimeout(600);
  };
  const tops = page => page.$$eval('.item', all => all.map(tile => tile.getBoundingClientRect().top + scrollY));
  const desktop = () => open({ width: 1440, height: 860 }, 2);

  const scenes = [
    async () => {
      const page = await desktop(), [first, second] = (await tops(page)).map(y => y - 32);
      await save(page, 'desktop-landing');
      await scroll(page, first); await save(page, 'desktop-work');
      await scroll(page, first + (second - first) * .45); await save(page, 'desktop-between');
      await scroll(page, second); await save(page, 'desktop-next');
    },
    async () => {                              // crossing from Work to Notes, where the other section turns pale
      const page = await desktop(), all = (await tops(page)).map(y => y - 32), projects = await page.locator('#work .item').count();
      await scroll(page, all[projects - 2]); await save(page, 'desktop-end-of-work');
      await scroll(page, all[projects - 1]); await save(page, 'desktop-start-of-notes');
    },
    async () => {
      const page = await open({ width: 402, height: 717 }, 3), all = await tops(page), step = all[1] - all[0];
      await save(page, 'phone-landing');
      await page.click('#menu-button'); await page.waitForTimeout(600); await save(page, 'phone-menu');
      await page.click('#menu a >> nth=1'); await page.waitForTimeout(1500); await save(page, 'phone-work');
      const y = await page.evaluate(() => scrollY);
      await scroll(page, y + 250); await save(page, 'phone-swipe');
      await scroll(page, y + step); await save(page, 'phone-next');
      await page.evaluate(() => document.querySelectorAll('.item')[1].click());
      await page.waitForSelector('.reading'); await page.waitForTimeout(500); await save(page, 'phone-project');
    },
  ];
  try { await Promise.all(scenes.map(scene => scene())); } finally { await browser.close(); }
})();
