# WhatsApp Business Testing Pack — Mizoram Sumo Service

**Date:** 21 Dec 2026
**Purpose:** Founder apne phone par WhatsApp Business app se testing karega. Koi Cloud API abhi nahi hai, koi asli WhatsApp message kisi customer ko nahi bhejna hai, koi paisa kharch nahi karna hai.
**Languages:** Mizo (default, main) + English. App mein sirf ye do language hain.

> ⚠️ **DRAFT WARNING — har Mizo line DRAFT hai.** Neeche ki saari Mizo lines sirf `~/workspace/research_notes/mizo-language-whatsapp-ai-20261221-0553/report.md` ke draft phrasebook se li gayi hain. Woh phrasebook khud kehta hai: *"DRAFT, must be checked by a native Mizo speaker before use"* aur *"NOT verified translations from a dictionary source"*. **Asli customer ko bhejne se pehle ek native Mizo speaker (Aizawl) se har line check karwao — khaas taur par jagah ke naam, date/time aur politeness.** Ek galat shabd passenger ko galat town bhej sakta hai. Fare, time ya seat number kabhi machine-translated aur bina check ki hui line mein mat daalo.

---

## 1. WhatsApp Business app setup (Cloud API nahi, sirf app)

Ye sab founder apne phone par WhatsApp Business app mein karega. Koi code, koi API, koi token nahi chahiye.

### 1.1 Business profile
- **Business name:** `Mizoram Sumo Service (Test)`
  - Note: legal check (21 Dec 2026) ne is naam ko brand ke taur par RISKY bataya hai — distinctive brand "Zin" recommend hai, "Mizoram Sumo Service" sirf tagline ke taur par. Testing ke liye ye naam rakha hai; rename founder ki approval ke bina nahi karna.
- **About / Business description (English mein likho, Mizo ka DRAFT yahan invent nahi karna):**
  > `Mizoram Sumo Service (Test) — Sumo seat booking for all 11 districts of Mizoram. Mizo + English. TEST ONLY — no real booking, no real payment yet.`
- **Category:** Travel / Transport (jo option app mein mile, wahi chuno).
- **Address / Hours:** Testing ke liye khaali chhodo ya `Aizawl, Mizoram (Test)` likho. Asli counter ka address tabhi bharo jab pilot counter pakka ho jaye.
- **Email / Website:** Testing mein khaali chhodo. Website abhi nahi hai.

### 1.2 Greeting message (WhatsApp Business > Business tools > Greeting message)
Jo bhi pehli baar message kare, usko ye jayega. Copy-paste karo:
> **DRAFT (Mizo):** `Chibai! Sumo seat booking-ah kan lo lawm a che.`
> (English: Hello! Welcome to Sumo booking.)
>
> Neeche English mein ek line jod do (ye line phrasebook ki nahi hai, ye sirf English mein hai):
> `Reply BOOK to book a seat. Mizo + English.`

### 1.3 Away message (Business tools > Away message)
Jab tum available na ho, ye jayega. Copy-paste karo:
> **DRAFT (Mizo):** `Min lo nghak rawh, miin a lo chhang ang che.`
> (English: Please wait, a person will reply.)

### 1.4 Quick replies kaise banao (Business tools > Quick replies)
Har quick reply ke liye: **+ > message paste karo > shortcut likho** (shortcut English mein, jaise `/welcome`). Shortcut ke liye `/` se shuru karo. Mizo text mein `Ṭ/ṭ` wala special letter aam taur par plain `T` se likha jata hai — jaise log WhatsApp par karte hain — is liye neeche ki lines mein wahi Roman Mizo rakha hai jo phrasebook mein hai.

---

## 2. Quick replies — copy-paste karne ke liye (kul 14: 12 core + 2 extra)

Har line ke saath **DRAFT** likha hai. English bracket mein diya hai taaki founder ko matlab samajh aaye.

### Core quick replies (12)

| # | Shortcut | Message (copy-paste) | English |
|---|----------|----------------------|---------|
| 1 | `/welcome` | **DRAFT:** `Chibai! Sumo seat booking-ah kan lo lawm a che.` | Hello! Welcome to Sumo booking. |
| 2 | `/from` | **DRAFT:** `Khawi atanga kal i duh?` | Where are you travelling from? |
| 3 | `/to` | **DRAFT:** `Khawiah nge kal i duh?` | Where are you going to? |
| 4 | `/date` | **DRAFT:** `Eng ni-ah nge?` | Which date? |
| 5 | `/time` | **DRAFT:** `Eng hunah nge?` | What time? |
| 6 | `/seats` | **DRAFT:** `Seat engzat nge i duh?` | How many seats? |
| 7 | `/fare` | **DRAFT:** `Fare chu ₹___ a ni.` | Fare is ₹___. |
| 8 | `/confirmed` | **DRAFT:** `I booking a confirm tawh e. Seat no. ___` | Your booking is confirmed. Seat no. ___ |
| 9 | `/full` | **DRAFT:** `Pawi kan ti, seat a full tawh.` | Sorry, seats are full. |
| 10 | `/cancel` | **DRAFT:** `Cancel i duh em?` — aur confirm hone par: `I booking cancel a ni tawh.` | Do you want to cancel? / Your booking is cancelled. |
| 11 | `/person` | **DRAFT:** `Min lo nghak rawh, miin a lo chhang ang che.` | Please wait, a person will reply. |
| 12 | `/thanks` | **DRAFT:** `Ka lawm e!` | Thank you! |

### Extra quick replies (2)

| # | Shortcut | Message (copy-paste) | English / note |
|---|----------|----------------------|----------------|
| 13 | `/menu` | `1. Seat book  •  2. Fare / hun zawt  •  3. Cancel  •  4. Mihring biak` | Menu — report §5 se. `hun zawt` = ask time, `Mihring biak` = talk to a person. DRAFT — native speaker se check karwao. |
| 14 | `/voicenote` | **DRAFT:** `Voice note ka lo ngaithla ang, minute tlemte min lo nghak rawh` | I will listen to your voice note, please wait a few minutes. Report §5 se. |

**Fare bharte waqt rule:** `/fare` aur `/confirmed` mein `___` ki jagah sirf wahi number likho jo app/counter ne diya ho. Sourced fare: Aizawl–Champhai ₹600, Aizawl–Lunglei ₹500. Baaki route ESTIMATE hain — counter se confirm kiye bina fare mat bhejo.

**Template ka note:** Ye quick replies WhatsApp Business **app** ke andar hain — inke liye Meta template approval nahi chahiye. Cloud API mein baad mein template alag hoga: Mizo (`lus`) Meta ki template language list mein **nahi** hai, is liye bahar se bhejne wale template English (`en_IN`) mein file karne honge; Mizo mein free-form reply sirf 24-hour window ke andar chalega (customer ke message ke baad).

---

## 3. 10-step test checklist (founder apne phone par)

Do phone chahiye: ek Business number (tumhara Business app), ek test customer number (dusra phone ya ghar ka koi number). Har step par PASS / FAIL likho.

| Step | Kya karo | PASS kaise pata chalega |
|------|----------|--------------------------|
| 1 | **Quick replies set karo.** Section 2 ki 14 quick replies Business app mein banao. | Har shortcut (`/welcome`, `/from` …) type karne par sahi Mizo message aata hai. |
| 2 | **BOOK bhejo.** Test customer phone se Business number par `BOOK` likh kar bhejo. | Business app par message aata hai. Founder `/menu` quick reply se jawab deta hai. |
| 3 | **Menu flow tap karo.** Customer: `1` (Seat book) bhejo. Founder baari-baari `/from`, `/to`, `/date`, `/time`, `/seats` bhejta hai; customer har baar jawab deta hai (jaise Aizawl → Champhai, kal, subah 6 baje, 2 seat). | Poora flow bina atke chalta hai; koi step samajh mein na aaye to woh step FAIL likho. |
| 4 | **Seat book karo (demo app mein).** Local app kholo: `cd ~/workspace/sumolink && npm install && npm start` → http://localhost:3000 → wahi route/date/seat book karo (demo payment). | Booking ID milti hai, jaise `MSS-1001`, Sumo number, driver mobile, time aur counter naam ke saath. |
| 5 | **Booking check karo (MSS ID se).** App ke WhatsApp bot simulator mein booking ID likho (jaise `MSS-1001`), aur WhatsApp par bhi wahi ID bhej kar founder `/confirmed` wali line se jawab deta hai. | Dono jagah wahi booking dikhti hai — route, date, seat number same hona chahiye. |
| 6 | **Fare check karo.** `/fare` se fare bhejo aur app mein dikh raha fare se milao. | Fare same hai (Aizawl–Champhai ₹600, Aizawl–Lunglei ₹500; baaki ESTIMATE — counter se confirm karo). |
| 7 | **Cancel karo.** Customer `Cancel` bhejta hai; founder `/cancel` bhejta hai, phir confirm hone par `I booking cancel a ni tawh.` | Cancel ke baad wahi seat app mein dobara available dikhti hai. |
| 8 | **Manual counter booking karo.** App mein Counter Login karo (demo: `aizawl-counter` / `demo123`) → wahi seat map se ek walk-in customer ki seat tap karke book karo. | Seat map turant update hota hai; wahi seat dobara book karne par error aata hai (HTTP 409, double booking nahi hoti). |
| 9 | **Voice-note fallback test karo.** Customer ek Mizo voice note bhejta hai (booking ke liye). Founder `/voicenote` quick reply bhejta hai, phir voice note sun kar insaan ki tarah jawab deta hai. | Voice note ka jawab aata hai; **v1 mein voice note ko auto-transcribe karke booking confirm mat karo** — pehle insaan place/date/seats confirm kare. |
| 10 | **Seats-full + Sunday check karo.** Ek trip ki saari seat book karke `/full` bhejo; aur Sunday ki date search karo. | Full hone par `Pawi kan ti, seat a full tawh.` sahi lagta hai; Sunday par koi trip nahi dikhti (most counters Sunday band rehte hain). |

**Test khatam hone par:** test bookings ko cancel kar do ya app ka data reset kar do (server restart par fresh seed banta hai), taaki asli pilot mein purana test data na rahe.

---

## 4. Saaf note — Business app se auto bot nahi chalta

- **WhatsApp Business app akele auto bot nahi chala sakta.** Is app mein koi API, webhook ya auto-reply bot nahi hota — sirf greeting message, away message aur quick replies hote hain.
- **Is test mein founder hi bot/human hai:** customer message bhejta hai, founder quick reply se jawab deta hai. Yahi testing ka tareeka hai.
- **Auto bot baad mein, Cloud API se:** WhatsApp Business Platform (Cloud API) se auto bot chalega — Meta app, business portfolio, apna business number, permanent token, webhook, aur English (`en_IN`) template approval. **Cloud API mein number jodne par woh number WhatsApp Business app se hat jata hai** — is liye pilot pakka hone ke baad hi shift karo.
- **Is test ke liye Cloud API ki zaroorat nahi hai.** Koi token, koi payment method, koi business verification is test mein nahi chahiye.

---

## 5. Test ke baad kya report karo

Founder Noor ko ye 3 cheezein bataye:

1. **Kaunsi Mizo line galat lagi?** Har quick reply ka number likho (jaise `/from` wali line ajeeb lagi, sahi line kya honi chahiye — native speaker ne kya kaha).
2. **Kaunsa step toota?** Step number + kya hua (jaise Step 3 mein date samajh nahi aayi, Step 8 mein seat update nahi hui).
3. **Booking kaam ki ya nahi?** Poora flow chala ya kahan ruka — aur kya booking ID, fare aur seat number teeno jagah (WhatsApp, demo app, bot simulator) same thay.

Saath mein ye bhi batana: kaunsa phone use kiya (Android/iPhone), aur Mizo type karne mein koi dikkat aayi ya nahi (jaise Gboard mein Mizo na milna — aam taur par English QWERTY se Roman Mizo type hota hai).

---

## Source
- Mizo phrasebook (DRAFT): `~/workspace/research_notes/mizo-language-whatsapp-ai-20261221-0553/report.md` §5 — Google Translate Mizo (`lus`, 11 May 2022), WhatsApp template mein Mizo nahi, 24-hour window rule, aur legally reusable models (Google Cloud Translation API, MADLAD-400 Apache 2.0, SraVaani MIT; NLLB-200 CC BY-NC — paid service mein nahi).
- App: `~/workspace/sumolink/` — README, TIMELINE.md. Run: `npm install && npm start` → http://localhost:3000
- **Kuch bhi contact nahi kiya gaya, koi WhatsApp message nahi bheja gaya, koi paisa kharch nahi kiya gaya.**
