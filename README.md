# Eclipse FreeBSD website

The website for [Eclipse FreeBSD](https://github.com/bjthompson805/eclipse-freebsd):
FreeBSD on the Apple M5, with Darwin compatibility and GPU acceleration.

Live at https://eclipse-freebsd.com/. It's a static site served by GitHub Pages
from the root of `main`. There's no build step: edit the files and push.

## Layout

| Path | Contents |
|---|---|
| `index.html` | Home: the scroll-driven eclipse, ending with the teaser video |
| `what-it-is/` | What it is, for newcomers: what it does, what works, what you need |
| `install/` | Install: a Download tab (the latest release, its files, the supported macOS versions), an Installation guide tab and an After installing tab (eclipse-shell, Darling, the Apple desktop, updates). Update the release name, link and SHA-256 for each release |
| `about/` | About the author and the project's history |
| `404.html` | Not-found page (GitHub Pages serves it for any missing path) |
| `assets/css/site.css` | Shared styles: colours, top bar, footer, content pages |
| `assets/css/home.css` | The home page's scenes |
| `assets/js/teaser.js` | Moves the eclipse with the scroll; the YouTube player |
| `assets/css/install.css`, `assets/js/install.js` | The Install page: its tabs, steps, diagrams and copy buttons. Without the script all the tabs show, one after the other |
| `assets/brand/` | Logo and wordmark (SVG, text converted to outlines) |
| `assets/icons/` | Favicon and touch icons |
| `assets/img/` | Posters and stills |
| `robots.txt`, `sitemap.xml` | For search engines |
| `.nojekyll` | Tells Pages to serve the files as they are, without running Jekyll |
| `CNAME` | The custom domain, written by GitHub; DNS is on Cloudflare, set to DNS only (not proxied) |

The teaser video is hosted on YouTube and embedded in the page. Video and audio
files aren't kept in this repo (see `.gitignore`). To publish it, put the
video's YouTube ID in the `data-youtube` attribute in `index.html`; until then
the page shows the poster with "Teaser coming soon".

## The home page

The home page is one tall block (`.stage`) whose view stays pinned while it
scrolls past. `teaser.js` turns the scroll position into a progress value from
0 to 1, moves the moon across the sun with it, and fades each scene's text in
and out over its window, set by `data-from` and `data-to` on each `.beat`. To
retime a scene, change those two numbers.

Without JavaScript, or when the visitor's system asks for reduced motion, the
page is a plain column: the eclipse at totality, then each scene as its own
section.

## Brand

- Font: [Jost](https://fonts.google.com/specimen/Jost) (SIL Open Font License)
- Ink `#050506` · corona `#FFF6E4` · gold `#D9B26A` · dim gold `#A89170` · aurora green `#8FE3B4`
- Tagline: APPLE M5 · DARWIN COMPATIBILITY · GPU ACCELERATED

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
