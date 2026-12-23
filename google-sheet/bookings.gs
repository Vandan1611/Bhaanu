/* BHAANU BOOKINGS. Paste this into the Google Sheet: Extensions > Apps Script.
   Step by step: README.md, "Bookings in a Google Sheet".

   Each request becomes one row. Only rows with the status "Booked" hold seats:
   change it to "Cancelled" and the seats are free again. For a guest who booked by
   phone, add a row yourself: Status, Date, Seating, Adults and Kids are enough. */

var SEATS = 8;                                // per seating
var ADULT_PRICE = { brunch: 0, dinner: 0 };   // dollars. Kids 5-12 pay half. 0 = the Total stays empty

var NAMES = { brunch: 'Shiraman (Brunch)', dinner: 'Vaalu (Dinner)', either: 'Either' };
var COLUMNS = ['Received', 'Status', 'Date', 'Seating', 'Adults', 'Kids 5-12', 'Under 5', 'Seats', 'Meals to charge', 'Total',
  'Name', 'Phone', 'Email', 'Cradle / baby gear', "Kids' activity", 'Dietary notes', 'Message', 'Request ID'];

// Run this once by hand. It makes the "Bookings" tab and asks for your permission
function setUp() {
  bookingsTab();
  MailApp.getRemainingDailyQuota();
}

function bookingsTab() {
  var file = SpreadsheetApp.getActiveSpreadsheet();
  var tab = file.getSheetByName('Bookings');
  if (tab) { return tab; }
  tab = file.insertSheet('Bookings');
  tab.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold');
  tab.setFrozenRows(1);
  function choices(column, list) {
    tab.getRange(2, column, tab.getMaxRows() - 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(list, true).build());
  }
  choices(2, ['Booked', 'Waitlist', 'Cancelled']);
  choices(4, [NAMES.brunch, NAMES.dinner, NAMES.either]);
  tab.getRange(2, 3, tab.getMaxRows() - 1).setNumberFormat('ddd, mmm d, yyyy');
  tab.getRange(2, 10, tab.getMaxRows() - 1).setNumberFormat('$0.00');
  return tab;
}

// { "2027-01-09": { brunch: 8, dinner: 5 } }. A date without bookings is not listed
function seatsLeft(tab) {
  var zone = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  var left = {};
  tab.getDataRange().getValues().slice(1).forEach(function (row) {
    if (String(row[1]).trim().toLowerCase() !== 'booked') { return; }
    var day = row[2] instanceof Date ? Utilities.formatDate(row[2], zone, 'yyyy-MM-dd') : String(row[2]).trim();
    var seating = /brunch|shiraman/i.test(row[3]) ? 'brunch' : /dinner|vaalu/i.test(row[3]) ? 'dinner' : '';
    if (!day || !seating) { return; }
    left[day] = left[day] || { brunch: SEATS, dinner: SEATS };
    left[day][seating] = Math.max(0, left[day][seating] - (Number(row[4]) || 0) - (Number(row[5]) || 0));
  });
  return left;
}

function reply(answer) {
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

// The website asks how many seats are left. It gets numbers only, never names
function doGet() {
  return reply({ left: seatsLeft(bookingsTab()) });
}

// The website sends a request
function doPost(event) {
  var lock = LockService.getScriptLock();   // one at a time, so two guests never get the same seat
  var answer;
  try {
    var data = JSON.parse(event.postData.contents);
    var wish = checked(data);
    if (!wish) { return reply({ error: 'Something in the request is missing or wrong' }); }
    lock.waitLock(20000);
    answer = save(wish);
    SpreadsheetApp.flush();
  } catch (error) {
    console.error(error);
    return reply({ error: 'Could not save the request' });
  } finally {
    lock.releaseLock();
  }
  if (answer.isNew) { tellOwner(wish, answer.status); }
  return reply({ status: answer.status, left: answer.left });
}

// Only sensible requests get through. Anything else gives null
function checked(data) {
  function text(value, most) { return String(value == null ? '' : value).trim().slice(0, most); }
  function count(value, low, high) { return typeof value === 'number' && value % 1 === 0 && value >= low && value <= high; }
  var wish = {
    id: text(data.id, 40), date: text(data.date, 10), seating: text(data.seating, 10), full: data.full === true,
    adults: data.adults, kids: data.kids, little: data.little,
    name: text(data.name, 100), phone: text(data.phone, 40), email: text(data.email, 120),
    cradle: data.cradle === true, activity: data.activity === true,
    dietary: text(data.dietary, 1000), message: text(data.message, 1000)
  };
  var fine = !data.botcheck && wish.id && wish.name && wish.phone.replace(/\D/g, '').length >= 10 &&
    Object.prototype.hasOwnProperty.call(NAMES, wish.seating) &&
    (wish.date === 'flexible' || (/^\d{4}-\d{2}-\d{2}$/.test(wish.date) && !isNaN(Date.parse(wish.date)))) &&
    count(wish.adults, 1, SEATS) && count(wish.kids, 0, SEATS) && count(wish.little, 0, 4) && wish.adults + wish.kids <= SEATS;
  return fine ? wish : null;
}

function save(wish) {
  var tab = bookingsTab();
  var rows = tab.getDataRange().getValues();
  var left = seatsLeft(tab);

  // The same request again, for example after a lost connection: same answer, no second row
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][17] === wish.id) { return { status: rows[i][1] === 'Booked' ? 'Booked' : 'Waitlist', left: left }; }
  }

  var seats = wish.adults + wish.kids;
  var status = 'Waitlist';
  if (wish.date !== 'flexible' && wish.seating !== 'either' && !wish.full) {
    var free = left[wish.date] ? left[wish.date][wish.seating] : SEATS;
    if (seats > free) { return { status: 'Taken', left: left }; }
    status = 'Booked';
    left[wish.date] = left[wish.date] || { brunch: SEATS, dinner: SEATS };
    left[wish.date][wish.seating] = free - seats;
  }

  var meals = wish.adults + wish.kids / 2;
  var price = ADULT_PRICE[wish.seating] || 0;
  function plain(value) { return value ? "'" + value : ''; }   // never read as a formula
  tab.appendRow([new Date(), status, wish.date === 'flexible' ? 'Flexible' : wish.date, NAMES[wish.seating],
    wish.adults, wish.kids, wish.little, seats, meals, price ? meals * price : '',
    plain(wish.name), plain(wish.phone), plain(wish.email), wish.cradle ? 'Yes' : '', wish.activity ? 'Yes' : '',
    plain(wish.dietary), plain(wish.message), plain(wish.id)]);
  return { status: status, left: left, isNew: true };
}

// An email to you, the owner of the sheet. If it fails, the booking is still saved
function tellOwner(wish, status) {
  try {
    var when = wish.date === 'flexible' ? 'Flexible' : wish.date;
    var mail = {
      to: Session.getEffectiveUser().getEmail(),
      subject: status + ': ' + wish.name + ', ' + when + ', ' + NAMES[wish.seating] + ', ' + (wish.adults + wish.kids) + ' seats',
      body: ['Name: ' + wish.name, 'Phone: ' + wish.phone, 'Email: ' + (wish.email || 'Not given'), '',
        'Date: ' + when, 'Seating: ' + NAMES[wish.seating], 'Adults: ' + wish.adults, 'Kids 5-12: ' + wish.kids, 'Under 5: ' + wish.little, '',
        'Cradle / baby gear: ' + (wish.cradle ? 'Yes' : 'No'), "Kids' activity: " + (wish.activity ? 'Yes' : 'No'),
        'Dietary notes: ' + (wish.dietary || 'None'), 'Message: ' + (wish.message || 'None'), '',
        SpreadsheetApp.getActiveSpreadsheet().getUrl()].join('\n')
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wish.email)) { mail.replyTo = wish.email; }
    MailApp.sendEmail(mail);
  } catch (error) { console.error(error); }
}
