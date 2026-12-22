# Taiwan Fossil Sea Urchin E-book Version Record

- Release ID: `ebook-web-2026.12.22-r1`
- GitHub repository: `lillianlee2003/dinoGame`, branch `main`, Pages root
- Baseline commit: `bf5479d837db63440e4816d3b344993a455953f2`
- Primary source: the local formal and test builds were byte-identical for `index.html`, `assets/app.js`, `assets/style.css`, `assets/pronunciation.js`, `data/book_data.js`, `data/book_data_en.js`, and `figures/fig_p100_backcover.jpg` before integration.

## Integrated changes

- Added per-page, single-start narration queues; page changes stop audio and clear speech synthesis queues. A page does not autoplay after a turn.
- Added bilingual figure-caption and diagram-label readouts for the introductory diagrams on pages 9–14. Original diagram images remain unchanged. The page-12 labels retain explicit wording for two specialist terms whose exact English equivalents are not confirmed.
- Replaced text-glyph side arrows with single-path SVG chevrons and removed the auto-turn control.
- Restored the missing back-cover art reference by restoring the missing image asset.
- Saved and restored the last viewed page with local storage.
- Kept the first Chinese “黃大一” recommendation link and added a visible gold keyboard/pointer focus outline.
- Bumped static-asset cache keys to `20261222-2`.
- Restored only absent media files from the verified local formal build: 613 audio files and 73 figure files. Existing root files were not overwritten; the source audio and images were not edited.
- The root-level `index.html` remains the site e-book entry. `古海膽圖冊.html` is unchanged and its local embedded preview was confirmed to resolve to `./index.html`.

## Verification performed

- `node --check assets/app.js`
- Complete data-reference audit: 398 unique referenced assets in Chinese data and 398 in English data; zero missing paths.
- Headless Edge browser regression: page restoration after reload; diagram label controls; English label text and English speech queue; page-specific narration; pause/resume; page-turn cancellation; flip-sound state; recommendation link; back-cover image and previous-page availability; no runtime exceptions.
- Main-site preview iframe opened the root e-book and loaded the e-book app.

A human listening check is still useful for the quality of the actual recorded narration on a personal device; the automated regression test uses mocked playback to avoid emitting sound.
