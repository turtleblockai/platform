# Sleek shell (live 12-26-2026)

Every page is a plain static page in one shell: `public/assets/site.css`, `public/assets/site.js`, one Menu sheet.

- `snapshot.py <base>` reads each content page's rendered content into `snap/` (exact wording).
- `build.py` writes every page in the shared shell (indexable, canonical on https://turtleblockai.com).
- Guards: `npm run validate:sleek`, `validate:menu`, `validate:static-pages`, `validate:build-log-connections`.

The old SPA template and `build:static` (scripts/build-static-pages.mjs) are retired; `validate:static-pages` now guards the same promise (real static HTML per route, own title, description, canonical, Open Graph) in this shell.
