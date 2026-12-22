/* ==================================================================
   CONFIG — the ONE file to edit. Everything changeable lives here.

   HOW TO EDIT
   - Anything in [SQUARE_BRACKETS] is a placeholder. Replace the whole
     thing, brackets included:   name: "[NAME]"   ->   name: "Delo"
   - Keep the quotes "" and the comma at the end of each line.
   - To use a quote mark inside text, write \"  like this: \"hello\"
   - Save, then reload the page. Page shows a red bar? There is a typo
     here, usually a missing quote or comma.

   CONTENTS
    1. Basics            6. Menus
    2. Contact           7. Our Story
    3. Names and dates   8. Photos
    4. Booking           9. FAQ
    5. The Experience   10. Small wording (already filled in)
   ================================================================== */
window.SITE_CONFIG = {

  /* ---------------- 1. BASICS ---------------- */
  name: "[NAME]",
  tagline: "[TAGLINE]",
  welcomeLine: "ભલે પધાર્યા",          // [WELCOME_LINE] Gujarati greeting: hero, end of the hero scroll, footer
  town: "[TOWN]",
  state: "NJ",
  addressNote: "exact address shared after booking",


  /* ---------------- 2. CONTACT ---------------- */
  whatsappNumber: "15512637722",        // TEMPORARY TEST NUMBER. Digits only, country code first
  instagramHandle: "[@HANDLE]",         // for example "@delo.nj"
  email: "[EMAIL]",


  /* ---------------- 3. SEATING NAMES, DATES AND TIMES ----------------
     The names of the two seatings. Change them here and they change
     everywhere: switch, menu, booking, email and WhatsApp message.
     (The words "brunch" and "dinner" to the LEFT of the colons are
     labels the site uses internally. Leave those as they are.)       */
  seatings: {
    brunch: { gu: "શિરામણ", name: "Shiraman", english: "Brunch" },
    dinner: { gu: "વાળુ",    name: "Vaalu",    english: "Dinner" },
  },

  /* Dates are automatic: the LAST Saturday and LAST Sunday of each month. */
  brunchTime: "[BRUNCH_TIME]",          // for example "11:00 AM"
  dinnerTime: "[DINNER_TIME]",          // for example "6:30 PM"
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


  /* ---------------- 4. BOOKING ---------------- */
  web3formsKey: "[WEB3FORMS_KEY]",      // free key from https://web3forms.com
  brunchPrice: "[BRUNCH_PRICE]",        // for example "$45"
  dinnerPrice: "[DINNER_PRICE]",
  depositText: "[DEPOSIT_TEXT]",
  confirmText: "This is a request, not a live booking. We'll confirm your seats.",
  thankYouTitle: "Thank you, your request is in.",
  thankYouText: "We'll confirm your seats and share the address soon.",


  /* ---------------- 5. THE EXPERIENCE ---------------- */
  experience: {
    intro: "An evening in a Kathiawadi courtyard. You sit on a traditional khatlo, lean back on a takiya, and eat from a wooden board set across the middle.",
    seating: "Two guests share each khatlo, one on each side of the board.",
    duration: "[DURATION]",             // for example "About 2 hours"
    expect: "The board is set, then the thali, then the food arrives one item at a time.",
    chairOption: "[CHAIR_OPTION_TEXT]", // for guests who would rather not sit on a khatlo
  },


  /* ---------------- 6. MENUS ----------------
     name = English, gu = Gujarati (can be ""), line = one short line.
     spot = where the dish appears on the thali in the hero drawing:
            "bread", "bowl" or "drink". Use each spot once per menu.
     Add a dish: copy a whole { ... }, line. Remove one: delete its line.  */
  dietaryText: "[DIETARY_TEXT]",

  // Shiraman (brunch)
  brunchMenu: [
    { spot: "bread", name: "Bhakri",          gu: "ભાખરી", line: "Thick, crisp wheat flatbread." },
    { spot: "bowl",  name: "[BRUNCH_ITEM_2]", gu: "",      line: "[BRUNCH_ITEM_2_LINE]" },
    { spot: "drink", name: "Cha",             gu: "ચા",    line: "Hot, milky and spiced." },
    {                name: "[BRUNCH_ITEM_4]", gu: "",      line: "[BRUNCH_ITEM_4_LINE]" },
    {                name: "[BRUNCH_ITEM_5]", gu: "",      line: "[BRUNCH_ITEM_5_LINE]" },
  ],

  // Vaalu (dinner)
  dinnerMenu: [
    { spot: "bread", name: "Bajri no rotlo",  gu: "બાજરીનો રોટલો", line: "Hand-patted pearl millet flatbread." },
    { spot: "bowl",  name: "Bharthu",         gu: "ભરથું",          line: "Smoky roasted eggplant, mashed and spiced." },
    { spot: "drink", name: "Chaas",           gu: "છાશ",           line: "Cool, salted buttermilk." },
    {                name: "[DINNER_ITEM_4]", gu: "",              line: "[DINNER_ITEM_4_LINE]" },
    {                name: "[DINNER_ITEM_5]", gu: "",              line: "[DINNER_ITEM_5_LINE]" },
  ],


  /* ---------------- 7. OUR STORY ----------------
     One line per paragraph. Add as many as you like. */
  story: [
    "[STORY_TEXT]",
  ],


  /* ---------------- 8. PHOTOS ----------------
     Put files in the images/ folder, then write the path as src,
     for example "images/courtyard.jpg". alt = describe the photo in a few words.
     Story and gallery: 4:5 portrait, about 1000 x 1250 px, under 200 KB.
     A drawn placeholder shows until a real path is set.               */
  storyPhotos: [
    { src: "[STORY_PHOTO_1]", alt: "[STORY_PHOTO_1_ALT]" },
    { src: "[STORY_PHOTO_2]", alt: "[STORY_PHOTO_2_ALT]" },
  ],

  galleryPhotos: [
    { src: "[GALLERY_PHOTO_1]", alt: "[GALLERY_PHOTO_1_ALT]" },
    { src: "[GALLERY_PHOTO_2]", alt: "[GALLERY_PHOTO_2_ALT]" },
    { src: "[GALLERY_PHOTO_3]", alt: "[GALLERY_PHOTO_3_ALT]" },
    { src: "[GALLERY_PHOTO_4]", alt: "[GALLERY_PHOTO_4_ALT]" },
    { src: "[GALLERY_PHOTO_5]", alt: "[GALLERY_PHOTO_5_ALT]" },
    { src: "[GALLERY_PHOTO_6]", alt: "[GALLERY_PHOTO_6_ALT]" },
  ],

  /* HERO CUT-OUTS (optional). Each one replaces a drawing in the hero.
     Use PNG or WebP with a transparent background, all shot from the same
     angle (about 45 degrees above, straight on). Swap them all together
     so that photos and drawings do not mix. Sizes are in README.md.    */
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


  /* ---------------- 9. FAQ ---------------- */
  faq: [
    { question: "How does sitting on a khatlo work?",  answer: "[FAQ_SITTING]" },
    { question: "Can you cater to dietary needs?",     answer: "[FAQ_DIETARY]" },
    { question: "What should I wear?",                 answer: "[FAQ_WHAT_TO_WEAR]" },
    { question: "Where is it?",                        answer: "[FAQ_LOCATION]" },
    { question: "What if I need to cancel?",           answer: "[FAQ_CANCELLATION]" },
  ],


  /* ---------------- 10. SMALL WORDING (already filled in) ---------------- */
  startWith: "brunch",                  // which side the switch starts on: "brunch" (Shiraman) or "dinner" (Vaalu)

  // Small Gujarati words above the section headings
  gujarati: {
    experience: "અનુભવ",               // experience
    menu:       "ભાણું",                // a served meal
    book:       "તમારો ખાટલો",          // your khatlo
    story:      "અમારી વાત",            // our story
    gallery:    "આંગણું",               // courtyard
    faq:        "પૂછપરછ",               // questions
  },

  // Words shown in the hero while the board and thalis arrive
  sceneCaptions: {
    board: { name: "The wooden board", gu: "પાટિયું" },
    thali: { name: "A thali for each guest", gu: "થાળી" },
  },
};
