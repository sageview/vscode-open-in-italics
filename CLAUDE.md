# Open in Italics (VS Code extension) - agent notes

The plan, decisions and open questions live in the Italics app repo:
`C:\Users\dan\projects\useitalics-app\docs\superpowers\plans\2026-12-09-155-vscode-extension.md`.

## Commands

* `npm test`: compile (`tsc`) and run the unit tests (`node:test`, `src/test/`)
* `npm run compile`: compile only, to `out/`
* `npx vsce package`: build the `.vsix`
* Try it in VS Code: open this folder, press F5 (Extension Development Host)

## Rules

* npm, not pnpm (vsce has trouble with pnpm's layout). No runtime dependencies, no bundler.
* `@types/vscode` stays pinned to the `engines.vscode` minimum; vsce refuses a newer one.
* Launch Italics with `execFile`/`spawn`, never a shell: paths can contain spaces, quotes, `&`.
* Supported extensions must match the app's `is_md_file` (`MD_EXTS` in `src/core.ts` and the
  `when` clauses in `package.json`). Add one only after the app accepts it.
* `.github/workflows/publish.yml` is named in the Marketplace Trusted Publishing policy; don't
  rename it. Publishing (pushing a `v*` tag) is public: only with Dan's OK.
* The README is the Marketplace listing and ships to Open VSX too: plain how-to copy, no
  mentions of other editors or of Open VSX (Marketplace policy §3(b), see the plan).

## Listing assets

* `README.md` is the listing page. Its images live in `images/` and are served from GitHub
  (vsce rewrites the relative links to `raw/HEAD`), so push the images before tagging a release.
  Only `images/icon.png` ships inside the `.vsix`.
* Re-take the VS Code screenshots with `listing/capture.js` (steps at its top), then
  `python listing/annotate.py OUT` to draw the red ring and arrow on the title-button shot. The Italics
  light screenshot is the app repo's
  `docs/marketing/ms-store-assets_2026-11-24/01-clean-document.png`. The dark one, also the
  GIF's last frame (dark to match VS Code), is `listing/italics-dark-source.png`: the same file
  captured from the real app (dark, 100% zoom, Windows display scale 100% to match the light
  shot, 1586x993 window) on 2026-12-10, with Dan's other tabs painted out and its tab moved first.
* `images/demo.gif`: capture.js's `frame-1-editor.png` (1.5 s), `context-menu.png` (2.2 s), then
  `listing/italics-dark-source.png` (3 s), each resized to 1280x801 (LANCZOS), quantized to 256
  colors without dither, looping.
