# Nabil Tchoulak — portfolio

GitHub Pages serves the English, French and Arabic pages at /, /fr/ and /ar/.
Edit src/content.js, src/art.js or style.css and run `node build.js`. Commit the
generated HTML with the source. No dependencies are required for the page build.

## Media

Set each value in `site.slots` in src/content.js. Blank values show a labelled
placeholder in all three languages. Update the corresponding descriptions in
each language's slots list to describe the actual media before publication.

| Key | Suggested asset |
| --- | --- |
| vehicle | Short clip of a driverless autonomous vehicle trial |
| solar | Vehicle inspecting solar panels, replacing the illustration |
| perception | Object tracking or simulation clip |
| field | Nabil working on vehicle integration |
| competition | Eurobot team or competition photo |

Use a repository path like `img/solar.jpg` or `vid/vehicle.mp4`, or a YouTube,
Vimeo or LinkedIn embed URL. For local clips, `scripts/add-video.sh input.mov vehicle`
prepares the video and poster. Only use approved media and remove location metadata.

## Local review

Run `python3 -m http.server 8000` from this folder and visit http://localhost:8000.
Check the language switcher, narrow screens, project disclosures and all seven engineering topics (click labels or use arrow keys).
For a portable draft use `node build.js --preview ../preview.html --draft`.
Images are embedded. Local videos still require the vid directory beside the preview.
External video links open in a new tab in preview mode.

## Social cards

After changing the portrait, name, field or role, run `node scripts/cards.js`
with the Node package sharp installed. Check the generated 1200 × 630 JPEGs
in img/ for text fit and Arabic rendering before committing.

## Planned updates

See the [portfolio checklist](TODO.md) for upcoming media, case studies and career updates.
