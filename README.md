# Mason Lin portfolio

The site at <https://linmason.github.io/portfolio-template/>. Plain files, no installed packages: push to `main`, and GitHub Pages builds the pages.

| To change | Edit |
| --- | --- |
| A project or a note | `content/_work/` or `content/_notes/`: one text file each, with its pictures in a folder of the same name |
| The statement, links, filters, site title | `content/home.yml` |
| Colors, fonts, spacing, grid | `assets/css/tokens.css` |
| Styles | `assets/css/page.css` (front page), `assets/css/article.css` (articles) |
| The HTML | `_layouts/site.html`, and its parts in `_includes/` |
| Movement and filtering | `assets/js/site.js` |
| The drawings in an article | `drawings/`, as below. Not part of the site |
| The site's address | `_config.yml` |

[DESIGN.md](DESIGN.md) says why things look and move the way they do. The [first commit](https://github.com/linmason/portfolio-template/tree/c794bf642862e070a445e45fef760159975978ff) is the one-file prototype it all came from.

## Add a page

Adding a page touches `content/` only. To ask an AI, attach the pictures and the text, and say something like:

> Add a project called "Name — what it is" to Work, under Product. Pictures and text attached. The facts are X, Y and Z.

What it involves:

1. **Text.** Copy an existing file in `content/_work/` or `content/_notes/`. The file name becomes the address: `my-project.md` is `/work/my-project/`. Use lowercase words and hyphens, and don't rename it once it's shared.

   ```markdown
   ---
   title: "Name — what it is"
   kind: Product
   order: 1
   facts: [TypeScript, React]
   description: "What it is. Then my part in it."
   alt: "What the main picture shows"
   ---

   The article, one blank line between paragraphs.

   ![What this picture shows](my-project/second.jpg)

   More text.
   ```

   | Field | Meaning |
   | --- | --- |
   | `title` | The name, then what it is. Up to three lines in the phone bar |
   | `kind` | One of the filters for that section in `content/home.yml` |
   | `order` | Work only. Lower numbers come first |
   | `date` | Notes only, as `2026-07-12`. The newest comes first |
   | `facts` | Up to three small facts. Notes show their kind and date before these |
   | `description` | The text on the tile, two sentences at most |
   | `alt` | A description of the main picture, for people who can't see it |
   | `focus` | Optional. The part of the tile picture to keep when it's cropped, such as `45% 22%` |
   | `published` | Optional. `false` keeps the page off the site. The file can still be read on GitHub |

2. **Pictures.** Put them in a folder with the same name as the text file, such as `content/_work/my-project/`.

   | File | Size | Used for |
   | --- | --- | --- |
   | `tile.jpg` | 1120 × 840 | The tile, and the top of the article on phones |
   | `wide.jpg` | 1504 × 640 | The top of the article on desktop, and link previews |
   | Any other name | 1504 × 841 | Pictures in the text, as many as you like, each on its own line |

   These are cropped to fit each screen. To be safe everywhere, keep the subject inside the middle 800 × 560 of `tile.jpg`, the middle 490 of the height of `wide.jpg`, and the middle 800 × 490 of the others.

   **Drawings and screens** would lose their meaning if they were cropped, so they can be shown whole. Add `"row"` or `"tall"` after the file name, and make a second version for phones, with the same name and `-phone` at the end:

   ```markdown
   ![What the drawing shows](my-project/map.jpg "tall")
   ```

   | File | Size | Used for |
   | --- | --- | --- |
   | `map.jpg`, with `"row"` | 1488 × 490 | Desktop, one row high |
   | `map.jpg`, with `"tall"` | 1488 × 1044 | Desktop, two rows high |
   | `map-phone.jpg` | 1026 × 1074 | Phones, for both |

   Black and white, JPG at about 80% quality. **Remove the photo's metadata when exporting**, because phone photos carry the place they were taken, and this repository is public.

3. **Check** it, as below, and look at the tile and the article at desktop and phone size. Then publish it, as below.

Links to other pages on the site are written from the start: `[a note](/notes/my-note/)`.

## Preview and check

With Ruby installed, this runs the same builder GitHub uses:

```bash
bundle install
```

```bash
bundle exec jekyll serve
```

Then open <http://localhost:4000/portfolio-template/>. While it runs, and with Node and Playwright installed, this compares the site with the measurements in DESIGN.md and looks for missing pictures, unknown filters and text that doesn't fit:

```bash
node tests/check.js
```

## Drawings

Scripts can make the drawings for an article. `drawings/example.js` makes the ones in "Chunked spatial navigation" on <https://linmason.github.io/>, with screens of this site. Start the site as above. This takes the screens:

```bash
node drawings/capture.js
```

This draws the example into `drawings/pictures/`. Add names, such as `tile map-phone`, to draw only those:

```bash
node drawings/example.js
```

For an article, copy `example.js`, and change the folder near its end to the folder of the article's pictures. What it draws with is in `kit.js`, and the last part of the file says what goes where in each picture. If a filter name or the layout changes, make the drawings that show it again. A drawing made any other way is fine too.

## Publish

GitHub Pages publishes `main`. It's switched on once, in the repository's **Settings → Pages**: source **Deploy from a branch**, branch **main**, folder **/ (root)**. After that, every push to `main` is live within a few minutes, so work on a branch until a change is ready. Once it's live, run the same checks on the real site:

```bash
node tests/check.js https://linmason.github.io/portfolio-template/
```

To undo a change, revert its commit.
