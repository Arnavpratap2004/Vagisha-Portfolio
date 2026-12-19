# Vagisha Pratap · Portfolio

A private, single-page portfolio built with React, TypeScript, Vite and CSS. The site uses the supplied copy, résumé, illustrative artwork, and locally hosted fonts. The review boards are for comparison only; they are not site content or build assets.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173/`. To build and preview the production output:

```sh
npm run build
npm run preview
```

Vite writes the static build to `dist/` and previews it on `http://127.0.0.1:4173/`. Both servers bind to loopback. The site has not been deployed and carries a `noindex` directive, which is not a substitute for access control on a public host.

## Viewing the portfolio

The header stays available as you move through the site. Use the links or the mobile menu to jump directly to a section. Desktop text and artwork use the PDF's broad 86% content width, with the artwork sized separately against the available height. Sections fit a typical browser window. Very short windows and expanded experience rows can still scroll naturally rather than clipping copy or shrinking text.

## Source and review

- `src/App.tsx` — page sections, exact reference copy and interactions
- `src/styles.css` and `src/graphics.tsx` — responsive layout, paper details, SVG symbols and art
- `public/assets/` — WebP copies of the supplied illustrations, fonts and font licences
- `public/Vagisha-Pratap-Resume.pdf` — supplied résumé used by both download links
- `verification/desktop-window.jpg` and `verification/mobile-window.jpg` — full-window previews at 1366 × 768 and 390 × 844
- `verification/desktop-full.jpg` and `verification/mobile-full.jpg` — full-page production captures
- `verification/REPORT.md` — browser checks and comparison notes

## Repeat the browser checks

With the production preview running, use a separate terminal:

```sh
npx playwright install chromium
npm run verify
```

The script checks stylesheet and font loading, viewport widths and single-window fit, then writes fresh captures. To check the live development server instead of the production preview, run `npm run verify -- http://127.0.0.1:5173/`. To test a non-root base and the corresponding PDF URL, run:

```sh
npm run build -- --base=/portfolio/ --outDir=dist-portfolio
npm run preview -- --base=/portfolio/ --outDir=dist-portfolio
npm run verify -- http://127.0.0.1:4173/portfolio/
```

In Git Bash on Windows, prefix the two commands that contain `--base=/portfolio/` with `MSYS2_ARG_CONV_EXCL='*'` if the shell rewrites the base path. Set `PORTFOLIO_BROWSER_CHANNEL=chrome` to use an installed Chrome instead of Playwright’s Chromium.
