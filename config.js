/* ==================================================================
   CONFIG — the ONE file to edit. All text, times, prices, menus and
   photos live here.

   HOW TO EDIT
   - [SQUARE_BRACKETS] = a placeholder. Replace the whole thing,
     brackets included:   email: "[EMAIL]"  ->  email: "hello@site.com"
   - [EDIT] or [DRAFT – edit] = wording to check. The mark is for you:
     when text follows it, visitors see only the text. Delete the mark
     once you are happy. On menu lines it is a note after the //.
     Search this file for [ to find everything that is left.
   - Shortcuts inside any text: {name} {host} {town} become the values
     from section 1. Change the host or town once, it changes everywhere.
   - Keep the quotes "" and the comma at the end of each line.
     To use a quote mark inside text, write \"  like this: \"hello\"
   - Save, then reload. Page shows a red bar? There is a typo here,
     usually a missing quote or comma.

   CONTENTS (in page order, after the basics)
    1. Brand                      8. Menus
    2. Contact                    9. Waitlist and booking
    3. Seatings, dates, times    10. Our Story
    4. Hero                      11. Gallery
    5. How the evening goes      12. FAQ
    6. The chulo                 13. Hero photo cut-outs (optional)
    7. Two seasons               14. Small Gujarati words
   ================================================================== */
window.SITE_CONFIG = {

  /* ---------------- 1. BRAND ---------------- */
  name: "Khatlo",
  tagline: "Pull up a khatlo. {host}'s on the chulo.",
  host: "Ba",
  town: "[TOWN], NJ",
  welcomeLine: "ભલે પધાર્યા",
  welcomeEnglish: "You're always welcome.",
  // The hand-drawn door hanging (first section after the hero, and the footer)
  artwork: { src: "images/labh-shubh.webp", alt: "Hand-drawn Kathiawadi door hanging that reads Labh Shubh" },
  // The pair of bulls above Our Story
  bulls: { src: "images/bulls.webp", alt: "Drawing of two decorated bulls facing each other" },
  addressNote: "exact address shared after booking",


  /* ---------------- 2. CONTACT ---------------- */
  whatsappNumber: "15512637722",        // [EDIT] TEMPORARY TEST NUMBER. Digits only, country code first
  instagramHandle: "[@HANDLE]",         // for example "@khatlo.nj"
  email: "[EMAIL]",


  /* ---------------- 3. SEATINGS, DATES AND TIMES ----------------
     The names of the two seatings. Change them here and they change
     everywhere: switch, menu, booking, email and WhatsApp message.
     (The words "brunch" and "dinner" to the LEFT of the colons are
     labels the site uses internally. Leave those as they are.)       */
  seatings: {
    brunch: { gu: "શિરામણ", name: "Shiraman", english: "Brunch" },
    dinner: { gu: "વાળુ",    name: "Vaalu",    english: "Dinner" },
  },
  brunchTime: "[BRUNCH_TIME]",          // for example "11:00 AM"
  dinnerTime: "[DINNER_TIME]",          // for example "6:30 PM"

  /* Dates are automatic: the LAST Saturday and LAST Sunday of each month. */
  weekendsToShow: 3,                    // how many event weekends to list
  closeBookingDaysBefore: 1,            // 1 = no same-day requests. 0 = allow same-day
  timeZone: "America/New_York",

  /* SOLD-OUT SEATINGS. One line each: "YEAR-MONTH-DAY brunch" or "... dinner"
     (brunch = Shiraman, dinner = Vaalu)
     Example:
       soldOut: [
         "2027-01-30 dinner",
         "2027-01-31 brunch",
       ],                                                               */
  soldOut: [
  ],


  /* ---------------- 4. HERO ---------------- */
  hero: {
    text: "A Kathiawadi meal at our home in {town}, served on traditional khatlas, with bhakri and rotla made fresh in front of you.",
    note: "8 seats · Last Saturday & Sunday of every month",
  },
  startWith: "brunch",                  // which side the switch starts on: "brunch" (Shiraman) or "dinner" (Vaalu)

  // Words shown while the board and thalis arrive. Dish names come from the menus.
  sceneCaptions: {
    board: { name: "The wooden board", gu: "પાટિયું" },
    thali: { name: "A thali for each guest", gu: "થાળી" },
  },


  /* ---------------- 5. HOW THE EVENING GOES ----------------
     Four steps, in order. A drawing shows until you set a photo:
     square, about 600 x 600 px, for example "images/otlo.jpg".       */
  evening: {
    heading: "How the Evening Goes",
    steps: [
      { title: "Welcome on the Otlo",
        text: "Your evening starts on our front porch under the toran, with a glass of chaas, or cha if it's Shiraman.",
        photo: "[STEP_1_PHOTO]" },
      { title: "Take your khatlo",
        text: "Four khatlas, two guests each, facing each other across a wooden board, just like evenings in Kathiawad.",
        photo: "[STEP_2_PHOTO]" },
      { title: "Live from {host}'s Chulo",
        text: "{host} makes bhakri or bajri no rotlo right beside you and serves it hot, straight onto your thali.",
        photo: "[STEP_3_PHOTO]" },
      { title: "Stay a while",
        text: "After the meal there's room to linger, with mukhwas, another cup of cha and good conversation.",
        photo: "[STEP_4_PHOTO]" },
    ],
  },


  /* ---------------- 6. THE CHULO ---------------- */
  chulo: {
    heading: "{host}'s Chulo",
    text: "Every bhakri and every rotlo is patted by hand and cooked on the spot. No reheating, no shortcuts. Made the way it's made at home in Kathiawad.",
    photo: "images/chulo.jpg",          // upright 3:4, about 1200 x 1600 px
    photoAlt: "Clay chulo in a mud-walled kitchen, lined with brass thalis and pots",
  },


  /* ---------------- 7. TWO SEASONS ---------------- */
  seasons: {
    heading: "Two Seasons",
    cards: [
      { name: "Khatlo Season", months: "[APRIL–OCTOBER]",
        text: "Outdoors in our backyard, on khatlas, with the chulo going beside you." },
      { name: "Ghar Season", months: "[NOVEMBER–MARCH]",
        text: "Indoors around our family dining table. Cozy, warm, and rotla straight from the stove." },
    ],
  },


  /* ---------------- 8. MENUS ----------------
     name = English, gu = Gujarati (can be ""), line = one short line.
     Add a dish: copy a whole { ... }, line. Remove one: delete its line.
     spot = where the dish appears on the thali in the hero drawing:
            "bread", "bowl" or "drink". Use each spot once per menu.  */
  menuHeading: "Menu",
  menuNote: "Menus change with the season. Tell us about allergies or dietary needs when you book.",

  // Shiraman (brunch)
  brunchMenu: {
    price: "[PRICE]",                   // for example "$45". Shown as "$45 per person"
    intro: "The Kathiawadi morning meal: slow, hearty, and best with a second cup of cha.",
    groups: [
      { title: "Live from the Chulo", dishes: [
        { spot: "bread", name: "Bhakri", gu: "ભાખરી", line: "Hand-patted and crisp, served hot with makhan." },                  // [EDIT]
      ] },
      { title: "Sides", dishes: [
        { name: "Handvo", gu: "હાંડવો", line: "Savory baked lentil and rice cake, golden at the edges." },                       // [EDIT]
        { name: "Methi Thepla", gu: "મેથી થેપલા", line: "Soft, spiced fenugreek flatbread." },                                   // [EDIT]
        { spot: "bowl", name: "Chundo", gu: "છૂંદો", line: "Sweet and tangy grated mango pickle." },                              // [EDIT]
      ] },
      { title: "Something Sweet", dishes: [
        { name: "Sukhdi", gu: "સુખડી", line: "The classic Kathiawadi sweet of wheat, ghee and gol." },                           // [EDIT]
      ] },
      { title: "To Drink", dishes: [
        { spot: "drink", name: "Cha", gu: "ચા", line: "Masala cha, poured from the kitli." },                                    // [EDIT]
      ] },
    ],
  },

  // Vaalu (dinner)
  dinnerMenu: {
    price: "[PRICE]",
    intro: "The village evening meal: bajri no rotlo, a spoon of white makhan and a pinch of gol.",
    groups: [
      { title: "Live from the Chulo", dishes: [
        { spot: "bread", name: "Bajri no Rotlo", gu: "બાજરીનો રોટલો", line: "Pearl millet flatbread, patted by hand and cooked on the chulo." }, // [EDIT]
      ] },
      { title: "Sides", dishes: [
        { spot: "bowl", name: "Ringan no Olo", gu: "રીંગણનો ઓળો", line: "Smoky roasted eggplant bharthu." },                     // [EDIT]
        { name: "Sev Tameta nu Shaak", gu: "સેવ ટામેટાનું શાક", line: "Tangy tomato curry topped with crunchy sev." },            // [EDIT]
        { name: "Khichdi & Kadhi", gu: "ખીચડી અને કઢી", line: "Comforting and simple, the way it's served at home." },           // [EDIT]
        { name: "Lasan Chutney & Dungli", gu: "લસણની ચટણી અને ડુંગળી", line: "Fiery garlic chutney and fresh onion." },          // [EDIT]
      ] },
      { title: "Something Sweet", dishes: [
        { name: "Shiro", gu: "શીરો", line: "Warm semolina halwa with ghee." },                                                   // [EDIT]
      ] },
      { title: "To Drink", dishes: [
        { spot: "drink", name: "Chaas", gu: "છાશ", line: "Spiced buttermilk, cool and fresh." },                                 // [EDIT]
      ] },
    ],
  },


  /* ---------------- 9. WAITLIST AND BOOKING ----------------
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
    thankYouText: "We'll reach out before the next Khatlo weekend.",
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


  /* ---------------- 10. OUR STORY ----------------
     One line per paragraph. Add as many as you like.
     Photos: 4:5 portrait, about 1000 x 1250 px, under 200 KB.
     src = path, for example "images/family.jpg". alt = a few words
     describing the photo. A drawn placeholder shows until src is set. */
  storyHeading: "Our Story",
  story: [
    "[DRAFT – edit] {name} started around our own family table. In Kathiawad, the day ends on a khatlo, with fresh rotla, a little gossip and family close by. We wanted to share that feeling with anyone who misses home, and with anyone who's never had it.",
  ],
  storyPhotos: [
    { src: "[STORY_PHOTO_1]", alt: "[STORY_PHOTO_1_ALT]" },
    { src: "[STORY_PHOTO_2]", alt: "[STORY_PHOTO_2_ALT]" },
  ],


  /* ---------------- 11. GALLERY ----------------
     Same photo size as Our Story. caption = the small line under it,
     for example "Navratri · Vaalu".                                   */
  galleryHeading: "From Our Khatlas",
  galleryLink: "See more on Instagram",
  galleryPhotos: [
    { src: "[GALLERY_PHOTO_1]", alt: "[GALLERY_PHOTO_1_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
    { src: "[GALLERY_PHOTO_2]", alt: "[GALLERY_PHOTO_2_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
    { src: "[GALLERY_PHOTO_3]", alt: "[GALLERY_PHOTO_3_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
    { src: "[GALLERY_PHOTO_4]", alt: "[GALLERY_PHOTO_4_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
    { src: "[GALLERY_PHOTO_5]", alt: "[GALLERY_PHOTO_5_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
    { src: "[GALLERY_PHOTO_6]", alt: "[GALLERY_PHOTO_6_ALT]", caption: "[Occasion] · [Shiraman/Vaalu]" },
  ],


  /* ---------------- 12. FAQ ---------------- */
  faqHeading: "Questions",
  faq: [
    { question: "Do I have to sit on the khatlo?",
      answer: "Not at all. Let us know when you book and we'll have a comfortable chair ready for you." },
    { question: "Can you accommodate dietary needs?",
      answer: "[EDIT] Everything is vegetarian. Tell us about allergies or needs like Jain or no onion and garlic when you book, and we'll do our best." },
    { question: "What if the weather isn't good?",
      answer: "Rain or shine, your meal is on. If the weather doesn't cooperate, we move indoors to our family dining table, with the same menu, fresh bhakri and rotla straight from the stove, and the same warm welcome. We'll let you know a day before." },
    { question: "What should I wear?",
      answer: "Something comfortable for sitting cross-legged. Traditional wear is always welcome, never required." },
    { question: "Where are you located?",
      answer: "In {town}. We share the exact address once your booking is confirmed." },
    { question: "Anything to know about visiting?",
      answer: "It's our home, so we kindly ask guests to take their shoes off inside." },
    { question: "What's your cancellation policy?",
      answer: "[EDIT]" },
  ],


  /* ---------------- 13. HERO PHOTO CUT-OUTS (optional) ----------------
     Each one replaces a drawing in the hero. Use PNG or WebP with a
     transparent background, all shot from the same angle (about 45
     degrees above, straight on). Swap them all together so photos and
     drawings do not mix. Sizes are in README.md.                      */
  heroPhotos: {
    khatlo:     "[HERO_KHATLO_PHOTO]",
    board:      "[HERO_BOARD_PHOTO]",
    thali:      "[HERO_THALI_PHOTO]",
    bhakri:     "[HERO_BHAKRI_PHOTO]",
    brunchBowl: "[HERO_BRUNCH_BOWL_PHOTO]",
    cha:        "[HERO_CHA_PHOTO]",
    rotlo:      "[HERO_ROTLO_PHOTO]",
    bharthu:    "[HERO_BHARTHU_PHOTO]",
    chaas:      "[HERO_CHAAS_PHOTO]",
  },


  /* ---------------- 14. SMALL GUJARATI WORDS (above the headings) ---------------- */
  gujarati: {
    evening: "આવો, બેસો",               // come, sit
    chulo:   "ચૂલો",                    // the clay stove
    seasons: "ઋતુ",                     // season
    menu:    "ભાણું",                    // a served meal
    book:    "તમારો ખાટલો",              // your khatlo
    story:   "અમારી વાત",                // our story
    gallery: "આંગણું",                   // courtyard
    faq:     "પૂછપરછ",                   // questions
  },
};
