/* ==================================================================
   SCRIPT — plain JavaScript, no libraries. Text and settings live in
   config.js; you should rarely need to edit this file.

   CONTENTS
    1. Helpers
    2. Fill the page from config.js
    3. Upcoming dates and seating buttons
    4. Header, Shiraman and Vaalu scenes
    5. Booking: dates, seating, seat map (not shown in waitlist mode)
    6. Waitlist and booking: checks and sending
   ================================================================== */
(function () {
  'use strict';

  var config = window.SITE_CONFIG;
  if (!config) {
    var bar = document.createElement('p');
    bar.className = 'notice-bar';
    bar.textContent = 'config.js could not be read. Check it for a missing quote or comma.';
    document.body.prepend(bar);
    return;
  }


  // Waitlist or full booking? config.active holds the wording of the one in use
  var WAITLIST = config.WAITLIST_MODE === true;
  config.active = WAITLIST ? config.waitlist : config.booking;
  document.documentElement.setAttribute('data-mode', WAITLIST ? 'waitlist' : 'booking');
  document.querySelectorAll('body [data-mode]').forEach(function (part) {
    part.hidden = part.getAttribute('data-mode') !== document.documentElement.getAttribute('data-mode');
  });


  /* ---------------- 1. HELPERS ---------------- */
  function byId(id) { return document.getElementById(id); }

  // "dessert.line" -> config.dessert.line
  function lookup(path) {
    return path.split('.').reduce(function (value, key) { return value == null ? value : value[key]; }, config);
  }

  // Text ready to show: fills in {name} {host} {town}, and hides an [EDIT] or
  // [DRAFT – edit] mark when real text follows it
  function display(value) {
    return String(value == null ? '' : value)
      .replace(/^\s*\[(EDIT|DRAFT)[^\]]*\]\s+(?=\S)/i, '')
      .replace(/\{(name|host|town)\}/g, function (whole, key) { return config[key]; });
  }

  // { gujarati: "વાળુ", english: "Dinner" } -> the two words with a dot between
  function labelParts(label) {
    return [make('span', { lang: 'gu' }, label.gujarati), ' ', make('span', {}, ['·', ' ' + display(label.english)])];
  }

  // True while a value is still a [PLACEHOLDER] or empty
  function isPlaceholder(value) { return !value || /^\s*\[.*\]\s*$/.test(value); }

  // make('p', { class: 'x' }, 'text' or [children])
  function make(tag, attributes, content) {
    var element = document.createElement(tag);
    Object.keys(attributes || {}).forEach(function (key) { element.setAttribute(key, attributes[key]); });
    if (Array.isArray(content)) { content.forEach(function (child) { if (child) { element.append(child); } }); }
    else if (content != null) { element.textContent = display(content); }
    return element;
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


  /* ---------------- 2. FILL THE PAGE FROM CONFIG.JS ----------------
     data-text="town" in index.html shows config.town, and so on. */
  function fillText() {
    document.querySelectorAll('[data-text]').forEach(function (element) {
      var value = lookup(element.getAttribute('data-text'));
      if (value != null) { element.textContent = display(value); }
    });
    // data-label: a { gujarati, english } pair, shown as "વાળુ · Dinner"
    document.querySelectorAll('[data-label]').forEach(function (element) {
      element.replaceChildren.apply(element, labelParts(lookup(element.getAttribute('data-label'))));
    });
  }

  // The line under the Shiraman button: two short lines on phones, one line on wider screens
  function fillStrip() {
    var parts = display(config.scenes.strip).split(' · '), half = Math.ceil(parts.length / 2);
    byId('both-seatings').replaceChildren(make('span', { class: 'strip__half' }, parts.slice(0, half).join(' · ')),
      make('span', { class: 'strip__dot' }, ' · '), make('span', { class: 'strip__half' }, parts.slice(half).join(' · ')));
  }

  function fillQuestions() {
    config.FAQ.forEach(function (entry) {
      byId('faq-list').append(make('details', { class: 'faq__item' }, [make('summary', {}, display(entry.question)), make('p', {}, display(entry.answer))]));
    });
  }

  // Only real photos count. None yet = the section and its menu link stay hidden
  function fillMemories() {
    var photos = config.MEMORIES.filter(function (memory) { return !isPlaceholder(memory.photo); });
    byId('memories').hidden = byId('nav-memories').hidden = !photos.length;
    photos.forEach(function (memory) {
      byId('memories-list').append(make('li', { class: 'memory' }, [make('figure', {}, [
        make('img', { src: memory.photo, alt: isPlaceholder(memory.alt) ? '' : memory.alt, width: 800, height: 800, loading: 'lazy', decoding: 'async' }),
        isPlaceholder(memory.caption) ? null : make('figcaption', {}, memory.caption)
      ])]));
    });
  }

  var whatsappDigits = String(config.whatsappNumber).replace(/\D/g, '');

  function fillContact() {
    function set(id, text, href) {
      byId(id).textContent = text;
      if (href) { byId(id).href = href; }   // placeholders stay plain text, never a broken link
    }
    var us = whatsappDigits.match(/^1(\d{3})(\d{3})(\d{4})$/);
    set('footer-whatsapp', us ? '(' + us[1] + ') ' + us[2] + '-' + us[3] : '+' + whatsappDigits, 'https://wa.me/' + whatsappDigits);
    var instagram = isPlaceholder(config.instagramHandle) ? '' : 'https://instagram.com/' + config.instagramHandle.replace(/^@/, '');
    set('footer-instagram', config.instagramHandle, instagram);
    set('footer-email', config.email, isPlaceholder(config.email) ? '' : 'mailto:' + config.email);
  }


  /* ---------------- 3. UPCOMING DATES AND SEATING BUTTONS ----------------
     Dates are handled as plain calendar days ("2027-01-30") so a visitor
     in another time zone still sees the right day. */
  var DAY = 86400000;
  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Today's date where the supper club is
  function today() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: config.timeZone, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(new Date()).forEach(function (part) { parts[part.type] = Number(part.value); });
    return Date.UTC(parts.year, parts.month - 1, parts.day);
  }

  function describeDay(time, weekend) {
    var date = new Date(time);
    var short = WEEKDAYS[date.getUTCDay()] + ' ' + MONTHS[date.getUTCMonth()] + ' ' + date.getUTCDate();
    return {
      id: date.toISOString().slice(0, 10), short: short, full: short + ', ' + date.getUTCFullYear(),
      times: { brunch: known(weekend.shiramanTime), dinner: known(weekend.vaaluStart) }
    };
  }
  function known(value) { return isPlaceholder(value) ? '' : value; }

  // Weekends still open, as lists of days: [[Sat, Sun], [Sat, Sun], ...]
  function upcomingWeekends() {
    var firstOpen = today() + config.closeBookingDaysBefore * DAY;
    return config.UPCOMING_DATES
      .filter(function (weekend) { return !isPlaceholder(weekend.date) && !isNaN(Date.parse(weekend.date)); })
      .sort(function (a, b) { return Date.parse(a.date) - Date.parse(b.date); })
      .map(function (weekend) {
        var saturday = Date.parse(weekend.date);
        return [saturday, saturday + DAY]
          .filter(function (time) { return time >= firstOpen; })
          .map(function (time) { return describeDay(time, weekend); });
      })
      .filter(function (days) { return days.length; });
  }

  var soldOut = config.soldOut.map(function (entry) { return entry.trim().toLowerCase().replace(/\s+/g, ' '); });
  function isSoldOut(dayId, seating) { return soldOut.indexOf(dayId + ' ' + seating) !== -1; }

  var weekends = upcomingWeekends();

  // "Save a Khatlo for Vaalu": fills in the seating, then the link scrolls to the form
  function initSeatingButtons() {
    document.querySelectorAll('.js-save').forEach(function (button) {
      var key = button.dataset.seating;
      button.textContent = config.scenes.button + ' ' + config.seatings[key].name;
      button.addEventListener('click', function () {
        if (!byId('booking-thanks').hidden) { startAgain(); }
        if (WAITLIST) { byId('prefer-' + key).checked = true; }
        else if (!byId('seating-' + key).disabled) { byId('seating-' + key).click(); }
      });
    });
  }


  /* ---------------- 4. HEADER, SHIRAMAN AND VAALU SCENES ---------------- */
  // On phones the header slides in after the hero
  function initHeader() {
    var hero = byId('hero');
    function update() { byId('site-header').classList.toggle('is-past-hero', hero.getBoundingClientRect().bottom < window.innerHeight * 0.4); }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* One sun for both scenes, on one curve (half an ellipse) in the sky behind them: up from
     behind the left hills at Shiraman, over, and down behind the right hills at Vaalu.
     Scrolling moves it. angle = place on the curve, 0 left end, 90 top, 180 right end.
     The timing comes from where the words are: it crosses in the open sky between Shiraman's
     words and Vaalu's, then comes down on the right of Vaalu's words, never behind them. */
  function initSun() {
    var day = byId('day'), stage = byId('stage'), sun = stage.querySelector('.sun');
    var evening = stage.querySelectorAll('.js-evening');   // sky and hills
    var warm = stage.querySelectorAll('.js-warm');         // yellow to orange-gold
    var curve, start, vaalu, points, queued = false;

    // The string lights come on one by one, left to right
    var lights = document.querySelector('.lights');
    Array.from(lights.querySelectorAll('.glow')).map(function (glow) { return glow.parentNode; }).sort(function (a, b) {
      return a.getAttribute('transform').match(/[-\d.]+/)[0] - b.getAttribute('transform').match(/[-\d.]+/)[0];
    }).forEach(function (bulb, i) { bulb.style.setProperty('--n', i); });

    function rad(angle) { return angle * Math.PI / 180; }
    function left(angle) { return curve.middle - curve.wide * Math.cos(rad(angle)); }
    function top(angle) { return curve.base - curve.tall * Math.sin(rad(angle)); }

    function measure() {
      var sky = stage.getBoundingClientRect(), origin = day.getBoundingClientRect().top;
      var hills = stage.querySelector('.hills').getBoundingClientRect();
      var radius = stage.querySelector('.sun__disc').offsetWidth / 2, gap = radius + 8;
      var horizon = hills.top - sky.top, high = horizon / 0.78;
      var line = document.querySelector('#dinner-words .scene__line').getBoundingClientRect();
      var title = byId('dinner-title').getBoundingClientRect().top - origin;
      var words = byId('brunch-words').getBoundingClientRect().bottom - origin;
      var hillLeft = horizon + 0.31 * hills.height, hillRight = horizon + 0.26 * hills.height;

      start = origin + window.scrollY - parseFloat(getComputedStyle(stage).top);
      vaalu = byId('dinner').offsetTop;
      curve = { middle: sky.width / 2, wide: Math.min(0.42 * sky.width, sky.width / 2 - radius - 2), base: hillLeft + radius + 6 };
      curve.tall = curve.base - 0.5 * high - radius;   // a low curve: the sun stays in the lower half

      var up = 42;                                                     // risen, when Shiraman fills the screen
      while (up > 12 && top(up) < words + gap) { up -= 1; }             // below Shiraman's words
      var down = 180 - Math.asin(Math.max(0.05, (curve.base - hillRight) / curve.tall)) * 180 / Math.PI;   // half set, when Vaalu fills the screen
      var past = Math.acos(Math.max(-0.95, -(line.right - sky.left + gap - curve.middle) / curve.wide)) * 180 / Math.PI;   // just right of Vaalu's words
      var pastAt = Math.min(vaalu * (past - up) / (down - up), title - gap - top(past));
      points = [[-0.35 * high, 0], [0, up], [pastAt, past], [vaalu, down], [vaalu + 0.25 * high, 180]];
    }

    // A smooth, always forward line through the points: scroll distance to angle
    function slope(i) {
      if (i === 0 || i === points.length - 1) { return 0; }
      var a = (points[i][1] - points[i - 1][1]) / (points[i][0] - points[i - 1][0]);
      var b = (points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]);
      return Math.min((a + b) / 2, 3 * Math.min(a, b));   // even pace, never backwards
    }
    function angleAt(y) {
      var i = 1;
      while (i < points.length - 1 && y > points[i][0]) { i++; }
      var a = points[i - 1], b = points[i], wide = b[0] - a[0], t = Math.min(1, Math.max(0, (y - a[0]) / wide));
      return a[1] * (1 + 2 * t) * (1 - t) * (1 - t) + b[1] * t * t * (3 - 2 * t) + wide * t * (1 - t) * (slope(i - 1) * (1 - t) - slope(i) * t);
    }

    function draw() {
      queued = false;
      var y = window.scrollY - start;
      if (reduceMotion.matches) { y = y < vaalu / 2 ? 0 : vaalu; }   // two still pictures
      var angle = angleAt(y), part = Math.min(1, Math.max(0, y / vaalu));
      sun.style.transform = 'translate3d(' + left(angle).toFixed(1) + 'px,' + top(angle).toFixed(1) + 'px,0)';
      warm.forEach(function (layer) { layer.style.opacity = part.toFixed(3); });
      lights.classList.toggle('is-lit', y > vaalu * (lights.classList.contains('is-lit') ? 0.6 : 0.88));   // as the sun goes down
      evening.forEach(function (layer) { layer.style.opacity = (part * part * (3 - 2 * part)).toFixed(3); });
    }
    function request() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
    function refresh() { measure(); request(); }

    refresh();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('load', refresh);
    window.addEventListener('resize', refresh);
    if (document.fonts) { document.fonts.ready.then(refresh); }
    if ('ResizeObserver' in window) { new ResizeObserver(refresh).observe(document.body); }
  }


  // Own pictures from config.js instead of the drawn sky
  function initScenes() {
    [['brunch', config.SHIRAMAN_IMAGE], ['dinner', config.VAALU_IMAGE]].forEach(function (entry) {
      if (isPlaceholder(entry[1])) { return; }
      byId(entry[0]).classList.add('has-picture');
      byId(entry[0]).style.setProperty('--picture', 'url("' + new URL(entry[1], document.baseURI).href + '")');
    });
  }


  /* The dish gola is made once when Dessert scrolls into view; the button makes another.
     .is-making runs the CSS animation, .is-waiting holds it on the first frame. */
  function initGola() {
    var gola = document.querySelector('.gola');
    var timer;
    if (reduceMotion.matches || !('IntersectionObserver' in window)) { return; }   // finished dish only
    function make() {
      gola.classList.remove('is-making', 'is-waiting');
      gola.getBoundingClientRect();   // lets the animation start over
      gola.classList.add('is-making');
      clearTimeout(timer);
      timer = setTimeout(function () { gola.classList.remove('is-making'); }, 7000);
    }
    gola.classList.add('is-making', 'is-waiting');
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { observer.disconnect(); make(); }
    }, { threshold: 0.6 });
    observer.observe(gola);
    byId('gola-again').addEventListener('click', make);
  }


  /* ---------------- 5. BOOKING: DATES, SEATING, SEAT MAP ---------------- */
  var KHATLAS = 4;
  var SIDES = ['left', 'right'];
  var form = byId('booking-form');
  var booking = { day: null, seating: null };

  function pickedSeats() { return Array.from(document.querySelectorAll('.seat[aria-pressed="true"]')); }
  function plural(count, word) { return count + ' ' + word + (count === 1 ? '' : 's'); }
  // "Shiraman (Brunch)": used in the summary, email and WhatsApp message
  function fullName(seating) { return config.seatings[seating].name + ' (' + config.seatings[seating].english + ')'; }

  function buildDates() {
    weekends.forEach(function (days) {
      byId('date-options').append(make('div', { class: 'date-row' }, days.map(function (day) {
        var input = make('input', { type: 'radio', name: 'date', id: 'date-' + day.id, value: day.id });
        input.disabled = isSoldOut(day.id, 'brunch') && isSoldOut(day.id, 'dinner');
        input.addEventListener('change', function () { booking.day = day; showError('date', ''); refreshSeatings(); refreshBooking(); });
        return make('div', { class: 'choice' }, [input, make('label', { for: input.id }, [
          make('strong', {}, day.short), make('em', { class: 'choice__sold' }, 'Sold out')
        ])]);
      })));
    });
  }

  // Sold-out seatings for the chosen date cannot be picked
  function refreshSeatings() {
    ['brunch', 'dinner'].forEach(function (seating) {
      var input = byId('seating-' + seating);
      input.disabled = !!booking.day && isSoldOut(booking.day.id, seating);
      if (input.disabled && input.checked) {
        input.checked = false;
        booking.seating = null;
        showError('seating', fullName(seating) + ' is sold out on ' + booking.day.short + '. Please pick again.');
      }
    });
  }

  function buildSeatMap() {
    for (var number = 1; number <= KHATLAS; number++) {
      var seats = SIDES.map(function (side) {
        var seat = make('button', {
          type: 'button', class: 'seat', id: 'seat-' + number + '-' + side,
          'data-khatlo': number, 'data-side': side,
          'aria-pressed': 'false', 'aria-label': 'Khatlo ' + number + ', ' + side + ' side'
        });
        seat.addEventListener('click', function () {
          seat.setAttribute('aria-pressed', String(seat.getAttribute('aria-pressed') !== 'true'));
          showError('seats', '');
          refreshBooking();
        });
        return seat;
      });
      byId('seat-map').append(make('div', { class: 'khatlo', id: 'khatlo-' + number }, [
        make('div', { class: 'khatlo__bed' }, [seats[0], make('span', { class: 'khatlo__board' }), seats[1]]),
        make('p', { class: 'khatlo__name' }, 'Khatlo ' + number)
      ]));
    }
  }

  // "Khatlo 1 (both sides), Khatlo 2 (left side)"
  function describeSeats() {
    var groups = {};
    pickedSeats().forEach(function (seat) { (groups[seat.dataset.khatlo] = groups[seat.dataset.khatlo] || []).push(seat.dataset.side); });
    return Object.keys(groups).map(function (number) {
      return 'Khatlo ' + number + ' (' + (groups[number].length === 2 ? 'both sides' : groups[number][0] + ' side') + ')';
    }).join(', ');
  }

  function refreshBooking() {
    var count = pickedSeats().length;
    byId('field-guests').value = count;
    byId('seat-map').setAttribute('data-service', booking.seating || '');
    byId('booking-summary').textContent = [
      booking.day && booking.day.short, booking.seating && fullName(booking.seating), count && plural(count, 'seat')
    ].filter(Boolean).join(' · ');
  }

  function initBooking() {
    buildDates();
    buildSeatMap();
    form.querySelectorAll('input[name="seating"]').forEach(function (input) {
      input.addEventListener('change', function () { booking.seating = input.value; showError('seating', ''); refreshBooking(); });
    });
    Object.keys(FIELD_CHECKS).forEach(function (name) {
      byId('field-' + name).addEventListener('input', function () { showError(name, ''); });
    });
    form.addEventListener('submit', function (event) { event.preventDefault(); sendRequest(); });
    byId('send-whatsapp').addEventListener('click', sendWhatsApp);
    byId('book-again').addEventListener('click', startAgain);
    form.reset();
    if (WAITLIST) { initWaitlistFields(); } else { byId('more-details').open = true; }
    refreshBooking();
  }


  /* ---------------- 6. WAITLIST AND BOOKING: CHECKS AND SENDING ---------------- */
  var FIELD_CHECKS = {
    name: function (value) { return value ? '' : 'Please enter your name.'; },
    phone: function (value) {
      if (!value) { return 'Please enter your phone number.'; }
      return value.replace(/\D/g, '').length >= 10 ? '' : 'Please enter a full phone number with area code.';
    },
    email: function (value) {
      if (!value) { return WAITLIST ? '' : 'Please enter your email.'; }   // optional on the waitlist
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Please check your email, for example name@example.com.';
    }
  };

  function kidsCount() { return Number(byId('field-kids').value); }

  function findDay(id) {
    return [].concat.apply([], weekends).find(function (day) { return day.id === id; });
  }

  // Date chips: the next dates, then "Flexible"
  function fillDateChips() {
    var days = [].concat.apply([], weekends)
      .filter(function (day) { return !(isSoldOut(day.id, 'brunch') && isSoldOut(day.id, 'dinner')); })
      .slice(0, config.waitlist.datesInForm);
    var chips = days.map(function (day) { return [day.id, day.short]; }).concat([['flexible', config.waitlist.flexibleDate]]);
    chips.forEach(function (chip) {
      var input = make('input', { type: 'radio', name: 'when', id: 'when-' + chip[0], value: chip[0] });
      input.defaultChecked = chip[0] === 'flexible';
      byId('when-options').append(make('div', { class: 'choice' }, [input, make('label', { for: input.id }, chip[1])]));
    });
  }

  // − and + stop at their limits. Kids' ages are asked only when kids are coming
  function refreshGuests() {
    form.querySelectorAll('.stepper').forEach(function (stepper) {
      var count = Number(stepper.querySelector('output').value);
      stepper.querySelector('[data-add="-1"]').disabled = count <= Number(stepper.dataset.min);
      stepper.querySelector('[data-add="1"]').disabled = count >= Number(stepper.dataset.max);
    });
    byId('ages-field').hidden = !kidsCount();
  }

  function initWaitlistFields() {
    byId('details-title').classList.add('visually-hidden');   // the heading above says enough
    form.querySelectorAll('.stepper button').forEach(function (button) {
      button.addEventListener('click', function () {
        var output = button.parentElement.querySelector('output');
        output.value = Number(output.value) + Number(button.dataset.add);
        refreshGuests();
      });
    });
    fillDateChips();
    refreshGuests();
  }

  function valueOf(name) { return byId('field-' + name).value.trim(); }

  function showError(name, message) {
    var error = byId('error-' + name);
    error.textContent = message;
    error.hidden = !message;
    var field = byId('field-' + name);
    if (field) { message ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid'); }
  }

  function setStatus(message, isError) {
    byId('booking-status').textContent = message;
    byId('booking-status').classList.toggle('is-error', !!isError);
  }

  // Shows every problem at once and moves to the first one
  function checkForm() {
    var problems = [];
    function check(name, message, target) {
      showError(name, message);
      if (message) { problems.push(target); }
    }
    if (!WAITLIST) {
      check('date', booking.day ? '' : 'Please pick a date.', form.querySelector('input[name="date"]:not(:disabled)'));
      check('seating', booking.seating ? '' : 'Please pick ' + config.seatings.brunch.name + ' or ' + config.seatings.dinner.name + '.', form.querySelector('input[name="seating"]:not(:disabled)'));
      check('seats', pickedSeats().length ? '' : 'Please tap at least one seat.', form.querySelector('.seat'));
    }
    Object.keys(FIELD_CHECKS).forEach(function (name) { check(name, FIELD_CHECKS[name](valueOf(name)), byId('field-' + name)); });

    setStatus(problems.length ? 'A few details are missing. Please check the notes above.' : '', true);
    if (problems[0]) {
      if (problems[0].closest('details')) { byId('more-details').open = true; }
      problems[0].focus({ preventScroll: true });
      (problems[0].closest('.field, .step') || problems[0]).scrollIntoView({ block: 'start' });
    }
    return !problems.length;
  }

  // Waitlist: "Shiraman (Brunch)", "Vaalu (Dinner)" or "Either"
  function preferredSeating() {
    var value = form.querySelector('input[name="preferred"]:checked').value;
    return value === 'either' ? config.waitlist.eitherSeating : fullName(value);
  }

  // What is being sent. The same details go to email and WhatsApp.
  function requestDetails() {
    var details = WAITLIST ? waitlistDetails() : bookingDetails();
    details.Name = valueOf('name');
    details.Phone = valueOf('phone');
    details.Email = valueOf('email') || 'Not given';
    details['Dietary notes or allergies'] = valueOf('dietary') || 'None';
    details.Message = valueOf('message') || 'None';
    return details;
  }

  function preferredDate() {
    var value = form.querySelector('input[name="when"]:checked').value;
    return value === 'flexible' ? config.waitlist.flexibleDate : findDay(value).full;
  }

  function waitlistDetails() {
    var kids = kidsCount();
    return {
      Seating: preferredSeating(),
      'Preferred date': preferredDate(),
      Adults: valueOf('adults'),
      Kids: kids ? kids + ' (ages: ' + (valueOf('ages') || 'not given') + ')' : 'None',
      'Cradle / baby gear': byId('field-cradle').checked ? 'Yes, please' : 'No',
      "Kids' activity": byId('field-activity').checked ? 'Yes, please' : 'No'
    };
  }

  // "2 adults, 1 kid"
  function partySize() {
    var kids = kidsCount();
    return plural(Number(valueOf('adults')), 'adult') + (kids ? ', ' + plural(kids, 'kid') : '');
  }

  function bookingDetails() {
    var count = pickedSeats().length;
    return {
      Date: booking.day.full,
      Seating: fullName(booking.seating) + (booking.day.times[booking.seating] ? ', ' + booking.day.times[booking.seating] : ''),
      Seats: describeSeats(),
      Guests: String(count)
    };
  }

  function sendRequest() {
    if (!checkForm()) { return; }
    if (isPlaceholder(config.web3formsKey)) {
      setStatus('Online requests are not switched on yet. Please use "' + config.active.whatsappButton + '".', true);
      return;
    }
    var details = requestDetails();
    var count = Number(details.Guests);
    var button = byId('send-request');
    var data = {
      access_key: config.web3formsKey,
      subject: WAITLIST
        ? 'New ' + config.name + ' waitlist – ' + preferredSeating() + ' – ' + preferredDate() + ' – ' + partySize()
        : 'New booking request – ' + details.Date + ' – ' + fullName(booking.seating) + ' – ' + plural(count, 'seat'),
      from_name: config.name,
      botcheck: byId('field-botcheck').checked
    };
    // Web3Forms replies to the address in the lowercase "email" field
    Object.keys(details).forEach(function (key) { data[key === 'Email' || key === 'Name' ? key.toLowerCase() : key] = details[key]; });
    if (!valueOf('email')) { delete data.email; data['Email address'] = details.Email; }   // no address to reply to

    button.disabled = true;
    button.textContent = 'Sending…';
    setStatus('');

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    }).then(function (response) {
      return response.json().then(function (result) {
        if (!response.ok || !result.success) { throw new Error(result.message || 'Request failed'); }
      });
    }).then(function () {
      byId('thanks-summary').textContent = WAITLIST
        ? preferredSeating() + ' · ' + preferredDate() + ' · ' + partySize()
        : details.Date + ' · ' + fullName(booking.seating) + ' · ' + plural(count, 'seat');
      form.hidden = true;
      byId('booking-thanks').hidden = false;
      byId('booking-thanks').focus({ preventScroll: true });
      byId('booking-thanks').scrollIntoView({ block: 'start' });
    }).catch(function (error) {
      console.error('Web3Forms:', error);
      setStatus('That did not go through. Please try again, or use "' + config.active.whatsappButton + '".', true);
    }).then(function () {
      button.disabled = false;
      button.textContent = config.active.sendButton;
    });
  }

  function sendWhatsApp() {
    if (!checkForm()) { return; }
    var details = requestDetails();
    var text = display(config.active.whatsappGreeting) + '\n\n' + Object.keys(details).map(function (key) { return key + ': ' + details[key]; }).join('\n');
    window.open('https://wa.me/' + whatsappDigits + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    setStatus('WhatsApp is opening with your details. Press send there to finish.');
  }

  function startAgain() {
    form.reset();
    if (WAITLIST) { refreshGuests(); byId('more-details').open = false; }
    booking.day = booking.seating = null;
    pickedSeats().forEach(function (seat) { seat.setAttribute('aria-pressed', 'false'); });
    refreshSeatings();
    refreshBooking();
    byId('booking-thanks').hidden = true;
    form.hidden = false;
    byId('book').scrollIntoView({ block: 'start' });
  }


  /* ---------------- START ---------------- */
  fillText();
  fillStrip();
  fillQuestions();
  fillMemories();
  fillContact();
  initHeader();
  initSun();
  initBooking();
  initSeatingButtons();
  initScenes();
  initGola();
  byId('footer-year').textContent = new Date().getFullYear();
})();
