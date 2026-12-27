# Sleek rebuild (preview only, 12-26-2026)

Branch `hark/sleek-rebuild`. Never merge without Bryan's yes.

- `snapshot.py <base>` reads each content page's rendered content from the live site into `snap/` (exact live wording, after every runtime patch).
- `build.py` writes every page as a plain static page in one shell: `public/assets/site.css`, `public/assets/site.js`, one menu.
- Guard: `npm run validate:sleek`.

The old SPA template (`public/index.html` pages object) and `build:static` are retired on this branch, so `validate:static-pages` no longer applies here.
