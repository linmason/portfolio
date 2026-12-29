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
   | `wide.jpg` | 1504 × 640 | The top of the article on desktop, and link previews. Keep the subject in the middle band |
   | Any other name | 1504 × 841 | Pictures in the text, as many as you like, each on its own line |

   Black and white, JPG at about 80% quality. **Remove the photo's metadata when exporting**, because phone photos carry the place they were taken, and this repository is public.

3. **Check** it, as below, then push.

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

## Publish

GitHub Pages publishes `main`. It's switched on once, in the repository's **Settings → Pages**: source **Deploy from a branch**, branch **main**, folder **/ (root)**. After that, every push to `main` is live within a few minutes. To undo a change, revert its commit.
