# Mizoram Sumo Service — Mizoram Sumo Seat Booking

Movie-ticket style seat booking for inter-district Sumos in Mizoram.
All 11 districts: Aizawl, Lunglei, Champhai, Serchhip, Kolasib, Mamit,
Lawngtlai, Saiha, Khawzawl, Saitual, Hnahthial.

**Languages: Mizo (default, main) + English only.** Every screen — search,
seat map, booking, payment, confirmation, WhatsApp preview, counter
dashboard, parcel booking, WhatsApp bot — has a Mizo / English switch.
Where a Mizo word was uncertain, the English word is kept in small text
next to it; no Mizo word was invented.

## Brand — IMPORTANT (legal check, 21 Dec 2026)
- Display name kept as **"Mizoram Sumo Service" for now — do NOT rename
  the app without founder approval.**
- The legal/trademark check on 21 Dec 2026 found this name **RISKY as a
  brand**: it is purely descriptive (place + vehicle + "Service"), likely to
  face a Section 9 descriptiveness objection under the Trade Marks Act, and
  a live operator already trades as "Rempuii Mizoram Sumo Service"
  (Lawngtlai–Aizawl). No exact registered mark for the full name was found,
  and the domains mizoramsumoservice.com / .in appeared available — but
  that is NOT clearance (official IP India search could not be completed;
  it needs an OTP login).
- Recommended: distinctive brand **"Zin"** (the founder's existing project
  name for this same app) with "Mizoram Sumo Service" kept only as a
  tagline/descriptor. Full report: `~/workspace/research_notes/mizoram-sumo-link-legal-check-20261221-0546/report.md`
  and page artifact `mizoram-sumo-service-legal-check`.

## Status (21 Dec 2026 — BUILD COMPLETE)
- ✅ Full app built and tested locally (see Tests below).
- ❌ **NOT yet pushed to GitHub** — `gh` is not logged in on this machine and
  repo `SultanAiMaster/MizoramSumoService` does not exist yet (checked via GitHub API: 404).
  To push, the founder must either run `gh auth login` in a browser takeover
  (his preferred way for passwords) or create the repo on github.com. Do NOT paste any token in chat.
- ❌ No real payment, no hosting, no real users yet. Payment is DEMO only.
- ❌ No real WhatsApp: the bot is a demo simulator in the app; no WhatsApp
  API is connected and no message is actually sent.

## Stack
Node.js + Express, vanilla JS frontend (no build step), JSON-file store
(`data/data.json`, auto-created from seed on first run). Simple on purpose:
easy to run, easy for a counter operator to understand.

## Run locally
```bash
cd ~/workspace/sumolink
npm install
npm start
# open http://localhost:3000
```

## Flows
**Passenger:** Register/Login (demo) → search From/To/Date → pick a Sumo →
tap seats on the seat map (green = available, grey = booked, dark green =
selected) → choose UPI/Card (DEMO) → pay → seat confirmed with booking ID
(`MSS-1001`…), Sumo number, driver mobile, counter name, and a WhatsApp
message preview (Mizo + English). Sunday: no trips (most counters closed).

**Counter operator:** Counter Login/Register → dashboard → update departure
time, Sumo number, driver mobile, total seats, how many Sumos at the
counter; add a Sumo; remove a Sumo (only when nothing is booked on it);
or tap "Manual book next seat" for a walk-in. Manual bookings go through
the **same** `/api/bookings` endpoint as web bookings, so the seat map
updates immediately and double booking returns HTTP 409.
Demo counters: `aizawl-counter` / `demo123`, `lunglei-counter` / `demo123`,
`champhai-counter` / `demo123`.

**Parcel:** sender/receiver, weight, route → price estimate (₹30 base +
₹10/kg, ESTIMATE) → parcel ID (`MSS-P101`…) → mark delivered only with
photo proof ticked.

**WhatsApp bot (demo simulator, in-app):** user types a Mizo message like
`Aizawl Champhai 22 Dec seat 2` → bot replies in Mizo with available
seats, fare, and can book on "Book"; typing a booking ID like `MSS-1001`
returns that booking. Message templates are in `public/app.js`
(`BOT_TEMPLATES`). No real WhatsApp API is connected.

## API (all under `/api`)
- `GET /api/districts`, `GET /api/routes?from&to`, `GET /api/trips?from&to&date`
- `GET /api/trips/:id`
- `POST /api/auth/register`, `POST /api/auth/login` (demo)
- `POST /api/counter/register`, `POST /api/counter/login` (demo),
  `PATCH /api/counter/:id` (sumos/phone/name)
- `POST /api/bookings` {tripId, seats[], passengerName, phone, via, paymentMethod}
- `GET /api/bookings/:id`, `GET /api/bookings?phone=`
- `POST /api/parcels`, `GET /api/parcels/:id`, `GET /api/parcels?phone=`,
  `PATCH /api/parcels/:id/delivered` {photoProof: true, note}
- `PATCH /api/counter/trips/:id`, `POST /api/counter/trips`, `DELETE /api/counter/trips/:id`
- `GET /api/health`

## Fares
Sourced: Aizawl–Champhai Rs 500–700 (192 km, 5.5–6.5h), Aizawl–Lunglei
Rs 450–600. Other route fares in the seed are **ESTIMATES** and must be
confirmed with counters before launch. Platform fee Rs 25/seat is an
**ESTIMATE** (research range Rs 20–30/seat; parcel Rs 30–50).

## Mizo translation — future candidates (NOT integrated, no code copied)
The app's Mizo text is hand-written for the fixed UI strings. For free-text
Mizo translation later, candidates found by web search on 21 Dec 2026
(verify licence before use; none integrated here):
- **Meta NLLB-200** — open-source multilingual translation model with
  explicit Mizo support (`lus_Latn`); fine-tuned English–Mizo legal
  corpus work reports 27.47 BLEU (arXiv 2207.04672 / 2610.29943).
  Licence: check NLLB release terms (CC-BY-NC for the model weights is
  commonly cited) before any commercial use.
- **PolyTalk v2** (`heykunal123/polytalk-v2-ct2-int8`, Hugging Face) —
  CTranslate2 INT8 model fine-tuned from NLLB-200-1.3B, lists Mizo
  (`lus_Latn`) among 28 languages. Licence stated as **Apache 2.0**.
- **sensix-zo/zo-translate-own-125m** — small English↔Mizo model, "free to
  use and fine-tune" per its page, but **no formal licence text** and some
  training data is non-commercial / publisher-owned — weigh carefully
  before any commercial use; NOT recommended without legal review.
No proprietary code was copied and no closed software was reverse-engineered.

## WhatsApp Business testing (founder apne phone par, 21 Dec 2026)
Full testing pack: [`WHATSAPP-BUSINESS-TEST.md`](WHATSAPP-BUSINESS-TEST.md) — Business profile, greeting/away message, **14 quick replies** (12 core + menu + voice-note fallback) in DRAFT Mizo (phrasebook se, native speaker se check karwana hai) with English in brackets, aur **10-step test checklist** (BOOK bhejo → menu flow → seat book → MSS ID se check → fare → cancel → manual counter booking → voice-note fallback → seats-full + Sunday check). **Note: WhatsApp Business app akele auto bot nahi chala sakta; is test mein founder hi bot/human hai (quick replies se). Auto bot baad mein Cloud API se, jo number ko app se hata dega.** Koi message nahi bheja gaya, koi paisa kharch nahi kiya gaya.

## Tests (21 Dec 2026, local — run again after any change)
See TIMELINE.md "Build COMPLETE" section for the full end-to-end results.

## Next (see TIMELINE.md)
Founder steps only: create GitHub repo / login → 1-counter pilot →
trademark filing decision (brand "Zin" vs keeping the descriptive name as
tagline) → 10-person validation test → real UPI (owner approval + KYC).
