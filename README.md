# Eclipse FreeBSD website

The website for [Eclipse FreeBSD](https://github.com/bjthompson805/eclipse-freebsd):
FreeBSD on the Apple M5, with Darwin compatibility and GPU acceleration.

Live at https://eclipse-freebsd.com/. It's a static site served by GitHub Pages
from the root of `main`. There's no build step: edit the files and push.

## Layout

| Path | Contents |
|---|---|
| `index.html` | The page |
| `assets/brand/` | Logo and wordmark (SVG, text converted to outlines) |
| `assets/icons/` | Favicon and touch icons |
| `assets/img/` | Posters and stills |
| `.nojekyll` | Tells Pages to serve the files as they are, without running Jekyll |
| `CNAME` | The custom domain, written by GitHub; DNS is on Cloudflare, set to DNS only (not proxied) |

The teaser video is hosted on YouTube and embedded in the page. Video and audio
files aren't kept in this repo (see `.gitignore`).

## Brand

- Font: [Jost](https://fonts.google.com/specimen/Jost) (SIL Open Font License)
- Ink `#050506` · corona `#FFF6E4` · gold `#D9B26A` · dim gold `#A89170` · aurora green `#8FE3B4`
- Tagline: APPLE M5 · DARWIN COMPATIBILITY · GPU ACCELERATED

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
