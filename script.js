/* ==================================================================
   SCRIPT — plain JavaScript, no libraries. Text and settings live in
   config.js; you should rarely need to edit this file.

   CONTENTS
    1. Helpers
    2. Fill the page from config.js, pictures and videos
    3. Upcoming dates
    4. Header
    5. Booking: dates, seating, seat map (not shown in waitlist mode)
    6. Waitlist and booking: checks and sending
    7. Thank-you gola
    8. Brunch and dinner tabs, fade-ins
    9. Today's bhaanu, the menu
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

  // "story.heading" -> config.story.heading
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
  }

  /* Pictures and silent videos. The picture shows first. The video starts loading when it is
     about a screen away, plays only while on screen and pauses when it leaves. Visitors who
     ask for less motion get the picture only: the video is not even downloaded. */
  var onScreen = [];
  function play(video) {
    var started = video.play();
    if (started) { started.catch(function () {}); }   // not allowed (Low Power Mode): the picture stays
  }
  function addVideo(box, address) {
    if (isPlaceholder(address) || reduceMotion.matches || !('IntersectionObserver' in window)) { return; }
    var video = make('video', { muted: '', loop: '', playsinline: '', 'webkit-playsinline': '', preload: 'none', disablepictureinpicture: '', 'aria-hidden': 'true', tabindex: '-1' });
    video.muted = video.defaultMuted = true;   // iPhones only start silent videos by themselves
    video.addEventListener('playing', function () { video.classList.add('is-playing'); });
    video.addEventListener('error', function () { video.remove(); });
    box.append(video);
    var near = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) { return; }
      near.disconnect();
      video.src = address;
      if (onScreen.indexOf(video) !== -1) { play(video); }
    }, { rootMargin: '100% 50%' });
    near.observe(box);
    new IntersectionObserver(function (entries) {
      onScreen = onScreen.filter(function (other) { return other !== video; });
      if (entries[entries.length - 1].isIntersecting) { onScreen.push(video); if (video.src) { play(video); } }
      else { video.pause(); }
    }, { threshold: 0.2 }).observe(box);
  }
  // Back from another app, or the first tap in Low Power Mode: try again
  function playOnScreen() { onScreen.forEach(function (video) { if (video.src && video.paused) { play(video); } }); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { playOnScreen(); } });
  document.addEventListener('touchend', playOnScreen, { passive: true });
  document.addEventListener('click', playOnScreen);

  function media(picture, video, alt) {
    var box = make('div', { class: 'media' }, [isPlaceholder(picture) ? null : make('img', { src: picture, alt: alt || '', loading: 'lazy', decoding: 'async' })]);
    addVideo(box, video);
    return box;
  }

  // An empty frame, where a photo or clip is still missing
  function emptyFrame() { return make('div', { class: 'media media--empty' }); }

  function fillHero() {
    if (!isPlaceholder(config.HERO_POSTER) && byId('hero-poster').getAttribute('src') !== config.HERO_POSTER) { byId('hero-poster').src = config.HERO_POSTER; }
    addVideo(byId('hero-media'), config.HERO_VIDEO);
  }

  function fillStory() {
    config.STORY_CLIPS.forEach(function (clip) {
      var empty = isPlaceholder(clip.video) && isPlaceholder(clip.poster);
      byId('story-clips').append(make('div', { class: 'clip' }, [
        empty ? emptyFrame() : media(clip.poster, clip.video, display(clip.alt || '')),
        config.story.clipNote ? make('p', { class: 'clip__note' }, config.story.clipNote) : null
      ]));
    });
    // "શિરામણ · Brunch · 8–11 AM | વાળુ · Dinner · at sunset · Every other weekend"
    function seating(key) {
      var one = config.seatings[key];
      return make('span', { class: 'strip__seat strip__seat--' + key }, [make('span', { lang: 'gu', style: 'display:inline' }, one.gujarati), ' · ' + display(one.english) + ' · ' + display(one.time)]);
    }
    function mark(sign) { return make('span', { class: 'strip__mark' }, sign); }
    byId('strip-times').append(seating('brunch'), mark('\u2002|\u2002'), seating('dinner'), mark('\u2002·\u2002'), make('span', {}, config.story.when));
  }

  // Past gatherings: photos or clips. None yet = three empty frames
  function fillGatherings() {
    var frames = config.GATHERINGS.filter(function (frame) { return !isPlaceholder(frame.photo || frame.poster || frame.video); });
    byId('gatherings-empty').hidden = !!frames.length;
    if (!frames.length) {
      byId('gatherings-reel').classList.add('reel--empty');
      byId('gatherings-reel').removeAttribute('tabindex');   // nothing to swipe yet
      [1, 2, 3].forEach(function () { byId('gatherings-reel').append(make('li', { class: 'reel__frame', 'aria-hidden': 'true' }, [make('figure', {}, [emptyFrame()])])); });
    }
    frames.forEach(function (frame) {
      byId('gatherings-reel').append(make('li', { class: 'reel__frame' }, [make('figure', {}, [
        media(frame.photo || frame.poster, frame.video, frame.alt),
        isPlaceholder(frame.caption) ? null : make('figcaption', { class: 'reel__caption' }, frame.caption)
      ])]));
    });
  }

  function fillQuestions() {
    config.FAQ.forEach(function (entry) {
      byId('faq-list').append(make('details', { class: 'faq__item' }, [make('summary', {}, display(entry.question)), make('p', {}, display(entry.answer))]));
    });
  }

  var whatsappDigits = String(config.whatsappNumber).replace(/\D/g, '');

  function fillContact() {
    function set(id, text, href) {
      byId(id).textContent = text;
      if (href) { byId(id).href = href; }   // placeholders stay plain text, never a broken link
    }
    var us = whatsappDigits.match(/^1(\d{3})(\d{3})(\d{4})$/);
    byId('ask-whatsapp').href = 'https://wa.me/' + whatsappDigits + '?text=' + encodeURIComponent(display(config.contact.greeting));
    set('footer-whatsapp', us ? '(' + us[1] + ') ' + us[2] + '-' + us[3] : '+' + whatsappDigits, 'https://wa.me/' + whatsappDigits);
    var instagram = isPlaceholder(config.instagramHandle) ? '' : 'https://instagram.com/' + config.instagramHandle.replace(/^@/, '');
    set('footer-instagram', config.instagramHandle, instagram);
    set('footer-email', config.email, isPlaceholder(config.email) ? '' : 'mailto:' + config.email);
  }


  /* ---------------- 3. UPCOMING DATES ----------------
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


  /* ---------------- 4. HEADER ---------------- */
  // Clear over the top of the hero, ivory as soon as the page moves. The browser bar follows
  function initHeader() {
    var root = document.documentElement;
    var barColor = document.querySelector('meta[name="theme-color"]');
    var heroColor = barColor.content;
    function update() {
      var scrolled = window.scrollY > 16;
      root.classList.toggle('is-scrolled', scrolled);
      barColor.content = scrolled ? '#FAF7F2' : heroColor;
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }


  /* ---------------- 5. BOOKING: DATES, SEATING, SEAT MAP ---------------- */
  var KHATLAS = 4;
  var SIDES = ['left', 'right'];
  var form = byId('booking-form');
  var booking = { day: null, seating: null };

  function pickedSeats() { return Array.from(document.querySelectorAll('.seat[aria-pressed="true"]')); }
  function plural(count, word) { return count + ' ' + word + (count === 1 ? '' : 's'); }
  // "Shiraman (Brunch)": used in the summary and email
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
      var left = chip[0] === 'flexible' ? null : make('p', { class: 'seats-left', id: 'left-' + chip[0], 'data-day': chip[0], hidden: '' });
      if (left) { input.setAttribute('aria-describedby', left.id); }
      byId('when-options').append(make('div', { class: 'choice choice--date' }, [input, make('label', { for: input.id }, [
        make('span', {}, chip[1]), left && make('span', { class: 'choice__full', hidden: '' }, 'Full')
      ]), left]));
    });
  }

  /* SEATS. The Google Sheet knows how many are left; the numbers in SEATS_LEFT are
     only examples until it is connected. null = not known. */
  var SEATS = KHATLAS * 2;
  var sheetConnected = !isPlaceholder(config.BOOKING_SHEET_URL);
  var liveSeats = null;

  function seatsLeft(dayId, seating) {
    if (isSoldOut(dayId, seating)) { return 0; }
    var day = (sheetConnected ? liveSeats || {} : config.SEATS_LEFT || {})[dayId] || {};
    var left = sheetConnected ? day[seating] : seating === 'brunch' ? day.shiraman : day.vaalu;
    if (typeof left !== 'number' || isNaN(left)) { return liveSeats ? SEATS : null; }   // no bookings yet
    return Math.max(0, Math.min(SEATS, left));
  }

  function loadSeats() {
    if (!sheetConnected) { return; }
    fetch(config.BOOKING_SHEET_URL).then(function (response) { return response.json(); }).then(function (result) {
      if (!result.left) { throw new Error('No seat numbers'); }
      liveSeats = result.left;
      refreshSeatsLeft();
    }).catch(function (error) { console.error('Seats left:', error); });   // the sheet checks again when the form is sent
  }

  function pickedOf(name) { return form.querySelector('input[name="' + name + '"]:checked').value; }

  // Seats left for the date and seating that are picked. null = "Flexible", "Either" or not known
  function pickedSeatsLeft() {
    return pickedOf('when') === 'flexible' || pickedOf('preferred') === 'either' ? null : seatsLeft(pickedOf('when'), pickedOf('preferred'));
  }

  // "5 seats left" under each date, for the seating that is picked
  function refreshSeatsLeft() {
    preselectDate();
    var picked = pickedOf('preferred');
    document.querySelectorAll('.seats-left').forEach(function (line) {
      var counts = (picked === 'either' ? ['brunch', 'dinner'] : [picked])
        .map(function (seating) { return seatsLeft(line.dataset.day, seating); })
        .filter(function (count) { return count !== null; });
      var left = Math.max.apply(null, counts);
      line.hidden = !counts.length;
      line.textContent = left === 0 ? 'Full · we\'ll add you to the waitlist' : left === 1 ? 'Last seat!' : left + ' seats left';
      line.classList.toggle('is-last', left === 1);
      line.parentElement.querySelector('.choice__full').hidden = !counts.length || left > 0;
    });
    refreshGuests();
  }

  // The form starts on the next date with seats, until the visitor picks a date
  var datePicked = false;
  function preselectDate() {
    if (datePicked) { return; }
    var dates = Array.from(form.querySelectorAll('input[name="when"]'));   // "Flexible" is the last one
    var seatings = pickedOf('preferred') === 'either' ? ['brunch', 'dinner'] : [pickedOf('preferred')];
    dates.find(function (input) {
      return input.value === 'flexible' || seatings.some(function (seating) { return seatsLeft(input.value, seating) !== 0; });
    }).checked = true;
  }

  // Morning preselects Shiraman, evening Vaalu, until the visitor picks a seating
  var seatingPicked = false;
  function preselectSeating() {
    if (!WAITLIST) { return; }
    if (!seatingPicked) { byId(isEvening() ? 'prefer-dinner' : 'prefer-brunch').checked = true; }
    refreshSeatsLeft();
  }

  // Under 5s do not take a seat
  function seatsNeeded() { return Number(valueOf('adults')) + Number(valueOf('kids')); }

  // The most seats one group can ask for. A full seating is for the waitlist, so any size is fine
  function mostSeats() { return pickedSeatsLeft() || SEATS; }

  function guestsProblem() {
    var most = mostSeats();
    return seatsNeeded() <= most ? '' : 'Only ' + plural(most, 'seat') + ' left for this seating. Please choose fewer guests, or another date.';
  }

  // − and + stop at their limits
  function refreshGuests() {
    var full = seatsNeeded() >= mostSeats();
    form.querySelectorAll('.stepper').forEach(function (stepper) {
      var output = stepper.querySelector('output');
      var count = Number(output.value);
      stepper.querySelector('[data-add="-1"]').disabled = count <= Number(stepper.dataset.min);
      stepper.querySelector('[data-add="1"]').disabled = count >= Number(stepper.dataset.max) || (full && output.id !== 'field-little');
    });
    showError('guests', guestsProblem());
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
    form.querySelectorAll('input[name="preferred"]').forEach(function (input) {
      input.addEventListener('change', function () { seatingPicked = true; refreshSeatsLeft(); });
    });
    form.querySelectorAll('input[name="when"]').forEach(function (input) { input.addEventListener('change', function () { datePicked = true; refreshGuests(); }); });
    preselectSeating();
    loadSeats();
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
    } else {
      check('guests', guestsProblem(), form.querySelector('.stepper [data-add="-1"]:not(:disabled)'));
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
    if (isPlaceholder(WAITLIST ? config.BOOKING_SHEET_URL : config.web3formsKey)) {
      setStatus('We\'re not open for bookings yet. Please check back soon!', true);
      return;
    }
    var button = byId('send-request');
    button.disabled = true;
    button.textContent = 'Sending…';
    setStatus('');

    (WAITLIST ? sendToSheet() : sendByEmail()).then(function (sent) {
      if (!sent) { return; }
      form.hidden = true;
      byId('booking-thanks').hidden = false;
      if (reduceMotion.matches) { showFilledGola(); }
      byId('booking-thanks').focus({ preventScroll: true });
      byId('booking-thanks').scrollIntoView({ block: 'start' });
    }).catch(function (error) {
      console.error('Request:', error);
      setStatus('That did not go through. Please try again, or message us on WhatsApp.', true);
    }).then(function () {
      button.disabled = false;
      button.textContent = config.active.sendButton;
    });
  }

  function postJson(address, type, data) {
    return fetch(address, { method: 'POST', headers: { 'Content-Type': type, Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (response) { return response.json(); });
  }

  /* Waitlist mode: the Google Sheet holds the seats, or puts the guest on the waitlist.
     Trying again with the same answers sends the same id, so the sheet never books twice. */
  var lastRequest = { answers: '', id: '' };
  function sendToSheet() {
    var data = {
      date: pickedOf('when'), seating: pickedOf('preferred'), full: pickedSeatsLeft() === 0,
      adults: Number(valueOf('adults')), kids: Number(valueOf('kids')), little: Number(valueOf('little')),
      name: valueOf('name'), phone: valueOf('phone'), email: valueOf('email'),
      cradle: byId('field-cradle').checked, activity: byId('field-activity').checked,
      dietary: valueOf('dietary'), message: valueOf('message'), botcheck: byId('field-botcheck').checked
    };
    var answers = JSON.stringify(data);
    if (answers !== lastRequest.answers) { lastRequest = { answers: answers, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10) }; }
    data.id = lastRequest.id;
    // text/plain: Google does not answer the extra question browsers ask before sending JSON
    return postJson(config.BOOKING_SHEET_URL, 'text/plain;charset=utf-8', data).then(function (result) {
      if (result.left) { liveSeats = result.left; refreshSeatsLeft(); }
      if (result.status === 'Taken') {
        setStatus('Someone just took those seats. The numbers above are up to date now, please choose again.', true);
        return false;
      }
      if (result.status !== 'Booked' && result.status !== 'Waitlist') { throw new Error(result.error || 'Request failed'); }
      if (result.status === 'Waitlist') {
        byId('thanks-title').textContent = display(config.waitlist.waitlistedTitle);
        byId('thanks-text').textContent = display(config.waitlist.waitlistedText);
      }
      return true;
    });
  }

  // Booking mode: an email through Web3Forms
  function sendByEmail() {
    var details = bookingDetails();
    var data = {
      access_key: config.web3formsKey,
      subject: 'New booking request – ' + details.Date + ' – ' + details.Seating + ' – ' + plural(Number(details.Guests), 'seat'),
      from_name: config.name,
      botcheck: byId('field-botcheck').checked,
      name: valueOf('name'), Phone: valueOf('phone'), email: valueOf('email'),   // replies go to "email"
      'Dietary notes or allergies': valueOf('dietary') || 'None', Message: valueOf('message') || 'None'
    };
    Object.keys(details).forEach(function (key) { data[key] = details[key]; });
    return postJson('https://api.web3forms.com/submit', 'application/json', data).then(function (result) {
      if (!result.success) { throw new Error(result.message || 'Request failed'); }
      return true;
    });
  }


  /* ---------------- 7. THANK-YOU GOLA ----------------
     Each tapped syrup colors the ice. The second and third cover
     only a part, so every color stays visible. */
  var POURS = [
    { edge: 'M20 0H160V104C154 118 148 118 142 106C136 100 130 116 122 114C114 112 112 102 104 104C96 110 94 120 86 114C78 104 74 102 66 110C58 118 52 112 46 104C38 100 30 112 20 106Z', streaks: 'M62 20C54 50 58 70 50 106M88 10C84 40 92 70 86 108M118 20C126 50 120 76 128 108' },
    { edge: 'M84 0C80 30 94 44 84 66C76 84 90 94 82 112C96 120 102 102 112 108C124 118 136 102 160 110V0Z', streaks: 'M98 10C96 40 104 70 98 108M124 20C130 50 126 80 134 108' },
    { edge: 'M114 0C110 30 122 48 114 68C108 84 120 96 114 112C126 120 140 102 160 110V0Z', streaks: 'M126 20C130 50 124 80 130 108' }
  ];
  function pourSyrup(dot) {
    if (dot.getAttribute('aria-pressed') === 'true') { return; }
    dot.setAttribute('aria-pressed', 'true');
    var layers = byId('gola-syrup');
    var shape = POURS[layers.childElementCount];
    var pour = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    pour.setAttribute('class', 'pour');
    pour.innerHTML = '<path class="pour__color" d="' + shape.edge + '" style="fill:' + dot.dataset.syrup + '"/><path class="pour__streaks" d="' + shape.streaks + '"/>';
    layers.append(pour);
    byId('thanks-message').classList.add('is-shown');
  }
  function syrupDots() { return byId('syrups').querySelectorAll('button'); }
  function initGola() {
    syrupDots().forEach(function (dot) { dot.addEventListener('click', function () { pourSyrup(dot); }); });
  }
  function showFilledGola() {
    syrupDots().forEach(pourSyrup);
    byId('syrups').hidden = true;
  }


  /* ---------------- 8. BRUNCH AND DINNER TABS, FADE-INS ----------------
     <html data-time="morning"> or "evening" is first set in the head of index.html.
     It changes the menu, the seating info and the seating picked in the form */
  function isEvening() { return document.documentElement.getAttribute('data-time') === 'evening'; }

  function initTimeSwitch() {
    var buttons = document.querySelectorAll('[data-set-time]');
    function show() {
      buttons.forEach(function (button) { button.setAttribute('aria-pressed', String((button.dataset.setTime === 'evening') === isEvening())); });
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        document.documentElement.setAttribute('data-time', button.dataset.setTime);
        try { sessionStorage.setItem('time-of-day', button.dataset.setTime); } catch (error) { /* private mode: not remembered */ }
        show();
        preselectSeating();
      });
    });
    show();
  }

  // Parts fade in and rise once, and pictures zoom very slowly, when they come into view
  function initFadeIns() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) { return; }
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        seen.unobserve(entry.target);
        entry.target.classList.add('is-in');
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.hero__copy, .time-bar, .section__head, .section__text, .clip, .strip, .menu__card, .menu__note, .book__card, .reel, .gatherings__empty, .faq__list, .site-footer__inner').forEach(function (part) {
      part.classList.add('fade-in');
      seen.observe(part);
    });
    document.querySelectorAll('.media').forEach(function (box) { seen.observe(box); });
  }


  /* ---------------- 9. TODAY'S BHAANU, THE MENU ----------------
     Both menus are on the card. styles.css shows the one of the current mode. */
  function initMenu() {
    var card = byId('menu-card');
    var popup = byId('menu-photo');
    function openPhoto(dish) {
      byId('menu-photo-image').src = dish.image;
      byId('menu-photo-name').textContent = dish.gujarati + ' · ' + display(dish.english);
      popup.showModal();
    }
    ['brunch', 'dinner'].forEach(function (key) {
      card.append(make('ul', { class: 'menu__list menu__list--' + key }, config.MENU[key].map(function (dish) {
        var words = [make('span', { class: 'menu__gu', lang: 'gu' }, dish.gujarati), make('span', { class: 'menu__en' }, dish.english)];
        var tappable = !isPlaceholder(dish.image) && popup.showModal;
        if (tappable) {
          words = [make('button', { type: 'button', class: 'menu__dish' }, words)];
          words[0].addEventListener('click', function () { openPhoto(dish); });
        }
        return make('li', {}, words);
      })));
    });
    byId('menu-photo-close').addEventListener('click', function () { popup.close(); });
    popup.addEventListener('click', function (event) { if (event.target === popup) { popup.close(); } });   // a tap beside the photo
  }


  /* ---------------- START ---------------- */
  fillText();
  fillHero();
  fillStory();
  fillGatherings();
  fillQuestions();
  fillContact();
  initHeader();
  initBooking();
  initGola();
  initTimeSwitch();
  initMenu();
  initFadeIns();
  byId('footer-year').textContent = new Date().getFullYear();
})();
