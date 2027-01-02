// An example: the pictures of "Chunked spatial navigation", an article on linmason.github.io. Copy it for an article of your own.
// It draws into drawings/pictures/ (not kept in the repository). For an article, give the folder of its pictures at the end of this file.
// Needs the screens: run capture.js first. All of them: node drawings/example.js       Some: node drawings/example.js tile map-phone

const { ink, graphite, text, paper, ground, behind, box, label, svg, image, desktop, phone, block, line, draw } = require('./kit');

const wide = [744, 245], tall = [744, 522], onPhone = [342, 358];    // one row, two rows, and the phone version of either
const mockup = 'first-mockup.jpg';

/* ---- the three references, each 160 × 198 ---- */

const reference = [160, 198];
const longScroll = block(0, 0, 160, 198, paper) + line('M12 20V112', 2, ground) + line('M12 44V58') +
  [[22, 24], [34, 30], [49, 18], [62, 22], [75, 32], [88, 28], [101, 22]].map(([y, w]) => block(18, y, w, 4, y === 49 ? ink : text)).join('') +
  block(62, 0, 88, 12, ink) +
  [20, 114].map(y => block(62, y, 88, 58, ground) + block(62, y + 66, 42, 4, ink) + block(62, y + 75, 80, 3, text) + block(62, y + 82, 70, 3, text)).join('');

const sheet = block(0, 0, 160, 198, behind) + block(12, 150, 58, 5, ink) + block(12, 161, 42, 5, ink) + block(88, 150, 40, 4, ink) + block(88, 160, 32, 4, ink) +
  block(0, 0, 160, 130, paper) + block(12, 12, 26, 5, ink) + [62, 84, 106, 128].map(x => block(x, 13, 16, 4, x === 62 ? ink : text)).join('') +
  block(12, 98, 70, 7, ink) + block(12, 111, 44, 7, ink) + block(102, 92, 46, 26, ground) + line('M80 34V82M72 74l8 9 8-9', 2.5);

const calendar = (() => {                                            // held sideways: hours down the side, and a column for each day
  const side = 22, head = 26, day = 50, hour = 27;
  const events = [[0, .5, 1.5, ink], [0, 3, 1, behind], [1, 0, 1, behind], [1, 2, 2, ground], [2, 1, 1.5, ground], [2, 3.5, 1, behind]];
  return block(0, 0, 160, 198, paper) +
    [0, 1, 2, 3, 4, 5, 6].map(i => line(`M${side} ${head + i * hour}H160`, 1, ground) + block(side - 15, head + i * hour - 1.5, 10, 3, text)).join('') +
    [0, 1, 2].map(i => line(`M${side + i * day} ${head}V198`, 1, ground) + block(side + i * day + 4, head - 13, i ? 17 : 25, 5, i ? text : ink)).join('') +
    events.map(([d, from, hours, color]) => {
      const x = side + d * day + 2.5;
      return block(x, head + from * hour + 1.5, Math.min(day - 5, 160 - x), hours * hour - 3, color);
    }).join('') +
    `<rect x="${side}" y="2" width="${day}" height="194" fill="none" stroke="${ink}" stroke-width="2"/>` + line('M146 174.5H86m8 -6l-8 6l8 6', 2.5);
})();
const references = [['One long scroll', 'Polestar', longScroll], ['The sheet', 'Polestar', sheet], ['The click', 'iOS Calendar', calendar]];

/* ---- the plan of the site. u is one pixel of the desktop version ---- */

const map = (w, h, size) => {
  const small = w < 500, u = w / 744, rows = 9;
  const left = small ? 104 : 150 * u, top = 46 * u + size * 1.5, width = small ? 128 : 300 * u, height = h - top - 26 * u;
  const foyer = height * .17, row = (height - foyer) / rows, names = small ? 28 : 46 * u;
  const x = left + width + (small ? 30 : 62 * u), y = top + foyer + row * .6, full = w - x - 36 * u, deep = Math.min(height * .48, full * 1.15);   // the full page
  const tip = top + foyer + row * 1.4;
  const shapes = line(`M${left} ${30 * u + size * .75}H${w - 34 * u}m${-12 * u} ${-9 * u}l${12 * u} ${9 * u}l${-12 * u} ${9 * u}`) +
    line(`M${30 * u} ${top}V${h - 24 * u}m${-9 * u} ${-12 * u}l${9 * u} ${12 * u}l${9 * u} ${-12 * u}`) +
    block(left, top, width, height, paper) +
    [0, 1, 2].map(i => block(left + 20 * u, top + foyer * (.28 + i * .2), (30 + i * 8) * u, foyer * .09, text) +
      block(left + (56 + i * 8) * u, top + foyer * (.28 + i * .2), 130 * u, foyer * .09, ink)).join('') +
    Array.from({ length: rows }, (_, i) => {
      const at = top + foyer + i * row;
      return block(left + 20 * u, at, 120 * u, row * .78, i === 1 ? graphite : ground) + block(left + 156 * u, at + 1, (80 - i * 17 % 34) * u, row * .16, ink) +
        block(left + 156 * u, at + row * .32, 112 * u, row * .1, text) + block(left + 156 * u, at + row * .5, (96 - i * 13 % 30) * u, row * .1, text);
    }).join('') +
    line(`M${left + width + 10 * u} ${tip}H${x - 10 * u}m${-9 * u} ${-8 * u}l${9 * u} ${8 * u}l${-9 * u} ${8 * u}`) +
    block(x, y, full, deep, paper) + block(x, y, full, deep * .42, graphite) + block(x + 12 * u, y + deep * .52, full * .5, deep * .05, ink) +
    [.64, .72, .8, .88].map((part, i) => block(x + 12 * u, y + deep * part, (full - 24 * u) * (i === 3 ? .6 : 1), deep * .025, text)).join('');
  const down = small ? ['Down is', 'further into', 'the story'] : ['Down is further', 'into the story'];
  return svg(0, 0, w, [w, h], shapes) + label('Right is more specific', left, 30 * u - size * .95, size) +
    label('Foyer', names, top + foyer * .25, size) + label('Work', names, top + foyer, size) + label('Notes', names, top + foyer + row * 4, size) +
    label('Full page', x, y + deep + size * .5, size) +
    down.map((words, i) => label(words, names, h - 26 * u - size * 1.25 * (down.length - i), size * .92, graphite)).join('');
};

/* ---- the foyer: a courtyard house with a wall inside its gate, and a business card ---- */

const courtyard = line('M98 276H12V12H227V276H141', 6) + block(40, 40, 159, 119, text) + block(70, 218, 99, 12, ink) +
  line('M120 316V264C120 246 46 254 46 224S89 196 117 175', 3, ink, 'stroke-dasharray="3 9" stroke-linecap="round"') + line('M103 176l15-3-3 15', 3);
const card = block(0, 0, 238, 150, paper) + block(20, 22, 66, 10, ink) + block(20, 56, 40, 8, text) + block(66, 56, 130, 8, ink) + block(20, 74, 152, 8, ink) +
  block(20, 92, 48, 8, text) + block(74, 92, 118, 8, ink) + block(20, 126, 36, 5, text) + block(66, 126, 30, 5, text) + block(106, 126, 28, 5, text);

/* ---- one click, on a desktop and on a phone ---- */

const clickDesktop = block(0, 0, 200, 120, paper) + block(0, 40, 200, 40, text) + line('M226 77V43M217 54l9-11 9 11', 3.5);
const clickPhone = block(0, 0, 104, 186, paper) + block(0, 46, 104, 140, text) + line('M130 176V58M121 69l9-11 9 11', 3.5);

const steps = [['The click: one project', 'between', 'next'], ['The fade: one section', 'end-of-work', 'start-of-notes']];
const swipe = ['work', 'swipe', 'next'];

draw('drawings/pictures', {
  tile: [560, 420, () => desktop('work', 92, 104, 344) + phone('work', 368.4, 139.6, 98.3, 6.8), behind],
  wide: [752, 320, () => desktop('work', 70, 46, 560) + phone('work', 520, 104, 160, 11), behind],

  references: [...wide, () => references.map(([name, whose, drawing], i) =>
    label(`${name} <span style="color:${graphite}">${whose}</span>`, 34 + i * 267, 18) + svg(34 + i * 267, 44, 142, reference, drawing)).join('')],
  'references-phone': [...onPhone, () => references.map(([name, whose, drawing], i) =>
    label(name, 14 + i * 108, 102, 12) + label(whose, 14 + i * 108, 118, 12, graphite) + svg(14 + i * 108, 142, 98, reference, drawing)).join('')],

  map: [...tall, () => map(744, 522, 14)],
  'map-phone': [...onPhone, () => box(0, 10, 342, 340, '', map(342, 340, 11))],

  foyer: [...wide, () => svg(36, 34, 132, [240, 325], courtyard) + svg(196, 70, 166, [238, 150], card) + desktop('landing', 392, 24, 330)],
  'foyer-phone': [...onPhone, () => svg(28, 18, 96, [240, 325], courtyard) + svg(152, 34, 162, [238, 150], card) + desktop('landing', 28, 166, 286)],

  tabs: [...wide, () => image(mockup, 36, 58, 290, 129, 392) + svg(350, 109, 56, [104, 28], line('M2 14H100M88 3l12 11-12 11', 5)) + desktop('work', 430, 0, 278, 245, 410)],
  'tabs-phone': [...onPhone, () => image(mockup, 28, 24, 286, 104, 316) + svg(157, 142, 28, [28, 40], line('M14 2V36M3 25l11 12 11-12', 3)) + desktop('work', 28, 194, 286, 164, 370)],

  chunks: [...tall, () => steps.map(([name, ...screens], i) =>
    label(name, 34 + i * 346, 30, 15) + screens.map((screen, j) => desktop(screen, 34 + i * 346, 62 + j * 221, 330)).join('')).join('')],
  'chunks-phone': [...onPhone, () => steps.map(([name, ...screens], i) =>
    label(name, 18 + i * 157, 18, 12) + screens.map((screen, j) => desktop(screen, 18 + i * 157, 44 + j * 150, 149, 140.06, 236)).join('')).join('')],

  phones: [...tall, () => [['landing', 'Foyer'], ['menu', 'Menu'], ['work', 'Work'], ['project', 'Project']].map(([screen, name], i) =>
    phone(screen, 28 + i * 176, 104, 160) + label(name, 28 + i * 176, 402)).join('')],
  'phones-phone': [...onPhone, () => [['menu', 'Menu'], ['project', 'Project']].map(([screen, name], i) =>
    phone(screen, 20 + i * 158, 22, 144) + label(name, 20 + i * 158, 290, 13)).join('')],

  click: [...wide, () => svg(30, 76, 150, [244, 120], clickDesktop) + label('Desktop: 1 of 3', 30, 166, 13) +
    svg(216, 40, 92, [148, 186], clickPhone) + label('Phone: 1 of 1', 216, 166, 13) + swipe.map((screen, i) => phone(screen, 362 + i * 124, 24, 110)).join('')],
  'click-phone': [...onPhone, () => swipe.map((screen, i) => phone(screen, 20 + i * 104, 20, 94)).join('') +
    svg(20, 236, 140, [244, 120], clickDesktop) + label('Desktop: 1 of 3', 20, 318, 12) + svg(206, 214, 74, [148, 186], clickPhone) + label('Phone: 1 of 1', 206, 318, 12)],
});
