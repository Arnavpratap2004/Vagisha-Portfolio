# Browser verification

**Result:** TypeScript and Vite production builds passed. Browser checks ran in Chrome 159 on Windows against the production preview at `/portfolio/` and were rerun against the live development server at `http://127.0.0.1:5173/`. Nothing was deployed.

The live check reproduced an empty stylesheet response from Vite’s development CSS module. The stylesheet now loads directly from the HTML entry. The test checks that it contains CSS rules, the header is styled, and all six font faces load.

## One-window layout

The PDF shows a whole section on each page. The desktop layout now uses the PDF's 7% side margins, giving the page a 1,238px content area at 1440px. Artwork and vertical spacing are sized separately against the available browser height. The header stays visible and section links align the new section below it. The contact section fits together with the skyline and footer. No browser zoom or content clipping is used.

- Checked all nine original CSS widths from 320 to 1920px, with no horizontal overflow.
- Checked content gutters and confirmed that all seven sections fit one window in their default states at 360×640, 390×667, 390×844, 430×740, 768×844, 801×600, 1024×650, 1280×720, 1366×600, 1366×768, 1440×785, 1440×900, 1536×810, 1920×768, 1920×1080 and 2560×800 CSS pixels. The work section preserves its size when switching case studies.
- Kept native scroll as a fallback for very short screens such as 320×568, expanded career entries and browser zoom. Text and controls remain available instead of being squeezed or cropped.
- Captures: [desktop window](desktop-window.jpg), [mobile window](mobile-window.jpg), [desktop full page](desktop-full.jpg) and [mobile full page](mobile-full.jpg). Each viewport capture includes the visible navigation. Per-section captures are under `sections/`; measurements are in `layouts.json`.

## Regression checks

Verified keyboard and touch navigation, section anchors, Escape and focus restoration, the two work stories and swipes, independent experience disclosures, both résumé downloads, email copying and the manual fallback. Checked reduced motion and native vertical scrolling. No page errors, failed asset responses or third-party requests were observed. The supplied editorial copy is unchanged.
