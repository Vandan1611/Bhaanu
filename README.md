# E-commerce Website Template

A one-page, mobile-first website for a small business that sells packages or services. It is built with plain HTML, CSS and JavaScript in three files. There is no framework and no build step: open `index.html` and it works.

The page has five parts: a header with a sticky nav and a calm hero, three package cards, an inquiry button, an "Our Story" section, and a footer with a large photo and contact details. The look is light and quiet, with soft neutrals, one sage green accent, serif headings and a sans-serif body.

This is a **base site**. All names, prices, photos and links are placeholders in `[brackets]`. The structure is also prepared for a scroll animation that will be added later (see [The motion layer](#the-motion-layer)).

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Full page on a phone" width="220"> | <img src="docs/screenshots/desktop.png" alt="Full page on a desktop" width="560"> |

## Contents

- [Quick start](#quick-start)
- [What is in the repo](#what-is-in-the-repo)
- [Page sections](#page-sections)
- [Make it yours](#make-it-yours)
- [Design tokens](#design-tokens)
- [The motion layer](#the-motion-layer)
- [Local storage "database"](#local-storage-database)
- [Fade-in](#fade-in)
- [Responsive layout](#responsive-layout)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Browser support](#browser-support)
- [Publish with GitHub Pages](#publish-with-github-pages)
- [Go-live checklist](#go-live-checklist)
- [Not included yet](#not-included-yet)

## Quick start

**Option 1: open the file.** Download or clone the repo and double-click `index.html`.

```bash
git clone https://github.com/dev7796/E-commerce-Website-Template.git
cd E-commerce-Website-Template
open index.html        # macOS. On Windows: start index.html
```

**Option 2: run a local server.** Useful when you want a real `http://` address, for example to test on a phone emulator.

```bash
python3 -m http.server 8137 --bind 127.0.0.1
```

Then visit <http://127.0.0.1:8137>. The `--bind 127.0.0.1` part keeps the server reachable from your own computer only.

There is nothing to install. The only outside request the page makes is for two Google Fonts, and it falls back to system fonts when offline.

## What is in the repo

```
.
├── index.html                  Page structure and all placeholder text
├── styles.css                  Colors, fonts, layout (mobile first)
├── script.js                   Local storage, fade-in, footer year
├── images/
│   ├── placeholder-story-1.svg     Story photo 1 (4:5 portrait)
│   ├── placeholder-story-2.svg     Story photo 2 (4:5 portrait)
│   └── placeholder-footer.svg      Large footer photo (full width)
├── docs/screenshots/           Pictures used in this README
└── README.md
```

Each file is split into numbered, commented blocks. `styles.css` and `script.js` start with a table of contents, so you can search for a block name such as `7. PACKAGES` and land on the right spot.

## Page sections

Every section, image and button has its own `id` and a class name. Use the ids to find things in `index.html` and as hooks for later JavaScript.

| # | Section | `id` | What it holds |
|---|---|---|---|
| – | Motion layer | `motion-layer` | Empty, see-through layer for the later scroll animation |
| 1 | Header | `site-header` | Brand name (`brand-link`) and sticky nav (`site-nav`) |
| 1b | Hero | `hero` | Service area, name, tagline, description, "View packages" link |
| 2 | Packages | `packages` | Heading and three cards: `package-1`, `package-2`, `package-3` |
| 3 | Inquiry | `inquire` | Short text and the large button `inquiry-button` |
| 4 | Our Story | `story` | Text plus photos `story-image-1` and `story-image-2` |
| 5 | Footer | `site-footer` | Photo `footer-image`, text panel `footer-panel`, button `footer-inquiry-button`, contact list |

The nav links are `nav-packages`, `nav-inquire` and `nav-story`. They jump to `#packages`, `#inquire` and `#story`. The page scrolls smoothly and stops just below the sticky header.

Each package card contains, in order: a number (`01`), a name, a short description, a list of what is included, and a starting price. The price always sits at the bottom of the card, so cards with different list lengths still line up.

## Make it yours

Everything you need to change is marked with `[brackets]` in `index.html`. Search the file for `[` to find every placeholder.

### Text

| Placeholder | Where it appears |
|---|---|
| `[Business Name]` | Page title, header, hero, footer panel, copyright line |
| `[Tagline]` | Page title, hero, footer panel |
| `[Description — to be added]` | `<meta name="description">` and the hero |
| `[Service area]` / `[area]` | Small label above the hero name, and the footer |
| `[Packages heading]`, `[Package One]`, `[$000]` … | Packages section |
| `[Short text: …]` | Inquiry section |
| `[Our story heading]`, `[Short story text …]` | Our Story section |
| `[@handle]`, `[number]`, `[email]` | Footer contact list |

### Links

| Link | What to change |
|---|---|
| Inquiry form | Replace `https://example.com/your-inquiry-form`. It appears **twice**: on `inquiry-button` and on `footer-inquiry-button`. Both open in a new tab. |
| Instagram | `href` on `footer-instagram` |
| Phone / WhatsApp | `href` on `footer-phone`. Use `tel:+15551234567` for a phone call or `https://wa.me/15551234567` for WhatsApp (digits only, with country code). |
| Email | `href` on `footer-email`, for example `mailto:hello@yourdomain.com` |

### Photos

Replace the `src` of each image. Keep the `width` and `height` attributes close to the real size of your photo; they stop the page from jumping while images load.

| Image | `id` | Good shape | Notes |
|---|---|---|---|
| Story photo 1 | `story-image-1` | 4:5 portrait | Any shape works; it is cropped to 4:5 |
| Story photo 2 | `story-image-2` | 4:5 portrait | Delete its `<figure>` to show one photo only |
| Footer photo | `footer-image` | Wide, at least 2400 px | A large overhead shot. It is cropped to fill the footer on every screen. |

Write a short description of each story photo in its `alt` text. The footer photo is decorative, so its `alt` stays empty.

### Packages

To change a card, edit the text inside its `<article>`. To add or remove a line in "what's included", add or remove an `<li class="package-card__item">`. To add a fourth card, copy a whole `<article>` block and give it new ids (`package-4`, `package-4-name`, and so on).

## Design tokens

All colors, fonts and spacing live at the top of `styles.css` in block `1. DESIGN TOKENS`. Change a value there and the whole page follows.

| Token | Value | Used for |
|---|---|---|
| `--color-bg` | `#FAF8F4` | Page background (warm ivory) |
| `--color-bg-soft` | `#F4F0E8` | Subtle band behind the inquiry section |
| `--color-surface` | `#FFFFFF` | Package cards |
| `--color-text` | `#2A2926` | Main text |
| `--color-muted` | `#6B675F` | Secondary text |
| `--color-line` | `#E2DCD0` | Thin lines and borders |
| `--color-accent` | `#55705F` | **The one accent color** (sage green): buttons, short rules, dots |
| `--color-accent-dark` | `#435A4C` | Accent on hover |
| `--font-serif` | Cormorant Garamond, then Georgia | Headings |
| `--font-sans` | Jost, then Helvetica / Arial | Body text, labels, buttons |
| `--gutter` | `clamp(1.5rem, 7vw, 6rem)` | Open space at the left and right edges |
| `--section-space` | `clamp(5.5rem, 16vw, 10rem)` | Space above and below each section |
| `--content-width` | `66rem` | Widest the content gets |
| `--text-width` | `34rem` | Widest a text block gets |

To re-theme the site, change `--color-accent` and `--color-accent-dark`. If you pick a light accent, check that white button text is still easy to read on it.

To change fonts, edit the Google Fonts `<link>` in `index.html` and the two `--font-*` tokens.

## The motion layer

Later, small transparent PNG objects will move across the page while the visitor scrolls and come together on the footer photo. The page is already shaped for that.

`<div id="motion-layer">` is an empty, transparent layer that covers the whole page from top to bottom. It sits **between** the backgrounds and the content:

```
z-index 10   sticky header
z-index 2    .layer-content   text, cards, photos, buttons
z-index 1    #motion-layer    moving objects go here
z-index 0    footer photo
(no z-index) page and section backgrounds
```

What this gives you:

- Objects pass **over** section backgrounds and the footer photo.
- Objects pass **under** text, cards, photos and buttons, so nothing is ever covered.
- The layer has `pointer-events: none`, so it never blocks a click or a tap.
- The layer has `overflow: hidden`, so an object moving off the edge never causes sideways scrolling.
- Content stays centered with wide gutters, which leaves open lanes along the edges for objects to travel through.

**One rule keeps this working.** Do not give a `<section>` or the `<footer>` its own `z-index`, `transform`, `filter` or `opacity`. Any of those would lock that section's background and text into a single layer, and objects could no longer pass between them. Put such styles on the inner `.layer-content` element instead.

The layer is `position: absolute`, so it scrolls with the page and an object placed at `top: 2000px` stays 2000 px down the page. If the animation would rather work in screen coordinates, change it to `position: fixed` in block `3. LAYERS` of `styles.css`.

The script exposes the element as `Site.motionLayer`:

```js
const object = document.createElement('img');
object.src = 'images/object-1.png';
object.alt = '';
object.style.cssText = 'position:absolute; top:900px; left:5%; width:80px;';
Site.motionLayer.appendChild(object);
```

The footer's text panel sits above the motion layer, so the middle of the footer photo is covered by the panel. Plan the final assembled picture so its important parts show around the panel, or make the panel smaller in block `10. FOOTER`.

## Local storage "database"

There is no server and no real database yet. For now the site uses the browser's local storage through a small wrapper called `SiteDB` (block 1 of `script.js`). All data is saved as JSON under one key, `site-db:v1`:

```json
{
  "content": { "brandName": "Maison Example", "inquiryUrl": "https://forms.example.com/abc" },
  "inquiryClicks": { "count": 3, "lastAt": "2026-12-20T19:15:02.123Z", "lastButton": "inquiry-button" }
}
```

It stores two things.

**1. Content overrides.** Elements in `index.html` carry `data-content="key"` (their text) or `data-content-href="key"` (their link). If a value is saved for that key, it replaces the placeholder when the page loads. If nothing is saved, the HTML stays as written.

| Key | Changes |
|---|---|
| `brandName` | Header, hero, footer name, copyright line, browser tab title |
| `tagline` | Hero and footer tagline, browser tab title |
| `description` | Hero description |
| `serviceArea` | Hero label and footer service area |
| `inquiryUrl` | Both inquiry buttons |
| `instagramHandle`, `instagramUrl` | Instagram text and link |
| `phone`, `phoneUrl` | Phone text and link |
| `email`, `emailUrl` | Email text and link |

**2. Inquiry click log.** Every click on an inquiry button adds one to a counter and records the time and which button was used.

Try it in the browser console:

```js
Site.setContent('brandName', 'Maison Example');   // save and apply
Site.setContent('inquiryUrl', 'https://forms.example.com/abc');
Site.db.get('inquiryClicks');                     // read the click log
Site.db.all();                                    // everything that is saved
Site.resetContent();                              // remove overrides, reload
Site.db.clear();                                  // wipe everything
```

Things to know:

- **Local storage lives in one browser on one device.** A value you save is not seen by any other visitor. For the real launch, type your content into `index.html`. Treat the overrides as a way to preview copy.
- Do not store private data in it. Anything saved there can be read by any script on the page.
- Saved text is applied with `textContent`, so it can never inject HTML. Saved links are applied only when they start with `http:`, `https:`, `mailto:` or `tel:`.
- If local storage is blocked (some private modes), `SiteDB` falls back to memory for that visit and the page still works.
- Only `SiteDB` touches storage. To move to a real database later, rewrite that one block and keep its `get`, `set`, `remove`, `all` and `clear` methods.

## Fade-in

The only motion on the page is a gentle fade for text.

- The hero fades in once when the page opens (a CSS animation, no JavaScript).
- Any element with the class `fade-in` fades in once when it enters the screen. `script.js` adds `has-fade` to `<html>` and then `is-visible` to each element, using `IntersectionObserver`.
- Without JavaScript, everything is simply visible.
- If the visitor has "reduce motion" turned on in their system, there is no fade and no smooth scrolling.

There are no scroll animations, parallax, sliders or other effects. That space is left for the motion layer.

## Responsive layout

Styles are written for phones first. Two breakpoints add the wider layouts at the bottom of `styles.css` (block `12. DESKTOP LAYOUT`).

| Width | What changes |
|---|---|
| Under 768 px | Header stacks: name on top, links below. Cards stack in one column, narrower than the screen. Story text sits above the two photos. |
| 768 px and up | Header becomes one row: name left, links right. Footer panel gets more padding. |
| 992 px and up | Three package cards side by side with wide gaps. Story text on the left, photos on the right. |

Type and spacing scale with the screen using `clamp()`, so there are no sudden jumps between sizes.

## Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`, with one `h1` and ordered headings below it.
- A "Skip to content" link appears on the first press of the Tab key.
- Every link and button shows a visible outline when reached with the keyboard.
- Buttons that open a new tab say so to screen readers ("opens in a new tab").
- The motion layer and decorative lines are hidden from screen readers.
- Text colors were chosen for readable contrast on the page background, including white text on the accent buttons.
- The "reduce motion" system setting is respected.

Remember to write real `alt` text for the story photos when you replace them.

## Performance

- Three small files, no libraries, no build step.
- `script.js` loads with `defer`, so it never blocks the page from drawing.
- Fonts use `preconnect` and `display=swap`: text shows at once in a fallback font and swaps when the web font arrives. Only four weights are loaded.
- Images below the first screen use `loading="lazy"` and `decoding="async"`, and every image has `width` and `height` so the layout does not shift.
- The placeholder images are tiny SVG files.

When you add real photos, export them at a sensible size (the footer photo around 2400 px wide, story photos around 800 px wide) and prefer WebP or AVIF. Large photos are the easiest way to make this page slow.

## Browser support

Current versions of Chrome, Edge, Safari and Firefox, on phone and desktop. The page uses CSS custom properties, `clamp()`, `aspect-ratio`, `inset` and `IntersectionObserver`. Where a newer feature is missing there is a fallback: `100svh` falls back to `100vh`, and without `IntersectionObserver` the content is shown without the fade.

## Publish with GitHub Pages

The site is static, so GitHub Pages can host it for free.

1. On GitHub, open the repo's **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick the `main` branch and the `/ (root)` folder, then **Save**.
4. After a minute the site is live at `https://dev7796.github.io/E-commerce-Website-Template/`.

All paths in the project are relative, so it works from that sub-folder without changes.

## Go-live checklist

- [ ] Replace every `[bracketed]` placeholder in `index.html` (search for `[`).
- [ ] Set the real inquiry form link in **both** buttons.
- [ ] Set the Instagram, phone or WhatsApp, and email links.
- [ ] Replace the three placeholder images and write `alt` text for the story photos.
- [ ] Update `<title>` and `<meta name="description">`.
- [ ] Add a real favicon (replace the empty `<link rel="icon">`).
- [ ] Check the page on a real phone.
- [ ] Clear any test values: run `Site.db.clear()` in the console.

## Not included yet

- The scroll animation. The motion layer is ready and empty.
- A server-side database. Local storage stands in for now.
- An inquiry form on the page itself. The button links to an outside form.
- Shopping cart, checkout or payments.
- Analytics, cookie banner, sitemap or social share images.
