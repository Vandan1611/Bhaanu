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
    8. Brunch and dinner bar, hero lights, fireflies, butterflies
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

  // A beige frame with the khatlo drawing, where a photo or clip is still missing
  function emptyFrame() {
    var box = make('div', { class: 'media media--empty' });
    box.innerHTML = '<svg class="art" viewBox="0 0 118 80" aria-hidden="true" focusable="false"><use href="#khatlo-small"/></svg>';
    return box;
  }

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
    // "શિરામણ · Brunch 8–11 AM | વાળુ · Dinner at sunset · Every other weekend"
    function seating(key) {
      var one = config.seatings[key];
      return make('span', { class: 'strip__seat strip__seat--' + key }, [make('span', { lang: 'gu', style: 'display:inline' }, one.gujarati), ' · ' + display(one.english) + ' ' + display(one.time)]);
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
  // On phones the header appears after the hero
  function initHeader() {
    var hero = byId('hero');
    function update() { byId('site-header').classList.toggle('is-past-hero', hero.getBoundingClientRect().bottom < window.innerHeight * 0.4); }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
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
      var left = chip[0] === 'flexible' ? null : make('p', { class: 'seats-left', id: 'left-' + chip[0], 'data-day': chip[0], hidden: '' });
      if (left) { input.setAttribute('aria-describedby', left.id); }
      byId('when-options').append(make('div', { class: 'choice choice--date' }, [input, make('label', { for: input.id }, [
        make('span', {}, chip[1]), left && make('span', { class: 'choice__full', hidden: '' }, 'Full')
      ]), left]));
    });
  }

  // "2 khatlas left" under each date, from SEATS_LEFT, for the seating that is picked
  function refreshSeatsLeft() {
    var picked = form.querySelector('input[name="preferred"]:checked').value;
    document.querySelectorAll('.seats-left').forEach(function (line) {
      var day = (config.SEATS_LEFT || {})[line.dataset.day] || {};
      var counts = (picked === 'brunch' ? [day.shiraman] : picked === 'dinner' ? [day.vaalu] : [day.shiraman, day.vaalu])
        .filter(function (count) { return typeof count === 'number' && !isNaN(count); });
      var left = Math.max(0, Math.min(KHATLAS, Math.max.apply(null, counts)));
      line.hidden = !counts.length;
      line.textContent = left === 0 ? 'Full · we\'ll add you to the waitlist' : left === 1 ? 'Last khatlo!' : left + ' khatlas left';
      line.classList.toggle('is-last', left === 1);
      line.parentElement.querySelector('.choice__full').hidden = !counts.length || left > 0;
    });
  }

  // Morning preselects Shiraman, evening Vaalu, until the visitor picks a seating
  var seatingPicked = false;
  function preselectSeating() {
    if (!WAITLIST) { return; }
    if (!seatingPicked) { byId(isEvening() ? 'prefer-dinner' : 'prefer-brunch').checked = true; }
    refreshSeatsLeft();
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
    form.querySelectorAll('input[name="preferred"]').forEach(function (input) {
      input.addEventListener('change', function () { seatingPicked = true; refreshSeatsLeft(); });
    });
    preselectSeating();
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
      form.hidden = true;
      byId('booking-thanks').hidden = false;
      if (reduceMotion.matches) { showFilledGola(); }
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


  /* ---------------- 7. THANK-YOU GOLA ----------------
     Each tapped syrup runs down over the ice. The second and third cover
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
    pour.getBoundingClientRect();   // start above the dome, then run down
    pour.classList.add('is-poured');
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


  /* ---------------- 8. BRUNCH AND DINNER BAR, HERO LIGHTS, FIREFLIES ----------------
     <html data-time="morning"> or "evening" is first set in the head of index.html */
  function isEvening() { return document.documentElement.getAttribute('data-time') === 'evening'; }

  function remembered(key) { try { return sessionStorage.getItem(key); } catch (error) { return null; } }
  function remember(key, value) { try { sessionStorage.setItem(key, value); } catch (error) { /* private mode: not remembered */ } }

  function initTimeSwitch() {
    var bar = byId('time-bar');
    var dock = byId('time-dock');
    var hint = byId('time-hint');
    dock.prepend(bar.querySelector('.time-switch').cloneNode(true));
    var buttons = document.querySelectorAll('[data-set-time]');
    function show() {
      buttons.forEach(function (button) { button.setAttribute('aria-pressed', String((button.dataset.setTime === 'evening') === isEvening())); });
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        document.documentElement.setAttribute('data-time', button.dataset.setTime);
        remember('time-of-day', button.dataset.setTime);
        remember('time-hint', 'seen');
        bar.classList.remove('has-hint');
        hint.hidden = true;
        show();
        preselectSeating();
        refreshFireflies();
        refreshButterflies();
      });
    });
    show();

    // Until the first tap: the other side pulses twice and says what it is
    if (!remembered('time-hint') && 'IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) { return; }
        seen.disconnect();
        if (remembered('time-hint')) { return; }
        hint.textContent = 'See ' + display(config.seatings[isEvening() ? 'brunch' : 'dinner'].english) + ' →';
        hint.hidden = false;
        bar.classList.add('has-hint');
      }, { threshold: 0.9 });
      seen.observe(bar);
    }

    // On phones: docked once the bar has scrolled away, but not while the form is on screen
    function place() {
      var book = byId('book').getBoundingClientRect();
      var formOnScreen = book.top < window.innerHeight && book.bottom > 0;
      dock.classList.toggle('is-docked', bar.getBoundingClientRect().bottom < 64 && !formOnScreen);
    }
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    place();
  }

  // Dusk while the hero scrolls away: a warm layer, and the lights come on one by one
  function initHeroLights() {
    var hero = byId('hero');
    var box = byId('hero-media');
    var poster = byId('hero-poster');
    var dusk = make('div', { class: 'hero__dusk' });
    var spots = config.HERO_LIGHT_SPOTS || [];
    var lights = spots.map(function (spot) { return make('i', { class: 'hero__light', style: 'left:' + spot.x + '%;top:' + spot.y + '%' }); });
    var layer = make('div', { class: 'hero__lights', 'aria-hidden': 'true' }, lights);
    box.append(dusk, layer);
    var lowest = 0;   // how far down the hero the lowest light hangs

    // The layer covers the whole picture, also the parts cut off by the screen, so the lights stay on the string
    function place() {
      var video = box.querySelector('video.is-playing');
      var width = video ? video.videoWidth : poster.naturalWidth;
      var height = video ? video.videoHeight : poster.naturalHeight;
      if (!width || !height) { return; }
      var scale = Math.max(box.clientWidth / width, box.clientHeight / height);
      var at = getComputedStyle(video || poster).objectPosition.split(' ').map(function (part) { return parseFloat(part) / 100; });
      var top = (box.clientHeight - height * scale) * at[1];
      layer.style.width = width * scale + 'px';
      layer.style.height = height * scale + 'px';
      layer.style.left = (box.clientWidth - width * scale) * at[0] + 'px';
      layer.style.top = top + 'px';
      lowest = Math.max.apply(null, spots.map(function (spot) { return top + height * scale * spot.y / 100; }).concat(0));
      update();
    }

    var waiting = false;
    function update() {
      waiting = false;
      if (reduceMotion.matches) { return; }
      var scrolled = Math.max(0, -hero.getBoundingClientRect().top);
      dusk.style.opacity = Math.min(1, scrolled / hero.offsetHeight);
      // All lights are on before the string leaves the screen
      var reach = Math.max(40, Math.min(hero.offsetHeight, lowest) * 0.8);
      lights.forEach(function (light, index) { light.classList.toggle('is-on', scrolled > reach * (index + 0.5) / lights.length); });
    }
    window.addEventListener('scroll', function () { if (!waiting) { waiting = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', place);
    poster.addEventListener('load', place);
    box.addEventListener('playing', place, true);
    place();
  }

  // Fireflies in the evening, behind the words of the hero, the seating strip and the menu
  var swarms = [];
  var firefliesRunning = false;
  var fireflyFrame = 0;
  var lastFrame = 0;
  var cursor = null;

  function initFireflies() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) { return; }
    [[byId('hero'), 9], [document.querySelector('.strip'), 5], [byId('menu'), 8]].forEach(function (pair) {
      var flies = [];
      for (var count = 0; count < pair[1]; count++) {
        flies.push({ dot: make('i', { class: 'firefly' }), x: Math.random(), y: Math.random(), angle: Math.random() * 6.28, phase: Math.random() * 6.28, pace: 0.5 + Math.random() * 0.5 });
      }
      var swarm = { box: make('div', { class: 'fireflies', 'aria-hidden': 'true' }, flies.map(function (fly) { return fly.dot; })), flies: flies, visible: false };
      pair[0].append(swarm.box);
      swarms.push(swarm);
      new IntersectionObserver(function (entries) {
        swarm.visible = entries[entries.length - 1].isIntersecting;
        refreshFireflies();
      }).observe(pair[0]);
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('pointermove', function (event) { cursor = { x: event.clientX, y: event.clientY }; }, { passive: true });
      document.documentElement.addEventListener('mouseleave', function () { cursor = null; });
    }
    document.addEventListener('visibilitychange', refreshFireflies);
  }

  function refreshFireflies() {
    var run = isEvening() && !document.hidden && !reduceMotion.matches && swarms.some(function (swarm) { return swarm.visible; });
    if (run && !firefliesRunning) { lastFrame = performance.now(); cancelAnimationFrame(fireflyFrame); fireflyFrame = requestAnimationFrame(moveFireflies); }
    firefliesRunning = run;
  }

  function moveFireflies(now) {
    if (!firefliesRunning) { return; }
    var seconds = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    swarms.forEach(function (swarm) {
      if (!swarm.visible) { return; }
      var area = swarm.box.getBoundingClientRect();
      swarm.flies.forEach(function (fly) {
        fly.angle += (Math.random() - 0.5) * 5 * seconds;
        var stepX = Math.cos(fly.angle) * 14 * fly.pace;   // pixels per second
        var stepY = Math.sin(fly.angle) * 14 * fly.pace;
        if (cursor) {   // a gentle pull that ends well before the cursor
          var awayX = cursor.x - area.left - fly.x * area.width;
          var awayY = cursor.y - area.top - fly.y * area.height;
          var distance = Math.sqrt(awayX * awayX + awayY * awayY);
          if (distance > 90 && distance < 500) { stepX += awayX / distance * 9; stepY += awayY / distance * 9; }
        }
        fly.x += stepX * seconds / area.width;
        fly.y += stepY * seconds / area.height;
        if (fly.x < 0 || fly.x > 1) { fly.x = Math.min(1, Math.max(0, fly.x)); fly.angle = Math.PI - fly.angle; }
        if (fly.y < 0 || fly.y > 1) { fly.y = Math.min(1, Math.max(0, fly.y)); fly.angle = -fly.angle; }
        fly.phase += seconds * fly.pace;
        fly.dot.style.transform = 'translate3d(' + (fly.x * area.width).toFixed(1) + 'px,' + (fly.y * area.height).toFixed(1) + 'px,0)';
        fly.dot.style.opacity = (0.5 + 0.5 * Math.sin(fly.phase)).toFixed(2);
      });
    });
    fireflyFrame = requestAnimationFrame(moveFireflies);
  }


  /* Butterflies at brunch. Residents live inside the hero, Our Story and the menu and scroll
     with the page. Every 8 to 12 seconds a visitor flies along with the screen for a while.
     The picture is a strip of wing positions, head to the left: BUTTERFLIES in config.js. */
  var butterflies = [];
  var butterfliesRunning = false;
  var flutterFrame = 0;
  var lastFlutter = 0;
  var butterflyShape = 0;         // width divided by height of one wing position
  var homes = [];                 // the sections with residents
  var visitorLayer = null;
  var visitorIn = 5;              // seconds until the next visitor
  var lastScroll = 0;
  var lastFastScroll = -Infinity;
  var TURN = 1.8;                 // how fast they can turn, in radians per second
  var MOST_VISIBLE = 4;

  function between(low, high) { return low + Math.random() * (high - low); }

  function initButterflies() {
    var strip = config.BUTTERFLIES || {};
    if (reduceMotion.matches || isPlaceholder(strip.image)) { return; }
    // residents: how many live there. from, to: the part of the section they fly in
    homes = [
      { section: byId('hero'), residents: 2, from: 0.12, to: 0.55 },
      { section: byId('story'), residents: 1, from: 0.05, to: 0.7, perches: function () { return [[document.querySelector('.strip'), between(0.12, 0.88), 0]]; } },
      { section: byId('menu'), residents: 2, from: 0.05, to: 0.95, edges: true, perches: function () { return [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (corner) { return [byId('menu-card')].concat(corner); }); } }
    ];
    visitorLayer = make('div', { class: 'butterflies butterflies--visitor', 'aria-hidden': 'true' });
    document.body.append(visitorLayer);
    if (window.innerWidth < 900) {   // phones: only the hero has its own, the others stay on the screen while scrolling
      homes = [homes[0], { section: visitorLayer, layer: visitorLayer, onScreen: true, residents: 2, from: 0.14, to: 0.8, edges: true, perches: function () {
        var corners = [];
        [byId('menu-card'), document.querySelector('.book__card')].forEach(function (card) {
          var box = card.getBoundingClientRect();
          [0, 1].forEach(function (bottom) {
            var y = bottom ? box.bottom : box.top;
            if (y > 100 && y < window.innerHeight - 130) { corners.push([card, 0, bottom], [card, 1, bottom]); }
          });
        });
        return corners;
      } }];
    }
    homes.forEach(function (home) {
      if (home.layer) { return; }
      home.layer = make('div', { class: 'butterflies', 'aria-hidden': 'true' });
      home.section.append(home.layer);
    });
    var picture = new Image();
    picture.onload = function () {
      butterflyShape = picture.naturalWidth / strip.frames / picture.naturalHeight;
      homes.forEach(function (home) { measureHome(home); if (home.near && !isEvening()) { while (home.count < home.residents) { addResident(home, true); } } });
      refreshButterflies();
    };
    picture.src = strip.image;
    document.addEventListener('visibilitychange', refreshButterflies);
  }

  // Dinner: they fly off, and the loop ends when the last one is gone. Brunch: new ones fly in
  function refreshButterflies() {
    if (!butterflyShape) { return; }
    if (isEvening()) { butterflies.forEach(flyOff); }
    var run = !document.hidden && (!isEvening() || butterflies.length > 0);
    if (run && !butterfliesRunning) { lastFlutter = performance.now(); lastScroll = window.pageYOffset; cancelAnimationFrame(flutterFrame); flutterFrame = requestAnimationFrame(moveButterflies); }
    butterfliesRunning = run;
  }

  function measureHome(home) {
    home.box = home.section.getBoundingClientRect();
    home.near = home.box.top < window.innerHeight + 250 && home.box.bottom > -250;
    home.count = butterflies.filter(function (fly) { return fly.home === home; }).length;
  }

  // depth 0.7 = far: small, pale, soft, scrolls slower. 1.3 = near: large, scrolls faster
  function addButterfly(home, layer) {
    var depth = between(0.7, 1.3);
    var far = Math.max(0, (1 - depth) / 0.3);
    var size = (window.innerWidth >= 900 ? between(60, 80) : between(40, 60)) * depth;
    var picture = make('i', { class: 'butterfly__picture' });
    picture.style.backgroundImage = 'url("' + config.BUTTERFLIES.image + '")';
    picture.style.backgroundSize = config.BUTTERFLIES.frames * 100 + '% 100%';
    var element = make('div', { class: 'butterfly' }, [picture]);
    element.style.width = size + 'px';
    element.style.height = size / butterflyShape + 'px';
    element.style.margin = -size / butterflyShape / 2 + 'px 0 0 ' + -size / 2 + 'px';
    element.style.opacity = 1 - 0.2 * far;
    element.style.filter = 'drop-shadow(0 7px 5px rgba(60, 40, 15, .28))' + (far ? ' blur(' + (0.8 * far).toFixed(2) + 'px)' : '');
    layer.append(element);
    var fly = { home: home, element: element, picture: picture, depth: depth, state: 'fly', clock: between(0, 50), flap: Math.random(), facing: 1, tilt: 0, free: 1, excited: 0, dart: 0, restIn: between(5, 12), nextGlide: between(1, 4) };
    butterflies.push(fly);
    return fly;
  }

  function addResident(home, anywhere) {
    var fly = addButterfly(home, home.layer);
    var width = home.box.width;
    var top = Math.max(home.from * home.box.height, -home.box.top);
    var bottom = Math.min(home.to * home.box.height, window.innerHeight - home.box.top);
    var onScreen = bottom > top + 40;
    fly.y = onScreen ? between(top, bottom) : home.box.height * between(home.from, home.to);
    // Never pops up in view: it comes in from the side, except when the page opens
    fly.x = onScreen && !anywhere ? (Math.random() < 0.5 ? -50 : width + 50) : width * between(0.05, 0.95);
    fly.speed = 1.15 * width / between(15, 25);
    nextGoal(fly);
    fly.angle = Math.atan2(fly.goal.y - fly.y, fly.goal.x - fly.x);
    home.count++;
  }

  function nextGoal(fly) {
    var home = fly.home;
    var part = home.edges && Math.random() < 0.65 ? (Math.random() < 0.5 ? between(0, 0.15) : between(0.85, 1)) : between(0.05, 0.95);
    fly.goal = { x: home.box.width * part, y: home.box.height * between(home.from, home.to) };
    fly.goalFor = 12;
  }

  function addVisitor() {
    var fly = addButterfly(null, visitorLayer);
    var width = window.innerWidth;
    var fromLeft = Math.random() < 0.5;
    fly.x = fromLeft ? -50 : width + 50;
    fly.y = window.innerHeight * between(0.15, 0.35);
    fly.angle = fromLeft ? 0.3 : Math.PI - 0.3;
    fly.speed = Math.max(55, width / 9);
    fly.goal = { x: width * between(0.3, 0.7), y: window.innerHeight * between(0.55, 0.75) };
    fly.goalFor = between(5, 8);
  }

  function flyOff(fly) {
    if (fly.state === 'leave') { return; }
    var width = fly.home ? fly.home.box.width : window.innerWidth;
    fly.state = 'leave';
    fly.goal = { x: fly.x < width / 2 ? -400 : width + 400, y: fly.y - 100 };
    fly.speed = Math.max(isEvening() ? 220 : 80, width / (isEvening() ? 3 : 6));
  }

  // Where it sits, measured inside its own section
  function perchSpot(fly) {
    var box = fly.perch[0].getBoundingClientRect();
    return { x: box.left - fly.home.box.left + box.width * fly.perch[1], y: box.top - fly.home.box.top + box.height * fly.perch[2] - 10 };
  }

  function turnToward(fly, wanted, most) {
    var difference = Math.atan2(Math.sin(wanted - fly.angle), Math.cos(wanted - fly.angle));
    fly.angle += Math.max(-most, Math.min(most, difference));
  }

  function moveButterfly(fly, seconds, fastScroll) {
    fly.clock += seconds;

    // On phones: its resting place scrolls away, so it lets go and stays on the screen
    if (fly.home && fly.home.onScreen && fly.perch && (fly.state === 'rest' || fly.state === 'settle' || fly.state === 'approach')) {
      var perchY = perchSpot(fly).y;
      if (perchY < 70 || perchY > window.innerHeight - 90) { fly.state = 'fly'; nextGoal(fly); }
    }

    // A fast scroll startles them: quicker wings and a jump sideways, calm again after a second
    if (fastScroll && fly.excited < 0.1) {
      fly.dart = between(40, 80) * (Math.random() < 0.5 ? -1 : 1);
      if (fly.state === 'rest' || fly.state === 'settle') { fly.state = 'fly'; nextGoal(fly); }
    }
    fly.excited += ((fastScroll ? 1 : 0) - fly.excited) * Math.min(1, seconds * (fastScroll ? 9 : 3));

    if (fly.state === 'rest' || fly.state === 'settle') {
      var spot = perchSpot(fly);
      var pull = fly.state === 'rest' ? 1 : Math.min(1, seconds * 4);
      fly.x += (spot.x - fly.x) * pull;
      fly.y += (spot.y - fly.y) * pull;
      fly.left -= seconds;
      if (fly.left <= 0) {
        if (fly.state === 'settle') { fly.state = 'rest'; fly.left = between(3, 6); }
        else { fly.state = 'fly'; nextGoal(fly); }
      }
    } else {
      if (fly.state === 'approach') { fly.goal = perchSpot(fly); }
      var awayX = fly.goal.x - fly.x;
      var awayY = fly.goal.y - fly.y;
      var distance = Math.sqrt(awayX * awayX + awayY * awayY);
      var wander = fly.state === 'fly' ? 0.75 * Math.sin(fly.clock * 0.6) + 0.45 * Math.sin(fly.clock * 1.45 + 2) : 0.2 * Math.sin(fly.clock * 1.6);
      turnToward(fly, Math.atan2(awayY, awayX) + wander, TURN * seconds * (fly.state === 'leave' ? 2 : 1));
      fly.x += Math.cos(fly.angle) * fly.speed * seconds;
      fly.y += Math.sin(fly.angle) * fly.speed * seconds;
      var close = distance < 25 + 1.3 * fly.speed / TURN;
      if (fly.state === 'approach' && close) { fly.state = 'settle'; fly.left = 1.4; }
      if (fly.state === 'fly') {
        fly.goalFor -= seconds;
        fly.restIn -= seconds;
        if (!fly.home) { if (fly.goalFor <= 0) { flyOff(fly); } }
        else if (fly.restIn <= 0 && fly.home.perches) {
          var places = fly.home.perches();
          fly.restIn = between(12, 22);
          if (places.length) { fly.perch = places[Math.floor(Math.random() * places.length)]; fly.state = 'approach'; }
        }
        else if (close || fly.goalFor <= 0) { nextGoal(fly); }
      }
    }

    // Wings: one position after the other, sometimes held open for a short glide
    fly.nextGlide -= seconds;
    if (fly.nextGlide <= 0) { fly.glide = between(0.4, 0.9); fly.nextGlide = fly.glide + between(1.5, 4); }
    fly.glide = (fly.glide || 0) - seconds;
    var frames = config.BUTTERFLIES.frames;
    var gliding = fly.state === 'fly' && fly.glide > 0 && fly.excited < 0.2 && Math.floor(fly.flap * frames) === Math.floor(frames / 2);
    if (!gliding) { fly.flap = (fly.flap + seconds * (1 + fly.excited) / (fly.state === 'rest' ? 2.4 : 0.3)) % 1; }
  }

  function drawButterfly(fly, seconds, scrolled) {
    var resting = fly.state === 'rest' || fly.state === 'settle';
    var ease = Math.min(1, seconds * 5);
    var across = Math.cos(fly.angle);
    if (Math.abs(across) > 0.25) { fly.side = across < 0 ? 1 : -1; }   // the picture looks to the left
    fly.facing += ((fly.side || 1) - fly.facing) * ease;
    fly.tilt += ((resting ? 0 : -22 * Math.sin(fly.angle)) - fly.tilt) * ease;
    fly.free += ((resting ? 0 : 1) - fly.free) * ease;   // sitting still: no bobbing, no depth
    var top = fly.home ? fly.home.box.top : 0;
    var depth = fly.home ? (fly.depth - 1) * (top + fly.y - window.innerHeight / 2) * fly.free : 0;
    var x = fly.x + fly.dart * fly.excited;
    // On phones the scroll only sways them a little, near ones more than far ones
    fly.sway = Math.max(-45, Math.min(45, (fly.sway || 0) - (fly.home && fly.home.onScreen ? scrolled * 0.12 * fly.depth : 0))) * (1 - Math.min(1, seconds * 2));
    var y = fly.y + depth + fly.sway * fly.free + 3 * Math.sin(fly.clock * 7) * fly.free;
    fly.element.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    fly.picture.style.transform = 'scaleX(' + fly.facing.toFixed(3) + ') rotate(' + fly.tilt.toFixed(1) + 'deg)';
    var frame = Math.floor(fly.flap * config.BUTTERFLIES.frames);
    fly.picture.style.backgroundPosition = frame / (config.BUTTERFLIES.frames - 1) * 100 + '% 0';
    fly.visible = top + y > -40 && top + y < window.innerHeight + 40;
  }

  function moveButterflies(now) {
    if (!butterfliesRunning) { return; }
    var seconds = Math.min(0.05, Math.max(0.001, (now - lastFlutter) / 1000));
    var scroll = window.pageYOffset;
    if (Math.abs(scroll - lastScroll) / seconds > 1100) { lastFastScroll = now; }
    var fastScroll = now - lastFastScroll < 150;
    var scrolled = scroll - lastScroll;
    lastScroll = scroll;
    lastFlutter = now;
    if (homes[1].onScreen && homes[0].box.bottom < window.innerHeight * 0.4) { homes[1].residents = 3; }   // a third one once the hero is gone

    homes.forEach(function (home) {
      measureHome(home);
      if (home.near && !isEvening()) { while (home.count < home.residents) { addResident(home, false); } }
    });
    butterflies.forEach(function (fly) { moveButterfly(fly, seconds, fastScroll); drawButterfly(fly, seconds, scrolled); });

    // Gone, or its section is far off the screen: remove it
    butterflies = butterflies.filter(function (fly) {
      var width = fly.home ? fly.home.box.width : window.innerWidth;
      var gone = fly.state === 'leave' && (fly.x < -90 || fly.x > width + 90);
      var far = fly.home && (fly.home.box.top > window.innerHeight + 500 || fly.home.box.bottom < -500);
      if (gone || far) { fly.element.remove(); }
      return !gone && !far;
    });

    // The visitor flies over the page color, so it waits while the hero fills the screen
    visitorIn -= seconds;
    if (visitorIn <= 0 && !isEvening() && homes[0].box.bottom < window.innerHeight * 0.4) {
      if (butterflies.filter(function (fly) { return fly.visible; }).length < MOST_VISIBLE) { addVisitor(); }
      visitorIn = between(8, 12);
    }

    if (isEvening() && !butterflies.length) { butterfliesRunning = false; return; }
    flutterFrame = requestAnimationFrame(moveButterflies);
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
      card.append(make('ul', { class: 'menu__list menu__list--' + key }, config.MENU[key].map(function (dish, index) {
        var words = [make('span', { class: 'menu__gu', lang: 'gu' }, dish.gujarati), make('span', { class: 'menu__en' }, dish.english)];
        var tappable = !isPlaceholder(dish.image) && popup.showModal;
        if (tappable) {
          words = [make('button', { type: 'button', class: 'menu__dish' }, words)];
          words[0].addEventListener('click', function () { openPhoto(dish); });
        }
        return make('li', { style: '--place: ' + index }, words);
      })));
    });
    byId('menu-photo-close').addEventListener('click', function () { popup.close(); });
    popup.addEventListener('click', function (event) { if (event.target === popup) { popup.close(); } });   // a tap beside the photo

    // The dishes appear one by one when the card comes into view
    if (!('IntersectionObserver' in window)) { card.classList.add('is-written'); return; }
    var seen = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) { return; }
      seen.disconnect();
      card.classList.add('is-written');
    }, { threshold: 0.2 });
    seen.observe(card);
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
  initHeroLights();
  initFireflies();
  initButterflies();
  byId('footer-year').textContent = new Date().getFullYear();
})();
