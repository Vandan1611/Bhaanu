/* ==================================================================
   CONFIG — the ONE file to edit. All text, times, contact details
   and settings live here.

   HOW TO EDIT
   - [SQUARE_BRACKETS] = a placeholder. Replace the whole thing,
     brackets included:   email: "[EMAIL]"  ->  email: "hello@site.com"
   - [EDIT] or [DRAFT – edit] = wording to check. The mark is for you:
     when text follows it, visitors see only the text. Delete the mark
     once you are happy. On some lines it is a note after the //.
     Search this file for [ to find everything that is left.
   - Shortcuts inside any text: {name} {host} {town} become the values
     from section 1. Change the host or town once, it changes everywhere.
   - Keep the quotes "" and the comma at the end of each line.
     To use a quote mark inside text, write \"  like this: \"hello\"
   - Save, then reload. Page shows a bar at the top? There is a typo here,
     usually a missing quote or comma.

   CONTENTS
    1. Brand
    2. Contact
    3. Upcoming dates and times
    4. Hero video
    5. Our Story, seatings
    6. Past gatherings
    7. Waitlist and booking
    8. Questions
   ================================================================== */
window.SITE_CONFIG = {

  /* ---------------- 1. BRAND ---------------- */
  name: "Bhaanu",                       // also change it in <title> at the top of index.html
  nameGujarati: "ભાણું",                // shown with the name in the footer
  taglineGujarati: "વસુધૈવ કુટુમ્બકમ્",   // hero, under the name
  tagline: "The world is one family.",  // also in <title> and description at the top of index.html
  claim: "A Kathiawadi Gujarati supper club in New Jersey",   // footer
  host: "Baa",
  town: "[TOWN], NJ",
  welcome: "ભલે પધાર્યા",               // Gujarati greeting in the footer
  addressNote: "exact address after booking",


  /* ---------------- 2. CONTACT ---------------- */
  whatsappNumber: "15512637722",        // [EDIT] TEMPORARY TEST NUMBER. Digits only, country code first
  instagramHandle: "[@HANDLE]",         // for example "@khatlo.nj"
  email: "[EMAIL]",


  /* ---------------- 3. UPCOMING DATES AND TIMES ----------------
     One line per weekend, every other weekend. date = the SATURDAY, as
     "YEAR-MONTH-DAY"; the Sunday after it is added by itself. Both days
     have both seatings. Past dates disappear on their own.
     The times go into requests in booking mode (see WAITLIST_MODE). The
     waitlist does not show them.                                       */
  UPCOMING_DATES: [ // [EDIT] check the weekends. The first one is a guess
    { date: "2027-01-09", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 4:45 PM]" },
    { date: "2027-01-23", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 5:05 PM]" },
    { date: "2027-02-06", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 5:20 PM]" },
    { date: "2027-02-20", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 5:35 PM]" },
    { date: "2027-03-06", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 5:50 PM]" },
    { date: "2027-03-20", shiramanTime: "8–11 AM", vaaluStart: "[e.g. 7:05 PM]" },   // times in brackets are about sunset in NJ
  ],
  closeBookingDaysBefore: 1,            // 1 = no same-day requests. 0 = allow same-day
  timeZone: "America/New_York",

  /* SOLD-OUT SEATINGS. One line each: "YEAR-MONTH-DAY brunch" or "... dinner"
     Example:   "2027-01-23 dinner",                                    */
  soldOut: [
  ],


  /* ---------------- 4. HERO VIDEO ----------------
     Put the files in images/ or videos/ and write the path between the
     quotes. How to prepare a video: README.md, "Videos and photos".     */
  HERO_VIDEO: "",                                // for example "videos/hero.mp4". Empty = only the picture
  HERO_POSTER: "images/hero.jpg",    // picture shown until the video plays


  // Lights that glow in the hero: in evening mode, and one by one while scrolling.
  // Position in % of the whole picture or video: x from the left, y from the top.
  HERO_LIGHT_SPOTS: [
    { x: 8.5, y: 14.5 }, { x: 22, y: 19.5 }, { x: 32.7, y: 22.3 }, { x: 43.1, y: 24.7 }, { x: 53.4, y: 26.3 },
    { x: 63.6, y: 27.4 }, { x: 72.2, y: 27.8 }, { x: 79.6, y: 27.7 }, { x: 86.5, y: 27.1 }, { x: 98.1, y: 27.7 },
  ],


  /* ---------------- TODAY'S BHAANU, THE MENU ----------------
     One line per dish. image = "" is fine. With a photo, for example
     "images/rotlo-top.jpg", tapping the dish shows it.                 */
  MENU: {
    dinner: [
      { gujarati: "બાજરી રોટલા", english: "Bajri rotla", image: "" },
      { gujarati: "ભડથું & શાક", english: "Bharthu & seasonal shaak", image: "" },
      { gujarati: "ખીચડી કઢી", english: "Khichdi & kadhi", image: "" },
      { gujarati: "છાશ", english: "Chhaas", image: "" },
      { gujarati: "ડુંગળી મરચાં & પાપડ", english: "Onion & chilli & papad", image: "" },
      { gujarati: "ફરસાણ", english: "Farsan", image: "" },
      { gujarati: "મીઠાઈ", english: "Mithai", image: "" },
    ],
    brunch: [
      { gujarati: "ચા", english: "Cha", image: "" },
      { gujarati: "ભાખરી", english: "Bhakri", image: "" },
      { gujarati: "અથાણું", english: "Athanu", image: "" },
      { gujarati: "લોચો & સેવ ખમણી", english: "Locho & sev khamni", image: "" },
      { gujarati: "બટાકા પૌંઆ", english: "Bateka poha", image: "" },
    ],
  },
  menu: {
    title: "ભાણું",
    english: "What we serve",
    note: "Menu changes with the season.",
  },
  timeBarNote: "Two ways to visit. Tap to see each.",   // under the Brunch / Dinner switch


  /* ---------------- BUTTERFLIES (brunch only) ----------------
     One transparent PNG with the wing positions side by side, all the same
     size, head to the left, with the soft shadow already in the picture. frames = how many positions. image: "" = none.  */
  BUTTERFLIES: { image: "images/butterflies/butterfly-frames.png", frames: 8 },


  /* ---------------- 5. OUR STORY ----------------
     Two short silent clips side by side, no text under them.
     "alt" is only read aloud to blind visitors. No files = a beige frame. */
  STORY_CLIPS: [
    { video: "videos/rotlo.mp4", poster: "images/rotlo.jpg", alt: "{host} pats a rotlo between her hands" },
    { video: "videos/gola.mp4", poster: "images/gola.jpg", alt: "Ice is shaved for gola" },
  ],
  story: {
    heading: "Our Story",
    clipNote: "Real video coming soon",   // written on both clips. "" = no text
    when: "Every other weekend",        // last part of the strip under the clips
    facts: "Four khatlas · Two guests each · All vegetarian · No rush",
  },
  // The two seatings. "brunch" and "dinner" to the LEFT of the colons are
  // labels the site uses internally. Leave those as they are.
  // The strip shows them as "શિરામણ · Brunch · 8–11 AM"; the form uses the name.
  seatings: {
    brunch: { name: "Shiraman", gujarati: "શિરામણ", english: "Brunch", time: "8–11 AM" },
    dinner: { name: "Vaalu", gujarati: "વાળુ", english: "Dinner", time: "at sunset" },
  },


  /* ---------------- 6. PAST GATHERINGS ----------------
     A row of large frames to swipe through. While the list is
     empty, three empty frames show. One line each, a photo or a silent
     clip, for example (the caption is optional):
       { photo: "images/feb-table.jpg", alt: "Guests on a khatlo", caption: "વાળુ · Feb 2027" },
       { video: "videos/feb.mp4", poster: "images/feb.jpg", caption: "વાળુ · Feb 2027" },
     Ask guests before you publish pictures of them.                     */
  GATHERINGS: [
  ],
  gatherings: {
    navLabel: "Gatherings",
    heading: "Past Gatherings",
    empty: "Photos coming soon",       // under the empty frames
  },


  /* ---------------- 7. WAITLIST AND BOOKING ----------------
     WAITLIST_MODE: true  = visitors join a waitlist (no seat map)
     WAITLIST_MODE: false = full booking with dates, seatings and seat map
     Buttons, heading, form and messages all switch with it.          */
  WAITLIST_MODE: true,

  // The Google Sheet that keeps the bookings. How to make it: README.md, "Bookings
  // in a Google Sheet". Until the link is here, nobody can send the form.
  BOOKING_SHEET_URL: "[BOOKING_SHEET_URL]",

  // Example seats left (0 to 8), shown under the dates ONLY until the sheet is
  // connected. After that the real numbers come from the sheet.
  SEATS_LEFT: {
    "2027-01-09": { shiraman: 8, vaalu: 4 },
    "2027-01-10": { shiraman: 8, vaalu: 8 },
  },

  // Used while WAITLIST_MODE is true
  waitlist: {
    navLabel: "Waitlist",
    button: "Save Me a Khatlo",         // header and hero buttons
    buttonShort: "Save a Khatlo",       // header button on phones
    heading: "Save Me a Khatlo",
    text: "8 seats per seating. Tell us when, and we'll reach out with details and pricing.",
    eitherSeating: "Either",            // third choice under "Seating"
    datesInForm: 2,                     // how many upcoming dates the form offers
    flexibleDate: "Flexible",           // last choice under "Date"
    moreDetails: "Add details (optional)", // opens email, cradle, dietary notes, message
    sendButton: "Save Me a Khatlo",
    thankYouTitle: "Your khatlo is saved. {host} will see you soon.",
    thankYouText: "We'll reach out on WhatsApp with details.",
    waitlistedTitle: "You're on the waitlist.",   // instead, when no seats are held: full, "Either" or "Flexible"
    waitlistedText: "We'll reach out on WhatsApp when we have seats for you.",
    guestNote: "Under 5s sit on a lap or in our cradle, so they don't need a seat. You may share a khatlo with another guest.",
  },

  // Used while WAITLIST_MODE is false
  booking: {
    navLabel: "Book",
    button: "Book a Khatlo",
    buttonShort: "Book a Khatlo",
    heading: "Book a Khatlo",
    text: "Only 8 seats per seating, every other weekend. Pick your date and seating, and we'll confirm your khatlo.",
    seatHint: "Each khatlo seats two, one on each side of the board.",
    confirmText: "This is a request, not a live booking. We'll confirm your seats.",
    sendButton: "Send Request",
    thankYouTitle: "Thank you, your request is in.",
    thankYouText: "We'll confirm your seats and share the address soon.",
  },
  // WhatsApp button under the form, for questions only
  contact: {
    text: "Allergies, baby needs or any other question?",
    button: "Ask us on WhatsApp",
    greeting: "Hello! I have a question about {name}.",
  },
  web3formsKey: "[WEB3FORMS_KEY]",      // only for WAITLIST_MODE: false. Free key from https://web3forms.com


  /* ---------------- 8. QUESTIONS (below the form) ----------------
     One block per question. Add, remove or reorder them freely.     */
  faq: { heading: "Good to Know" },
  FAQ: [
    { question: "Can I bring kids?",
      answer: "Kids of all ages are welcome. A cradle, baby gear and toys are here if you need them, and kids' activities are available if you ask a day ahead." },
    { question: "What if it rains?",
      answer: "Rain or shine. If the weather doesn't cooperate, we move indoors to our family dining table." },
    { question: "Is everything vegetarian?",
      answer: "Yes, all vegetarian, authentic Kathiawadi. Tell us about allergies in the form." },
    { question: "How much does it cost?",
      answer: "We share pricing when we reach out." },
    { question: "Where is it?",
      answer: "{town}. The exact address is shared after booking." },
  ],
};
