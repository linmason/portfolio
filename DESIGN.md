# Mason Lin portfolio: design

This document says how the site looks and behaves, and why. It was written on 28 December 2026 to carry the finished UX prototype into this repository, and it replaces every earlier note about the design.

**How to read it**

- **Set by Mason** means a decision. Don't change it without asking him.
- **Default** means Claude chose it while building and Mason hasn't objected. It can change if there's a good reason.
- **Open** means nobody has decided yet. Ask.

**What wins when things disagree:** Mason, then this document, then the code. The separate design guide and showcase deck are older. They don't include the article pages, the final phone menu or the Safari fixes. The finished prototype, with placeholder words, is the repository's [first commit](https://github.com/linmason/portfolio-template/tree/c794bf642862e070a445e45fef760159975978ff).

---

## 1. What this is

A portfolio for a software designer and engineer with a background in HCI research. The site is itself the evidence: it should show that he can structure an interaction so it feels obvious, and keep a design simple and calm.

**Core idea:** restraint in what is drawn and what moves, so the content is the loudest thing on the page.

**References:** [Maru Coffee](https://www.marucoffee.com) (a narrow naming column beside large unframed pictures, one small dot as the marker) and [Polestar](https://www.polestar.com) (two-tone sentences at one size, neutral surroundings).

### The three decisions that shape everything (set by Mason)

1. **One page, read as one story.** Introduction, then work, then personal notes, in one continuous scroll. There is no traditional top bar of links and no separate tab per section. The left column is a table of contents in the same order as the page, so it doubles as a map. A single line guides the scroll down.
2. **A grid that clicks into place.** The aligned grid continues down the whole page and its tiles lock magnetically, so every stop has the same shape.
3. **A landing block that works like a foyer.** It fills the window and hides everything after it, to slow people down with a personal introduction. It is inspired by the spirit wall (the screen inside a courtyard gate) and the business card.

### Rules

| Do | Don't |
| --- | --- |
| Let position do the explaining | Add boxes, cards, shadows, filled buttons or labels |
| Use one line per layout | Add rules under headings, between items or around tags |
| Use color only in the dots | Color text, links, backgrounds or hover states |
| Start every block on a row | Add a second row height or gap size |
| Move only in answer to the person | Add entrance effects, loops or parallax |
| Leave space empty when words are short | Stretch or center content to fill it |

---

## 2. Structure

```
Landing (#mason)   MASON LIN · three-line statement · Links · chevron down
Work    (#work)    filters: All, Product, Experiment, Open Source        4 tiles
Notes   (#notes)   filters: Latest, Photography, Writing, Interactive    5 tiles
Article (/work/name/ or /notes/name/)    one full page per tile, which slides in from the right
```

There is one breakpoint: **desktop above 900px, phone at 900px and below**. Tablets in portrait get the phone layout.

---

## 3. Tokens

These live in `assets/css/tokens.css`.

```css
:root {
  color-scheme: light;               /* there is no dark theme */

  --paper:    #F7F6F3;               /* background, everywhere */
  --ink:      #14130F;               /* text, 17.2:1 on paper */
  --graphite: #6B6862;               /* supporting text, 5.1:1 */
  --hairline: #D9D6CE;               /* the one line */

  --mason: #A13D2E;                  /* dots only, 6.0:1 */
  --work:  #2C62A8;                  /* dots only, 5.7:1 */
  --notes: #BF7A12;                  /* dots only, 3.2:1. Darkened on Mason's request; don't lighten it */

  --serif: "Newsreader", Georgia, serif;
  --sans:  "Urbanist", system-ui, sans-serif;
  --mono:  "IBM Plex Mono", ui-monospace, monospace;

  --margin: 48px;                    /* page edge */
  --rail:   224px;                   /* left column, set by Mason */
  --gutter: 56px;                    /* line to content */
  --gap:    32px;                    /* the one space between everything */
  --row:    max(176px, calc((100vh - var(--gap) + 4px) / 3));   /* a row, including its gap */

  --ease: cubic-bezier(.4, 0, .1, 1);
}
```

| Width | Overrides |
| --- | --- |
| 901–1180px | `--margin: 32px; --gutter: 36px`, tile column gap 28px, article Back column 96px |
| 600–900px | `--margin: 32px` |
| Up to 900px | `--margin: 24px; --row: 25svh` (fallback `25vh`), `--a: calc(var(--row) * .34)`, `--b: calc(var(--row) * .77)` |

`--a` is the center of the first line in a phone row. `--b` is the center of the filter line in the phone bar.

---

## 4. Type

Each family has one job (set by Mason).

| Family | Job |
| --- | --- |
| **Newsreader** | The content: the statement, and the project and note titles |
| **Urbanist** | Finding your way, and reading: MASON LIN, Work, Notes, Links, filters, body text |
| **IBM Plex Mono** | Menu, Back on phones, and the small facts |

| Text | Desktop | Phone |
| --- | --- | --- |
| MASON LIN, Work, Notes (and Links, desktop only) | Urbanist 500, 24/1.2 | Urbanist 500, 28/36px |
| Statement | Newsreader 350, -.015em. 4.75% of its column, so 48.6px at most. Three evenly spaced lines | same, 10.7% of its column, smaller on a short phone, 64px at most. Six evenly spaced lines |
| Tile title | Newsreader 400, 25/1.2, -.005em (21px at 901–1180px) | 23/1.16 |
| Tile description | Urbanist 450, 16/1.5, graphite, max 46ch (15/1.45 at 901–1180px) | 16/1.4 |
| Small facts | Plex Mono 400, 13/1.6, graphite | same |
| Filters and links | Urbanist 450, 15.5px, graphite. Active filter: ink, weight 600 | 16/20px. Active filter: ink, weight 450, plus a dot |
| Article title | Newsreader 400, 25/1.2 (21px at 901–1180px) | In the bar: Urbanist 500, 28/32px (23/27px at 350px and below) |
| Article text | Urbanist 450, 18/1.6, ink, max 36em (17px at 901–1180px) | 17/1.55 |
| Back | Urbanist 500, 24px | Plex Mono 400, 15px, exactly like Menu |
| Menu | not shown | Plex Mono 400, 15px |

- Only the name is in capitals. Everything else is sentence case.
- Two tones do the work of size and weight. In the statement, "I am", "Crafting" and "For" are graphite and the rest is ink.
- No bold or italic Newsreader. Nothing smaller than 13px.
- **Other things in an article's text** (default, added when the site was built, because the prototype only had paragraphs): links are ink with a 1px underline, headings are Urbanist 600 at the size of the text, lists have graphite markers, quotes are graphite, and code is Plex Mono.

---

## 5. Desktop layout (above 900px)

Three columns by three rows. The page is 1400px wide at most, centered.

| Column | Width | Holds |
| --- | --- | --- |
| Left | 224px (`--rail`) | MASON LIN in row 1, Work in row 2, Notes in row 3 |
| Middle and right | equal, 40px between them | picture, then words |

- **The one line** is 1px, `--hairline`, vertical, on the right edge of the left column. It runs the full height of the page.
- **Left column heading:** name on the left, 9px dot 32px short of the line. Hollow (1.5px ring) when you're elsewhere, filled when you're in that section. Filters are listed underneath and are only highlighted, **never dotted** (set by Mason).
- **Landing block:** the statement is one block in row 2 (set by Mason), with one line at the top, middle and bottom. The lines break in the same places at every width. Links sits in row 3 of the left column. A chevron sits at the bottom center of the page.
- **Tile:** exactly one row high. Picture in the middle column; title with an arrow at the far right, facts and description in the right column. The whole tile is one link. The words start 5px above the picture's top edge, so the title lines up with the docked heading beside it.
- A section is never shorter than three rows, even when a filter leaves one tile (default).
- Safari's own bar stays translucent, so the tiles show through it as they scroll (set by Mason).

### Article page on desktop (sketched by Mason)

- The left column stays. The rest becomes a wide column plus a **Back column as wide as the left one (224px)**.
- Picture in row 1, title from row 2, level with Work. Then facts, text, a second picture of the same height, and more text. A drawing can be two rows high (set by Mason).
- **← Back** sits at the top right, level with MASON LIN, and stays there while you scroll.
- The dot of the section you came from stays filled.

---

## 6. Phone layout (900px and below)

Two columns by four rows. Each row is a quarter of the screen.

- **Top bar:** row 1, always visible. Section name at top left, **Menu** at top right, filters on a second line. **The one line** runs full width under it.
- **The bar, and everything above it, is solid** (set by Mason). The rule: if the top bar covers the full width and the content scrolls into it, nothing shows through the bar or above it, behind Safari's own bar included. That is every view in this layout: landing block, tiles, articles and menu.
- The active filter has a 7px dot in the section's color, 7px behind the word. The section name in the bar has no dot.
- On the landing block the bar shows MASON LIN, and LinkedIn, GitHub and Email take the filters' place.
- **Statement:** one block, as on desktop, filling the space under the bar (set by Mason). Its lines are evenly spaced, and the chevron keeps a clear space above it, about a third of a row (set by Mason). Upright, the words make six lines, and held sideways, three. If the words change, count the lines again and set `--lines` in `page.css`.
- **Tile:** picture takes two rows, words take one.

### Phone menu (revised by Mason, comment by comment)

- Opens over the page from the top edge. Menu becomes a cross in the same place.
- MASON LIN, Work and Notes each take a full row, at the **same size as the header names** (28px).
- The dot sits **right behind the name** (12px), not in a column.
- **A line above each row**, matching the line under the bar. This is the one exception to the one-line rule. The first line lands exactly where the bar's line is, so it doesn't move when the menu opens.
- **No arrows.** The whole row is the button.

### Article page on phones (revised by Mason)

- The bar shows the **article's title** at top left, in the place and type of the section name. **← Back** is at top right, in the place and type of Menu. There is no Menu on an article page.
- The title isn't repeated under the picture (default).
- Picture, facts, text, second picture, more text.

---

## 7. Behavior

| Behavior | What happens |
| --- | --- |
| **Docking** | Desktop: MASON LIN starts docked in row 1; Work and Notes rise into rows 2 and 3 and stay. Phone: the next section's name pushes the last one out of the bar. |
| **Clicking into place** | `scroll-snap-type` on the page. Every tile and the landing block are snap points. With a mouse or trackpad it locks when a scroll ends near one (`proximity`). Turned off on article pages. |
| **Clicking into place, by touch** | The same swipe that moves to the next tile also moves to the next section, although that is a row further away (set by Mason). So on a touch screen held upright, every swipe ends on a stop (`mandatory`). Touch only (set by Mason). Not sideways, where a tile can be taller than the screen (default). The setting is `--snap` in `tokens.css`. |
| **Telling Work and Notes apart, desktop** | When both are in the window, the tiles of the section you're not in turn pale (28%), and swap as you cross over (set by Mason). It follows the filled dot. Tiles are never pale during the landing block, so they don't fade in as an entrance. |
| **Sliding to a section** | A heading, the chevron or a menu row slides the page there. Scrolling, touching or pressing a scroll key stops the slide at once. After a touch, the page glides to the nearest stop once it's let go. |
| **Filtering** | The list fades out, changes and fades back at the top of the section. Choosing a filter in another section slides there. |
| **Opening an article, desktop** | The left column holds still. Everything beside it slides left and the article slides in from the right. |
| **Opening an article, phone** | The whole screen slides, top bar included. The line under the bar appears still. |
| **Back** | The same movement reversed, returning to the same place in the list. The browser's Back button and Escape do the same. |
| **Leaving an article another way** | Choosing a section or filter in the left column closes the article and goes there. |
| **Links** | LinkedIn and GitHub open in a new tab (set by Mason); Email opens the mail app. On desktop, fades out over the first 30% of a window of scrolling. |

### Timing

| Movement | Time | Curve |
| --- | --- | --- |
| Slide to a section | 520ms + 0.22ms per pixel, 1100ms at most | cubic ease in and out |
| Article slides in or out | 620ms | `--ease` |
| Phone menu opens | 450ms | `--ease` |
| Dot fills; tiles turn pale; arrow moves 5px on hover | 350ms | `--ease` |
| Phone filter dot appears | 250ms | browser default |
| List fades when filtering | 200ms out, 200ms in | linear |

**When the section dot changes:** on desktop, when a section's first picture passes the middle of the window. On phones, when the next name is more than half docked.

---

## 8. Accessibility

- Every heading, filter, tile and Back is a real link or button. The section you're in has `aria-current`; the active filter has `aria-pressed`.
- **The focus outline shows only for keyboard use** (chosen by Mason). The page adds a `keys` class after Tab, Enter or Escape and removes it on any pointer press. Don't go back to plain `:focus-visible`: Safari showed the outline after a mouse click.
- Opening an article moves focus to its title. Back returns focus to the tile you came from.
- The page behind the open phone menu is `inert`. Escape closes the menu.
- With Reduce Motion on, every slide and fade becomes a jump.
- Anything you press on a phone is at least 44px high.

---

## 9. Safari fixes to keep

Each of these looks removable. Each fixes something Mason saw in Safari, or a fault found while testing. They pass in Chrome's engine, which can't show Safari's own behavior, so after changing any of them, check in Safari on a Mac and an iPhone.

| Code | What it prevents |
| --- | --- |
| `margin-bottom` on `.head` and `.back` (desktop, windows at least 560px tall) | Docked headings jittering when you pull past the end of the page. It ends each docked zone exactly where the page ends, so headings and tiles stretch together. |
| Matching `margin-bottom` on `#notes .head` and negative `margin-top` on `#notes .rows` (phone) | The same jitter in the phone bar. The two margins cancel, so nothing else moves. |
| `.keys` class with `:where(.keys) :focus-visible` | A black box around the tile after clicking Back. |
| `grid-column: 2/3` on the article, not `2` | The article being 48px too wide while it slides, then snapping narrower. |
| `.bar` and `.edge` as real elements with their own background, not a `::before` (phone) | The page showing above the top bar. Safari 26 colors the area above the page from the fixed or sticky element at the middle of the top edge, and it skips `::before`. The docked headings have no background, so `.edge`, a 12px strip, lies over them. Don't show either on desktop, or Safari's bar turns solid there. |
| `overflow-x: clip` on the article (phone) | The waiting article widening the screen and throwing the bar out of step. |

If the pull-past-the-end jitter ever returns, the fallback is `overscroll-behavior-y: none`, which turns the bounce off.

---

## 10. Pictures

- Black and white, fine grain, light from the upper left. One subject on a plain ground. No device frames, logos or captions. Color would compete with the dots (default).
- Each entry has a folder with its pictures:

| File | Size | Used for |
| --- | --- | --- |
| `tile.jpg` | 1120 × 840 | Tiles everywhere, and the top of the article on phones |
| `wide.jpg` | 1504 × 640 | Top of the article on desktop, and link previews |
| Any other name | 1504 × 841 | Pictures in the text, all sizes. The prototype had one per article; the site allows any number |

- Pictures are cropped to fit. Tiles are about 2:1 on desktop and nearly square on phones. The wide picture shows at about 3:1, so keep the subject in the middle band. An entry can set a focal point (`focus`) for its tile.
- **Glyphs:** four strokes, 1.25px, in ink: arrow right (open), arrow left (back), chevron down (next), cross (close). There is no icon set.
- **Favicon:** the red dot, hollow, as it looks beside a section you're not in (set by Mason). Not solid: on a light background, a solid red circle looks like the Japanese flag, and Safari adds a light background to dark icons in dark mode. In tabs it is transparent. The iPhone home screen icon has the paper color behind it, because iPhones turn transparent areas black. **Sharing picture** (`assets/social.png`): a screenshot of the landing block at 1200 × 630, taken at double size. Take a new one if the statement changes (default).

### Drawings and screens

For articles that explain something a photo can't (set by Mason, in [Chunked spatial navigation](https://github.com/linmason/linmason.github.io/blob/main/content/_work/spatial-navigation.md) on the main site). [README.md](README.md) has the sizes and how to add one.

- **Shown whole**, never cropped, on a plain gray ground (`#D5D2CA`). Everything is black, white and gray. In screens of the site, the section dots keep their color.
- **Two versions.** Phones get the same parts rearranged, so nothing gets too small to read.
- **Keep everything at its natural shape.** Things shown side by side have the same size and line up. Don't stretch or enlarge a drawing to fill the frame. Empty ground is fine (set by Mason).
- **Other people's products are drawn, not copied:** a few flat blocks that show the one idea, with no screenshots or logos (set by Mason). Page `#F7F6F3`, pictures `#D5D2CA`, text lines `#A6A39C`, anything behind `#8F8C85`. What matters most is ink, `#14130F`.
- **Flat:** no shadows, gradients, round corners or device frames. Arrows and outlines are ink, about 2px. An outline marks the one thing to compare.
- **Labels**, only where needed: Urbanist 500, about 14px on desktop and never under 11px on phones. Ink for what it is, graphite for whose it is, as in "The sheet Polestar".
- **Screens** are real captures of the site, at 1440 × 860 and 402 × 717, showing the placeholder projects. If a filter name or the layout changes, make them again with the scripts in `drawings/` ([README.md](README.md) says how).
- **A window and a phone together:** the phone stands in front, at the lower right, with a gap of ground around it so the two don't merge (set by Mason). The ground is darker there, `#8F8C85`. In `wide.jpg` both run off the bottom edge. In `tile.jpg` both are small and whole, in the same arrangement.

---

## 11. Content

Everything written is in `content/`, apart from the layout. [README.md](README.md) explains the files and fields, and how to add a page.

### What isn't real yet

- **Every project and note is a placeholder**: titles, facts, descriptions, dates and articles (chosen by Mason, because the repository is public). The filters are from the prototype.
- **All the pictures are stand-ins made by Claude.**
- LinkedIn points to that site's home page, and Email is `hello@example.com`. Both are in `content/home.yml`.
- The statement is provisional.

Stand-in claims never go into the repository, because its history is public too.

### Writing

- Titles: the name, then what it is. A short name that says enough can stand alone, such as "Chunked spatial navigation".
- Descriptions: what it is, then your part in it.
- Filters: one or two words, four at most, so they fit one line on a phone.
- The words are Mason's. Fix typos and join sentences, and tell him about any reason or link you added, so he can check that it's what he thinks.

### Articles

This is for projects, under Work. Notes have their own part below.

Mason shaped the first project article, [Chunked spatial navigation](https://github.com/linmason/linmason.github.io/blob/main/content/_work/spatial-navigation.md) on the main site, edit by edit. It is the pattern for the next ones. Leave out a part if the project has nothing for it. Everything here is set by Mason unless it says default.

**What it argues**

- **One goal.** Everything in the article supports it. Something that serves a second goal comes out, and can become its own article.
- **Every detail leads to the goal.** Say what it is, then what it makes possible for the person using it. A list of features isn't enough.
- **Say a thing once.** If two paragraphs explain the same thing, keep the better one.

**The order**

1. **The goal:** why it matters, and what it lets people do.
2. **The thesis,** right after it, in the same section: "To achieve this, …". One short paragraph that names the few ideas that answer the goal. It reads as part of the story, not as a list.
3. **Existing patterns:** the work it learns from, and why each one helps with this goal. Only what they do, not how it was used here.
4. **One section for each idea,** in the order and the words of the thesis.
5. **Other sizes or devices** last.

**How it reads**

- **For** HCI practitioners, engineers, managers and designers. A few HCI terms, such as scaffold, chunk, mental model or spatial map, are welcome where the sentence around them explains them.
- **Section titles say what the section is about,** in the thesis's words, often with its purpose: "Chunked scrolling, to build the spatial map". Not "Goal" or "Existing work". About 45 characters at most, to fit one line on a phone (default).
- **Inside a section,** a detail opens with a few bold words, as in "**One scroll.** Everyone already knows…". Smaller headings would look the same as section titles (default).
- **Text first, then its picture.** All the text about a picture goes above it.
- It talks about "the site" or the project, and "readers", "people" or "you". Not "we" or "I" (default).
- Say what the design is meant to do, "to help people…", unless Mason has evidence that it does (default).
- The first one has about 850 words and 7 pictures (default).
- The small facts are what it is and when, such as "Design showcase" and "December 2026" (default).

If it comes from a slide deck, turn the slides into paragraphs, and take old screens again. Decks can show names and claims that aren't public.

### Notes

The main site has two kinds (set by Mason). The filters here, Photography, Writing and Interactive, are from the prototype.

- **Postcard:** a journal-like article, with images and reflection.
- **Fieldnote:** reflection and thoughts on different ideas and experiences.

How to write them (default, until Mason has shaped the first ones):

- They are personal, so "I" is right, and they don't need a goal, a thesis or sections. Keep the order and the voice of what Mason wrote.
- The reflection is his. Fix typos, but don't add feelings, lessons or conclusions.
- In a Postcard, the images carry as much as the words. Put each one beside the moment it belongs to, with the text about it first.
- A Fieldnote is mostly words. It still needs a picture for its tile and the top of the page, so ask for one.
- Before publishing, ask about people who can be recognized in a photo, and about places he'd rather not name.

---

## 12. The code

Plain files and no client-side framework. GitHub Pages runs Jekyll, which puts the content into the layout and writes ordinary HTML pages.

| Place | Job |
| --- | --- |
| `content/` | What the site says: `home.yml`, and one text file per project or note |
| `_layouts/site.html`, `_includes/` | The HTML. There is one layout: an article's address is the same page, opened at that article |
| `assets/css/` | `tokens.css` (section 3), `page.css` (sections 5 and 6), `article.css` (article pages) |
| `assets/js/site.js` | Movement and memory (section 7) |
| `404.html` | The landing block with other words. No script |
| `tests/check.js` | Section 14, as a script |
| `drawings/` | Makes the drawings in section 10. Not part of the site |

| Part of the script | Job |
| --- | --- |
| `rest(id)`, `slide(to)` | Where a section rests, and the eased slide there |
| `hold`, `letGo` | Keep the page still under a finger that catches it mid-slide, then glide to the nearest stop |
| `read()`, `light(id)` | Works out the current section and fills its dot |
| `load`, `warm` | Fetches an article from its own page as soon as its tile is reached for |
| `visit`, `open`, `close`, `turn`, `sideways` | The article slide in both directions |
| `filter`, `menu`, `go`, `back` | Filters, phone menu, section links, Back |

State lives in classes on `<html>`: `turning` (an article is sliding), `reading` (an article is open), `open` (phone menu), `keys` (keyboard in use).

Without the script, everything can still be read: tiles and Back are ordinary links.

---

## 13. Hosting

| Decision | Status |
| --- | --- |
| A real page per article, such as `/work/name/`, with the slide kept when it's opened from the list | Decided by Mason |
| Jekyll, run by GitHub Pages itself, so there is no build step to maintain | Decided by Mason |
| The repository is `portfolio-template`, so the address is `linmason.github.io/portfolio-template/`. The main site moved to the repository `linmason.github.io` | Decided by Mason |
| A custom domain | Open. The address is set in one place, `_config.yml` |

- On GitHub Free, Pages needs a public repository. ([docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages))
- The published site can be up to 1 GB. ([docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits))
- The fonts are the official Google Fonts files. All three are under the SIL Open Font License, and each license sits beside its font in `assets/fonts/`.
- Don't add a `.nojekyll` file. It would turn the builder off.

Before showing the site to anyone:

- [ ] Put in the real LinkedIn and email links
- [ ] Replace the placeholder projects and notes, or hide them with `published: false`

---

## 14. Acceptance checks

Measured from the prototype in Chrome's engine, with no visible scrollbar. The site should match within 1px.

`node tests/check.js` runs both tables, and the behavior list down to Reduce Motion, against a running copy of the site. The last two have to be done by hand.

| Check | 1440 × 860 | 1920 × 1080 | 1024 × 700 |
| --- | --- | --- | --- |
| The line, from the left | 292 | 532 | 256 |
| Tile picture | 492 × 245 | 492 × 319 | 336 × 192 |
| Tile picture, left edge | 348 | 588 | 292 |
| Row height, with gap | 277.3 | 350.7 | 224 |
| Docked heading tops (MASON LIN, Work, Notes) | 25, 302, 580 | 25, 376, 726 | 25, 249, 473 |
| Article picture | 744 × 245 | 744 × 319 | 568 × 192 |
| Back, right edge | 1372 | 1612 | 992 |
| Statement size | 48.6px | 48.6px | 33.3px |

| Check | 390 × 760 | 360 × 640 |
| --- | --- | --- |
| Bar height | 190 | 160 |
| Bar name, center from top | 64.6 | 54.4 |
| Menu and Back text, right edge | 366 | 336 |
| Tile picture | 342 × 358 | 312 × 298 |
| Menu row height | 190 | 160 |

**Behavior to test** (ticked: passed when the site was built, 28 December 2026)

- [x] Scroll stops on tiles, and headings never drift from their rows
- [x] Picture width stays constant through the whole article slide, both ways
- [x] On phones, the bar and content move together during the slide
- [x] Back, the browser's Back, Forward and Escape all behave, and return to the same place
- [x] Opening an article address directly works, and so does Back from there
- [x] Filtering, then opening and closing an article, keeps the filter
- [x] No outline after mouse or touch; a clear outline after Tab, Enter or Escape
- [x] Reduce Motion turns every slide into a jump
- [ ] In Safari: pull past the end on desktop and phone, in the list and in an article, with no jitter
- [ ] On a real iPhone: the title, Menu and line stay level while pulling past the end (not yet tested)

---

## 15. Known gaps

| Gap | Status |
| --- | --- |
| With a mouse or trackpad, a short scroll can stop between the landing block and Work | Open. Mason was told and hasn't chosen. Solved for touch |
| The keyboard outline runs over the top of the next tile, because each tile includes the 32px gap below it | Mason chose to leave it |
| Desktop windows shorter than 560px can still jitter when pulled past the end | Accepted, so the last Notes filters stay reachable |
| On phones 375px wide or less, tiles with long text run past three rows, so swiping back up can stop at the tile's end instead of its start | Harmless so far, and it keeps the last line readable. Check with real text |
| The solid area above the bar can only be confirmed in Safari itself | Mason to check the list and an article, on a Mac and on iPhone 16 Pro |
| Never tested on a real Android phone | To do |

## 16. Open questions for Mason

1. With a mouse or trackpad, should the landing block lock into place as firmly as it does by touch?
2. Should the phone bar keep a full quarter of the screen?
3. Where does the HCI research go? Suggestion: a Research filter under Work, so no new section is needed.
4. Which project becomes the first real article?
5. Do the pictures stay black and white once they show real work?

---

## 17. Tried and dropped

Don't bring these back.

| Dropped | Now |
| --- | --- |
| Fraunces and Inter | Newsreader and Urbanist |
| MASON in monospaced capitals | MASON LIN in Urbanist, matching Work and Notes |
| A lighter amber for Notes | `#BF7A12` |
| Phone menu dots lined up in a column | Dot right behind each name |
| Phone menu arrows, first right, then down | No arrows |
| Larger names in the phone menu (34px) | Same size as the header names (28px) |
| Back at top left with Menu beside it on phone articles | Article title at top left, Back at top right |
| The section name in the bar on phone articles | The article's title |
| The first mockup's top bar, tabs, boxed tags, pill buttons and extra lines | One line, and a left column |
