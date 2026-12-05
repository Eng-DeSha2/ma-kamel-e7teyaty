# مع كامل احتياطي — website

Static site, no build step. Open `index.html` through any static server (for example `npx serve .`).

```
index.html            page markup (RTL, Arabic) + inline SVG icon sprite
assets/css/style.css  all styles, responsive breakpoints at 1280 / 1100 / 900 / 600px
assets/js/main.js     header, marquee, timeline, episodes filter/share, cast carousel, scroll animations (GSAP)
assets/js/game.js     «الحق البطة!» game (30-second round, speed-up, results, share)
assets/img/*.webp     images exported from the Figma file (page "2.")
```

## Before going live

1. **Social links:** edit the `SOCIAL` object at the top of `assets/js/main.js`. These links currently go to search results on each platform.
2. **Episodes:** the `EP` array in `main.js` holds the 8 sample cards from the design. They all show the same likes, duration and date. Replace them with the real episodes (title, description, thumbnail, likes, duration, ISO date, `type: 'full' | 'short'`, and optionally `url`).
3. **Font:** the design uses *Thmanyah Serif Display*. Its license does not allow hosting the font files on a public site, so the CSS falls back to Noto Naskh Arabic (Google Fonts). If you get a web-embedding license from Thmanyah (ask@thmanyah.com), add `url(...)` sources to the `@font-face` rules at the top of `style.css`.
4. **EN button:** for now it shows a "coming soon" tooltip.

## Libraries
GSAP 3.12.5 + ScrollTrigger, loaded from cdnjs. If the CDN fails, every section still shows; you just lose the animations.
Respects `prefers-reduced-motion`.
