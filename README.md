# janeli.site — desk homepage

## 1. Put the images in `assets/`

In Figma, every desk object already has a PNG export setting and a web-friendly layer name.

1. Open the `portfolio2025` file.
2. Press **Shift + Cmd + E** (File → Export frames and layers…).
3. Make sure these 13 are ticked, then export them into this folder's `assets/`:

| File | What it is |
|---|---|
| research.png | laptop |
| contact.png | parcels + envelope (one photo) |
| cv.png | clipboard |
| news.png | coffee |
| badge-linkedin.png, badge-scholar.png, badge-email.png | the three badges |
| community.png | horseshoe |
| illustration.png | sketchbook |
| about.png | photo strip |
| pencil.png | pencil + eraser |
| teaching.png | apples |
| background.jpg | the yellow paper (the rectangle called "background" to the right of the home frame; delete it after exporting) |

Until an image is there, the page shows a dashed box with its file name.

**If you move or resize an object in Figma**, its numbers in `OBJECTS` at the top of `script.js` need updating (x, y, w, h of the exported PNG in the 2470 × 2112 frame).

## 2. Preview

Open this folder in VS Code → right-click `index.html` → **Open with Live Server**.

Use Live Server rather than double-clicking the file: the hover check reads each PNG's shape, and browsers block that for `file://` pages.

## 3. Things to fill in

- `script.js` → `CONFIG`: your Google Scholar and LinkedIn URLs.
- `index.html`: About / Research / News text.
- `publications.html`, `cv.html`, `illustration.html`, `teaching.html`: content.

## How it works

- Each object is its own transparent PNG, placed at its Figma position as a % of the frame, so the desk scales with the window.
- Hover: the script checks which PNG is actually under the mouse (by transparency), lifts that object a little, and shows the label next to the cursor.
- The parcels/envelope photo is split in two: top-right = Contact (opens a small card), the rest = Publications.
- Click: About / Research / News scroll down the homepage; Publications, CV, Illustration, Teaching open their pages; the email badge copies your address.
- Phones get a row of text links under the desk instead of hover. Keyboard users can Tab to a hidden list of the same links.
