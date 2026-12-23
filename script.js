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
    8. Brunch and dinner bar, hero lights, fireflies
    9. The thali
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
        refreshThali();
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

  // Fireflies in the evening, behind the words of the hero and the seating strip
  var swarms = [];
  var firefliesRunning = false;
  var lastFrame = 0;
  var cursor = null;

  function initFireflies() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) { return; }
    [[byId('hero'), 9], [document.querySelector('.strip'), 5]].forEach(function (pair) {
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
    if (run && !firefliesRunning) { lastFrame = performance.now(); requestAnimationFrame(moveFireflies); }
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
    requestAnimationFrame(moveFireflies);
  }


  /* ---------------- 9. THE THALI ----------------
     The section is four screens tall and its stage stays in place, so three
     screens of scrolling move the dishes. A dish that has landed stays. */
  var KATORI = '<circle cx="50" cy="50" r="48"/><circle class="w" cx="50" cy="50" r="42"/>';
  var GANTHIYA = 'M14 28C26 14 36 38 48 24S70 12 84 26M10 48C24 34 36 60 50 44S76 36 90 50M18 68C30 54 42 80 54 64S74 60 84 72';
  var THALI_ART = {
    rotlo: '<path d="M50 3C77 2 97 22 97 50C98 77 78 97 51 97C23 98 3 78 3 50C2 23 22 3 50 3Z"/><path class="w" d="M50 9C73 8 91 27 91 50C92 73 74 91 51 91M32 30q5 -5 10 0q-5 5 -10 0M61 25q4 -3 8 1M66 51q6 -5 11 1q-6 5 -11 -1M41 59q5 -4 9 1M25 63q5 -4 9 0q-4 5 -9 0M55 75q6 -4 11 0M48 42q3 -3 7 0M20 45q3 -3 6 0"/>',
    shaak: KATORI + '<path d="M28 40q8 -11 17 -2q2 11 -8 13q-11 0 -9 -11ZM54 28q11 -4 15 7q-2 10 -13 8q-8 -6 -2 -15ZM49 57q9 -8 17 1q1 11 -9 12q-10 -2 -8 -13ZM26 62q6 -5 12 1q0 9 -8 9q-7 -2 -4 -10Z"/><path class="w" d="M46 47q4 -4 8 0M70 48q4 4 3 9M42 78q5 3 10 1M46 24q3 -3 6 -1"/>',
    kadhi: KATORI + '<path d="M24 50C28 28 62 24 72 42C78 58 52 68 45 56C41 48 51 43 57 49"/><path class="w" d="M56 74q8 -9 18 -5q-5 10 -18 5ZM56 74L70 70M30 68q3 3 6 3M38 32h.5M64 58h.5M32 58h.5"/>',
    gor: KATORI + '<path d="M28 50L42 33L60 38L66 56L48 68L31 62ZM42 33L48 50L66 56M48 50L31 62"/><path class="w" d="M66 26q9 5 11 15M24 68q5 8 13 11"/>',
    chhaas: '<circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="41"/><path class="w" d="M26 48q8 -7 16 0t16 0t16 0M38 64q6 -5 12 0t12 0M44 32l5 3M56 34l4 -4M34 38h.5M66 60l4 3"/>',
    papad: '<path d="M50 4C60 1 66 9 75 10C86 12 86 23 92 31C99 40 93 47 96 56C98 67 88 71 84 80C79 90 69 87 60 94C51 99 43 92 33 92C22 91 20 81 12 75C3 68 8 59 4 50C1 40 10 35 13 26C17 15 27 17 35 9C40 4 44 6 50 4Z"/><g class="w"><circle cx="34" cy="34" r="5"/><circle cx="62" cy="28" r="4"/><circle cx="70" cy="54" r="6"/><circle cx="44" cy="60" r="4"/><circle cx="26" cy="62" r="3"/><circle cx="58" cy="76" r="4"/><path d="M48 44h.5M50 18h.5M80 38h.5M38 78h.5M20 46h.5M58 48h.5"/></g>',
    onion: '<circle cx="33" cy="52" r="29"/><circle cx="33" cy="52" r="20"/><circle class="w" cx="33" cy="52" r="11"/><path d="M58 88C68 78 82 56 85 30C94 36 93 50 88 62C82 76 72 88 58 88ZM85 30C84 22 88 16 95 14"/>',
    bhakri: '<path d="M48 4C73 4 91 22 91 47C91 72 72 90 48 90C23 90 5 71 5 47C5 22 23 4 48 4ZM92 40C99 72 76 98 46 96C38 96 30 93 24 86"/><path class="w" d="M30 28l6 4M46 22l6 4M62 28l6 4M22 46l6 4M41 42l6 4M59 46l6 4M75 43l5 4M31 63l6 4M50 61l6 4M67 65l5 4M45 77l6 3"/>',
    cha: '<circle cx="50" cy="50" r="48"/><circle class="w" cx="50" cy="50" r="41"/><circle cx="48" cy="50" r="27"/><circle cx="48" cy="50" r="23"/><path d="M74 42C89 38 91 62 74 58"/><path class="w" d="M35 46q7 -5 13 0t13 0M39 56q5 -4 9 0t9 0"/>',
    athanu: KATORI + '<path d="M27 43q11 -11 22 -2l-7 14q-11 0 -15 -12ZM53 53q11 -9 20 0q-5 13 -16 11ZM35 66q7 -7 14 2q-5 9 -14 -2Z"/><path class="w" d="M57 32q6 -4 11 2M60 42h.5M50 74h.5M30 58h.5M66 72l3 -2"/>',
    dahi: KATORI + '<path d="M25 52C32 36 46 62 55 46C61 36 71 42 74 52"/><path class="w" d="M32 65q14 9 30 2M42 32q8 -4 15 0M66 62l3 2M36 44l2 -3"/>',
    snack: '<path d="' + GANTHIYA + '"/><path transform="translate(0 8)" d="' + GANTHIYA + '"/><path d="M14 28q-5 4 0 8M84 26q5 4 0 8M10 48q-5 4 0 8M90 50q5 4 0 8M18 68q-5 4 0 8M84 72q5 4 0 8"/>'
  };
  // Waiting places at the left (0) and right (1) screen edge, y as part of the thali's height
  var EDGES = [[0, 1], [1, 0], [0, 0], [1, 0.3], [0, 0.3], [1, 1], [0, 0.62], [1, 0.62]];
  var FIRST_FLIGHT = 0.03;   // part of the pinned scroll before the first dish moves
  var LAST_LANDING = 0.86;   // and where the last one lands
  var thaliSets = {};
  var thaliFurthest = 0;     // furthest scroll so far: what has landed stays
  var thaliPlace = null;     // sizes, measured again on resize
  var captionTimer;

  function lineArt(content, className) {
    return '<svg class="art ' + className + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + content + '</svg>';
  }

  function buildThali(key) {
    var items = config.THALI_ITEMS[key];
    var bowls = items.filter(function (item) { return item.katori; }).map(function (item) {
      return '<circle cx="' + item.x + '" cy="' + item.y + '" r="' + item.size * 0.48 + '"/><circle class="w" cx="' + item.x + '" cy="' + item.y + '" r="' + item.size * 0.42 + '"/>';
    }).join('');
    var set = make('div', { class: 'thali__set', role: 'img', 'aria-label': 'Thali with ' + items.map(function (item) { return display(item.name); }).join(', ') });
    set.innerHTML = lineArt('<circle cx="50" cy="50" r="49.5"/><circle cx="50" cy="50" r="47.5"/><circle class="w" cx="50" cy="50" r="44"/>' + bowls, 'thali__base');
    var dishes = items.map(function (item) {
      var inner = make('div', { class: 'dish__art' });
      if (isPlaceholder(item.image)) { inner.innerHTML = lineArt(THALI_ART[item.art] || KATORI, ''); }
      else { inner.append(make('img', { src: item.image, alt: '', decoding: 'async' })); }
      var element = make('div', { class: 'dish', style: 'left:' + (item.x - item.size / 2) + '%;top:' + (item.y - item.size / 2) + '%;width:' + item.size + '%' }, [inner]);
      set.append(element);
      return { item: item, element: element, landed: false };
    });
    byId('thali-plate').append(set);
    thaliSets[key] = { element: set, dishes: dishes };
  }

  function measureThali() {
    var plate = byId('thali-plate');
    var section = byId('thali');
    thaliPlace = { size: plate.offsetWidth, screen: byId('thali-stage').offsetWidth, scroll: section.offsetHeight - byId('thali-stage').offsetHeight };
  }

  function showCaption(text) {
    var caption = byId('thali-caption');
    if (caption.dataset.now === text) { return; }
    caption.dataset.now = text;
    clearTimeout(captionTimer);
    caption.classList.remove('is-shown');
    captionTimer = setTimeout(function () { caption.textContent = text; caption.classList.toggle('is-shown', !!text); }, 200);
  }

  function refreshThali() {
    var key = isEvening() ? 'dinner' : 'brunch';
    if (!thaliSets[key]) { return; }
    Object.keys(thaliSets).forEach(function (other) {
      thaliSets[other].element.classList.toggle('is-active', other === key);
      if (other === key) { thaliSets[other].element.removeAttribute('aria-hidden'); } else { thaliSets[other].element.setAttribute('aria-hidden', 'true'); }
    });
    var dishes = thaliSets[key].dishes;
    if (reduceMotion.matches) {   // everything at once, nothing pinned
      dishes.forEach(function (dish) { dish.element.classList.add('is-landed'); dish.element.style.transform = ''; });
      byId('thali-caption').textContent = dishes.map(function (dish) { return display(dish.item.caption); }).join(' ');
      byId('thali-caption').classList.add('is-shown');
      byId('thali').classList.add('is-ready');
      return;
    }
    var progress = Math.min(1, Math.max(0, -byId('thali').getBoundingClientRect().top / thaliPlace.scroll));
    thaliFurthest = Math.max(thaliFurthest, progress);
    var slot = (LAST_LANDING - FIRST_FLIGHT) / dishes.length;
    var latest = null;
    dishes.forEach(function (dish, index) {
      function flown(at) { return Math.min(1, Math.max(0, (at - FIRST_FLIGHT - slot * index) / slot)); }
      if (!dish.landed && flown(thaliFurthest) >= 1) {
        dish.landed = true;
        dish.element.style.transform = '';
        dish.element.classList.add('is-landed');
      }
      if (dish.landed) { latest = dish; return; }
      var time = flown(progress);
      var left = 1 - time * time * (3 - 2 * time);   // 1 = waiting at the edge, 0 = landed
      var item = dish.item;
      var width = item.size / 100 * thaliPlace.size;
      var edge = EDGES[index % EDGES.length];
      var startX = (edge[0] ? thaliPlace.screen + width * 0.1 : -width * 0.1) - (thaliPlace.screen - thaliPlace.size) / 2 - item.x / 100 * thaliPlace.size;
      var startY = (edge[1] - item.y / 100) * thaliPlace.size;
      var bend = 2 * left * (1 - left) * thaliPlace.size * 0.22;   // lifts the middle of the path into a curve
      dish.element.style.transform = 'translate3d(' + (startX * left).toFixed(1) + 'px,' + (startY * left - bend).toFixed(1) + 'px,0) rotate(' + ((edge[0] ? 10 : -10) * left).toFixed(2) + 'deg)';
    });
    showCaption(latest ? display(latest.item.caption) : '');
    byId('thali').classList.toggle('is-ready', dishes.every(function (dish) { return dish.landed; }));
  }

  function initThali() {
    ['brunch', 'dinner'].forEach(buildThali);
    byId('thali-plate').insertAdjacentHTML('beforeend', '<svg class="thali__steam art" viewBox="0 0 100 60" aria-hidden="true" focusable="false"><path d="M30 56C22 44 38 36 30 24S34 10 32 4"/><path d="M50 58C42 46 58 36 50 22S54 8 52 2"/><path d="M70 56C62 44 78 36 70 24S74 10 72 4"/></svg>');
    byId('thali-book').addEventListener('click', function () {   // the form opens with the seating of this thali
      byId(isEvening() ? 'prefer-dinner' : 'prefer-brunch').checked = true;
      refreshSeatsLeft();
    });
    if (!reduceMotion.matches) {
      byId('thali').classList.add('is-pinned');
      measureThali();
      var waiting = false;
      window.addEventListener('scroll', function () {
        if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; refreshThali(); }); }
      }, { passive: true });
      window.addEventListener('resize', function () { measureThali(); refreshThali(); });
    }
    refreshThali();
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
  initThali();
  initHeroLights();
  initFireflies();
  byId('footer-year').textContent = new Date().getFullYear();
})();
