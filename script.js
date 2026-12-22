/* ==================================================================
   SCRIPT — plain JavaScript, no libraries.

   CONTENTS
    1. SiteDB        — the "database" (browser local storage, for now)
    2. Site content  — saved text/links that replace the placeholders
    3. Inquiry log   — counts clicks on the Inquiry buttons
    4. Fade-in       — gentle fade for text as it enters the screen
    5. Footer year
    6. Start

   NOTE: there are NO scroll animations here on purpose.
   The later scroll animation should draw inside #motion-layer.
   ================================================================== */
(function () {
  'use strict';


  /* ----------------------------------------------------------------
     1. SiteDB — tiny wrapper around localStorage
     Everything is saved under ONE key as JSON, so it is easy to move
     to a real database later: only this block has to change.
     Data lives in this browser only. Do not store private data here.
     ---------------------------------------------------------------- */
  var DB_KEY = 'site-db:v1';

  var SiteDB = (function () {
    var memory = {}; // used when localStorage is blocked (private mode etc.)

    var available = (function () {
      try {
        var probe = '__site_db_probe__';
        window.localStorage.setItem(probe, probe);
        window.localStorage.removeItem(probe);
        return true;
      } catch (error) {
        return false;
      }
    })();

    function readAll() {
      if (!available) { return memory; }
      try {
        var parsed = JSON.parse(window.localStorage.getItem(DB_KEY));
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      } catch (error) {
        return {};
      }
    }

    function writeAll(data) {
      memory = data;
      if (!available) { return; }
      try {
        window.localStorage.setItem(DB_KEY, JSON.stringify(data));
      } catch (error) {
        /* storage full or blocked: keep the in-memory copy */
      }
    }

    return {
      get: function (key, fallback) {
        var data = readAll();
        return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
      },
      set: function (key, value) {
        var data = readAll();
        data[key] = value;
        writeAll(data);
      },
      remove: function (key) {
        var data = readAll();
        delete data[key];
        writeAll(data);
      },
      all: function () { return readAll(); },
      clear: function () { writeAll({}); }
    };
  })();


  /* ----------------------------------------------------------------
     2. SITE CONTENT — saved values replace the HTML placeholders
     In index.html:
       data-content="brandName"       -> the element's TEXT
       data-content-href="inquiryUrl" -> the element's LINK
     Nothing saved = the HTML placeholder text stays as it is.

     Try it in the browser console:
       Site.setContent('brandName', 'Maison Example');
       Site.setContent('inquiryUrl', 'https://forms.example.com/abc');
       Site.resetContent();

     Keys used in index.html:
       brandName, tagline, description, serviceArea,
       inquiryUrl, instagramHandle, instagramUrl,
       phone, phoneUrl, email, emailUrl
     ---------------------------------------------------------------- */
  var SAFE_LINK = /^(https?:|mailto:|tel:)/i; // only these link types are ever applied

  function getContent() {
    var content = SiteDB.get('content', {});
    return content && typeof content === 'object' ? content : {};
  }

  function applyContent() {
    var content = getContent();

    // Text (textContent only: saved values can never inject HTML)
    document.querySelectorAll('[data-content]').forEach(function (element) {
      var value = content[element.getAttribute('data-content')];
      if (typeof value === 'string' && value.trim() !== '') {
        element.textContent = value;
      }
    });

    // Links
    document.querySelectorAll('[data-content-href]').forEach(function (element) {
      var value = content[element.getAttribute('data-content-href')];
      if (typeof value === 'string' && SAFE_LINK.test(value.trim())) {
        element.setAttribute('href', value.trim());
      }
    });

    // Browser tab title
    if (typeof content.brandName === 'string' && content.brandName.trim() !== '') {
      document.title = content.tagline
        ? content.brandName + ' — ' + content.tagline
        : content.brandName;
    }
  }

  function setContent(key, value) {
    var content = getContent();
    content[key] = String(value);
    SiteDB.set('content', content);
    applyContent();
  }

  function resetContent() {
    SiteDB.remove('content');
    window.location.reload(); // brings the HTML placeholders back
  }


  /* ----------------------------------------------------------------
     3. INQUIRY LOG — how many times the Inquiry buttons were clicked
     Read it in the console:  Site.db.get('inquiryClicks')
     ---------------------------------------------------------------- */
  function initInquiryLog() {
    document.querySelectorAll('.js-inquiry-link').forEach(function (button) {
      button.addEventListener('click', function () {
        var log = SiteDB.get('inquiryClicks', { count: 0, lastAt: null, lastButton: null });
        SiteDB.set('inquiryClicks', {
          count: (Number(log.count) || 0) + 1,
          lastAt: new Date().toISOString(),
          lastButton: button.id || null
        });
      });
    });
  }


  /* ----------------------------------------------------------------
     4. FADE-IN — adds .is-visible to each .fade-in element once,
     when it enters the screen. Styles are in styles.css, section 11.
     ---------------------------------------------------------------- */
  function initFadeIn() {
    var items = document.querySelectorAll('.fade-in');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // No support or reduced motion: leave everything visible
    if (!items.length || reduceMotion || !('IntersectionObserver' in window)) { return; }

    document.documentElement.classList.add('has-fade');

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // fade once, then stop watching
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (item) { observer.observe(item); });
  }


  /* ----------------------------------------------------------------
     5. FOOTER YEAR — keeps the © year current
     ---------------------------------------------------------------- */
  function initFooterYear() {
    var year = document.getElementById('footer-year');
    if (year) { year.textContent = String(new Date().getFullYear()); }
  }


  /* ----------------------------------------------------------------
     6. START — the script tag uses "defer", so the page is ready here
     ---------------------------------------------------------------- */
  applyContent();
  initInquiryLog();
  initFadeIn();
  initFooterYear();

  // Small public handle for the console and for later code
  window.Site = {
    db: SiteDB,
    setContent: setContent,
    resetContent: resetContent,
    motionLayer: document.getElementById('motion-layer') // where the scroll animation will draw
  };
})();
