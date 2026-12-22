# Mizoram Sumo Service Timeline — starting 21 Dec 2026

Honest status: the full app build is COMPLETE on 21 Dec 2026 (see below).
Nothing is live, no real users, no real payment, no real WhatsApp. Dates
below are a plan, not promises.

## BUILD COMPLETE — 21 Dec 2026 (full app, not phases)
- [x] Deep research: local Mizoram market, Sumo fares, counter behaviour
- [x] Codebase in `~/workspace/sumolink/` (Node/Express + vanilla JS,
      seat map, passenger + counter + parcel flows, demo payment, JSON store)
- [x] Brand note: display name kept "Mizoram Sumo Service" — legal check
      21 Dec 2026 found it RISKY as a brand, recommended distinctive brand
      "Zin" with this as tagline. Do NOT rename without founder approval.
- [x] Two languages only: Mizo (default, main) + English, language switch
      on every screen (search, seat map, booking, payment, confirmation,
      WhatsApp preview, counter dashboard, parcel, bot). Uncertain Mizo
      words keep English in small text; no Mizo word invented.
- [x] Passenger flow: register/login, search pickup counter/area + drop
      area across all 11 districts (24 trips incl. reverse routes), seat
      map, fare total, UPI/Card demo payment, confirmed booking with
      MSS- prefix ID, Sumo number, driver mobile, time, counter name,
      WhatsApp message preview
- [x] Counter flow: register/login, update time / Sumo number / driver
      mobile / total seats / how many Sumos at counter, add Sumo, remove
      Sumo (blocked when seats booked), manual booking on the same seat
      map (double booking returns 409)
- [x] Parcel booking: sender/receiver, weight, price estimate (₹30 base +
      ₹10/kg, ESTIMATE), parcel ID MSS-P…, delivery only with photo proof
- [x] WhatsApp chatbot (demo simulator, in-app): Mizo message templates,
      route + date + seats → available seats + fare → "Book" confirms,
      booking ID (MSS-…) lookup. NO real WhatsApp API connected, no
      message actually sent. Mizo translation candidates noted in README
      (NLLB-200, PolyTalk v2 Apache 2.0, zo-translate-own-125m — licence
      caution); none integrated, no proprietary code copied.
- [x] Sunday closed rule (27 Dec 2026 Sunday search returns no trips);
      fares Aizawl–Champhai ₹600 / Aizawl–Lunglei ₹500 sourced, others
      marked ESTIMATE
- [x] End-to-end tests, 21 Dec 2026, all passed (server run locally):
  - `/api/health` → districts 11, trips 24, bookings 0, parcels 0, counters 3
  - Aizawl → Champhai 22 Dec → trip t1, 06:00, Sumo MZ01-1000, ₹600/seat
  - Reverse Champhai → Aizawl works; Sunday 27 Dec → sundayClosed: true, trips []
  - Passenger register + login OK; wrong password → 401
  - Booking S1+S2 on t1 → `MSS-1001`, total ₹1,250 (fare ₹1,200 + fee ₹50), UPI demo
  - Re-booking S1 → 409 Already booked
  - Parcel 2 kg Aizawl → Champhai → `MSS-P101`, ₹50 (ESTIMATE); deliver
    without photo → 400; with photo → DELIVERED, photoProof: true
  - Counter register (Serchhip) + login (aizawl-counter/demo123) OK
  - PATCH trip t2 (time, driver mobile, totalSeats 14) OK; add Sumo OK;
    delete booked trip → 409; delete empty trip → 200; PATCH counter
    sumos 3 → 4 OK; manual counter booking → `MSS-1002`
  - Frontend serves, contains Mizo strings + WhatsApp Bot + Parcel views;
    `node --check` passes for server.js and public/app.js
  - Test data was reset afterwards (`data/data.json` removed; re-seeds on first run)
- [ ] **BLOCKED: GitHub push** — repo `SultanAiMaster/MizoramSumoService` does not exist
      yet and `gh` is not logged in. Founder to run `gh auth login` / create
      the repo (browser takeover, his preferred way). Then: `git remote add
      origin https://github.com/SultanAiMaster/MizoramSumoService.git && git push -u origin main`

## Founder-dependent steps left (no more code phases)
### Demo review (22–23 Dec 2026)
- [ ] Founder tries the local demo: search Aizawl → Champhai, pick seats,
      counter login (`aizawl-counter` / `demo123`), manual booking, parcel,
      WhatsApp bot in Mizo
- [ ] Founder decides brand: keep "Mizoram Sumo Service" as tagline under
      "Zin", or keep as-is (legal risk noted above)
- [ ] Confirm which fares are real vs ESTIMATE; decide UPI provider
      (Razorpay / PhonePe / Paytm) — owner approval needed before any
      account/KYC

### Counter pilot, 1 counter (24–27 Dec 2026)
- [ ] Onboard 1 Aizawl counter (3 Sumos): register them, enter real times,
      Sumo numbers, driver mobiles, real fares
- [ ] Train counter staff: manual booking = tap the seat on the same map
      (no paper-only bookings while pilot runs)

### 10-person validation test (28–31 Dec 2026)
- [ ] 5 senders + 5 passengers, 1 real trip each, pay only on delivery/arrival
      with photo proof
- [ ] PASS gate: ≥7/10 on time, and willing to pay again
- [ ] If gate fails: stop, fix the exact failure, re-test — do not scale

### Real UPI payment (1–7 Jan 2027)
- [ ] UPI integration (demo payment replaced), test with ₹1 transactions
- [ ] Refund rule written down: what happens on Sumo cancellation / landslide
- [ ] Owner approval before any payment account goes live
- [ ] Real WhatsApp Business API for the bot (needs owner approval + number)

### Aizawl launch (8–15 Jan 2027)
- [ ] Aizawl → all 10 other districts live, 2–3 counters in Aizawl
- [ ] WhatsApp support number published; Sunday-closed notice in-app

### All 11 districts (16–31 Jan 2027)
- [ ] One counter per district (Lunglei, Champhai first — biggest after Aizawl)
- [ ] Inter-district routes (e.g. Lunglei ↔ Champhai, Lunglei ↔ Lawngtlai) — already in code

### After January (only if Phase 3 gate passed)
- [ ] Parcel + seat in one booking, driver app (simple), ratings
- [ ] Trademark filing for the chosen brand (approx. ₹4,500/class e-filing
      for individual/startup; Classes 39, 9, 42)
- [ ] Bana Kaih / startup scheme application if founder approves (loans up to
      ₹50 lakh collateral-free were reported under Bana Kaih — verify live
      before relying on it)

## Risks to watch
- Double booking if a counter books on paper and forgets the map — mitigate
  with the "manual booking only counts after tapping the seat" rule
- Sunday closure, monsoon landslides, villages with no signal
- Small market (~12.6 lakh people) — plan for tens of bookings/day, not thousands
- Brand name is descriptive/RISKY — see README brand note before spending on branding
