# Bhaanu

The website for Bhaanu, a Kathiawadi supper club. One page, mobile-first. Plain HTML, CSS and JavaScript: no framework, no build step.

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/phone-1-hero.png" alt="Hero on a phone" width="200"> | <img src="docs/screenshots/desktop.png" alt="Hero on a desktop" width="560"> |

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
| `config.js` | All text, contact details, pictures, form wording, sold-out seatings |
| `index.html` | Page structure and the line art |
| `styles.css` | Look. Colors, fonts and spacing are at the top, in block 1 |
| `script.js` | Scroll light, waitlist, booking |
| `images/` | Tab icon and your own pictures |
| `docs/artwork/` | The untouched original drawings |

### Drawings

All drawings are thin line art. The khatlo is drawn once at the top of `index.html` (`#khatlo`, and `#khatlo-small` for the divider and footer) and reused. `images/favicon.svg` is the browser tab icon.

Own pictures are optional: put the file in `images/` and its path in `SHIRAMAN_IMAGE` or `VAALU_IMAGE` in `config.js`. It replaces the drawn sky; the string lights at Vaalu stay on top. About 1600 px wide, under 500 KB, with a calm upper half where the words go.

`labh-shubh.webp`, `bulls.webp`, `bandhani.webp` and `chulo.jpg` belong to earlier designs. The page no longer uses them.

### Memories

The section is hidden until `MEMORIES` in section 6 of `config.js` has at least one real photo. Square, about 800 × 800 px, under 200 KB. Ask guests before you publish photos of them.

### Colors

White, off-white, beige, olive and sagwood brown are at the top of `styles.css`, with a few darker olive shades for readable text. 

### Rename the seatings

Each seating in `config.js` has a `gujarati`, `english` and spoken `name`. The scenes show "વાળુ · Dinner"; buttons, form, email and WhatsApp use "Vaalu (Dinner)". Inside `config.js` the seatings are called `brunch` and `dinner`, so use those two words in `soldOut`.

### Waitlist or booking

`WAITLIST_MODE` in `config.js` (section 7) decides what visitors see:

- `true`: "Save Me a Khatlo" buttons and a waitlist form. No seat map.
- `false`: "Book a Khatlo" buttons and the full booking flow with dates, seatings and seat map.

Each mode has its own wording in the same section.

### Mark a seating as sold out

```js
soldOut: [
  "2027-01-23 dinner",
  "2027-01-24 brunch",
],
```

If both seatings of a day are listed, the whole day shows as sold out.

### Dates

`UPCOMING_DATES` in section 3 of `config.js` has one line per weekend. `date` is the Saturday; the Sunday is added by itself. The form offers the next two dates plus "Flexible", and past dates disappear on their own. Add new lines before the list runs out.

`datesInForm` in section 7 sets how many dates the form offers. The times are used in booking mode only.

`closeBookingDaysBefore: 1` stops same-day requests. Set it to `0` to allow them.

### Turn on the email button ("Save Me a Khatlo" / "Send Request")

Get a free access key at [web3forms.com](https://web3forms.com) and paste it into `web3formsKey`. Requests arrive at the email address linked to that key. Until then the button asks guests to use WhatsApp.

The site does not track live bookings. Every request needs a reply from you.

## The sky

The page is one day with one sun. Shiraman and Vaalu each fill one screen: words in the upper half, sun, hills and a small cooking drawing in the lower half. The sky behind both (`.stage`) stays in place while the words scroll over it. The sun comes up at Shiraman, crosses while scrolling and sets at Vaalu; its route is the `path` list in `initSun` in `script.js`. The code never changes the words. Night with moon and stars is the background of Dessert and Little Guests. Colors are `--morning`, `--sunrise`, `--sunset` and `--night-sky` at the top of `styles.css`; hill and sun colors are in blocks 3 and 6. The cooking drawings loop with CSS (`cook-` in block 6), only while on screen.

## Good to know

- **Moving parts.** Steam, string lights, clouds, the sun, and the dish gola (made once when Dessert scrolls into view; "Make another" replays it). Its timing is in block 6 of `styles.css`.
- **Reduced motion.** Visitors with that setting see everything still, with the dish gola and cooking drawings finished, and the sun in two fixed places.
- **Outside requests.** Google Fonts on load, Web3Forms when a request is sent, WhatsApp when that button is tapped.

## Before launch

- [ ] Weekends in `UPCOMING_DATES` checked, dinner start times filled in
- [ ] No `[` placeholders or `[EDIT]` marks left in `config.js`
- [ ] Real WhatsApp number (the current one is for testing)
- [ ] Web3Forms key added, and one test request received
- [ ] Town added to `config.js`
- [ ] Gujarati words checked by a reader
- [ ] Tried on a real iPhone and Android phone
