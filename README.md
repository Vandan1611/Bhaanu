# Khatlo

The website for Khatlo, a Kathiawadi supper club. One page, mobile-first. Plain HTML, CSS and JavaScript: no framework, no build step.

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Hero on a phone, dinner" width="200"> | <img src="docs/screenshots/desktop.png" alt="Hero on a desktop, dinner" width="560"> |

## See it

Double-click `index.html`, or run a local server from this folder:

```bash
python3 -m http.server 8137 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8137>.

## Edit it

**Everything you change regularly is in `config.js`.** Replace each `[PLACEHOLDER]`, brackets included, then save and reload. If the page shows a red bar, there is a typo in `config.js`, usually a missing quote or comma.

- `[EDIT]` and `[DRAFT – edit]` mark wording to check. When text follows the mark, visitors see only the text. Delete the mark when you are happy with it.
- `{name}`, `{host}` and `{town}` inside any text are filled in from the top of the file, so the host or town changes everywhere at once.

One exception: the `<title>` and `<meta name="description">` at the top of `index.html`. Google and WhatsApp link previews read those directly, so change them there too if the name, tagline or town changes.

| File | What it is |
|---|---|
| `config.js` | All names, times, prices, menus, photos, FAQ, sold-out seatings |
| `index.html` | Page structure and the drawings |
| `styles.css` | Look. Colors, fonts and spacing are at the top, in block 1 |
| `script.js` | Dates, switch, hero doors, booking |
| `images/` | Labh Shubh artwork, toran, sawtooth border, and your photos |
| `docs/artwork/` | The untouched original drawings |

### The artwork

The hand-drawn Labh Shubh hanging sets the look. `images/labh-shubh.webp` is a web copy with its small transparent gaps filled with white; the original is in `docs/artwork/`. The toran, sawtooth border, vine divider and accent colors are all taken from it. To swap it, change `artwork` in section 1 of `config.js`.

The page colors are earthy (mud plaster, terracotta, wood, brass) so the bright drawings stand out. `images/abhrai.svg` is the shelf of brass and kansa above the Live Kitchen section: one tile that repeats sideways.

Two more drawings are used the same way: `images/bulls.webp` (above Our Story, set by `bulls` in `config.js`) and `images/bandhani.webp` (on the dinner menu, set in `styles.css`). Originals are in `docs/artwork/`.

### Rename the seatings

Every bilingual label in `config.js` is a pair: `gujarati` and `english`. The site shows "વાળુ · Dinner"; email and WhatsApp use "Dinner (વાળુ)". Inside `config.js` the seatings are called `brunch` and `dinner`, so use those two words in `soldOut`.

### Waitlist or booking

`WAITLIST_MODE` in `config.js` (section 9) decides what visitors see:

- `true`: "Save Me a Khatlo" buttons and a waitlist form. No date picker, no seat map.
- `false`: "Book a Khatlo" buttons and the full booking flow with dates, seatings and seat map.

Each mode has its own wording in the same section. `soldOut` and `depositText` only matter in booking mode.

### Mark a seating as sold out

```js
soldOut: [
  "2027-01-30 dinner",
  "2027-01-31 brunch",
],
```

If both seatings of a day are listed, the whole day shows as sold out.

### Dates

Dates are worked out automatically: the last Saturday and last Sunday of each month, in New Jersey time. When a month ends on a Saturday, its last Sunday is six days *earlier* (July 2027: Sun Jul 25 and Sat Jul 31), so those two are not one weekend.

`closeBookingDaysBefore: 1` stops same-day requests. Set it to `0` to allow them.

### Turn on the email button ("Join the Waitlist" / "Send Request")

Get a free access key at [web3forms.com](https://web3forms.com) and paste it into `web3formsKey`. Requests arrive at the email address linked to that key. Until then the button asks guests to use WhatsApp.

The site does not track live bookings. Every request needs a reply from you.

### Photos

| Where | Shape | Size |
|---|---|---|
| Four evening steps | Square (shown as a circle) | 600 × 600 px |
| Live Kitchen | 3:4 upright | 1200 × 1600 px |
| Story and gallery | 4:5 portrait | 1000 × 1250 px |

JPG or WebP, under 200 KB each. A drawing or placeholder shows until a photo is set.

### Hero layers ("The Delo opens")

Put a PNG with one of these names in `images/hero/` and it replaces the `.svg` placeholder. Nothing else to change. Transparent background, except the courtyards. Aim for under 300 KB each.

| File | What | Size |
|---|---|---|
| `courtyard-dusk.png`, `courtyard-morning.png` | Background for dinner and brunch. Phones show only the middle half, so keep the sides unimportant | 2000 × 1500 px |
| `khatlo.png` | Khatlo with takiya, cropped close | 1500 px wide |
| `lantern.png` | Hanging lantern with its chain | 360 × 800 px |
| `door-left.png`, `door-right.png` | One door each, filling the whole picture. Phones crop the hinge side, laptops crop top and bottom | 1000 × 2000 px |
| `toran.png` | Long strip, about 9 : 1. Both ends should match, because it repeats as the border of each section | 3200 × 350 px |

The doors open once per browser session. To watch it again, open the page in a new tab.

## Good to know

- **Hero timing** is in block 5 of `styles.css` (`.delo-play` rules).
- **The greeting is drawn stroke by stroke.** The strokes spell only "ભલે પધાર્યા". Different words in `welcome` show as normal text that fades in.
- **Reduced motion.** Visitors with that setting see the finished table, with no pinning or animation.
- **Outside requests.** Google Fonts on load, Web3Forms when a request is sent, WhatsApp when that button is tapped.

## Before launch

- [ ] No `[` placeholders or `[EDIT]` marks left in `config.js`
- [ ] Real WhatsApp number (the current one is for testing)
- [ ] Web3Forms key added, and one test request received
- [ ] Town added to `config.js`
- [ ] Gujarati words checked by a reader
- [ ] Tried on a real iPhone and Android phone
