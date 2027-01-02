/* Checks a running copy of the site against DESIGN.md, section 14, and checks the content for common slips.

     node tests/check.js [address]        the address defaults to http://localhost:4000/portfolio-template/

   Needs Node and Playwright. The browser is Chrome's engine, so Safari still has to be checked by hand. */
const { chromium } = require('playwright');
const { AsyncLocalStorage } = require('async_hooks');
const base = (process.argv[2] || 'http://localhost:4000/portfolio-template/').replace(/\/?$/, '/');
const desktop = [1440, 860], phone = [390, 760];

/* ---- what section 14 expects, within 1.5px ---- */
const desktopSizes = {
  //            line  picture      left  row    heading tops     article picture  Back  statement
  '1440x860':  [292, [492, 245.3], 348, 277.3, [25, 302, 580], [744, 245.3], 1372, 48.6],
  '1920x1080': [532, [492, 318.7], 588, 350.7, [25, 376, 726], [744, 318.7], 1612, 48.6],
  '1024x700':  [256, [336, 192],   292, 224,   [25, 249, 473], [568, 192],   992, 33.3],
};
const phoneSizes = {
  //          bar  name  right  picture      menu row
  '390x760': [190, 64.6, 366, [342, 358], 190],
  '360x640': [160, 54.4, 336, [312, 298], 160],
};

let browser, passed = 0;
const windows = new AsyncLocalStorage();       // each check's own windows, closed when it ends
const failed = [];
const near = (a, b) => [a].flat().length === [b].flat().length && [a].flat().every((v, i) => Math.abs(v - [b].flat()[i]) <= 1.5);
function check(name, ok, detail = '') {
  if (ok) passed++; else failed.push(name + (detail === '' ? '' : `  (${detail})`));
}
const expect = (name, got, want) => check(name, near(got, want), `got ${got}, expected ${want}`);

async function visit(path, [width, height], options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  windows.getStore().push(context);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(base + path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  return page;
}
const box = (page, selector) => page.locator(selector).first().evaluate(el => {
  const r = el.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, middle: r.top + r.height / 2 };
});
const settled = page => page.evaluate(async () => {      // nothing sliding, nothing scrolling, for a quarter of a second
  const end = performance.now() + 8000;
  for (let y, calm = 0; calm < 5 && performance.now() < end;) {
    y = scrollY;
    await new Promise(done => setTimeout(done, 50));
    calm = y === scrollY && !document.getAnimations().length && !document.documentElement.matches('.turning') ? calm + 1 : 0;
  }
});
const closed = async page => { await page.waitForSelector('html:not(.reading, .turning)'); await settled(page); };
const top = page => page.evaluate(() => scrollY);
const touches = async page => {                // real touches, so a swipe carries on by itself after the finger lifts
  const browser = await page.context().newCDPSession(page);
  return (type, y) => browser.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
};
const reading = page => page.evaluate(() => document.documentElement.matches('.reading'));

/* ---- sizes ---- */
async function desktopSize(name) {
  const [line, picture, left, row, heads, wide, back, statement] = desktopSizes[name], size = name.split('x').map(Number);
  let page = await visit('', size);
  expect(`${name} the line`, await page.evaluate(() => {
    const main = document.querySelector('main');
    return main.getBoundingClientRect().left + parseFloat(getComputedStyle(main, '::before').left);
  }), line);
  expect(`${name} statement`, await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.statement p')).fontSize)), statement);
  const shot = await box(page, '#work .shot');
  expect(`${name} tile picture`, [shot.width, shot.height], picture);
  expect(`${name} tile picture, left edge`, shot.left, left);
  expect(`${name} row`, (await box(page, '#work .item')).height, row);
  for (const id of ['mason', 'work', 'notes']) {
    if (id !== 'mason') { await page.click(`#${id} .title a`); await settled(page); }
    const tops = await page.$$eval('.head .title', els => els.map(el => el.getBoundingClientRect().top - 1));
    const docked = id === 'mason' ? 1 : 3;
    expect(`${name} headings docked at ${id}`, tops.slice(0, docked), heads.slice(0, docked));
  }
  const article = await page.getAttribute('#work .item', 'href');
  page = await visit(new URL(article, base).href.slice(base.length), size);
  const picked = await box(page, '#full .shot');
  expect(`${name} article picture`, [picked.width, picked.height], wide);
  expect(`${name} Back, right edge`, (await box(page, '.back')).right, back);
}
async function phoneSize(name) {
  const [bar, middle, right, picture, menuRow] = phoneSizes[name], size = name.split('x').map(Number);
  let page = await visit('', size);
  expect(`${name} bar`, await page.evaluate(() => document.querySelector('.bar').clientHeight), bar);
  expect(`${name} bar name`, (await box(page, '#mason .title')).middle, middle);
  expect(`${name} Menu, right edge`, (await box(page, '#menu-button span')).right, right);
  const shot = await box(page, '#work .shot img');
  expect(`${name} tile picture`, [shot.width, shot.height], picture);
  await page.click('#menu-button');
  expect(`${name} menu row`, (await box(page, '#menu a')).height, menuRow);
  const lines = [(await box(page, '.bar')).bottom - 1, (await box(page, '#menu a')).top];
  check(`${name} the line stays put when the menu opens`, Math.abs(lines[0] - lines[1]) < 0.1, `${lines}`);
  for (const id of ['work', 'notes']) {
    const right = await page.$$eval(`#${id} .filters button`, els => els.at(-1).getBoundingClientRect().right);
    check(`${name} ${id} filters fit on one line`, right <= size[0], `${Math.round(right - size[0])}px too wide`);
  }
  const article = await page.getAttribute('#work .item', 'href');
  page = await visit(new URL(article, base).href.slice(base.length), size);
  expect(`${name} Back, right edge`, (await box(page, '.back')).right - 10, right);
}

/* ---- behavior ---- */
const behavior = {
  async 'scrolling stops on a tile, with the headings on their rows'() {
    const page = await visit('#work', desktop);
    if (await page.locator('#work .item').count() < 2) return;                 // no next tile to stop on
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 240);
    await settled(page);
    const tiles = await page.$$eval('.item', els => els.map(el => el.getBoundingClientRect().top));
    check(this.name, tiles.some(y => Math.abs(y - 32) < 1.5), `tops ${tiles.map(Math.round)}`);
  },
  async 'only a touch screen held upright locks firmly'() {
    const snap = async (size, options) => (await visit('', size, options)).evaluate(() => getComputedStyle(document.documentElement).scrollSnapType);
    const touch = { hasTouch: true, isMobile: true };
    for (const [name, size, options, firm] of [['phone', phone, touch, true], ['tablet', [820, 1180], touch, true],
      ['phone held sideways', [844, 390], touch, false], ['narrow window with a mouse', phone, {}, false], ['desktop', desktop, {}, false]]) {
      const got = await snap(size, options);
      check(`${name}: locks ${firm ? 'firmly' : 'gently'}`, got.includes('mandatory') === firm, got);
    }
  },
  async 'on a phone, the same swipe moves on by a tile or by a section, and never stops in between'() {
    const page = await visit('', phone, { hasTouch: true, isMobile: true });
    await page.waitForTimeout(400);
    const stops = await page.evaluate(() => {
      const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop), end = document.documentElement.scrollHeight - innerHeight;
      return [0, ...[...document.querySelectorAll('.item')].map(el => Math.min(end, el.getBoundingClientRect().top + scrollY - bar))];
    });
    const finger = await touches(page), goal = stops[1 + await page.locator('#work .item').count()];   // the first note
    const rests = [0];
    for (let i = 0; i < stops.length + 2 && rests.at(-1) < goal - 1.5; i++) {
      await finger('touchStart', 600);
      for (let y = 575; y >= 450; y -= 25) { await finger('touchMove', y); await page.waitForTimeout(12); }
      await finger('touchEnd');
      await settled(page);
      rests.push(await top(page));
    }
    const at = rests.map(y => stops.findIndex(stop => Math.abs(stop - y) < 1.5));
    check('every swipe ends on a stop', !at.includes(-1), `${rests.map(Math.round)}`);
    check('no swipe skips or turns back', at.every((n, i) => !i || n - at[i - 1] === 1 || n === at[i - 1]), `${at}`);
    check('the swipes get from the landing block to Notes', rests.at(-1) >= goal - 1.5, `${rests.map(Math.round)}`);
  },
  async 'a finger holds the page still mid-slide, and it then glides to a stop'() {
    const page = await visit('', phone, { hasTouch: true, isMobile: true });
    const finger = await touches(page);
    await page.evaluate(() => document.querySelector('#next').click());
    await page.waitForFunction(() => scrollY > 150);
    await finger('touchStart', 400);
    await page.waitForTimeout(50);
    const caught = await top(page);
    await page.waitForTimeout(400);
    check('it stays where it was caught', caught > 0 && Math.abs(await top(page) - caught) < 1.5, `${caught} then ${await top(page)}`);
    await finger('touchEnd');
    await page.waitForTimeout(300); await settled(page);
    const tile = await page.locator('#work .item').first().evaluate(el => el.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
    check('it ends on a stop', await top(page) < 1.5 || Math.abs(tile) < 1.5, `${await top(page)}`);
  },
  async 'the article picture keeps its width while it slides, both ways'() {
    const page = await visit('#work', desktop);
    const widths = () => page.evaluate(() => new Promise(done => {
      const seen = new Set();
      const look = () => {
        const shot = document.querySelector('#full .shot');
        if (shot) seen.add(Math.round(shot.getBoundingClientRect().width));
        if (seen.size && !document.documentElement.matches('.turning')) done([...seen]); else requestAnimationFrame(look);
      };
      look();
    }));
    const opening = widths(); await page.click('#work .item'); const a = await opening;
    const closing = page.evaluate(() => document.querySelector('.back').click()).then(widths); const b = await closing;
    check(this.name, a.length === 1 && b.filter(w => w).length === 1 && a[0] === b[0], `${a} / ${b}`);
  },
  async 'on a phone, the bar and the content slide together'() {
    const page = await visit('#work', phone);
    await settled(page);
    const drift = page.evaluate(() => new Promise(done => {
      let most = 0, began = false;
      const look = () => {
        const on = document.documentElement.matches('.turning');
        if (on) {
          began = true;
          const x = s => new DOMMatrix().translate(parseFloat(getComputedStyle(document.querySelector(s)).translate) || 0).e;
          most = Math.max(most, Math.abs(x('#work .head') - x('#work .rows')), Math.abs(x('#full .name') - x('#full .body')));
        }
        if (began && !on) done(most); else requestAnimationFrame(look);
      };
      look();
    }));
    await page.click('#work .item');
    check(this.name, await drift < 0.5, `${await drift}px apart`);
  },
  async 'Back, the browser\'s Back, Forward and Escape return to the same place'() {
    const page = await visit('#notes', desktop);
    const tile = page.locator('#notes .item').last(), href = await tile.getAttribute('href');
    await tile.scrollIntoViewIfNeeded(); await settled(page);
    const place = await top(page);
    const ways = { Back: () => page.click('.back'), 'browser Back': () => page.goBack(), Escape: () => page.keyboard.press('Escape') };
    for (const [way, leave] of Object.entries(ways)) {
      await tile.click(); await page.waitForSelector('.reading');
      check(`${way}: the address changes`, new URL(page.url()).pathname === href, page.url());
      await leave(); await closed(page);
      check(`${way}: the same place`, Math.abs(await top(page) - place) < 1.5 && !await reading(page), `${place} then ${await top(page)}`);
      check(`${way}: focus is on the tile`, await page.evaluate(h => document.activeElement.getAttribute('href') === h, href));
    }
    await page.goForward(); await page.waitForSelector('.reading');
    check('Forward opens the article again', new URL(page.url()).pathname === href);
  },
  async 'an article address opens directly, and so does Back from there'() {
    for (const size of [desktop, phone]) {
      const page = await visit('', size);
      const href = await page.locator('#notes .item').last().getAttribute('href');
      const title = await page.locator('#notes .item h3').last().textContent();
      await page.goto(new URL(href, base).href);
      check(`${size}: opens at the article`, await reading(page) && (await page.title()).startsWith(title.trim()), await page.title());
      await page.click('.back'); await closed(page);
      const off = await page.locator('#notes .item').last().evaluate(el => {   // at the top, or as near as the end of the page allows
        const root = document.documentElement, gap = el.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollPaddingTop);
        return Math.min(gap, root.scrollHeight - innerHeight - scrollY);
      });
      check(`${size}: Back leads to its tile`, Math.abs(off) < 1.5 && page.url() === base + '#notes', `${off}px off, ${page.url()}`);
    }
  },
  async 'a filter survives opening and closing an article'() {
    const page = await visit('#notes', desktop);
    const shown = () => page.$$eval('#notes .item', els => els.filter(el => el.checkVisibility()).map(el => el.dataset.kind));
    const kind = await page.getAttribute('#notes .item', 'data-kind');
    await page.click(`#notes [data-filter="${kind}"]`); await page.waitForTimeout(250); await settled(page);
    const before = await shown();
    await page.click('#notes .item:visible'); await page.waitForSelector('.reading');
    await page.click('.back'); await closed(page);
    const after = await shown();
    check(this.name, before.length > 0 && before.every(k => k === kind) && String(before) === String(after), `${before} / ${after}`);
  },
  async 'the outline shows for keys only'() {
    const page = await visit('#work', desktop);
    const outline = () => page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    await page.click('#work .item'); await page.waitForSelector('.reading');
    await page.click('.back'); await closed(page);
    check('no outline after a mouse', await outline() === 'none', await outline());
    await page.keyboard.press('Tab');
    check('an outline after Tab', await outline() === 'solid', await outline());
  },
  async 'Reduce Motion turns every slide into a jump'() {
    const page = await visit('', desktop, { reducedMotion: 'reduce' });
    const jump = await page.evaluate(() => { document.querySelector('#next').click(); return scrollY; });
    check('to a section', jump > 100, `${jump}px`);
    await page.hover('#work .item'); await page.waitForTimeout(300);
    const states = await page.evaluate(async () => {
      document.querySelector('#work .item').click(); await new Promise(requestAnimationFrame);
      return document.documentElement.className;
    });
    check('to an article', states.includes('reading') && !states.includes('turning'), states);
  },
  async 'the area above the top bar is solid in a narrow window, and Safari\'s own on desktop'() {
    // Safari 26 looks at the middle of the top edge for a fixed or sticky element, and takes its color for the area above the page
    const edge = page => page.evaluate(() => {
      for (let el = document.elementFromPoint(innerWidth / 2, 6); el; el = el.parentElement) {
        const { position, backgroundColor } = getComputedStyle(el);
        if (/fixed|sticky/.test(position)) return `${position} ${backgroundColor}`;
      }
      return 'none';
    });
    const along = async page => {                                              // at every stop down the page, headings on the move included
      const found = new Set(), end = await page.evaluate(() => {
        document.documentElement.style.scrollSnapType = 'none';
        return document.documentElement.scrollHeight - innerHeight;
      });
      for (let y = 0; y <= end; y += 45) { await page.evaluate(y => scrollTo(0, y), y); found.add(await edge(page)); }
      return [...found].join(', ');
    };
    for (const [size, wanted] of [[phone, 'fixed rgb(247, 246, 243)'], [[700, 900], 'fixed rgb(247, 246, 243)'], [desktop, 'none']]) {
      const page = await visit('', size);
      let got = await along(page);
      check(`${size}: solid above the list`, got === wanted, got);
      const article = await page.getAttribute('#work .item', 'href');
      if (size !== desktop) {
        await page.click('#menu-button'); await settled(page);
        check(`${size}: solid above the menu`, await edge(page) === wanted, await edge(page));
      }
      await page.goto(new URL(article, base).href);
      got = await along(page);
      check(`${size}: solid above an article`, got === wanted, got);
    }
  },
  async 'the statement is one evenly spaced block, clear of the chevron, on every size'() {
    const sizes = [...Object.keys(desktopSizes), ...Object.keys(phoneSizes), '1440x600', '1181x800', '901x700', '820x1180', '700x900', '402x717', '390x664', '375x553', '320x568', '874x340'];
    for (const name of sizes) {
      const [width, height] = name.split('x').map(Number), page = await visit('', [width, height]);
      const at = await page.evaluate(() => {
        const lines = [];                                                      // the top and bottom of every line of text
        for (const p of document.querySelectorAll('.statement p')) {
          const words = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          for (let node; (node = words.nextNode());) for (let i = 0; i < node.length; i++) {
            if (node.data[i] === ' ') continue;
            const letter = document.createRange(); letter.setStart(node, i); letter.setEnd(node, i + 1);
            const { top, bottom, right } = letter.getBoundingClientRect(), last = lines.at(-1);
            if (last && Math.abs(last.top - top) < 5) last.right = Math.max(last.right, right); else lines.push({ top, bottom, right });
          }
        }
        const steps = lines.slice(1).map((line, i) => line.top - lines[i].top);
        return {
          lines: lines.length, uneven: Math.max(...steps) - Math.min(...steps), size: parseFloat(getComputedStyle(document.querySelector('.statement p')).fontSize),
          step: Math.min(...steps), under: document.querySelector('.next svg').getBoundingClientRect().top - lines.at(-1).bottom, right: Math.max(...lines.map(line => line.right)),
          split: [...document.querySelectorAll('.statement b')].some(el => el.getClientRects().length > 1),
        };
      });
      const wanted = width <= 900 && height > width ? 6 : 3;
      check(`${name} statement: ${wanted} lines`, at.lines === wanted, `${at.lines} lines, so --lines in page.css may need changing`);
      check(`${name} statement: evenly spaced`, at.uneven < 2 && at.step >= at.size * 1.05, `steps differ by ${at.uneven.toFixed(1)}px, ${at.step.toFixed(1)}px apart at ${at.size}px`);
      check(`${name} statement: clear space above the chevron`, at.under >= 40, `${Math.round(at.under)}px`);
      check(`${name} statement: inside the window, hyphenated words whole`, at.right <= width && !at.split);
      await page.context().close();
    }
  },
  async 'Work and Notes are told apart when both are in the window, on desktop only'() {
    const pale = page => page.evaluate(() => Object.fromEntries(['work', 'notes'].map(id => [id, [...new Set([...document.querySelectorAll(`#${id} .item`)].map(el => getComputedStyle(el).opacity))].join()])));
    const meet = (page, below) => page.evaluate(below => {                          // Notes starts below or above the middle of the window
      document.documentElement.style.scrollSnapType = 'none';
      scrollTo(0, document.querySelector('#notes .rows').getBoundingClientRect().top + scrollY - innerHeight * (below ? 0.7 : 0.3));
    }, below);
    for (const [size, wanted] of [[desktop, '0.28'], [phone, '1']]) {
      const page = await visit('', size);
      let got = await pale(page);
      check(`${size}: nothing is pale during the landing block`, got.work === '1' && got.notes === '1', JSON.stringify(got));
      await meet(page, true); await settled(page); got = await pale(page);
      check(`${size}: in Work, Notes ${wanted === '1' ? 'stays as it is' : 'is pale'}`, got.work === '1' && got.notes === wanted, JSON.stringify(got));
      if (size === phone) continue;
      await meet(page, false); await settled(page); got = await pale(page);
      check(`${size}: in Notes, Work is pale`, got.work === wanted && got.notes === '1', JSON.stringify(got));
      await page.keyboard.press('Tab');
      await page.locator('#work .item').last().evaluate(el => el.focus({ preventScroll: true })); await settled(page);
      const focused = await page.locator('#work .item').last().evaluate(el => getComputedStyle(el).opacity);
      check(`${size}: a tile reached by keyboard is never pale`, focused === '1', focused);
    }
  },
  async 'links to other sites open in a new tab, and Email does not'() {
    const page = await visit('', desktop);
    await page.context().route(url => !url.href.startsWith(new URL(base).origin), route => route.fulfill({ body: '' }));
    for (const link of await page.locator('#mason .links a').all()) {
      const name = await link.textContent();
      if ((await link.getAttribute('href')).startsWith('mailto:')) { check(`${name} stays`, !await link.getAttribute('target')); continue; }
      const [tab] = await Promise.all([page.context().waitForEvent('page', { timeout: 5000 }), link.click()]);
      check(`${name} opens in a new tab`, page.url() === base && tab !== page, page.url());
    }
  },
  async 'everything can be read without the script'() {
    const page = await visit('', desktop, { javaScriptEnabled: false });
    await page.click('#work .item');
    check(this.name, await page.locator('#full .words p').first().isVisible() && await page.locator('.back').isVisible());
  },
};

/* ---- content: what tends to go wrong when a page is added ---- */
async function content() {
  const page = await visit('', [1024, 700]);
  const entries = await page.$$eval('.item', els => els.map(el => {
    const section = el.closest('section').id, words = el.querySelector('.words'), last = words.lastElementChild.getBoundingClientRect();
    return {
      path: el.pathname, section, kind: el.dataset.kind,
      known: [...document.querySelectorAll(`#${section} .filters button`)].some(b => b.dataset.filter === el.dataset.kind),
      spill: last.bottom - (el.getBoundingClientRect().bottom - 32),
      facts: el.querySelectorAll('.meta span').length, text: el.querySelector('p').textContent,
    };
  }));
  check('there are entries', entries.length > 0);
  await Promise.all([0, 1, 2, 3].map(async lane => {
    for (const e of entries.filter((_, i) => i % 4 === lane)) {
      check(`${e.path} "kind" is one of the filters in home.yml`, e.known, e.kind || 'missing');
      check(`${e.path} has a description`, e.text.trim() !== '');
      check(`${e.path} words fit beside the picture`, e.spill <= 1, `${Math.round(e.spill)}px too long on a small desktop`);
      const article = await visit(new URL(e.path, base).href.slice(base.length), phone);
      const pictures = await article.evaluate(async () => {
        const all = [...document.querySelectorAll('#full img')];
        const urls = [...all.map(i => [i.src, i.alt]), ...[...document.querySelectorAll('#full source')].map(s => [s.srcset, 'the other shape'])];
        return Promise.all(urls.map(async ([url, alt]) => {
          const r = await fetch(url), ok = r.ok && await createImageBitmap(await r.blob()).then(b => b.width, () => 0);
          return { url: new URL(url, location).pathname, ok, alt };
        }));
      });
      for (const p of pictures) {
        check(`${p.url} loads`, p.ok);
        check(`${p.url} is described`, p.alt.trim() !== '', 'empty alt text');
      }
      check(`${e.path} has one picture per line in its text`, await article.$$eval('#full .shot', els => els.every(el => el.querySelectorAll('img').length === 1)) &&
        await article.$$eval('#full .words img', els => !els.length));
      if (await article.locator('.drawn').count()) {           // drawings are shown whole, one or two rows high
        const whole = () => [...document.querySelectorAll('.drawn img')].every(i => {
          const { objectFit, backgroundColor } = getComputedStyle(i);
          return objectFit === 'contain' && backgroundColor === 'rgb(213, 210, 202)';   // the ground reaches the edges
        });
        check(`${e.path} drawings are shown whole on phones`, await article.evaluate(whole));
        check(`${e.path} drawings have a phone version`, await article.$$eval('.drawn img', els => Promise.all(els.map(i => { i.loading = 'eager'; return i.decode().then(() => i.currentSrc.endsWith('-phone.jpg'), () => false); }))
          .then(all => all.every(Boolean))));
        const wide = await visit(new URL(e.path, base).href.slice(base.length), desktop);
        check(`${e.path} drawings are shown whole on desktop`, await wide.evaluate(whole));
        const row = (await box(wide, '#full .shot')).height;
        const heights = await wide.$$eval('.drawn', els => els.map(el => [el.matches('.tall'), el.getBoundingClientRect().height]));
        check(`${e.path} drawings are one or two rows high`, heights.every(([tall, h]) => near(h, tall ? row * 2 + 32 : row)), heights.join(' '));
      }
      const lost = await article.$$eval('#full .words a', els => Promise.all(els.filter(a => a.origin === location.origin)
        .map(async a => (await fetch(a.href)).ok ? '' : a.getAttribute('href'))).then(all => all.filter(Boolean)));
      check(`${e.path} links lead somewhere`, !lost.length, lost.join(', '));
      const title = await box(article, '.name');
      check(`${e.path} title fits the phone bar`, title.bottom <= phone[1] / 4, `${Math.round(title.bottom)}px, the bar is ${phone[1] / 4}px`);
      await article.context().close();
    }
  }));
  const missing = await page.context().newPage();
  const answer = await missing.goto(base + 'no-such-page/');
  check('an unknown address answers 404', answer.status() === 404, answer.status());
  const icons = await page.$$eval('link[rel*=icon]', els => Promise.all(els.map(async el => (await fetch(el.href)).ok)));
  check('the icons for tabs and home screens load', icons.length === 3 && icons.every(Boolean), `${icons}`);
}

(async () => {
  browser = await chromium.launch();
  const jobs = [
    ...Object.keys(desktopSizes).map(name => [name, () => desktopSize(name)]),
    ...Object.keys(phoneSizes).map(name => [name, () => phoneSize(name)]),
    ...Object.entries(behavior).map(([name, run]) => [name, () => run.call({ name })]),
    ['content', content],
  ];
  await Promise.all([1, 2, 3, 4].map(async () => {
    for (let job; (job = jobs.shift());) await windows.run([], async () => {
      await job[1]().catch(e => check(job[0], false, e.message.split('\n')[0]));
      await Promise.all(windows.getStore().map(context => context.close()));
    });
  }));
  await browser.close();
  console.log(`${passed} passed, ${failed.length} failed`);
  for (const f of failed) console.log('  ✗ ' + f);
  process.exit(failed.length ? 1 : 0);
})();
