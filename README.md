# Nabil Tchoulak — personal website

Minimal personal site in English, French and Arabic, served by GitHub Pages.

- `/` English, `/fr/` French, `/ar/` Arabic (right to left)
- All text lives in `src/content.js`; styling in `style.css`
- After editing the content, rebuild the pages and commit them:

```
node build.js
```

To add a project video, add an entry to `projects` in `src/content.js` with a YouTube or Vimeo link and a title and short text in each language. The section appears once it has entries.

When the custom domain is ready, set `SITE` in `build.js`, add a `CNAME` file with the domain, rebuild and push.
