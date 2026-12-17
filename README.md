# MAGIC Lab website

Public website for MAGIC Lab at NUS School of Computing: https://magiclab-nus.github.io/.

This is a static site. GitHub Pages serves the repository root from `main`; no build system, JavaScript framework, or package installation is required for deployment.

## Local preview

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/.

## Updating content

- `index.html`: research areas, news, people, robots, recruitment, and lab photos.
- `styles.css`: responsive layout and visual styling.
- `script.js`: navigation, theme switching, publication filtering, accessible video controls, and the photo carousel.
- `theme.js`: restores a saved theme before rendering. The default theme is light; readers can switch to dark from the header.
- `data/publications.json`: publication titles, complete author lists, venues, awards, resource links, and featured selections.

After editing publication data, regenerate the publication HTML:

```sh
python3 scripts/build_publications.py
```

Commit both the JSON and the generated `index.html`. Publication content is present in the HTML for search engines and readers without JavaScript. Search and year filtering enhance that static list. Set `selected` on an entry to feature it, and optionally provide an `image` path. Set the top-level `updated` field to the verification date; the generator also refreshes the displayed count and month.

## Sources and assets

The December 9, 2026 refresh uses the publication metadata at https://jiafei1224.github.io/#research. Four earlier publications from the existing lab site are retained with arXiv links. Each JSON entry records its source. The IEEE TETCI survey's 2022 date was checked against https://ieeexplore.ieee.org/document/9687596.

Featured publication previews in `assets/publications/` are stills from the research videos on Jiafei Duan's website. `assets/media/force2act-demo.mp4` is a short, silent excerpt of the Force2Act demo from that site. It loads when visible, pauses offscreen, and does not automatically play when reduced motion or data saving is requested. The original robot images and lab photos are retained.

The visual direction takes inspiration from https://allenai.org/: warm cream and deep teal, blue buttons and accents, a floating navigation bar, an atmospheric hero, and overlapping research features. The centered MAGIC Lab logo and NUS header logo are preserved. All content and research imagery remain MAGIC Lab’s. The NUS Computing logos come from the official School of Computing website (https://www.comp.nus.edu.sg/). Typography uses Manrope through Google Fonts, with local system fallbacks. The hero atmosphere is rendered in CSS, with no external artwork or animation dependency.

## Before publishing

```sh
python3 scripts/build_publications.py
node --check script.js
node --check theme.js
git diff --check
```

Preview desktop and mobile layouts; check publication search, year filters, the mobile navigation, and the photo carousel. Push to `main` to deploy through GitHub Pages.
