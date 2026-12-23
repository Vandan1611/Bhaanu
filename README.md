# Bhaanu

The website for Bhaanu, a Kathiawadi supper club. One page, mobile-first. Plain HTML, CSS and JavaScript: no framework, no build step.

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Hero on a phone" width="200"> | <img src="docs/screenshots/desktop.png" alt="Hero on a desktop" width="560"> |

## See it

Double-click `index.html`, or run a local server from this folder:

```bash
python3 -m http.server 8137 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8137>.

## Edit it

**Everything you change regularly is in `config.js`.** Replace each `[PLACEHOLDER]`, brackets included, then save and reload. If the page shows a bar at the top, there is a typo in `config.js`, usually a missing quote or comma.

- `[EDIT]` and `[DRAFT – edit]` mark wording to check. When text follows the mark, visitors see only the text. Delete the mark when you are happy with it.
- `{name}`, `{host}` and `{town}` inside any text are filled in from the top of the file, so the host or town changes everywhere at once.

One exception: the `<title>` and `<meta name="description">` at the top of `index.html`. Google and WhatsApp link previews read those directly, so change them there too if the name, tagline or town changes.

| File | What it is |
|---|---|
| `config.js` | All text, contact details, painting crops, form wording, sold-out seatings |
| `index.html` | Page structure and the line art |
| `styles.css` | Look. Colors, fonts and spacing are at the top, in block 1 |
| `script.js` | Scroll light, waitlist, booking |
| `images/` | Your paintings, their placeholders, and the gola machine |
| `docs/artwork/` | The untouched original drawings |

### The paintings

Save your two paintings with exactly these names. The window shows a soft placeholder until then; Brunch and Dinner show just the animated sky.

| File | Shows in | Size |
|---|---|---|
| `images/sunrise.jpg` | The window in the hero, and Brunch | Landscape, about 2000 px wide, under 500 KB |
| `images/sunset.jpg` | Dinner, under the string lights | Same |

The window is tall and narrow, so it shows only a slice of the sunrise. Choose which slice with `windowFocus` in section 4 of `config.js`; `focus` does the same for the wide pictures.

`images/gola-machine.svg` is the Dessert drawing. To use another one, replace that file, or change its name in `index.html`.

`labh-shubh.webp`, `bulls.webp`, `bandhani.webp` and `chulo.jpg` belong to the earlier design. The page no longer uses them.

### Memories

Photos on a string, set in section 6 of `config.js`. Square, about 800 × 800 px, under 200 KB. Ask guests before you publish photos of them.

### Colors

White, off-white, beige, olive and sagwood brown are at the top of `styles.css`, with a few darker olive shades for readable text. 

### Rename the seatings

Each seating in `config.js` is a pair: `gujarati` and `english`. The site shows "વાળુ · Dinner"; email and WhatsApp use "Dinner (વાળુ)". Inside `config.js` the seatings are called `brunch` and `dinner`, so use those two words in `soldOut`.

### Waitlist or booking

`WAITLIST_MODE` in `config.js` (section 7) decides what visitors see:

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

## The sky

The background of the whole page is one day: first light in the hero, sunrise at Brunch, sunset at Dinner, then moon and stars from Dessert to the footer. Scrolling moves the sun. Colors are `--morning`, `--daylight`, `--evening-light` and `--night-sky` at the top of `styles.css`; the timing is the `stops` list in block 4 of `script.js`.

## Good to know

- **The window opens once per browser session.** To watch it again, open the page in a new tab. Timing is in block 5 of `styles.css` (`.window-play` rules).
- **Reduced motion.** Visitors with that setting see the window already open and a still sun; only the sky color changes.
- **Outside requests.** Google Fonts on load, Web3Forms when a request is sent, WhatsApp when that button is tapped.

## Before launch

- [ ] Both paintings and the memory photos added
- [ ] No `[` placeholders or `[EDIT]` marks left in `config.js`
- [ ] Real WhatsApp number (the current one is for testing)
- [ ] Web3Forms key added, and one test request received
- [ ] Town added to `config.js`
- [ ] Gujarati words checked by a reader
- [ ] Tried on a real iPhone and Android phone
