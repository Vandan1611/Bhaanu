/* ==================================================================
   SCRIPT — plain JavaScript, no libraries. Text and settings live in
   config.js; you should rarely need to edit this file.

   CONTENTS
    1. Helpers
    2. Fill the page from config.js
    3. Upcoming dates and seating buttons
    4. Header, the sky, Shiraman and Vaalu scenes
    5. Booking: dates, seating, seat map (not shown in waitlist mode)
    6. Waitlist and booking: checks and sending
    7. Fade-in, footer year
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

  // Each line of the poem fades in a little after the one before (block 6 of styles.css)
  function fillPoem() {
    config.poem.lines.forEach(function (line, index) {
      byId('poem-lines').append(make('span', { class: 'poem__line fade-in', style: '--i:' + index }, line), ' ');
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


  /* ---------------- 4. HEADER AND THE SKY ----------------
     time = time of day: 0 sunrise, 0.5 noon, 1 sunset, 1.2 on is
     night. Scrolling sets it and the sky glides after it. */
  function initScroll() {
    var root = document.documentElement;
    var sky = byId('sky');
    var sun = sky.querySelector('.sun');
    var moon = sky.querySelector('.moon');
    var layers = Array.from(sky.querySelectorAll('[data-sky]'));
    var page = {};        // where things are on the page, measured once and not on every frame
    var time = null;      // null = jump straight to the right place
    var spot = null;      // the sun as shown: { scene, x, y, light }
    var running = false;
    var last = 0;

    function limit(value) { return Math.min(1, Math.max(0, value)); }
    function smooth(from, to, value) { var t = limit((value - from) / (to - from)); return t * t * (3 - 2 * t); }

    function measure() {
      // offsetTop ignores the small fade-in shift, so a line still fading in is measured right
      function box(id) {
        var element = byId(id), top = 0, left = 0;
        for (var part = element; part; part = part.offsetParent) { top += part.offsetTop; left += part.offsetLeft; }
        return { top: top, bottom: top + element.offsetHeight, left: left, right: left + element.offsetWidth, middle: top + element.offsetHeight / 2 };
      }
      page = {
        width: window.innerWidth, height: window.innerHeight, sky: sky.clientHeight, end: root.scrollHeight,
        radius: sky.querySelector('.sun__disc').offsetWidth / 2,
        hero: box('hero'), brunch: box('brunch'), brunchWords: box('brunch-words'), strip: box('both-seatings'),
        dinner: box('dinner'), dinnerWords: box('dinner-words'), dessert: box('dessert'), gola: box('gola').top
      };
      var half = page.height / 2, high = page.height;
      // Dawn in the hero, sunrise at Shiraman, day, sunset at Vaalu, night from Dessert on
      page.stops = [[0, 0.02], [page.brunch.middle - half - high * 0.35, 0.05], [page.brunch.middle - half + high * 0.15, 0.11],
        [page.dinner.middle - half - high * 0.15, 0.94], [page.dinner.middle - half + high * 0.2, 0.97],
        [Math.min(page.gola - high * 0.3, page.dessert.middle - half), 1.25], [page.end - high, 1.4]];
    }

    // Which time belongs to a scroll position
    function timeAt(y) {
      var stops = page.stops;
      for (var i = 1; i < stops.length; i++) {
        if (y <= stops[i][0] || i === stops.length - 1) {
          var before = stops[i - 1];
          return before[1] + (stops[i][1] - before[1]) * limit((y - before[0]) / Math.max(1, stops[i][0] - before[0]));
        }
      }
    }

    function show(element, opacity) {
      var value = opacity.toFixed(3);
      if (element.shown === value) { return; }
      element.shown = value;
      element.style.opacity = value;
      element.style.visibility = opacity < 0.002 ? 'hidden' : 'visible';
    }

    function paint() {
      var light = {
        day: smooth(0.16, 0.4, time) * (1 - smooth(0.55, 0.8, time)),
        evening: smooth(0.5, 0.84, time),
        night: smooth(0.98, 1.22, time)
      };
      light.clouds = 1 - 0.85 * light.night;
      layers.forEach(function (layer) { show(layer, light[layer.dataset.sky]); });
      var up = smooth(1.08, 1.3, time);
      show(moon, up);
      moon.style.transform = 'translate3d(0,' + (page.sky * (0.26 - 0.13 * up)).toFixed(1) + 'px,0)';
      root.classList.toggle('is-night', light.night > 0.45);   // light text
    }

    // One sunrise and one sunset. The sun waits behind the hills until Shiraman and comes up
    // there, melts into the daylight, and at Vaalu it only goes down.
    function sunAt(y) {
      var high = page.height, r = page.radius;
      if (y < (page.brunch.bottom + page.dinner.top) / 2 - high * 0.4) {
        var fade = Math.min(page.brunch.top + high * 0.6, page.strip.top - page.sky * 0.6 - r - high * 0.24);
        return {
          scene: 'brunch', x: 0.19 * page.width,
          y: page.sky * (0.92 - 0.3 * smooth(page.brunch.top - high * 0.5, page.brunch.top, y) - 0.04 * smooth(page.brunch.top, fade, y)),
          light: 1 - smooth(fade - high * 0.26, fade, y)
        };
      }
      var rest = Math.max(page.dinner.top, page.dinner.bottom - high);   // Vaalu fills the screen
      return {
        scene: 'dinner', x: 0.82 * page.width,
        y: page.sky * (0.69 + 0.25 * smooth(rest + high * 0.08, rest + high * 0.42, y)),
        light: smooth(page.dinner.top - high * 0.3, page.dinner.top - high * 0.08, y)
      };
    }

    // How much open sky the sun has: 0 = touching words or a card, 1 = at least `soft` px away
    function beside(box, at) { return box.left > at.x + page.radius + 12 || box.right < at.x - page.radius - 12; }
    function room(at, y, soft) {
      var words = at.scene === 'brunch' ? page.brunchWords : page.dinnerWords;
      var next = at.scene === 'brunch' ? page.strip.top : page.gola;
      var above = beside(words, at) || (at.scene === 'brunch' && !reduceMotion.matches) ? 1 : limit((at.y - page.radius - 4 - (words.bottom - y)) / 24);
      var below = at.scene === 'brunch' && beside(page.strip, at) ? 1 : limit((next - y - at.y - page.radius - 4) / soft);
      return above * below;
    }

    function moveSun(y, ease, fade) {
      var goal = sunAt(y);
      var r = page.radius;
      if (reduceMotion.matches) { goal.y = page.sky * (goal.scene === 'brunch' ? 0.62 : 0.69); }
      if (reduceMotion.matches && goal.scene === 'brunch') { goal.light *= smooth(page.brunch.top - 60, page.brunch.top - 20, y); }
      goal.light *= room(goal, y, 110);
      if (!spot || (spot.scene !== goal.scene && spot.light < 0.02)) { spot = goal; if (ease < 1) { spot.light = 0; } }
      if (spot.scene !== goal.scene) { spot.light -= spot.light * fade; }     // let the old one fade first
      else { spot.y += (goal.y - spot.y) * ease; spot.light += (goal.light - spot.light) * fade; }

      // Last safeguard for fast scrolling: words always win
      var light = spot.light * room(spot, y, 24);
      if (spot.scene === 'brunch' && !reduceMotion.matches && !beside(page.brunchWords, spot)) {
        spot.y = Math.max(spot.y, Math.min(page.sky * 0.92, page.brunchWords.bottom - y + r + 10));   // 0.92 = out of sight behind the hills
      }
      show(sun, light);
      sun.style.transform = 'translate3d(' + spot.x.toFixed(1) + 'px,' + spot.y.toFixed(1) + 'px,0)';
      return Math.abs(goal.y - spot.y) < 0.2 && Math.abs(goal.light - spot.light) < 0.003 && goal.scene === spot.scene;
    }

    function step(now) {
      var y = window.scrollY;
      var goal = timeAt(y);
      var passed = Math.min(50, Math.max(0, now - last));
      last = now;
      var jump = time === null || reduceMotion.matches;
      // Glide at the same pace on every phone, also on 120 Hz screens
      time = jump ? goal : time + (goal - time) * (1 - Math.exp(-passed / 260));
      paint();
      var settled = moveSun(y, jump ? 1 : 1 - Math.exp(-passed / 300), jump ? 1 : 1 - Math.exp(-passed / 170));
      running = !(settled && Math.abs(goal - time) < 0.0005);
      if (running) { requestAnimationFrame(step); }
    }

    function request() {
      byId('site-header').classList.toggle('is-past-hero', page.hero.bottom - window.scrollY < page.height * 0.4);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
    }
    function refresh() { measure(); request(); }

    measure();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('load', refresh);
    // The address bar of a phone changes the height while scrolling: not a reason to measure again
    window.addEventListener('resize', function () {
      if (window.innerWidth !== page.width || Math.abs(window.innerHeight - page.height) > 160) { refresh(); }
    });
    if ('ResizeObserver' in window) { new ResizeObserver(refresh).observe(document.body); }
    request();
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


  /* ---------------- 7. FADE-IN, FOOTER YEAR ---------------- */
  function initFadeIn() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) { return; }
    document.documentElement.classList.add('has-fade');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);   // fade once, then stop watching
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.fade-in').forEach(function (item) { observer.observe(item); });
  }


  /* ---------------- START ---------------- */
  fillText();
  fillPoem();
  fillMemories();
  fillContact();
  initScroll();
  initBooking();
  initSeatingButtons();
  initScenes();
  initGola();
  initFadeIn();
  byId('footer-year').textContent = new Date().getFullYear();
})();
