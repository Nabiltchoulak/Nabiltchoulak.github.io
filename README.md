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

- `video`: a YouTube or Vimeo link, or a LinkedIn embed link (on the LinkedIn post, choose "Embed this post" and copy the `https://www.linkedin.com/embed/feed/update/urn:li:...` address). Any other link is shown as a "Watch the video" link.
- `link`: the official announcement, shown as a "Read the announcement" link.
- `image`: a file in the `img/` folder, such as `img/nexsys.jpg`. Use only images you have the right to publish.
- a title (`t`), text (`x`) and, with an image, a short description of it (`alt`) in each language.

## Preview

`node build.js --preview /path/to/preview.html --draft` also writes one file holding all three languages (switched with `#en`, `#fr`, `#ar`), for checking changes before they go live.

## Custom domain

When the domain is ready, set `SITE` in `build.js`, add a `CNAME` file with the domain, rebuild and push.
