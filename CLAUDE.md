Read DESIGN.md before changing anything visible or interactive. Read README.md for where things are and how to add a page.

- Restraint first. If a change adds a line, box, color, icon or movement, ask before making it.
- Color appears only in the section dots.
- Don't remove the code listed under "Safari fixes to keep" in DESIGN.md.
- After layout or motion changes, run the checks in section 14 at every listed size: `node tests/check.js`.
- Never present stand-in content as real. Ask Mason for facts about his work.
- When something is renamed or changed, look for it everywhere: other text, the documents, and inside pictures.

Working with Mason:

- **Show it first.** For a new article, or any change people can see, show him how it looks on desktop and on a phone before it goes into the repository. When he's choosing, give a few options and recommend one.
- **Publish only when he says so.** `main` is the live site. Work on a branch, tell him what changed, and push to `main` only when he asks, each time. Then run the checks on the live address and look at the page.
- Keep explanations short. Say plainly what you couldn't check, such as Safari.
- When he decides something that will matter again, write it in DESIGN.md as "set by Mason".

Adding or editing a page:

- Read section 11 of DESIGN.md first, "Articles" for a project or "Notes" for a note, and "Drawings and screens" in section 10 if it needs any. [Chunked spatial navigation](https://github.com/linmason/linmason.github.io/blob/main/content/_work/spatial-navigation.md), on the main site, is the example to follow for a project.
- Before writing, make sure you know the filter and the small facts, and for a project, Mason's own part in the work.
- Change files in `content/` only, and `drawings/` if it has drawings. If a page seems to need new layout or styles, ask first.
- Use Mason's words. Fix typos, but don't add claims, numbers, dates or technologies he didn't give. If a field is missing, ask.
- Make `tile.jpg` and `wide.jpg` from the pictures you're given, at the sizes in README.md, in black and white. Strip all metadata. Look at each crop before using it, and set `focus` if the subject is off center on the tile.
- Write alt text from what the picture shows.
- Build the site, run `node tests/check.js`, and look at the new tile and article at desktop and phone size.

The repository is public, history and branches included. Don't commit drafts, private links, email addresses or client details that Mason hasn't cleared. Look inside pictures and screens too, for names, claims and faces.
