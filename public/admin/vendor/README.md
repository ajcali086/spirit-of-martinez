# Vendored: Sveltia CMS 0.227.2

`sveltia-cms-0.227.2.js` is `dist/sveltia-cms.js` from the npm package `@sveltia/cms@0.227.2`, unmodified
(MIT, see `sveltia-cms.LICENSE.txt`), with `chunks/react-dom.js`, the file it loads from beside itself (without it, Sveltia falls back to unpkg). It is served from this site so the curator's page does not depend on
unpkg or run a script this repository does not hold.

To upgrade: `npm pack @sveltia/cms@<version>`, copy `dist/sveltia-cms.js` here under the new version name,
point `public/admin/index.html` at it, check `/admin` loads and that an entry saves, then delete the old file.

Sveltia fetches a few optional pieces from unpkg only when a feature is used (the map widget, image format encoders). Editing, sign-in and saving need none of them.
