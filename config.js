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
    6. Live kitchen
    7. Two seasons
   ================================================================== */
window.SITE_CONFIG = {

  /* ---------------- 1. BRAND ---------------- */
  name: "Khatlo",
  tagline: "Pull up a khatlo. {host}'s on the chulo.",
  claim: "New Jersey's first Kathiawadi Gujarati supper club",   // under the hero and in the footer
  host: "Ba",
  town: "[TOWN], NJ",
  // Every bilingual label on the site is a pair like this one: gujarati + english
  welcome: { gujarati: "ભલે પધાર્યા", english: "You're always welcome." },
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


  /* ---------------- 4. HERO ----------------
     Pictures: put your files in images/hero/ (names and sizes in README.md).
     The name, greeting and tagline come from section 1.               */
  startWith: "dinner",                  // light and menu shown first: "dinner" (dusk) or "brunch" (morning)


  /* ---------------- 5. HOW THE EVENING GOES ----------------
     Four steps, in order. A drawing shows until you set a photo:
     square, about 600 x 600 px, for example "images/porch.jpg".       */
  evening: {
    heading: { gujarati: "આવો, બેસો", english: "How the Evening Goes" },
    steps: [
      { label: { gujarati: "ઓટલો", english: "Front Porch" },
        text: "Your evening starts on our front porch, under a festive door hanging, with a glass of spiced buttermilk, or hot tea if you're here for brunch.",
        photo: "[STEP_1_PHOTO]" },
      { label: { gujarati: "ખાટલો", english: "Cot" },
        text: "Four woven cots, two guests each, facing each other across a wooden board, just like evenings in Kathiawad.",
        photo: "[STEP_2_PHOTO]" },
      { label: { gujarati: "ચૂલો", english: "Live Kitchen" },
        text: "{host} makes flatbread by hand right beside you and serves it hot, straight onto your plate.",
        photo: "[STEP_3_PHOTO]" },
      { label: { gujarati: "નિરાંત", english: "Stay a While" },
        text: "After the meal there's room to linger, with sweet fennel seeds, another cup of tea and good conversation.",
        photo: "[STEP_4_PHOTO]" },
    ],
  },


  /* ---------------- 6. LIVE KITCHEN ---------------- */
  chulo: {
    heading: { gujarati: "ચૂલો", english: "Live Kitchen" },
    text: "Every flatbread, wheat or millet, is patted by hand and cooked on the spot. No reheating, no shortcuts. Made the way it's made at home in Kathiawad.",
    photo: "images/chulo.jpg",          // upright 3:4, about 1200 x 1600 px
    photoAlt: "Clay stove in a mud-walled kitchen, lined with brass plates and pots",
  },


  /* ---------------- 7. TWO SEASONS ---------------- */
  seasons: {
    heading: { gujarati: "ઋતુ", english: "Two Seasons" },
    cards: [
      { label: { gujarati: "ખાટલો", english: "Outdoor Season" }, months: "[APRIL–OCTOBER]",
        text: "Outdoors in our backyard, on woven cots, with the clay stove going beside you." },
      { label: { gujarati: "ઘર", english: "Home Season" }, months: "[NOVEMBER–MARCH]",
        text: "Indoors around our family dining table. Cozy, warm, and flatbread straight from the stove." },
    ],
  },


  /* ---------------- 8. MENUS ----------------
     Each dish: gujarati, english, and line = one short line.
     options = choices listed under a dish (optional).
     Add a dish: copy a whole { ... }, line. Remove one: delete its line. */
  menuHeading: { gujarati: "ભાણું", english: "Menu" },
  menuNote: "Menus change with the season. Tell us about allergies or dietary needs when you book.",

  // Brunch
  brunchMenu: {
    price: "[PRICE]",                   // for example "$45". Shown as "$45 per person"
    intro: "The Kathiawadi morning meal: slow, hearty, and best with a second cup of tea.",
    groups: [
      { title: "Fresh from the Clay Stove", dishes: [
        { gujarati: "ભાખરી", english: "Crisp Flatbread", line: "Patted by hand, served hot with white butter." }, // [EDIT]
      ] },
      { title: "Sides", dishes: [
        { gujarati: "હાંડવો", english: "Savory Lentil Cake", line: "Lentils and rice, baked golden at the edges." }, // [EDIT]
        { gujarati: "મેથી થેપલા", english: "Fenugreek Flatbread", line: "Soft and gently spiced." }, // [EDIT]
        { gujarati: "છૂંદો", english: "Mango Pickle", line: "Grated mango, sweet and tangy." }, // [EDIT]
      ] },
      { title: "Something Sweet", dishes: [
        { gujarati: "સુખડી", english: "Wheat & Jaggery Fudge", line: "The classic Kathiawadi sweet, made with ghee." }, // [EDIT]
      ] },
      { title: "To Drink", dishes: [
        { gujarati: "ચા", english: "Spiced Tea", line: "Poured hot from the kettle." }, // [EDIT]
      ] },
    ],
  },

  // Dinner
  dinnerMenu: {
    price: "[PRICE]",
    intro: "The village evening meal: millet flatbread, a spoon of white butter and a pinch of jaggery.",
    groups: [
      { title: "Fresh from the Clay Stove", dishes: [
        { gujarati: "બાજરીનો રોટલો", english: "Pearl Millet Flatbread", line: "Patted by hand and cooked on the clay stove." }, // [EDIT]
      ] },
      { title: "Sides", dishes: [
        { gujarati: "રીંગણનો ઓળો", english: "Roasted Eggplant", line: "Mashed, soft and smoky." }, // [EDIT]
        { gujarati: "સેવ ટામેટાનું શાક", english: "Tomato Curry", line: "Tangy, topped with crunchy chickpea noodles." }, // [EDIT]
        { gujarati: "ખીચડી અને કઢી", english: "Rice & Lentils with Yogurt Curry", line: "Comforting and simple, the way it's served at home." }, // [EDIT]
        { gujarati: "લસણની ચટણી અને ડુંગળી", english: "Garlic Chutney & Onion", line: "Fiery chutney with fresh onion." }, // [EDIT]
      ] },
      { title: "Something Sweet", dishes: [
        { gujarati: "શીરો", english: "Semolina Pudding", line: "Served warm, with ghee." }, // [EDIT]
        { gujarati: "ગોળો", english: "Live Gola",
          line: "Shaved fresh on our classic green gola machine, straight from India. Pick your syrup.",
          options: ["Kala Khatta", "Rose", "Orange"] },         // [EDIT] syrups
      ] },
      { title: "To Drink", dishes: [
        { gujarati: "છાશ", english: "Spiced Buttermilk", line: "Cool and fresh." }, // [EDIT]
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
    heading: { gujarati: "તમારો ખાટલો", english: "Save Me a Khatlo" },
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
    heading: { gujarati: "તમારો ખાટલો", english: "Book a Khatlo" },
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
  storyHeading: { gujarati: "અમારી વાત", english: "Our Story" },
  story: [
    "[DRAFT – edit] {name} started around our own family table. In Kathiawad, the day ends on a khatlo, with fresh flatbread, a little gossip and family close by. We wanted to share that feeling with anyone who misses home, and with anyone who's never had it.",
  ],
  storyPhotos: [
    { src: "[STORY_PHOTO_1]", alt: "[STORY_PHOTO_1_ALT]" },
    { src: "[STORY_PHOTO_2]", alt: "[STORY_PHOTO_2_ALT]" },
  ],


  /* ---------------- 11. GALLERY ----------------
     Same photo size as Our Story. caption = the small line under it,
     for example "Navratri · Dinner".                                   */
  galleryHeading: { gujarati: "આંગણું", english: "From Our Courtyard" },
  galleryLink: "See more on Instagram",
  galleryPhotos: [
    { src: "[GALLERY_PHOTO_1]", alt: "[GALLERY_PHOTO_1_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
    { src: "[GALLERY_PHOTO_2]", alt: "[GALLERY_PHOTO_2_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
    { src: "[GALLERY_PHOTO_3]", alt: "[GALLERY_PHOTO_3_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
    { src: "[GALLERY_PHOTO_4]", alt: "[GALLERY_PHOTO_4_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
    { src: "[GALLERY_PHOTO_5]", alt: "[GALLERY_PHOTO_5_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
    { src: "[GALLERY_PHOTO_6]", alt: "[GALLERY_PHOTO_6_ALT]", caption: "[Occasion] · [Brunch/Dinner]" },
  ],


  /* ---------------- 12. FAQ ---------------- */
  faqHeading: { gujarati: "પૂછપરછ", english: "Questions" },
  faq: [
    { question: "Do I have to sit on the khatlo?",
      answer: "Not at all. Let us know when you book and we'll have a comfortable chair ready for you." },
    { question: "Can you accommodate dietary needs?",
      answer: "[EDIT] Everything is vegetarian. Tell us about allergies or needs like Jain or no onion and garlic when you book, and we'll do our best." },
    { question: "What if the weather isn't good?",
      answer: "Rain or shine, your meal is on. If the weather doesn't cooperate, we move indoors to our family dining table, with the same menu, fresh flatbread straight from the stove, and the same warm welcome. We'll let you know a day before." },
    { question: "What should I wear?",
      answer: "Something comfortable for sitting cross-legged. Traditional wear is always welcome, never required." },
    { question: "Where are you located?",
      answer: "In {town}. We share the exact address once your booking is confirmed." },
    { question: "Anything to know about visiting?",
      answer: "It's our home, so we kindly ask guests to take their shoes off inside." },
    { question: "What's your cancellation policy?",
      answer: "[EDIT]" },
  ],
};
