// Mizoram Sumo Service frontend (vanilla JS, demo).
// Two languages only: Mizo (default, main) + English.
// Mizo note: where a Mizo word is uncertain, the English word is kept in
// small text next to it — no invented Mizo words.
const $ = id => document.getElementById(id);

const I18N = {
  mi: {
    tagline: 'Mizoram inter-district Sumo booking — Ṭhutna book rawh.',
    demoNote: 'pawisa tak tak pek a ni lo, sample data, WhatsApp tak tak thawn a ni lo.',
    langLabel: 'Ṭawng / Language:',
    navPassenger: 'Passenger', navParcel: 'Parcel', navChatbot: 'WhatsApp Bot',
    navCounter: 'Counter Login', navMyBooking: 'My Booking',
    loginTitle: '1. Login / Register — Passenger',
    name: 'Hming / Name', phone: 'Phone', password: 'Password',
    register: 'Register', login: 'Login',
    searchTitle: '2. Search a Sumo — Sumo zawng rawh',
    from: 'Aṭanga / From', to: 'Thlenna / To', date: 'Ni / Date',
    search: 'Zawng / Search',
    sundayHint: 'Pathianni (Sunday): most Sumo counters are closed — no trips shown on Sundays. Departures 06:00–08:00.',
    pickSeats: 'Pick your seats — Ṭhutna thlang rawh',
    available: 'A awm / Available', booked: 'Booked tawh / Booked', selected: 'Thlan tawh / Selected',
    selectedSeats: 'Selected:', fare: 'Man / Fare:', fee: 'platform fee',
    payMethod: 'Pekna / Payment:', payConfirm: 'Pe rawh & Confirm — Pay (DEMO) & Confirm',
    parcelTitle: 'Parcel Booking — Parcel book rawh',
    parcelHint: 'Price ESTIMATE: ₹30 base + ₹10/kg. Delivery only with photo proof.',
    weight: 'Weight (kg)', sender: 'Sender hming / Sender name', senderPhone: 'Sender phone',
    receiver: 'Receiver hming / Receiver name', receiverPhone: 'Receiver phone',
    parcelDesc: 'Parcel description', parcelPrice: 'Price (ESTIMATE):', bookParcel: 'Parcel Book — Book parcel',
    parcelDelivered: 'Mark delivered — Photo proof nen',
    parcelId: 'Parcel ID', photoProof: 'Photo proof taken / Thlalak lak a ni tawh',
    markDelivered: 'Delivered ti rawh / Mark delivered',
    botTitle: 'WhatsApp Bot — Mizoram Sumo Service Bot (DEMO)',
    botHint: 'Demo simulator only — no real WhatsApp message is sent. Bot replies in Mizo. Try: "Aizawl Champhai 22 Dec seat 2" or a booking ID like "MSS-1001".',
    send: 'Thawn / Send', botTemplates: 'Bot message templates — Bot thuchah',
    counterTitle: 'Counter Login / Register (demo: aizawl-counter / demo123)',
    counterName: 'Counter hming / Counter name', area: 'Area / District',
    counterPhone: 'Counter phone', username: 'Username', registerCounter: 'Register counter',
    counterHint: 'Update time, Sumo number, driver mobile, total seats — the passenger seat map updates instantly. Manual booking uses the same seat map, so no double booking.',
    sumosAtCounter: 'Sumo at counter / Counter-a Sumo zat', save: 'Save / Dah ṭha rawh',
    addSumo: 'Add a Sumo — Sumo thar dah rawh', time: 'Hun / Time', sumoNo: 'Sumo No',
    driverMobile: 'Driver mobile', addSumoBtn: 'Add Sumo',
    findBooking: 'Find my booking — Booking zawng rawh', bookingId: 'Booking ID',
    footer: 'All 11 districts: Aizawl, Lunglei, Champhai, Serchhip, Kolasib, Mamit, Lawngtlai, Saiha, Khawzawl, Saitual, Hnahthial. Fares: Aizawl–Champhai ₹500–700, Aizawl–Lunglei ₹450–600 (sourced); other fares are ESTIMATES.',
  },
  en: {
    tagline: 'Mizoram inter-district Sumo booking — movie-ticket style seats.',
    demoNote: 'no real payment, sample data, no real WhatsApp sent.',
    langLabel: 'Language / Ṭawng:',
    navPassenger: 'Passenger', navParcel: 'Parcel', navChatbot: 'WhatsApp Bot',
    navCounter: 'Counter Login', navMyBooking: 'My Booking',
    loginTitle: '1. Login / Register — Passenger',
    name: 'Name', phone: 'Phone', password: 'Password',
    register: 'Register', login: 'Login',
    searchTitle: '2. Search a Sumo',
    from: 'From', to: 'To', date: 'Date', search: 'Search',
    sundayHint: 'Sunday (Pathianni): most Sumo counters are closed — no trips shown on Sundays. Departures 06:00–08:00.',
    pickSeats: 'Pick your seats',
    available: 'Available', booked: 'Booked', selected: 'Selected',
    selectedSeats: 'Selected:', fare: 'Fare:', fee: 'platform fee',
    payMethod: 'Payment:', payConfirm: 'Pay (DEMO) & Confirm',
    parcelTitle: 'Parcel Booking',
    parcelHint: 'Price ESTIMATE: ₹30 base + ₹10/kg. Delivery only with photo proof.',
    weight: 'Weight (kg)', sender: 'Sender name', senderPhone: 'Sender phone',
    receiver: 'Receiver name', receiverPhone: 'Receiver phone',
    parcelDesc: 'Parcel description', parcelPrice: 'Price (ESTIMATE):', bookParcel: 'Book parcel',
    parcelDelivered: 'Mark delivered — with photo proof',
    parcelId: 'Parcel ID', photoProof: 'Photo proof taken',
    markDelivered: 'Mark delivered',
    botTitle: 'WhatsApp Bot — Mizoram Sumo Service Bot (DEMO)',
    botHint: 'Demo simulator only — no real WhatsApp message is sent. Bot replies in Mizo. Try: "Aizawl Champhai 22 Dec seat 2" or a booking ID like "MSS-1001".',
    send: 'Send', botTemplates: 'Bot message templates',
    counterTitle: 'Counter Login / Register (demo: aizawl-counter / demo123)',
    counterName: 'Counter name', area: 'Area / District',
    counterPhone: 'Counter phone', username: 'Username', registerCounter: 'Register counter',
    counterHint: 'Update time, Sumo number, driver mobile, total seats — the passenger seat map updates instantly. Manual booking uses the same seat map, so no double booking.',
    sumosAtCounter: 'Sumos at counter', save: 'Save',
    addSumo: 'Add a Sumo', time: 'Time', sumoNo: 'Sumo No',
    driverMobile: 'Driver mobile', addSumoBtn: 'Add Sumo',
    findBooking: 'Find my booking', bookingId: 'Booking ID',
    footer: 'All 11 districts: Aizawl, Lunglei, Champhai, Serchhip, Kolasib, Mamit, Lawngtlai, Saiha, Khawzawl, Saitual, Hnahthial. Fares: Aizawl–Champhai ₹500–700, Aizawl–Lunglei ₹450–600 (sourced); other fares are ESTIMATES.',
  },
};
let lang = localStorage.getItem('mss-lang') || 'mi';
function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }
function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $('langMi').classList.toggle('active', lang === 'mi');
  $('langEn').classList.toggle('active', lang === 'en');
  document.documentElement.lang = lang === 'mi' ? 'lus' : 'en';
  localStorage.setItem('mss-lang', lang);
}
$('langMi').onclick = () => { lang = 'mi'; applyLang(); };
$('langEn').onclick = () => { lang = 'en'; applyLang(); };

// ---------- shared state ----------
let districts = [], currentTrip = null, selected = new Set(), counter = null;
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  ['passenger','parcel','chatbot','counter','mybooking'].forEach(v => $('view-'+v).hidden = v !== b.dataset.view);
});
async function loadDistricts() {
  districts = await (await fetch('/api/districts')).json();
  for (const id of ['from','to','nfrom','nto','pfrom','pto','carea']) {
    $(id).innerHTML = districts.map(d => `<option>${d}</option>`).join('');
  }
  $('from').value = 'Aizawl'; $('to').value = 'Champhai';
  $('nfrom').value = 'Aizawl'; $('nto').value = 'Lunglei';
  $('pfrom').value = 'Aizawl'; $('pto').value = 'Champhai'; $('carea').value = 'Aizawl';
}

// ---------- passenger auth ----------
$('registerBtn').onclick = async () => {
  const r = await fetch('/api/auth/register', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name: $('uname').value, phone: $('uphone').value, pass: $('upass').value }) });
  const d = await r.json();
  $('userStatus').textContent = r.ok ? `Chibai, ${d.name}! Register a ni tawh / Registered. (DEMO login)` : d.error;
};
$('loginBtn').onclick = async () => {
  const r = await fetch('/api/auth/login', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name: $('uname').value, phone: $('uphone').value, pass: $('upass').value }) });
  const d = await r.json();
  $('userStatus').textContent = r.ok ? `Chibai, ${d.name}! Login a ni tawh / Logged in. (DEMO)` : d.error;
};

// ---------- search + seat map ----------
$('searchBtn').onclick = async () => {
  const from = $('from').value, to = $('to').value, date = $('date').value;
  if (from === to) { $('trips').innerHTML = '<p>From leh To a inang lo tur a ni / From and To must be different.</p>'; return; }
  const r = await (await fetch(`/api/trips?from=${from}&to=${to}&date=${date}`)).json();
  if (r.sundayClosed) { $('trips').innerHTML = '<p class="hint">Pathianni (Sunday) — most counters closed, no trips.</p>'; return; }
  if (!r.trips.length) { $('trips').innerHTML = '<p>No Sumo found for this route/date yet. Try Aizawl → Champhai on 2026-12-22.</p>'; return; }
  $('trips').innerHTML = r.trips.map(tr => `<div class="card"><b>${tr.from} → ${tr.to}</b> — ${tr.date} ${tr.time} · Sumo ${tr.sumoNo} · ${tr.counter}<br>Fare ₹${tr.fare}/seat (${tr.fareNote || ''}) · Available ${tr.totalSeats - tr.bookedSeats.length}/${tr.totalSeats} seats · Driver ${tr.driverMobile}<br><button onclick="openTrip('${tr.id}')">Select seats — Ṭhutna thlang rawh</button></div>`).join('');
};
window.openTrip = async (id) => {
  currentTrip = await (await fetch('/api/trips/' + id)).json();
  selected = new Set(); $('seatBox').hidden = false;
  $('tripLabel').textContent = `${currentTrip.from} → ${currentTrip.to}, ${currentTrip.date} ${currentTrip.time}, Sumo ${currentTrip.sumoNo}`;
  renderSeats(); $('seatBox').scrollIntoView();
};
function renderSeats() {
  const map = $('seatMap'); map.innerHTML = '';
  for (let i = 1; i <= currentTrip.totalSeats; i++) {
    const s = 'S' + i, booked = currentTrip.bookedSeats.includes(s);
    const el = document.createElement('div');
    el.className = 'seat ' + (booked ? 'booked' : selected.has(s) ? 'sel' : 'avail');
    el.textContent = s;
    if (!booked) el.onclick = () => { selected.has(s) ? selected.delete(s) : selected.add(s); renderSeats(); updateTotal(); };
    map.appendChild(el);
  }
  updateTotal();
}
function updateTotal() {
  const n = selected.size, fare = currentTrip.fare * n, fee = 25 * n;
  $('selSeats').textContent = [...selected].join(', ') || '—';
  $('fareAmt').textContent = fare; $('feeAmt').textContent = fee; $('totalAmt').textContent = fare + fee;
}
function whatsAppMsg(b) {
  // Message preview (Mizo + English) — NOT sent anywhere in this demo.
  return `Chibai! Mizoram Sumo Service — I seat a confirm tawh.\nBooking ID: ${b.id}\n${b.from} → ${b.to}, ${b.date} ${b.time}\nṬhutna / Seats: ${b.seats.join(', ')}\nSumo: ${b.sumoNo} · Driver: ${b.driverMobile}\nTotal (DEMO): ₹${b.total}\nKa lawm e! / Thank you!`;
}
$('payBtn').onclick = async () => {
  if (!selected.size) return alert('Pick at least one seat / Ṭhutna pakhat tal thlang rawh');
  const method = (document.querySelector('input[name=paym]:checked') || {}).value || 'UPI';
  const r = await fetch('/api/bookings', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ tripId: currentTrip.id, seats: [...selected], passengerName: $('pname').value, phone: $('pphone').value, via: 'web-demo', paymentMethod: method }) });
  const b = await r.json();
  if (!r.ok) return alert(b.error);
  $('confirmBox').innerHTML = `<div class="ok"><h3>✅ Seat confirmed — ${b.id}</h3><p>${b.from} → ${b.to}, ${b.date} ${b.time}<br>Seats: ${b.seats.join(', ')} · Sumo ${b.sumoNo} · Driver ${b.driverMobile} · Counter: ${b.counter}<br>Total paid (DEMO, ${b.paymentMethod}): ₹${b.total} (fare ₹${b.fare} + fee ₹${b.platformFee})<br>Payment: ${b.payment}</p>
  <h4>WhatsApp message preview (demo — not sent):</h4><pre>${whatsAppMsg(b)}</pre></div>`;
  currentTrip.bookedSeats.push(...selected); selected = new Set(); renderSeats();
};

// ---------- parcel ----------
function parcelPrice() {
  const w = Math.max(0, Number($('pweight').value) || 0);
  $('parcelPrice').textContent = 30 + Math.ceil(w) * 10;
}
$('pweight').oninput = parcelPrice;
$('parcelBtn').onclick = async () => {
  const r = await fetch('/api/parcels', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ from: $('pfrom').value, to: $('pto').value, date: $('pdate').value,
      senderName: $('psender').value, senderPhone: $('psenderPhone').value,
      receiverName: $('preceiver').value, receiverPhone: $('preceiverPhone').value,
      weightKg: +$('pweight').value, description: $('pdesc').value }) });
  const p = await r.json();
  $('parcelOut').innerHTML = r.ok
    ? `<div class="ok"><h3>✅ Parcel booked — ${p.id}</h3><p>${p.from} → ${p.to}, ${p.date} · ${p.weightKg} kg · Price (ESTIMATE): ₹${p.price}<br>Sender: ${p.senderName} → Receiver: ${p.receiverName} · Status: ${p.status}<br>Delivery only with photo proof / Thlalak nen chauh pek chhuah a ni ang.</p></div>`
    : `<p>${p.error}</p>`;
};
$('parcelDelivBtn').onclick = async () => {
  const id = $('pdelivId').value.trim();
  if (!id) return alert('Parcel ID dah rawh / Enter parcel ID');
  const r = await fetch('/api/parcels/' + id + '/delivered', { method: 'PATCH', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ photoProof: $('pphoto').checked, note: 'Delivered with photo proof' }) });
  const p = await r.json();
  $('parcelDelivOut').innerHTML = r.ok
    ? `<div class="ok">✅ ${p.id} — DELIVERED, photo proof: yes / Thlalak a awm.</div>`
    : `<p>${p.error}</p>`;
};

// ---------- WhatsApp chatbot simulator (DEMO — no real WhatsApp API) ----------
const BOT_TEMPLATES = {
  greeting: 'Chibai! Mizoram Sumo Service ka ni. Route, ni leh seat zat min hrilh rawh. Entirnan: "Aizawl Champhai 22 Dec seat 2". Booking check duh chuan booking ID, entirnan "MSS-1001", min thawn rawh.',
  seatsAvailable: (from, to, date, time, sumo, avail, fare) =>
    `Chibai! ${from} → ${to}, ${date}, ${time} Sumo ${sumo}.\nṬhutna a awm: ${avail}. Man: ₹${fare}/seat.\nBook duh chuan "Book" ti rawh — seat a awm apiang ka pe ang che.`,
  booked: b => `Ka lawm e! I seat a confirm tawh.\nBooking ID: ${b.id}\n${b.from} → ${b.to}, ${b.date} ${b.time}\nṬhutna: ${b.seats.join(', ')} · Sumo: ${b.sumoNo}\nDriver: ${b.driverMobile} · Total (DEMO): ₹${b.total}`,
  bookingFound: b => `I booking a hmu a ni:\nBooking ID: ${b.id}\n${b.from} → ${b.to}, ${b.date} ${b.time}\nṬhutna: ${b.seats.join(', ')} · Sumo: ${b.sumoNo} · Driver: ${b.driverMobile}\nStatus: ${b.status}`,
  notFound: 'Ka hmu lo — booking ID dik lo a ni mai thei. MSS- nen a inṭan tur a ni, entirnan MSS-1001.',
  noTrip: 'He route-ah Sumo a awm lo / No Sumo found on this route. Aizawl → Champhai, 22 Dec, i han try leh dawn nia.',
  sunday: 'Pathianni (Sunday)-ah counter a khar ṭhin — no trips on Sunday.',
};
$('botTemplates').textContent = Object.entries(BOT_TEMPLATES)
  .map(([k, v]) => `${k}: ${typeof v === 'function' ? v.toString().slice(0, 220) + '…' : v}`).join('\n\n');
function botSay(text) {
  const log = $('chatLog');
  const el = document.createElement('div');
  el.className = 'chat bot';
  el.textContent = text;
  log.appendChild(el); log.scrollTop = log.scrollHeight;
}
function userSay(text) {
  const log = $('chatLog');
  const el = document.createElement('div');
  el.className = 'chat user';
  el.textContent = text;
  log.appendChild(el); log.scrollTop = log.scrollHeight;
}
async function botReply(msg) {
  const m = msg.trim();
  const idMatch = m.toUpperCase().match(/MSS-\d+/);
  if (idMatch) {
    const r = await fetch('/api/bookings/' + idMatch[0]);
    if (r.ok) return botSay(BOT_TEMPLATES.bookingFound(await r.json()));
    return botSay(BOT_TEMPLATES.notFound);
  }
  if (/^(hi|hello|chibai)/i.test(m)) return botSay(BOT_TEMPLATES.greeting);
  const from = districts.find(d => new RegExp(d, 'i').test(m));
  const to = districts.filter(d => new RegExp(d, 'i').test(m)).find(d => d !== from);
  if (from && to) {
    const dateMatch = m.match(/(\d{1,2})\s*(dec|december)?/i);
    const date = dateMatch ? `2026-12-${String(dateMatch[1]).padStart(2, '0')}` : '2026-12-22';
    const seatMatch = m.match(/seat\s*(\d+)/i);
    const nSeats = seatMatch ? +seatMatch[1] : 1;
    if (new Date(date + 'T00:00:00').getDay() === 0) return botSay(BOT_TEMPLATES.sunday);
    const r = await (await fetch(`/api/trips?from=${from}&to=${to}&date=${date}`)).json();
    if (!r.trips.length) return botSay(BOT_TEMPLATES.noTrip);
    const tr = r.trips[0];
    const avail = tr.totalSeats - tr.bookedSeats.length;
    if (/book/i.test(m)) {
      const free = Array.from({ length: tr.totalSeats }, (_, i) => 'S' + (i + 1)).filter(s => !tr.bookedSeats.includes(s)).slice(0, nSeats);
      if (free.length < nSeats) return botSay(`Ṭhutna ${nSeats} a awm lo — ${free.length} chauh a awm / Only ${free.length} seats left.`);
      const br = await fetch('/api/bookings', { method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ tripId: tr.id, seats: free, passengerName: 'WhatsApp Bot user', via: 'whatsapp-bot-demo', paymentMethod: 'UPI' }) });
      const b = await br.json();
      return botSay(br.ok ? BOT_TEMPLATES.booked(b) : b.error);
    }
    return botSay(BOT_TEMPLATES.seatsAvailable(from, to, date, tr.time, tr.sumoNo, avail, tr.fare));
  }
  return botSay(BOT_TEMPLATES.greeting);
}
async function sendChat(msg) {
  const text = (msg || $('chatInput').value || '').trim();
  if (!text) return;
  userSay(text); $('chatInput').value = '';
  await botReply(text);
}
$('chatSend').onclick = () => sendChat();
$('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
document.querySelectorAll('.quick').forEach(b => b.onclick = () => sendChat(b.dataset.msg));

// ---------- counter ----------
$('clogin').onclick = async () => {
  const r = await fetch('/api/counter/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ user: $('cuser').value, pass: $('cpass').value }) });
  const d = await r.json();
  if (!r.ok) return alert(d.error);
  counter = d.counter;
  $('counterDash').hidden = false; $('counterName').textContent = counter.name + ' — ' + counter.sumos + ' Sumos';
  $('csumos').value = counter.sumos;
  renderCounterTrips();
};
$('cregister').onclick = async () => {
  const r = await fetch('/api/counter/register', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name: $('cname').value || $('cuser').value + ' Counter', area: $('carea').value, phone: $('cphone').value, user: $('cuser').value, pass: $('cpass').value }) });
  const d = await r.json();
  alert(r.ok ? 'Counter registered (DEMO) — now log in / Register a ni tawh.' : d.error);
};
$('saveCounterBtn').onclick = async () => {
  if (!counter) return;
  const r = await fetch('/api/counter/' + counter.id, { method: 'PATCH', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ sumos: +$('csumos').value, phone: $('cphone').value }) });
  const d = await r.json();
  if (r.ok) { counter = d; $('counterName').textContent = counter.name + ' — ' + counter.sumos + ' Sumos'; alert('Saved / Dah ṭha a ni tawh.'); }
  else alert(d.error);
};
async function renderCounterTrips() {
  const trips = await (await fetch('/api/trips?from=' + encodeURIComponent(counter.area))).json();
  const list = trips.trips.length ? trips.trips : (await (await fetch('/api/trips')).json()).trips;
  $('counterTrips').innerHTML = list.map(tr => `<div class="card"><b>${tr.from} → ${tr.to} ${tr.time}</b> Sumo ${tr.sumoNo} · ${tr.bookedSeats.length}/${tr.totalSeats} booked · ₹${tr.fare}<br>
    Time <input value="${tr.time}" id="tm-${tr.id}"> Sumo <input value="${tr.sumoNo}" id="sn-${tr.id}"> Driver mobile <input value="${tr.driverMobile}" id="dm-${tr.id}">
    Total seats <input type="number" value="${tr.totalSeats}" id="ts-${tr.id}" style="width:70px">
    <button onclick="saveTrip('${tr.id}')">Save update</button>
    <button onclick="manualBook('${tr.id}')">Manual book next seat</button>
    <button onclick="removeTrip('${tr.id}')">Remove Sumo</button></div>`).join('');
}
window.saveTrip = async (id) => {
  const r = await fetch('/api/counter/trips/' + id, { method: 'PATCH', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ time: $('tm-'+id).value, sumoNo: $('sn-'+id).value, driverMobile: $('dm-'+id).value, totalSeats: +$('ts-'+id).value }) });
  alert(r.ok ? 'Updated — passenger seat map now shows this.' : 'Update failed');
};
window.manualBook = async (id) => {
  const tr = await (await fetch('/api/trips/' + id)).json();
  const free = Array.from({length: tr.totalSeats}, (_, i) => 'S' + (i + 1)).find(s => !tr.bookedSeats.includes(s));
  if (!free) return alert('No seats left');
  const r = await fetch('/api/bookings', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ tripId: id, seats: [free], passengerName: 'Counter walk-in', via: 'counter-manual' }) });
  const b = await r.json(); alert(r.ok ? `Manual booking confirmed: ${b.id}, seat ${free}` : b.error);
  renderCounterTrips();
};
window.removeTrip = async (id) => {
  if (!confirm('Remove this Sumo? / He Sumo hi paih dawn em?')) return;
  const r = await fetch('/api/counter/trips/' + id, { method: 'DELETE' });
  const d = await r.json();
  alert(r.ok ? 'Sumo removed / Paiht a ni tawh.' : d.error);
  if (r.ok) renderCounterTrips();
};
$('addTrip').onclick = async () => {
  const r = await fetch('/api/counter/trips', { method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ from: $('nfrom').value, to: $('nto').value, time: $('ntime').value, sumoNo: $('nsumo').value, driverMobile: $('ndriver').value, fare: +$('nfare').value }) });
  alert(r.ok ? 'Sumo added' : 'Failed'); if (r.ok) renderCounterTrips();
};

// ---------- my booking ----------
$('findBtn').onclick = async () => {
  const id = $('bid').value.trim().toUpperCase();
  const r = await fetch('/api/bookings/' + id);
  $('bookingOut').innerHTML = r.ok ? '<pre>' + JSON.stringify(await r.json(), null, 2) + '</pre>' : 'Booking not found / Booking hmuh a ni lo';
};

// ---------- init ----------
applyLang();
loadDistricts();
parcelPrice();
botSay(BOT_TEMPLATES.greeting);
