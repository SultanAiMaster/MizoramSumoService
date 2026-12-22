# Mizoram Sumo Service — REAL Backend (Simple App)

**Status: 21 Dec 2026 — backend taiyaar aur live test kiya hua.**
Registration flow (OTP) 23/23 checks pass; pehle wala login/booking/admin
test 25/25 pass. Ye sirf frontend nahi hai — ye Node.js + Express ka asal
server hai jo register, login, trip, booking aur admin ka saara kaam server
par karta hai aur sab kuch `data/data.json` file mein save karta hai.
Server band karke dobara chalao to bhi data waisa hi milega.

**Koi paisa kharch nahi hua. Koi real payment ya WhatsApp nahi juda.
Koi repo push nahi kiya gaya (GitHub repo abhi bana nahi hai).**

## Kaise chalaye
```bash
cd ~/workspace/sumolink
npm install   # pehli baar (express hi ek dependency hai)
npm start     # http://localhost:3000
```
Port badalna ho to: `PORT=3101 node server.js`

Pehli baar chalane par seed data banta hai: 11 districts, 24 trips
(Aizawl se 10 routes + reverse), 3 demo counter. **Bookings 0, users 0,
admin set nahi** — bilkul khaali shuruaat, koi fake booking nahi.

## Single Login — ek login, role password se decide
`POST /api/login { phone, pass }`
- **Phone khaali + pehli baar** → wahi password founder ka **admin password** ban jata hai (HTTP 201, `adminSetup: true`).
- **Phone khaali + admin set hai** → admin login, galat password par **401**.
- **Phone + password (user ka)** → role `user`.
- **Phone + password (counter ka)** → role `counter`.
- Galat phone ya galat password → **401**, koi dashboard data nahi milta.

Har login par server ek random token deta hai (64 hex chars). Aage ke
saare protected calls mein header bhejo: `Authorization: Bearer <token>`.
Token `data/data.json` mein `sessions` mein save hota hai, is liye server
restart ke baad bhi token kaam karta hai.

## Registration — OTP flow (normal app jaisa, sirf yehi order)
**Gmail OTP bilkul nahi — sirf phone OTP.**

1. **Phone number dalo** — `POST /api/otp/send { phone }`
2. **OTP aayega** — 6-digit code, 5 minute mein expire
3. **OTP bharo** — `POST /api/otp/verify { phone, code }`
4. **OTP se login ho jaye** — sahi code par token milta hai, `profileComplete: false`, `needsProfile: true`
5. **Apna naam bharo** — `POST /api/profile/complete { name, pass, accountType }`
6. **Registration Done** — `registrationDone: true` milta hai

Password step 5 mein set hota hai, taaki **aage se login sirf phone +
password se ho** (`POST /api/login`) — har baar OTP nahi. Counter banna ho
to step 5 mein `accountType: "counter"` aur `area` bhi bhejo; tab wahi
phone user se counter ban jata hai (naya counter token milta hai).
Pehle se complete account ho (user ya counter) to OTP verify seedha login
kar deta hai (`profileComplete: true`).

**Seedha naam/password se register BAND hai:** `POST /api/register/user`,
`POST /api/register/counter`, `POST /api/auth/register` aur
`POST /api/counter/register` ab **410** dete hain — bina phone verify kiye
koi account nahi ban sakta.

**OTP ke niyam:** 6-digit code; 5 minute expiry; 3 galat try par 15 minute
block (dobara verify aur resend dono band); dobara OTP 60 second ke baad
hi; code hash (SHA-256) mein save hota hai, plain code kahin save nahi hota.

## Phone OTP provider — SINGLE provider, backend + web app dono (21 Dec 2026)
**Chuna gaya: Twilio trial SMS (Programmable SMS / Messages API)** — bina
credit card ke sign-up, 30 din trial, **100 free SMS**, sirf 5
pre-verified numbers par, sign-up country mein hi. **Verify service
NAHI** — Verify service banane ke liye Twilio upgrade (card) maangta hai
(21 Dec 2026 ko console par confirm hua), is liye seedha SMS route
chuna gaya. Founder ko sign-up karna hai: twilio.com/try-twilio par
account banao (card nahi chahiye), trial phone number lo, aur 3 cheezein
env var mein dalo: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`,
`TWILIO_PHONE_NUMBER` (trial number). Code server banata hai (6-digit,
SHA-256 hash memory mein), Twilio sirf SMS bhejta hai. Koi key/secret
file mein nahi likha hai. Web app (artifact) mein bhi wahi provider
rakhna hai — Admin setup mein wahi 3 keys dalni hain, Fast2SMS hata
diya gaya hai, taaki dono jagah ek hi OTP system ho.

**Ye PILOT launch hai, public launch nahi:** trial sirf 5 verified
numbers par SMS bhejta hai (founder + 4 test counter/user) aur 30 din
mein khatm ho jata hai. Public launch (koi bhi number register kare)
ke liye founder ko ek faisla karna hoga: Fast2SMS DLT (₹5,900/saal
DLT fee + ₹0.25/SMS) ya ₹100 recharge par Quick SMS (₹7/SMS).
Dono mein paisa lagega — is liye pilot pehle, public launch uske baad.

| Provider | Free mein real SMS? | Free limit | Asal rukawat |
|---|---|---|---|
| **Twilio trial SMS (chuna gaya)** | Haan — ₹0, bina card | 30 din, 100 SMS | Sirf 5 pre-verified numbers; 30 din ke baad khatm; Verify service ke liye upgrade chahiye, is liye SMS route |
| Fast2SMS OTP SMS (DLT route) | Nahi — ₹50 credit hai par use karne ke liye DLT chahiye | ₹50 credit ≈ 200 SMS @ ₹0.25 | DLT entity + sender ID + template: **₹5,900/saal** DLT fee, documents chahiye |
| Fast2SMS Quick SMS (route=q, bina DLT) | Nahi — free credit pehle use nahi hota | — | **₹7/SMS** AUR pehle **₹100 recharge** chahiye (tab tak error 999); ₹50 credit uske baad hi use hota hai |
| Firebase Phone Auth | Nahi — Blaze billing (card) chahiye (Sep 2024 se) | Sirf pehle 10 SMS/day free | Uske baad $0.07/SMS India |
| MSG91 | Nahi — free SMS/OTP credits nahi | Koi free credit nahi | Sabse sasta baad mein: ₹0.18–0.25/SMS, par pehle ~₹100+GST recharge aur TRAI DLT registration chahiye |

**TEST mode HATA DIYA GAYA (21 Dec 2026):** pehle server bina keys ke
OTP log/response mein `testCode` ke roop mein dikhata tha — woh ab
band hai. Bina keys ke `/api/otp/send` → **503 `sms_not_configured`**,
koi OTP nahi banta, koi code kahin nahi dikhta. Keys lagate hi wahi
endpoints Twilio se asal SMS bhejte hain.

**SMS route (21 Dec 2026):** Verify service upgrade maangta hai, is liye
seedha SMS route lagaya gaya — server 6-digit code banata hai (hash
memory mein), Twilio Messages API se SMS bhejta hai, verify local hash
se hoti hai. Bina keys ke `/api/otp/send` → **503 `sms_not_configured`**;
live test PORT 3107: health 200, otp/send 503 (naya SMS message),
otp/verify bina send ke 401, Google status `configured:false` (keys
nahi). Poora OTP end-to-end test tabhi hoga jab founder Twilio keys +
trial number lagaye (1 free SMS lagega).

## API endpoints (sab `/api` ke neeche)
| Kaam | Endpoint | Kaun |
|---|---|---|
| OTP bhejo | `POST /otp/send { phone }` | koi bhi |
| OTP verify (login) | `POST /otp/verify { phone, code }` | koi bhi |
| Naam + password set karo | `POST /profile/complete { name, pass, accountType, area? }` | OTP login wala (profile adhoora) |
| Single login (phone+password) | `POST /login` | sab |
| Apni pehchan | `GET /me` | login wala (`profileComplete` bhi batata hai) |
| User register (seedha) | `POST /register/user` | BAND — **410** (OTP flow use karo) |
| Counter register (seedha) | `POST /register/counter` | BAND — **410** (OTP flow use karo) |
| Districts / routes / trips | `GET /districts`, `GET /routes`, `GET /trips?from&to&date`, `GET /trips/:id` | public (Sunday par `sundayClosed: true`, koi trip nahi) |
| Seat book karo | `POST /bookings { tripId, seats[] }` | user / counter (token) |
| Booking dekho | `GET /bookings`, `GET /bookings/:id` | apni hi (user: apne phone ki; counter: apne trips ki) |
| Booking cancel karo | `POST /bookings/:id/cancel` | jisne book ki / uska counter / admin — seat dobara khul jati hai |
| Counter apni trips | `GET /counter/trips` | counter (sirf apni) |
| Counter trip add karo | `POST /counter/trips { from, to, date, time, sumoNo, driverMobile, fare }` | counter |
| Counter trip badlo | `PATCH /counter/trips/:id { time, sumoNo, driverMobile, totalSeats }` | counter (sirf apni) |
| Counter trip hatao | `DELETE /counter/trips/:id` | counter (sirf apni; booked seat ho to **409**) |
| Admin overview | `GET /admin/overview` | admin |
| Admin bookings | `GET /admin/bookings` | admin (sab counters + sab users ki) |
| Admin users / counters / trips | `GET /admin/users`, `GET /admin/counters`, `GET /admin/trips` | admin |
| Health | `GET /health` | public |

**Double-booking server par block hai:** ek seat book ho jaye to dobara
us seat par `POST /bookings` → **409 `Already booked: S1`**. Ye check
server ke `bookedSeats` par hota hai, frontend par bharosa nahi hai.
**Security:** bina token ke `/api/me`, `/api/bookings`, `/api/admin/*`
→ **401**; user token se admin endpoint → **403**. Admin ke list mein
password kabhi nahi aata.

**Payment nahi hai:** booking par `payment: "NO PAYMENT — booking only,
pay at counter"` likha aata hai. Kiraya + ₹25/seat platform fee (ESTIMATE)
total mein judta hai — Aizawl–Champhai ₹600 ki seat ka total ₹625.

## Test results — 21 Dec 2026, live server (PORT 3101)
Test script: `/tmp/test-backend.mjs` (25 calls). **Saare pass.**
Actual outputs (token ke beech ke hisse chhupaye hain):

1. Health — `GET /api/health` → 200
   `{"ok":true,"districts":11,"trips":24,"bookings":0,"parcels":0,"counters":3,"users":0,"adminSet":false}`
2. Admin setup — `POST /api/login {phone:"", pass:"founder-test-123"}` → **201**
   `{"role":"admin","adminSetup":true}` (token mila)
3. Galat admin password → **401** `{"error":"Wrong admin password"}`
4. User Registration — `POST /api/register/user {name:"Test User", phone:"9876500001"}` → **201** `{"role":"user",...}`
5. Wahi phone dobara register → **409** `{"error":"Phone already registered — please log in"}`
6. Counter Registration — `POST /api/register/counter {name:"Aizawl Test Counter", area:"Aizawl", phone:"9876500002"}` → **201**, counter id `c1797834489519`
7. Single login user phone+password → **200** `{"role":"user","name":"Test User","phone":"9876500001"}`
8. Single login counter phone+password → **200** `{"role":"counter","name":"Aizawl Test Counter","counterId":"c1797834489519"}`
9. Galat user password → **401** `{"error":"Wrong password"}`
10. Bina token `/api/me` → **401** `{"error":"Login required — valid token needed"}`
11. User token se `/api/me` → **200** `{"role":"user","name":"Test User","phone":"9876500001"}`
12. Counter trip add — `POST /api/counter/trips {from:"Aizawl", to:"Champhai", date:"2026-12-22", time:"06:00", sumoNo:"MZ01-TEST", fare:600}` → **201**, trip id `t1797834489766`
13. Counter trip time update 06:00 → 06:30 → **200**
14. User seat S1 book — `POST /api/bookings {tripId:"t1797834489766", seats:["S1"]}` → **201**
    `{"id":"MSS-1001","from":"Aizawl","to":"Champhai","date":"2026-12-22","time":"06:30","sumoNo":"MZ01-TEST","seats":["S1"],"fare":600,"platformFee":25,"total":625,"status":"CONFIRMED"}`
15. Dobara wahi seat S1 book → **409** `{"error":"Already booked: S1"}` ✅
16. Alag seat S2 book → **201**, booking `MSS-1002`
17. Counter apni trips dekhe → **200**, trip mein `bookedSeats:["S1","S2"]`
18. User apni bookings dekhe → **200**, 2 bookings (`MSS-1001`, `MSS-1002`)
19. Admin overview → **200**
    `{"users":1,"counters":4,"trips":25,"bookings":2,"confirmedBookings":2,"cancelledBookings":0,"totalFare":1250,"adminSet":true}`
20. Admin saari bookings → **200**, dono bookings dikhi ✅
21. Admin users list → **200**, `[{"name":"Test User","phone":"9876500001"}]` (password nahi)
22. Admin counters list → **200**, 4 counters (3 seed + 1 test)
23. User token se `/api/admin/overview` → **403** `{"error":"Not allowed for role user"}` ✅
24. User booking cancel (`MSS-1002`) → **200** `{"status":"CANCELLED"}`
25. Cancel ke baad S2 dobara book → **201**, nayi booking `MSS-1003` ✅

Data file mein test ki 3 bookings save hone ki bhi tasdeeq hui
(`grep` se `MSS-100` 3 baar mila), phir test data saaf kar diya gaya:
server band, `data/data.json` delete, dobara start par health phir
`{"bookings":0,"users":0,"adminSet":false}` — clean state wapas.

> **Note:** is 25-check run ke steps 4–6 ne purane seedhe register
> endpoints istemal kiye the — woh endpoints ab **410** dete hain.
> Registration ka current flow neeche wale 23-check test mein cover hai;
> booking/admin wale steps (12–25) ka code tab se badla nahi hai.

## Test results — OTP + Registration flow, 21 Dec 2026 (PORT 3102/3103)
> **⚠️ YE SECTION AB PURANA HAI (21 Dec 2026 ko test mode hatane ke
> baad):** neeche wale 20/20 aur 23/23 test `testCode` wale TEST mode
> par chalte the, jo hata diya gaya hai. Rate-limit/block ka logic
> (60 sec resend, 3 galat try → 15 min block) wahi hai, par OTP ka
> send/verify ab Twilio se hota hai — is liye in teston ko dobara
> tabhi chalaya ja sakta hai jab Twilio keys lagi hon. Naye REAL-mode
> test ke liye upar wala "OTP REAL mode" section dekho.
Test scripts: `/tmp/test-otp.mjs` (OTP mechanics, 20 checks) aur
`/tmp/test-reg-flow.mjs` (exact 6-step registration order, 23 checks).
**Dono mein saare pass (20/20 aur 23/23) — TEST mode mein, jo ab
hata diya gaya hai.** Test ke baad data wapas clean kar diya gaya
(`users: 0, counters: 3, bookings: 0`).

**OTP mechanics (20/20, TEST mode — ab valid nahi):** galat phone 400;
send 200 (test mode, `testCode`); 60 sec se pehle resend 429; galat code
401 (2 phir 1 attempt bacha); sahi code 200; token se `/api/me` 200;
dobara wahi OTP 401; bina send ke verify 401; counter phone se verify
→ role `counter`; 3 galat try → 429 block (sahi code bhi block, resend
bhi block); `+91` prefix chal gaya.

**Registration flow (23/23) — exact order:** 1) phone → OTP send 200;
3) galat OTP 401; 4) sahi OTP → login, `profileComplete: false`,
`needsProfile: true`; profile se pehle password login 401; `/api/me`
mein `profileComplete: false`; 5) naam + password →
`registrationDone: true` (201); dobara profile complete 409; aage se
login sirf phone+password se 200 (OTP nahi); galat password 401; seedha
`/register/user`, `/register/counter`, `/auth/register` → **410 band**;
complete user ka OTP verify seedha login (`profileComplete: true`);
counter flow: OTP login → bina area 400 → naam+area+password →
`registrationDone: true`, role `counter` → phone+password login 200 →
counter dashboard 200; purana user token counter banne ke baad 401;
seed counter OTP login → counter, `profileComplete: true`.

**Saaf-saaf:** 5-minute OTP expiry ka live wait-test nahi chalaya (5
minute rukna padta); expiry wala code path sirf padh kar check kiya hai
(expired OTP → 401 "OTP expired"). Baaki sab live test kiya hua hai.

## Test results — OTP REAL mode (Twilio-only), 21 Dec 2026 (PORT 3106)
Test mode hatane ke baad live test (koi Twilio key nahi thi):
- `GET /api/health` → 200, bookings 0, users 0, adminSet false ✅
- `POST /api/otp/send` bina keys → **503 `sms_not_configured`**, response
  mein koi code nahi, log mein koi code nahi ✅
- `POST /api/otp/verify` bina send ke → **401** ✅
- Seed counter login (`/api/login`, phone 9615030433, demo123) → 200,
  role counter ✅; trips list Aizawl→Champhai 22 Dec → 200 ✅
- Test ke baad data wapas clean: users 0, bookings 0, sessions 0.
**Purane OTP test (23/23 registration + 20/20 OTP mechanics) ab VALID
NAHI hain** — woh test-mode `testCode` par chalte the, jo hata diya
gaya hai. Poora OTP end-to-end test (send → SMS aaye → verify → naam
bharo → Registration Done) tabhi ho sakta hai jab founder Twilio trial
sign-up karke keys lagaye aur apna number verify kare — usmein 1 free
verification lagegi. Booking/admin wale 25-check test ka code tab se
badla nahi hai, aur upar login/trips check se woh flow abhi bhi chalta
hua dikha hai.

## Files
- `server.js` — poora backend (OTP registration flow, single login, booking, cancel, counter trips, admin)
- `data/data.json` — JSON store (gitignore mein hai; server khud banata hai)
- `package.json` — sirf `express` dependency
- `public/` — purana demo frontend (is task mein iska look **nahi** badla)
- `BACKEND-README.md` — ye file

## Abhi kya NAHI hai (jaankari ke liye)
- Real payment / UPI / WhatsApp — kuch nahi juda. **Phone OTP jud gaya
  hai** (TEST mode — real SMS ke liye founder ko Twilio trial sign-up
  karna hai, upar dekho).
- Admin password bhool jao to reset ka button nahi hai — `data/data.json`
  mein `admin` ko `null` karke server restart karo, phir pehli login par
  naya admin password set ho jayega. (Ye kaam sirf server wale ko karna hai.)
- Purane demo login endpoints (`/api/auth/login`, `/api/counter/login`
  username se) abhi bhi kaam karte hain — lekin unke register endpoints
  ab **410** dete hain. Naye app ko sirf OTP flow + `/api/login`
  istemal karna chahiye.
- Seed trips (24) kisi counter ke nahi hain (`counterId: null`) — counter
  sirf apne banaye hue trips badal/hata sakta hai.

## Kaam karne ka naya rule (founder, 21 Dec 2026)
**Chhota code bhi Gemini se lo, taaki Noor ka token save ho.** OTP wala
code jahan tak ho sake chhote hisso mein likho, bada code dobara mat
likho, aur jo code likho use test karke jodo.
