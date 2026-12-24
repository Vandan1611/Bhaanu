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
| `script.js` | Videos, waitlist, booking |
| `google-sheet/bookings.gs` | Script for the Google Sheet that keeps the bookings |
| `images/`, `videos/` | Tab icon, your own pictures and clips |
| `docs/artwork/` | The untouched original drawings |

### Videos and photos

Put videos in `videos/` and pictures in `images/`, then write their paths in `config.js`:

| Setting | Where it shows |
|---|---|
| `HERO_VIDEO`, `HERO_POSTER` | Full-screen background at the top. Without a video the picture shows |
| `STORY_CLIPS` | Two clips side by side in Our Story, no text. Without a clip: a beige frame |
| `GATHERINGS` | The swipeable row of photos or clips after the form. Empty frames while the list is empty |

What works well:

- **Format:** MP4 with H.264 video. iPhone recordings are often `.mov`/HEVC, so convert them.
- **Length and size:** 5 to 12 seconds. Hero under 4 MB, other clips under 2 MB.
- **Shape:** upright (9:16, 1080 × 1920 or 720 × 1280). For the hero keep the subject in the middle: wide screens cut off the top and bottom.
- **Poster:** a still from the same video as JPG, under 200 KB. It shows while the video loads and always for visitors who ask for less motion.

With [ffmpeg](https://ffmpeg.org) (or use the free app HandBrake with "Fast 720p30", no audio, "Web Optimized"):

```bash
ffmpeg -i original.mov -t 10 -an -vf "scale=720:-2,fps=30" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 27 -movflags +faststart videos/hero.mp4
ffmpeg -ss 1 -i videos/hero.mp4 -frames:v 1 -q:v 4 images/hero-poster.jpg
```

Videos have no sound, load only when they are about a screen away and pause off screen. In Low Power Mode an iPhone shows the poster until the first tap.

Ask guests before you publish pictures of them.

`hero.jpg` is the painted scene in the hero until the video is ready. `hero-placeholder.jpg` is a spare: the khatlo drawing. `labh-shubh.webp`, `bulls.webp`, `bandhani.webp` and `chulo.jpg` belong to earlier designs; the page does not use them.

### Colors

Ivory, kansa gold, emerald (brunch) and velvet red (dinner) are at the top of `styles.css`. `--mode` is the color that changes with the switch. The beads, mirrors and motifs are small drawings in the same place; `script.js` section 10 hangs them up.

### Rename the seatings

Each seating in section 5 of `config.js` has a `gujarati`, `english` and spoken `name`. The strip shows "વાળુ · Dinner"; form and email use "Vaalu (Dinner)". Inside `config.js` the seatings are called `brunch` and `dinner`, so use those two words in `soldOut`.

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

### Bookings in a Google Sheet

The sheet keeps every request, holds the seats and tells the website how many are left. Until it is connected, the form says "We're not open for bookings yet" and nothing is sent. Set it up once, signed in to the Google account that should own the bookings:

1. Make a new sheet at [sheets.new](https://sheets.new). In File > Settings, set the time zone to New York.
2. Open Extensions > Apps Script. Delete what is there, paste everything from `google-sheet/bookings.gs` and save. Optional: fill in `ADULT_PRICE` at the top.
3. Choose `setUp` next to Run, press Run and allow access. Google warns that the app is not verified: it is your own script, so choose Advanced and continue. The sheet now has a "Bookings" tab.
4. Press Deploy > New deployment, type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Press Deploy and copy the web app link (it ends in `/exec`).
5. Paste the link into `BOOKING_SHEET_URL` in section 7 of `config.js`.
6. Send one test request, check the row and the email, then set the row to "Cancelled".

If you change the script later: Deploy > Manage deployments > edit > New version. The link stays the same.

How it works:

- A request for one date and one seating is **Booked** and holds its seats right away. "Either", "Flexible" and full seatings go on the **Waitlist** and hold none.
- Set Status to **Cancelled** to free the seats. Set a waitlisted row to **Booked**, with a real date and seating, to hold them.
- Booked by phone? Add a row with Status, Date, Seating, Adults and Kids 5-12.
- Adults and kids from 5 to 12 take a seat; under 5s do not. "Meals to charge" counts kids as half.
- The website can read only the number of seats left. Keep the sheet itself private.

The WhatsApp button under the form is for questions only (`contact` in `config.js`).

With `WAITLIST_MODE: false` the form does not use the sheet. It sends an email through [web3forms.com](https://web3forms.com) and needs a free key in `web3formsKey`.

## Good to know

- **Scrolling** settles on each section on phones (`scroll-snap` in `styles.css`). It is a gentle pull, not a lock.
- **Reduced motion.** Visitors with that setting see posters only; videos are not downloaded.
- **Outside requests.** Google Fonts on load, the Google Sheet for seats left and requests, WhatsApp when that button is tapped.

## Before launch

- [ ] Weekends in `UPCOMING_DATES` checked, dinner start times filled in
- [ ] No `[` placeholders or `[EDIT]` marks left in `config.js`
- [ ] Real WhatsApp number (the current one is for testing)
- [ ] Google Sheet connected, and one test request received
- [ ] Real hero video and story clips in place of the painted ones, with posters
- [ ] Town added to `config.js`
- [ ] Gujarati words checked by a reader
- [ ] Tried on a real iPhone and Android phone
