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
    4. Shiraman and Vaalu scenes
    5. Dessert
    6. Memories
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


  /* ---------------- 4. SHIRAMAN AND VAALU SCENES ----------------
     "brunch" and "dinner" to the LEFT of the colons are labels the site
     uses internally. Leave those as they are.                           */
  seatings: {
    brunch: {
      name: "Shiraman", gujarati: "શિરામણ", english: "Brunch",
      line: "Cha and hot bhakri, with a few morning snacks.",
      ba: "{host} makes hot bhakri, right beside you.",
      time: "8–11 AM",
    },
    dinner: {
      name: "Vaalu", gujarati: "વાળુ", english: "Dinner",
      line: "Bajri no rotlo and shaak, with condiments, snacks and something sweet.",
      ba: "Bajri no rotlo, fresh off the chulo.",
      time: "Begins at sunset",
    },
  },
  scenes: {
    when: "Every other weekend, Saturday & Sunday.",
    button: "Save a Khatlo for",        // followed by Shiraman or Vaalu
    strip: "Four khatlas · Two guests each · All vegetarian · No rush",   // under the Shiraman button
  },

  // Own picture instead of the drawn sky, for example "images/sunrise.jpg".
  // Empty = drawn sky. The string lights at Vaalu stay on top either way.
  SHIRAMAN_IMAGE: "",
  VAALU_IMAGE: "",


  /* ---------------- 5. DESSERT ---------------- */
  dessert: {
    heading: "Dessert",
    line: "Dish Gola, shaved fresh on our classic green gola machine.",
    again: "Make another",              // small replay button
  },


  /* ---------------- 6. MEMORIES ----------------
     Hidden until there is at least one real photo here. Square photos,
     about 800 x 800 px. 4 or 8 look best. One line each, for example:
       { photo: "images/diwali.jpg", alt: "Guests on a khatlo", caption: "Diwali dinner" },  */
  MEMORIES: [
  ],
  memories: {
    navLabel: "Memories",
    heading: "Some of the Best {name} Memories",
  },


  /* ---------------- 7. WAITLIST AND BOOKING ----------------
     WAITLIST_MODE: true  = visitors join a waitlist (no seat map)
     WAITLIST_MODE: false = full booking with dates, seatings and seat map
     Buttons, heading, form and messages all switch with it.          */
  WAITLIST_MODE: true,

  // Used while WAITLIST_MODE is true
  waitlist: {
    navLabel: "Waitlist",
    button: "Save Me a Khatlo",         // header and hero buttons
    heading: "Save Me a Khatlo",
    text: "8 seats per seating. Tell us when, and we'll reach out with details and pricing.",
    eitherSeating: "Either",            // third choice under "Seating"
    datesInForm: 2,                     // how many upcoming dates the form offers
    flexibleDate: "Flexible",           // last choice under "Date"
    moreDetails: "Add details (optional)", // opens email, kids' ages, cradle, dietary notes, message
    sendButton: "Save Me a Khatlo",
    whatsappButton: "Send on WhatsApp",
    whatsappGreeting: "Hello! Please add me to the {name} waitlist.",
    thankYouTitle: "You're on the list!",
    thankYouText: "We'll reach out before the next {name} weekend.",
    againButton: "Add someone else",
  },

  // Used while WAITLIST_MODE is false
  booking: {
    navLabel: "Book",
    button: "Book a Khatlo",
    heading: "Book a Khatlo",
    text: "Only 8 seats per seating, every other weekend. Pick your date and seating, and we'll confirm your khatlo.",
    seatHint: "Each khatlo seats two, one on each side of the board.",
    confirmText: "This is a request, not a live booking. We'll confirm your seats.",
    sendButton: "Send Request",
    whatsappButton: "Send on WhatsApp",
    whatsappGreeting: "Hello! I would like to book a khatlo.",
    thankYouTitle: "Thank you, your request is in.",
    thankYouText: "We'll confirm your seats and share the address soon.",
    againButton: "Make another request",
  },
  web3formsKey: "[WEB3FORMS_KEY]",      // free key from https://web3forms.com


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
