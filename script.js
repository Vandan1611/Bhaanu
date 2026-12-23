/* ==================================================================
   SCRIPT — plain JavaScript, no libraries. Text and settings live in
   config.js; you should rarely need to edit this file.

   CONTENTS
    1. Helpers
    2. Fill the page from config.js
    3. Schedule (last Saturday and last Sunday of each month)
    4. Header and the sky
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

  // "experience.text" -> config.experience.text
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
    document.title = config.name + ' — ' + display(config.tagline);
  }

  function fillSteps() {
    config.experience.steps.forEach(function (step) {
      byId('experience-steps').append(make('li', {}, [make('h3', {}, step.title), make('p', {}, step.text)]));
    });
  }

  function fillMemories() {
    var photos = config.memories.photos;
    byId('memories').hidden = byId('nav-memories').hidden = !photos.length;
    photos.forEach(function (memory) {
      byId('memories-list').append(make('li', { class: 'memory' }, [make('figure', {}, [
        isPlaceholder(memory.photo)
          ? make('div', { class: 'memory__empty' }, memory.photo || 'Photo')
          : make('img', { src: memory.photo, alt: isPlaceholder(memory.alt) ? '' : memory.alt, width: 800, height: 800, loading: 'lazy', decoding: 'async' }),
        memory.caption ? make('figcaption', {}, memory.caption) : null
      ])]));
    });
  }

  // Descriptions and crops. The picture files themselves are named in index.html
  function fillPaintings() {
    var sunrise = config.paintings.sunrise;
    var sunset = config.paintings.sunset;
    byId('hero-painting').style.objectPosition = sunrise.windowFocus;
    byId('brunch-painting').style.objectPosition = sunrise.focus;
    byId('brunch-painting').alt = sunrise.alt;
    byId('dinner-painting').style.objectPosition = sunset.focus;
    byId('dinner-painting').alt = sunset.alt;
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


  /* ---------------- 3. SCHEDULE ----------------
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

  // Last given weekday (0 = Sunday, 6 = Saturday) of a month (0 = January)
  function lastWeekday(year, month, weekday) {
    var lastDay = Date.UTC(year, month + 1, 0);
    return lastDay - ((new Date(lastDay).getUTCDay() - weekday + 7) % 7) * DAY;
  }

  function describeDay(time) {
    var date = new Date(time);
    var short = WEEKDAYS[date.getUTCDay()] + ' ' + MONTHS[date.getUTCMonth()] + ' ' + date.getUTCDate();
    return { id: date.toISOString().slice(0, 10), short: short, full: short + ', ' + date.getUTCFullYear() };
  }

  // The next weekends as lists of days: [[Sat, Sun], [Sat, Sun], ...]
  // Months that end on a Saturday have their last Sunday six days EARLIER; days are kept in date order.
  function upcomingWeekends() {
    var firstOpen = today() + config.closeBookingDaysBefore * DAY;
    var start = new Date(today());
    var weekends = [];
    for (var i = 0; weekends.length < config.weekendsToShow && i < 60; i++) {
      var year = start.getUTCFullYear();
      var month = start.getUTCMonth() + i;
      var days = [lastWeekday(year, month, 6), lastWeekday(year, month, 0)]
        .filter(function (time) { return time >= firstOpen; })
        .sort(function (a, b) { return a - b; });
      if (days.length) { weekends.push(days.map(describeDay)); }
    }
    return weekends;
  }

  var soldOut = config.soldOut.map(function (entry) { return entry.trim().toLowerCase().replace(/\s+/g, ' '); });
  function isSoldOut(dayId, seating) { return soldOut.indexOf(dayId + ' ' + seating) !== -1; }

  var weekends = WAITLIST ? [] : upcomingWeekends();   // the waitlist shows no dates


  /* ---------------- 4. HEADER AND THE SKY ----------------
     time = time of day: 0 sunrise, 0.5 noon, 1 sunset, 1.2 on is
     night. Scrolling sets it
     and the sky glides after it. */
  function initScroll() {
    var style = byId('sky').style;
    var root = document.documentElement;
    var time = root.classList.contains('window-closed') ? -0.1 : null;   // null = jump straight there
    var running = false;

    function limit(value) { return Math.min(1, Math.max(0, value)); }
    function smooth(from, to, value) { var t = limit((value - from) / (to - from)); return t * t * (3 - 2 * t); }

    // Which time belongs to the current scroll position: [page position, time]
    function target() {
      var y = window.scrollY;
      function centered(id) { var box = byId(id).getBoundingClientRect(); return box.top + y + box.height / 2 - window.innerHeight / 2; }
// Dawn in the hero, sunrise at Brunch, sunset at Dinner, night from Dessert on
      var stops = [[0, 0.02], [centered('brunch') - window.innerHeight * 0.35, 0.05], [centered('brunch') + window.innerHeight * 0.15, 0.11],
        [centered('dinner') - window.innerHeight * 0.15, 0.94], [centered('dinner') + window.innerHeight * 0.35, 0.97], [centered('dessert') - window.innerHeight * 0.3, 1.25], [root.scrollHeight - window.innerHeight, 1.4]];
      for (var i = 1; i < stops.length; i++) {
        if (y <= stops[i][0] || i === stops.length - 1) {
          var before = stops[i - 1];
          return before[1] + (stops[i][1] - before[1]) * limit((y - before[0]) / Math.max(1, stops[i][0] - before[0]));
        }
      }
    }

    function paint() {
      var shown = reduceMotion.matches ? (time < 0.5 ? 0.08 : 0.95) : time;   // sun stays put with reduced motion
      style.setProperty('--sun-x', (12 + 74 * shown).toFixed(2));
      style.setProperty('--sun-y', (76 - 58 * Math.sin(Math.PI * shown)).toFixed(2));
      style.setProperty('--day', (smooth(0.16, 0.4, time) * (1 - smooth(0.55, 0.8, time))).toFixed(3));
      var night = smooth(1.02, 1.17, time);
      style.setProperty('--night', night.toFixed(3));
      style.setProperty('--moon', smooth(1.08, 1.3, time).toFixed(3));
      root.classList.toggle('is-night', night > 0.45);   // light text
      style.setProperty('--evening', smooth(0.5, 0.84, time).toFixed(3));
    }

    function step() {
      var goal = target();
      if (time === null || reduceMotion.matches) { time = goal; }
      // Shutters still closed: wait. Otherwise move a little closer each frame
      else if (!root.classList.contains('window-closed')) { time += (goal - time) * (window.scrollY < 10 ? 0.018 : 0.07); }
      paint();
      running = root.classList.contains('window-closed') || Math.abs(goal - time) > 0.0005;
      if (running) { requestAnimationFrame(step); }
    }

    function request() {
      byId('site-header').classList.toggle('is-past-hero', byId('hero').getBoundingClientRect().bottom < window.innerHeight * 0.4);
      if (!running) { running = true; requestAnimationFrame(step); }
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    request();
  }


  /* ---------------- 5. BOOKING: DATES, SEATING, SEAT MAP ---------------- */
  var KHATLAS = 4;
  var SIDES = ['left', 'right'];
  var form = byId('booking-form');
  var booking = { day: null, seating: null };

  function pickedSeats() { return Array.from(document.querySelectorAll('.seat[aria-pressed="true"]')); }
  function plural(count, word) { return count + ' ' + word + (count === 1 ? '' : 's'); }
  // "Brunch (શિરામણ)": used in the summary, email and WhatsApp message
  function fullName(seating) { return config.seatings[seating].english + ' (' + config.seatings[seating].gujarati + ')'; }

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
      if (!value) { return 'Please enter your email.'; }
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Please check your email, for example name@example.com.';
    }
  };

  if (WAITLIST) {
    FIELD_CHECKS.party = function (value) { return value ? '' : 'Please choose the number of guests.'; };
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
      check('seating', booking.seating ? '' : 'Please pick ' + config.seatings.brunch.english + ' or ' + config.seatings.dinner.english + '.', form.querySelector('input[name="seating"]:not(:disabled)'));
      check('seats', pickedSeats().length ? '' : 'Please tap at least one seat.', form.querySelector('.seat'));
    }
    Object.keys(FIELD_CHECKS).forEach(function (name) { check(name, FIELD_CHECKS[name](valueOf(name)), byId('field-' + name)); });

    setStatus(problems.length ? 'A few details are missing. Please check the notes above.' : '', true);
    if (problems[0]) {
      problems[0].focus({ preventScroll: true });
      (problems[0].closest('.field, .step') || problems[0]).scrollIntoView({ block: 'start' });
    }
    return !problems.length;
  }

  // Waitlist: "Brunch (શિરામણ)", "Dinner (વાળુ)" or "Either"
  function preferredSeating() {
    var value = form.querySelector('input[name="preferred"]:checked').value;
    return value === 'either' ? config.waitlist.eitherSeating : fullName(value);
  }

  // What is being sent. The same details go to email and WhatsApp.
  function requestDetails() {
    var details = WAITLIST ? { 'Preferred seating': preferredSeating(), Guests: valueOf('party') } : bookingDetails();
    details.Name = valueOf('name');
    details.Phone = valueOf('phone');
    details.Email = valueOf('email');
    details['Dietary notes'] = valueOf('dietary') || 'None';
    details.Message = valueOf('message') || 'None';
    return details;
  }

  function bookingDetails() {
    var count = pickedSeats().length;
    return {
      Date: booking.day.full,
      Seating: fullName(booking.seating) + (isPlaceholder(config[booking.seating + 'Time']) ? '' : ', ' + config[booking.seating + 'Time']),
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
        ? 'New ' + config.name + ' waitlist – ' + preferredSeating() + ' – ' + plural(count, 'guest')
        : 'New booking request – ' + details.Date + ' – ' + fullName(booking.seating) + ' – ' + plural(count, 'seat'),
      from_name: config.name,
      botcheck: byId('field-botcheck').checked
    };
    // Web3Forms replies to the address in the lowercase "email" field
    Object.keys(details).forEach(function (key) { data[key === 'Email' || key === 'Name' ? key.toLowerCase() : key] = details[key]; });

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
        ? preferredSeating() + ' · ' + plural(count, 'guest')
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
  fillSteps();
  fillMemories();
  fillPaintings();
  fillContact();
  initScroll();
  initBooking();
  initFadeIn();
  byId('footer-year').textContent = new Date().getFullYear();
})();
