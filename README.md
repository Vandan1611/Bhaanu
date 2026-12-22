# Khatlo

The website for Khatlo, a Kathiawadi supper club. One page, mobile-first. Plain HTML, CSS and JavaScript: no framework, no build step.

| Phone | Desktop |
|---|---|
| <img src="docs/screenshots/mobile.png" alt="Hero on a phone, brunch" width="200"> | <img src="docs/screenshots/desktop.png" alt="Hero on a desktop, dinner" width="560"> |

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
| `script.js` | Dates, switch, hero motion, booking |
| `images/` | Labh Shubh artwork, toran, sawtooth border, and your photos |
| `docs/artwork/` | The untouched original drawings |

### The artwork

The hand-drawn Labh Shubh hanging sets the look. `images/labh-shubh.webp` is a web copy with its small transparent gaps filled with white; the original is in `docs/artwork/`. The toran, sawtooth border, vine divider and accent colors are all taken from it. To swap it, change `artwork` in section 1 of `config.js`.

The page colors are earthy (mud plaster, terracotta, wood, brass) so the bright drawings stand out. `images/abhrai.svg` is the shelf of brass and kansa above the chulo section: one tile that repeats sideways.

Two more drawings are used the same way: `images/bulls.webp` (above Our Story, set by `bulls` in `config.js`) and `images/bandhani.webp` (on the Vaalu menu, set in `styles.css`). Originals are in `docs/artwork/`.

### Rename the seatings

The two seatings are Shiraman (brunch) and Vaalu (dinner). Their Gujarati and English names are in `seatings` in `config.js`; a change there reaches the switch, menu, booking, email and WhatsApp message. The site still calls them `brunch` and `dinner` internally, so use those two words in `soldOut` and leave names such as `brunchTime` alone.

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
| The chulo | 3:4 upright | 1200 × 1600 px |
| Story and gallery | 4:5 portrait | 1000 × 1250 px |

JPG or WebP, under 200 KB each. A drawing or placeholder shows until a photo is set.

Hero cut-outs are optional and replace the drawings. Use transparent PNG or WebP, all shot straight on from about 45° above, and swap them as a full set.

| Piece | Shape (w : h) | Export width |
|---|---|---|
| `khatlo` (empty, with takiya) | 944 : 410 | 1900 px |
| `board` | 440 : 300 | 900 px |
| `thali` (empty) | 192 : 136 | 400 px |
| `bhakri`, `rotlo` | about 10 : 7 | 220 px |
| `brunchBowl`, `bharthu` | 62 : 52 | 160 px |
| `cha` | 62 : 56 | 160 px |
| `chaas` | 42 : 66 | 120 px |

## Good to know

- **Hero motion is one-way.** Served items stay until the page is reloaded. Change `--serve-step` in `styles.css` to make it slower or faster.
- **Reduced motion.** Visitors with that setting see the finished table, with no pinning or animation.
- **Outside requests.** Google Fonts on load, Web3Forms when a request is sent, WhatsApp when that button is tapped.

## Before launch

- [ ] No `[` placeholders or `[EDIT]` marks left in `config.js`
- [ ] Real WhatsApp number (the current one is for testing)
- [ ] Web3Forms key added, and one test request received
- [ ] Town added to `config.js`
- [ ] Gujarati words checked by a reader
- [ ] Tried on a real iPhone and Android phone
