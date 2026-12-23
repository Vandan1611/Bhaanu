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
    3. Seatings, dates, times
    4. Paintings
    5. Experience, brunch, dinner, dessert
    6. Memories
    7. Waitlist and booking
   ================================================================== */
window.SITE_CONFIG = {

  /* ---------------- 1. BRAND ---------------- */
  name: "Bhaanu",                       // also change it in <title> at the top of index.html
  nameGujarati: "ભાણું",                // shown with the name in the hero and footer
  tagline: "Pull up a khatlo. {host}'s on the chulo.",
  claim: "New Jersey's first Kathiawadi Gujarati supper club",   // in Experience and in the footer
  host: "Ba",
  town: "[TOWN], NJ",
  welcome: "ભલે પધાર્યા",               // Gujarati greeting in the footer
  addressNote: "exact address shared after booking",


  /* ---------------- 2. CONTACT ---------------- */
  whatsappNumber: "15512637722",        // [EDIT] TEMPORARY TEST NUMBER. Digits only, country code first
  instagramHandle: "[@HANDLE]",         // for example "@khatlo.nj"
  email: "[EMAIL]",


  /* ---------------- 3. SEATINGS, DATES AND TIMES ----------------
     The names of the two seatings. Change them here and they change
     everywhere: page, form, email and WhatsApp message.
     (The words "brunch" and "dinner" to the LEFT of the colons are
     labels the site uses internally. Leave those as they are.)       */
  seatings: {
    brunch: { gujarati: "શિરામણ", english: "Brunch" },
    dinner: { gujarati: "વાળુ", english: "Dinner" },
  },
  brunchTime: "[BRUNCH_TIME]",          // for example "11:00 AM"
  dinnerTime: "[DINNER_TIME]",          // for example "6:30 PM"

  /* Dates are automatic: the LAST Saturday and LAST Sunday of each month. */
  weekendsToShow: 3,                    // how many event weekends to list
  closeBookingDaysBefore: 1,            // 1 = no same-day requests. 0 = allow same-day
  timeZone: "America/New_York",

  /* SOLD-OUT SEATINGS. One line each: "YEAR-MONTH-DAY brunch" or "... dinner"
     Example:
       soldOut: [
         "2027-01-30 dinner",
         "2027-01-31 brunch",
       ],                                                               */
  soldOut: [
  ],


  /* ---------------- 4. PAINTINGS ----------------
     Add your files as images/sunrise.jpg and images/sunset.jpg. They then
     show in Brunch and Dinner, and the sunrise in the window. Landscape works best, about
     2000 px wide, under 500 KB.
     alt   = a few words describing the painting.
     focus = which part stays visible when a painting is cropped: across,
             then down. "50% 50%" is the middle, "0% 50%" the left side.
     The window is tall and narrow, so it has its own focus.            */
  paintings: {
    sunrise: { alt: "Painting of a sunrise", focus: "50% 50%", windowFocus: "50% 50%" },
    sunset: { alt: "Painting of a sunset", focus: "50% 50%" },
  },


  /* ---------------- 5. EXPERIENCE, BRUNCH, DINNER, DESSERT ---------------- */
  experience: {
    heading: "One Day at Our Home",     // [EDIT]
    text: "A meal the way it's shared in Kathiawad: on woven cots, with flatbread made fresh in front of you.", // [EDIT]
    // Short steps, in order. Add or remove a line and the page adjusts.
    steps: [
      { title: "Front Porch", text: "A warm welcome, with a glass of spiced buttermilk or hot tea." }, // [EDIT]
      { title: "Woven Cots", text: "Four cots, two guests each, facing each other across a wooden board." }, // [EDIT]
      { title: "Live Kitchen", text: "{host} makes flatbread by hand beside you and serves it hot." }, // [EDIT]
      { title: "Stay a While", text: "Sweet fennel seeds, another cup of tea and good conversation." }, // [EDIT]
    ],
  },

  brunchLine: "Cha and hot bhakri, with a few morning snacks.",
  dinnerLine: "Bajri no rotlo and shaak, with condiments, snacks and something sweet.",
  dessert: {
    heading: "Dessert",
    line: "Dish Gola, shaved fresh on our classic green gola machine.",
  },


  /* ---------------- 6. MEMORIES ----------------
     Photos on a string, between Dessert and the waitlist. Square photos,
     about 800 x 800 px, for example photo: "images/diwali-dinner.jpg".
     caption = one short line. alt = a few words describing the photo.
     Add or remove a line; 4 or 8 look best. No memories left = no section. */
  memories: {
    navLabel: "Memories",
    heading: "Some of the Best {name} Memories",
    photos: [
      { photo: "[MEMORY_1_PHOTO]", alt: "[MEMORY_1_ALT]", caption: "[MEMORY_1_CAPTION]" },
      { photo: "[MEMORY_2_PHOTO]", alt: "[MEMORY_2_ALT]", caption: "[MEMORY_2_CAPTION]" },
      { photo: "[MEMORY_3_PHOTO]", alt: "[MEMORY_3_ALT]", caption: "[MEMORY_3_CAPTION]" },
      { photo: "[MEMORY_4_PHOTO]", alt: "[MEMORY_4_ALT]", caption: "[MEMORY_4_CAPTION]" },
    ],
  },


  /* ---------------- 7. WAITLIST AND BOOKING ----------------
     WAITLIST_MODE: true  = visitors join a waitlist (no dates, no seat map)
     WAITLIST_MODE: false = full booking with dates, seatings and seat map
     Buttons, heading, form and messages all switch with it.          */
  WAITLIST_MODE: true,

  // Used while WAITLIST_MODE is true
  waitlist: {
    navLabel: "Waitlist",
    button: "Save Me a Khatlo",         // header and hero buttons
    heading: "Save Me a Khatlo",
    text: "Only 8 seats per seating, and they go fast. Join the list and we'll reach out before each weekend to offer you a khatlo.",
    note: "Rain or shine. If the weather doesn't cooperate, we move indoors to our family dining table.",
    eitherSeating: "Either",            // third choice under "Preferred seating"
    sendButton: "Join the Waitlist",
    whatsappButton: "Join on WhatsApp",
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
    text: "Only 8 seats per seating, on the last Saturday and Sunday of every month. Pick your date and seating, and we'll confirm your khatlo.",
    note: "Rain or shine. If the weather doesn't cooperate, we move indoors to our family dining table.",
    seatHint: "Each khatlo seats two, one on each side of the board.",
    confirmText: "This is a request, not a live booking. We'll confirm your seats.",
    depositText: "[DEPOSIT_TEXT]",
    sendButton: "Send Request",
    whatsappButton: "Send on WhatsApp",
    whatsappGreeting: "Hello! I would like to book a khatlo.",
    thankYouTitle: "Thank you, your request is in.",
    thankYouText: "We'll confirm your seats and share the address soon.",
    againButton: "Make another request",
  },
  web3formsKey: "[WEB3FORMS_KEY]",      // free key from https://web3forms.com
};
