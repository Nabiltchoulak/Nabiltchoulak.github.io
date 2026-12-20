# Nabil Tchoulak — personal website

Minimal personal site in English, French and Arabic, served by GitHub Pages.

- `/` English, `/fr/` French, `/ar/` Arabic (right to left)
- All text lives in `src/content.js`; styling in `style.css`
- After editing the content, rebuild the pages and commit them:

```
node build.js
```

## Selected work: videos, images and links

Each entry in `projects` in `src/content.js` can have:

- `video`: one video, or a list of them, each either
  - a video file in the `vid/` folder, such as `vid/nexsys-dubai.mp4`, which plays right in the page (and in the preview). Prepare it with `scripts/add-video.sh path/to/clip.mov nexsys-dubai`: this makes a web-sized MP4 and a poster picture, and removes location and other metadata. Keep each file well under 100 MB (GitHub's limit); a minute of video is usually 5–15 MB.
  - a YouTube or Vimeo link, or a LinkedIn embed link (on the LinkedIn post, choose "Embed this post" and copy the `https://www.linkedin.com/embed/feed/update/urn:li:...` address). On the website it shows a poster that turns into the player when clicked; the preview can only link to it.
- `vcap`: optional captions for the videos, a list in each language.
- `link`: the official announcement, shown as a "Read the announcement" link.
- `image`: a file in the `img/` folder, such as `img/nexsys.jpg`. Use only images you have the right to publish, and remove location data from phone photos.
- a title (`t`), text (`x`), dated `steps` and, with an image, a short description of it (`alt`) and a caption (`cap`) in each language.

The same kind of video can go under "What I do" through `video` at the top of `src/content.js`.

## Preview

`node build.js --preview /path/to/preview.html --draft` also writes one file holding all three languages (switched with `#en`, `#fr`, `#ar`), for checking changes before they go live.

## Custom domain

When the domain is ready, set `SITE` in `build.js`, add a `CNAME` file with the domain, rebuild and push.
