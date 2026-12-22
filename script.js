/* ==================================================================
   SCRIPT — plain JavaScript, no libraries. Text and settings live in
   config.js; you should rarely need to edit this file.

   CONTENTS
    1. Helpers
    2. Fill the page from config.js
    3. Schedule (last Saturday and last Sunday of each month)
    4. Shiraman | Vaalu switch
    5. Hero: setting the khatlo on scroll
    6. Booking: dates, seating, seat map (not shown in waitlist mode)
    7. Waitlist and booking: checks and sending
    8. Header, fade-in, footer year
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

  // "experience.intro" -> config.experience.intro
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
    document.title = config.name + ' — ' + display(config.tagline);
  }

  function fillMenu(listId, menu) {
    menu.groups.forEach(function (group, index) {
      byId(listId).append(make('section', { class: 'menu__group' + (index === 0 ? ' menu__group--live' : '') }, [
        make('h4', { class: 'menu__group-title' }, group.title),
        make('ul', { class: 'dishes' }, group.dishes.map(function (dish) {
          return make('li', {}, [
            make('h5', {}, [display(dish.name), dish.gu ? make('span', { lang: 'gu' }, dish.gu) : null]),
            make('p', {}, dish.line)
          ]);
        }))
      ]));
    });
  }

  function makeImage(photo, width, height) {
    return make('img', {
      src: photo.src, alt: isPlaceholder(photo.alt) ? '' : photo.alt,
      width: width, height: height, loading: 'lazy', decoding: 'async'
    });
  }

  function makePhoto(photo) {
    if (isPlaceholder(photo.src)) {
      var empty = make('div', { class: 'photo photo--empty' });
      empty.innerHTML = '<svg class="vine" aria-hidden="true"><use href="#vine"/></svg>';
      empty.append(make('span', {}, photo.src || 'Photo'));
      return empty;
    }
    return make('div', { class: 'photo' }, [makeImage(photo, 800, 1000)]);
  }

  function fillLists() {
    fillMenu('menu-brunch-list', config.brunchMenu);
    fillMenu('menu-dinner-list', config.dinnerMenu);
    config.story.forEach(function (text) { byId('story-paragraphs').append(make('p', {}, text)); });
    config.storyPhotos.forEach(function (photo) { byId('story-photos').append(makePhoto(photo)); });
    config.galleryPhotos.forEach(function (photo) {
      byId('gallery-slider').append(make('figure', { class: 'gallery__item' }, [
        makePhoto(photo), photo.caption ? make('figcaption', {}, photo.caption) : null
      ]));
    });
    config.faq.forEach(function (item) {
      byId('faq-list').append(make('details', {}, [make('summary', {}, item.question), make('p', {}, item.answer)]));
    });
  }

  function fillArtwork() {
    byId('bulls-artwork').src = config.bulls.src;
    byId('bulls-artwork').alt = config.bulls.alt;
    document.querySelectorAll('.js-artwork').forEach(function (image, index) {
      image.src = config.artwork.src;
      image.alt = index === 0 ? config.artwork.alt : '';   // described once, decorative after that
    });
  }

  // Photos for the four steps and the chulo replace their drawings
  function fillFeaturePhotos() {
    config.evening.steps.forEach(function (step, index) {
      if (!isPlaceholder(step.photo)) { byId('step-' + (index + 1) + '-picture').replaceChildren(makeImage({ src: step.photo }, 600, 600)); }
    });
    if (!isPlaceholder(config.chulo.photo)) {
      byId('chulo-picture').replaceChildren(makeImage({ src: config.chulo.photo, alt: config.chulo.photoAlt }, 1400, 1050));
    }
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
    set('gallery-instagram', display(config.galleryLink), instagram);
    set('footer-email', config.email, isPlaceholder(config.email) ? '' : 'mailto:' + config.email);
  }

  // Hero photo cut-outs replace the drawings. Box = x, y, width, height in the drawing.
  var HERO_BOXES = {
    khatlo: [28, 110, 944, 410], board: [280, 128, 440, 300], thali: [-96, -64, 192, 136],
    bhakri: [-50, -32, 100, 70], rotlo: [-54, -36, 108, 76],
    brunchBowl: [-31, -24, 62, 52], bharthu: [-31, -24, 62, 52],
    cha: [-30, -28, 62, 56], chaas: [-20, -42, 42, 66]
  };
  function fillHeroPhotos() {
    Object.keys(HERO_BOXES).forEach(function (piece) {
      var src = (config.heroPhotos || {})[piece];
      if (isPlaceholder(src)) { return; }
      var box = HERO_BOXES[piece];
      var image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      ['x', 'y', 'width', 'height'].forEach(function (name, i) { image.setAttribute(name, box[i]); });
      image.setAttribute('href', src);
      byId('art-' + piece).replaceChildren(image);
    });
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

  var weekends = upcomingWeekends();

  function fillHeroDates() {
    weekends.forEach(function (days) {
      byId('hero-dates').append(make('li', {}, days.map(function (day, index) {
        return make('span', {}, [index ? make('i', {}, ' · ') : null, day.short]);
      })));
    });
  }


  /* ---------------- 4. SHIRAMAN | VAALU SWITCH ----------------
     Sets data-service ("brunch" = Shiraman, "dinner" = Vaalu) on <html>; styles.css does the rest. */
  function setService(service) {
    document.documentElement.setAttribute('data-service', service);
    document.querySelectorAll('.js-service').forEach(function (input) { input.checked = input.value === service; });
    updateCaption();
  }
  function currentService() { return document.documentElement.getAttribute('data-service'); }

  function initSwitch() {
    document.querySelectorAll('.js-service').forEach(function (input) {
      input.addEventListener('change', function () { setService(input.value); });
    });
    setService(config.startWith === 'dinner' ? 'dinner' : 'brunch');
  }


  /* ---------------- 5. HERO: SETTING THE KHATLO ON SCROLL ----------------
     Steps: 1 board, 2 thali, 3 thali, 4 bread, 5 bowl, 6 drink.
     One-way: "served" only ever goes up. A reload starts again. */
  var STEPS = 6;
  var SERVE_GAP = 260;       // shortest pause between two items (ms), so a fast swipe still serves one by one
  var served = 0;
  var wanted = 0;
  var serveTimer = null;

  function serveNext() {
    serveTimer = null;
    if (served >= wanted) { return; }
    served++;
    document.querySelectorAll('.piece[data-step="' + served + '"]').forEach(function (piece) { piece.classList.add('is-served'); });
    updateCaption();
    serveTimer = setTimeout(serveNext, SERVE_GAP);
  }

  function updateCaption() {
    var entry = null;
    if (served === 1) { entry = config.sceneCaptions.board; }
    else if (served === 2 || served === 3) { entry = config.sceneCaptions.thali; }
    else if (served >= 4) {
      var spot = ['bread', 'bowl', 'drink'][served - 4];
      entry = [].concat.apply([], config[currentService() + 'Menu'].groups.map(function (group) { return group.dishes; })).filter(function (dish) { return dish.spot === spot; })[0];
    }
    if (finished) { entry = { gu: config.welcomeLine, name: config.welcomeEnglish }; }
    byId('caption-gu').textContent = entry ? entry.gu || entry.name : '';
    byId('caption-name').textContent = entry && entry.gu ? entry.name : '';
    byId('scene-caption').classList.toggle('has-text', !!entry);
  }

  var finished = false;      // scrolled past the last item: show the welcome line

  function initHero() {
    var track = byId('hero-track');
    var stage = byId('hero-stage');
    var header = byId('site-header');
    var ticking = false;

    function read() {
      ticking = false;
      var box = track.getBoundingClientRect();
      var pinTop = parseFloat(getComputedStyle(stage).top) || 0;
      var past = window.scrollY > 0 ? pinTop - box.top : 0;      // px scrolled inside the hero
      header.classList.toggle('nav-tucked', box.bottom < window.innerHeight * 0.6);
      if (reduceMotion.matches) { return; }

      var step = (track.offsetHeight - stage.offsetHeight) / (STEPS + 1);
      stage.classList.toggle('is-serving', past > step * 0.25);
      wanted = Math.max(wanted, Math.min(STEPS, Math.floor(past / step + 0.5)));
      var nowFinished = finished || past > step * (STEPS + 0.35);
      if (nowFinished !== finished) { finished = nowFinished; updateCaption(); }
      if (!serveTimer) { serveNext(); }
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(read); } }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    read();
  }


  /* ---------------- 6. BOOKING: DATES, SEATING, SEAT MAP ---------------- */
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
    refreshBooking();
  }


  /* ---------------- 7. WAITLIST AND BOOKING: CHECKS AND SENDING ---------------- */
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
      check('seating', booking.seating ? '' : 'Please pick ' + config.seatings.brunch.name + ' or ' + config.seatings.dinner.name + '.', form.querySelector('input[name="seating"]:not(:disabled)'));
      check('seats', pickedSeats().length ? '' : 'Please tap at least one seat.', form.querySelector('.seat'));
    }
    Object.keys(FIELD_CHECKS).forEach(function (name) { check(name, FIELD_CHECKS[name](valueOf(name)), byId('field-' + name)); });

    setStatus(problems.length ? 'A few details are missing. Please check the notes in red.' : '', true);
    if (problems[0]) {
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


  /* ---------------- 8. FADE-IN, FOOTER YEAR ---------------- */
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
    document.querySelectorAll('.fade-in, .divider').forEach(function (item) { observer.observe(item); });
  }


  /* ---------------- START ---------------- */
  fillText();
  fillLists();
  fillContact();
  fillArtwork();
  fillFeaturePhotos();
  fillHeroPhotos();
  fillHeroDates();
  initSwitch();
  initHero();
  initBooking();
  initFadeIn();
  byId('footer-year').textContent = new Date().getFullYear();
})();
