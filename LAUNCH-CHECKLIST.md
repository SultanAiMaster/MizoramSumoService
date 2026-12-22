# Mizoram Sumo Service — LAUNCH CHECKLIST (Real launch, test/demo mode nahi)

**Date: 21 Dec 2026. Status: PILOT launch ke liye lagbhag ready — 1 founder step (Twilio keys) ke baad pehle 5 verified numbers par asal OTP + booking chalegi. Public launch (koi bhi number) abhi nahi — uske liye paisa/DLT chahiye (neeche dekho).**

**Ek hi OTP provider, dono jagah: Twilio trial SMS (seedha SMS, Verify NAHI).** Backend (`server.js`) aur web app (`mizoram-sumo-service-simple-app`) dono mein wahi provider hai. Fast2SMS hata diya gaya hai. Test mode / nakli OTP hata diya gaya hai — bina keys ke OTP 503 deta hai.

## A. Kya READY hai ✅

| # | Cheez | Saboot / note |
|---|---|---|
| A1 | Backend — real server (Node + Express, JSON store) | `server.js`; health, login, trips, booking, cancel, admin — live test kiya hua |
| A2 | Single login (phone+password → role) | User / counter / admin; galat password → 401; admin pehli baar phone khaali + password se set hota hai |
| A3 | Registration flow — phone → OTP → login → naam → Done | Order wahi hai; seedha register endpoints 410 band hain; Gmail OTP nahi |
| A4 | OTP — Twilio-only real mode, test mode hata | Bina keys: `POST /api/otp/send` → **503 sms_not_configured**, koi code kahin nahi. Bug fix: code Twilio banata/bhejta hai, verify Twilio VerificationCheck se hota hai (pehle server apna code banata tha aur Twilio apna — real mode mein verify kabhi pass nahi hota tha) |
| A5 | Booking — seat book/cancel, double-booking server par block | Dobara wahi seat → 409; cancel par seat dobara khulti hai; booking ID MSS-1001 jaisi |
| A6 | Counter dashboard — apni trips, Sumo, time, driver mobile, seats | Sirf apni trips badal/hata sakta hai; booked trip delete → 409 |
| A7 | Admin dashboard — har counter + har user ki booking | Founder ko totals, per-counter aur per-user booking dikhti hai |
| A8 | Map — counter ka area/address/GPS pin | User booking screen par map, pin tap → naam, area, pata, call, Directions |
| A9 | App look — 3D, mobile-first, Mizo default + English | Puan pattern, pahad hero, Cheraw band, "Chibai! Kan lo lawm a che" |
| A10 | 11 districts, 24 seed trips, Sunday closed | Aizawl–Champhai ₹600, Aizawl–Lunglei ₹500 (sourced range); baaki fare ESTIMATE |
| A11 | Data clean — bookings 0, users 0, admin set nahi | Koi fake booking/user nahi; test data saaf kar diya gaya |
| A12 | WhatsApp Business test pack | `WHATSAPP-BUSINESS-TEST.md` — 14 Mizo quick replies (DRAFT, native-speaker check baaki) + 10-step test |
| A13 | Payment — abhi koi payment nahi, pay at counter | Jaan-boojh kar: booking par "NO PAYMENT — pay at counter" likha hai; UPI baad mein, owner approval se |
| A14 | **Google login — phone OTP ka alternative** | `GET /api/auth/google` + callback (OAuth 2.0, koi extra package nahi); verified email se account banta/judta hai, wahi 64-hex session token, wahi user/counter role; naya Google user `/api/profile/complete` par naam+password set karta hai (counter ke liye phone+area zaroori). Bina keys: 503 `google_not_configured`. Test **12/12 pass** (`/tmp/test-google.cjs`, PORT 3107): redirect, state check, linking (duplicate nahi), profile complete, phone login. Asal Google login abhi test nahi hua — uske liye B8 (founder ke OAuth credentials) chahiye. |

## B. Kya BAAKI hai — founder se chahiye ⏳

| # | Kaam | Owner | Kaise / kitna |
|---|---|---|---|
| B1 | **Twilio trial sign-up + 3 keys** — bina iske OTP bilkul nahi chalega | **Founder** | twilio.com/try-twilio par sign-up (card nahi chahiye) → trial account bana hai (`My First Twilio Account`, Account SID `<TWILIO_ACCOUNT_SID>`) → trial phone number lo → `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` backend env / Render dashboard mein dalo. **Verify service NAHI banani** (upgrade/card maangta hai) — SMS route lagaya gaya hai. Auth Token kabhi chat/file mein mat likho. |
| B2 | **5 numbers verify karo (Twilio trial)** | **Founder** | Trial sirf verified numbers par SMS bhejta hai — apna number + 4 test counter/user numbers Twilio console mein verify karo. In 5 ke bahar kisi ko OTP nahi jayega. |
| B3 | **OTP end-to-end test (1 free verification)** | Founder + Noor | Keys lagne ke baad: phone → OTP SMS aaye → verify → naam bharo → Registration Done. Ismein 1 free verification lagegi (40 mein se). |
| B4 | **GitHub push** | **Founder** (device-code) | Repo `SultanAiMaster/MizoramSumoService` **ban gaya hai** (21 Dec 2026, public, khaali). Code local mein commit `06fed76` + uncommitted changes (SMS OTP route, Google login, DEPLOY.md, render.yaml) hain. Push ke liye `gh auth login --web` ka device code **0788-C733** (https://github.com/login/device) founder ko dalna hai — code ~15 min mein expire ho sakta hai, expire ho to naya code lena hoga. Uske baad `cd ~/workspace/sumolink && git push -u origin master:main`. **Subagent browser task nahi chala sakta — ye step parent agent / browser se karwana hoga.** |
| B5 | **Hosting / public server (Render Free)** — backend abhi sirf localhost par chalta hai | Founder (Render login) | `render.yaml` + `DEPLOY.md` taiyaar hain. Deploy ke liye Render par GitHub login se sign-up aur Blueprint se repo jodna hoga — **ye browser ka kaam hai, subagent nahi kar sakta; parent agent ko browser task se karwana hoga.** Bina hosting ke bahar ka koi user backend se register/book nahi kar sakta. |
| B8 | **Google login — OAuth client** | **Founder** (Google Cloud) | Backend mein Google OAuth code **ready hai** (`GET /api/auth/google`, callback, `/api/auth/google/status` — live test: keys na hon to `configured:false`). Google Cloud Console mein OAuth client banana baaki hai (redirect URI live Render URL par) — **ye bhi browser ka kaam hai**, founder ke Google account se. |
| B6 | **Domain** (optional, pilot ke liye nahi) | Founder | Abhi koi domain nahi kharida gaya. `mizoramsumoservice.com/.in` Dec 2026 mein available dikhe the — khareedna ho to founder karega (paise lagenge). |
| B7 | **APK sign (Play Store ke liye, baad mein)** | Founder | Debug APK ke liye signing key nahi chahiye; Play Store upload ke liye release key + Play account chahiye — pilot ke baad. |
| B8 | **Google login — Google Cloud OAuth client banao** (bina iske Google login 503 dega; phone OTP phir bhi chalega) | **Founder** | console.cloud.google.com par: 1) Naya project banao (ya purana chuno) — koi paisa nahi lagta. 2) **APIs & Services → OAuth consent screen** → User type **External** → app naam "Mizoram Sumo Service", support email apni Gmail, test user mein apni Gmail add karo (pilot ke liye). 3) **APIs & Services → Credentials → Create Credentials → OAuth client ID** → Application type **Web application** → naam "Mizoram Sumo Service Web" → **Authorized redirect URI** mein ye dalo: `http://localhost:3000/api/auth/google/callback` (local test ke liye) — aur jab hosting tay ho jaye to usi mein public URL wala callback bhi add karna hoga, jaise `https://<tumhara-domain>/api/auth/google/callback`. 4) Jo **Client ID** aur **Client Secret** mile, use backend env vars mein dalo: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, aur `GOOGLE_REDIRECT_URI` (jo URI console mein dali hai, wahi). **Client Secret kabhi chat/file mein mat likho — sirf env vars mein.** Noor ne koi Google project/account nahi banaya hai. |

## C. APK status (alag kaam, takrao nahi) 📱

- **Status: ABHI CHAL RAHA HAI — koi APK file abhi tak nahi bani** (21 Dec 2026, ~12:40 IST check).
- Capacitor project ready hai: `~/workspace/sumolink-apk/app/` (appId `com.noorworks.mizoramsumoservice`), Android SDK platform 34 + JDK 17 + Gradle toolchain install ho chuka hai (`~/workspace/sumolink-apk/toolchain/`).
- APK wala agent abhi bhi kaam kar raha hai — is checklist wale kaam ne uski files ko chheda nahi hai.
- APK banne ke baad bhi woh debug APK hoga (phone par seedha install hoga); Play Store ke liye B7 chahiye.

## D. Public launch — pilot ke baad, faisla founder ka 💰

Pilot (Twilio trial, 5 numbers, 30 din, 40 free verifications) khatm hone ya users badhne par ek raasta chunna hoga — **dono mein paisa lagega, is liye abhi kuch nahi kharida**:

| Raasta | Kharcha | Kya milega |
|---|---|---|
| Fast2SMS DLT route | **₹5,900/saal** DLT fee + ₹0.25/SMS (+ ₹50 free credit ≈ 200 SMS) | Kisi bhi Indian number par OTP, apna sender ID, sabse sasta per-SMS |
| Fast2SMS Quick SMS (route=q) | **₹100 recharge** pehle, phir **₹7/SMS** | Bina DLT ke kisi bhi number par OTP, par mehenga — ₹150 wallet ≈ 21 OTP |
| Twilio paid | ~$0.05/verification + SMS | Upgrade + compliance profile chahiye |

**DLT ke liye business documents chahiye** (PAN/GST/trade licence, address proof, authorisation letter) — founder ke paas tayyar rakhne honge.

## E. Brand — faisla baaki ⚠️

- Legal check ka verdict: **"Mizoram Sumo Service" RISKY hai** (pure descriptive naam — jagah + gaadi + Service) — brand ke tor par mat rakho, tagline rakho. Safer naam: **"Zin"** (founder ka pehle wala naam).
- Official IP India search abhi nahi hua (portal par OTP login chahiye — founder ka). Trademark file karne se pehle woh search zaroori hai.
- Ye launch ko nahi rokta (pilot chhota hai), par public launch se pehle brand faisla kar lena hai.

## F. Launch order (sahi tartib)

1. **B1+B2** — Twilio keys + 5 numbers verify (founder, ~30 min, ₹0)
1a. **B8** — Google login ke liye OAuth client (founder, optional — phone OTP ke bina bhi pilot chalega; Google login bina iske 503 dega)
2. **B3** — OTP end-to-end test, 1 counter + 1 user se asal booking (founder + Noor)
3. **Pilot** — 5 verified numbers se Aizawl mein 1 counter ke saath 10-person test (TIMELINE.md Phase 3: 28–31 Dec 2026)
4. **B4** — GitHub push (jab founder repo banaye)
5. **B5** — Hosting (pilot pass hone par)
6. **D** — Public launch ka raasta chunno (DLT ya Quick SMS) + brand faisla (E)
7. **C** — APK release + Play Store (public launch ke saath)

## G. Kya NAHI hoga (saaf-saaf)

- Koi paisa kharch nahi hua is kaam mein; koi account sign-up nahi kiya; koi repo push nahi kiya.
- Koi real SMS abhi nahi gaya hai (Twilio keys nahi hain).
- Purane OTP test (23/23 + 20/20) ab valid nahi hain — woh test-mode `testCode` par the, jo hata diya gaya hai. Naya E2E test B3 mein hoga.
- 5-minute OTP expiry ka live wait-test abhi bhi nahi hua hai (code path padh kar check kiya hai).
