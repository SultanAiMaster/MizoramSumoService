# Mizoram Sumo Service — Free Deploy Plan (21 Dec 2026)

**Faisla: Render Free (Hobby workspace, $0) — pilot deploy ke liye.**
**Deploy ABHI NAHI hua hai** — koi account sign-up nahi kiya, koi card nahi lagaya,
koi deploy nahi chalaya. Sirf config (`render.yaml`) aur ye guide taiyaar hai;
deploy founder ke GitHub + Render login se ek click mein hoga (neeche §4).

> **"Vercel" naam user ne bola tha** — Vercel (aur Netlify) is app ke liye
> GALAT hai, neeche §2 dekho. Vercel sirf frontend/static ke liye theek hai.

## 0. Is app ko deploy mein kya chahiye

- Long-lived Node.js process (`node server.js`, Express) — `app.listen(PORT)`
  — code mein `PORT = process.env.PORT || 3000` pehle se hai, koi code change
  deploy ke liye nahi chahiye.
- Static frontend `public/` Express se hi serve hota hai — alag frontend
  hosting nahi chahiye.
- Data: **`data/data.json` JSON-file store** (users, counters, trips, bookings,
  sessions, OTP state sab isi ek file mein). Yehi sabse badi deploy mushkil hai.
- Env vars (kabhi repo/file mein nahi likhni):
  `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`,
  `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`.
  Google login ka kaam abhi chal raha hai — redirect URI deploy ke baad wali
  live URL par set karni hogi (neeche §5).

## 1. Free options — tulna (21 Dec 2026 ko web se check kiya)

| Option | Bina card ke free? | Is app ke liye kaisa? | Free limit (Dec 2026) |
|---|---|---|---|
| **✅ Render Free — CHUNA GAYA** | **Haan, bina card** | **Sahi:** asli Node process, GitHub se auto-deploy, env vars dashboard mein | 0.1 CPU, 512 MB RAM; 750 instance-hours/workspace/mahina (ek service ke liye kaafi — mahine mein max 744 ghante); 5 GB bandwidth/mahina; 500 build-minutes/mahina. **15 min idle ke baad sleep, agli request par ~1 min mein jaagta hai.** |
| Vercel Hobby | Haan, bina card | **GALAT — mat karo.** Serverless functions hain, long-lived server nahi. | Sirf static + functions. |
| Netlify Free | Haan, bina card | **GALAT — mat karo.** Vercel jaisa hi serverless model. | 300 credits/mahina; functions 10–26 sec limit; persistent server nahi. |
| Railway | Haan, trial | Theek, par trial khatm hone par ruk jata hai | Naya account: ek baar $5 credit, 30 din, bina card. Uske baad Free plan: $1/mahina credit (kuch naye sources $5/mahina batate hain — deploy ke waqt pricing page par dobara check karo). Service 5–10 min idle ke baad sleep karti hai. |
| Fly.io | **Nahi (naye accounts)** | Pehle best tha, ab nahi | **23 Nov 2026 se naye accounts:** bina card sirf $1 credit, 7 din. Card par $5/mahina usage. Purana "3 free VMs, 160 GB" wala free tier naye accounts ko nahi milta — purane guides par bharosa mat karo. |
| Koyeb Free | **Nahi — card chahiye** | Galat bhi, card bhi | 1 free service (512 MB, 0.1 vCPU), 1 ghante idle ke baad scale-to-zero. **Card chahiye, $29 hold lagta hai; naye accounts Pro ($29/mahina) par shuru hote hain.** Mat karo. |

Sources (Dec 2026): Render docs/pricing (render.com/docs/free, pricing),
Railway pricing/docs, Fly.io pricing/free-plan docs (23 Nov 2026 change),
Koyeb pricing FAQ, Vercel functions runtimes docs, Netlify functions docs.
Free-tier rules badalte rehte hain — deploy se pehle pricing page ek baar
phir dekh lena.

## 2. Vercel / Netlify kyun NAHI — saaf-saaf

**Vercel serverless mein `data.json` data save nahi rahega — ye pakka hai.**

- Vercel Node code ko long-lived server ki tarah nahi chalata; har request par
  ek serverless function banta hai, jawab ke baad freeze/khatm ho jata hai.
- Uska filesystem **read-only** hai — sirf `/tmp` likha ja sakta hai, aur woh
  bhi **ephemeral** hai: agle request par koi aur instance milega jise pehli
  file dikhegi hi nahi. `data.json` mein likhi booking/user agle hi pal gayab
  ho sakta hai. `app.listen()` ka Vercel par koi matlab nahi; Express app ko
  export karke function banana padta hai, aur in-memory sessions/OTP state bhi
  har request par reset ho jate hain.
- Netlify bilkul wahi model hai (functions, 10–26 sec limit, koi persistent
  process nahi). Dono sirf static frontend ya chhote stateless API ke liye hain.
- Is app ko Vercel/Netlify par chalane ke liye pehle data ko bahar ki database
  mein le jana padega — woh alag kaam hai, deploy ka shortcut nahi.

## 3. Render Free ki bhi ek badi kamzori — data persistence ⚠️

Ye sirf Vercel ki problem nahi hai. **Render Free par bhi `data.json` safe
nahi hai:**

- Free web service par **persistent disk nahi lagta**. Render docs ke mutabiq
  filesystem ke changes (local JSON/SQLite file) **har redeploy, restart ya
  spin-down par kho jate hain**.
- Matlab: Render Free par pilot chalega, par service 15 min idle ke baad jab
  soyegi/jaagegi ya dobara deploy hogi, to users/bookings wala `data.json`
  **seed data par wapas aa sakta hai**. Ye pilot (5 verified numbers, 10-person
  test) ke liye chal sakta hai, **real launch ke liye nahi**.

**Iska hal (real launch se pehle, paisa kharch kiye bina tay karna hai):**
1. **Pehle:** Render Free par pilot + roz `data.json` ka backup (Render
   dashboard → Shell se file download, ya `/api/admin/*` se export — backup
   ka tareeqa deploy ke baad likha jayega).
2. **Phir:** data ko hosted database mein le jao — sabse seedha raasta
   Supabase/Neon jaisi free Postgres (Render ka free Postgres **30 din mein
   expire** ho jata hai, is liye woh permanent hal nahi). Is migration ke liye
   code badlega (`server.js` mein store layer), is liye use alag kaam ke roop
   mein plan karo — deploy iske bina bhi ho jayega, par data ka risk rahega.

## 4. Deploy steps — founder ko kya karna hai (ek baar, ~15 min)

**Pehle zaroori:** GitHub repo `SultanAiMaster/MizoramSumoService` mein code
pushed ho (abhi push GitHub device-code par ruka hai — woh pehle poora karo).

1. **Render account:** https://render.com → **Sign up** → **GitHub se sign up**
   (card nahi maanga jayega; free Hobby workspace banta hai).
2. **Blueprint deploy:** Dashboard → **New +** → **Blueprint** → repo
   `SultanAiMaster/MizoramSumoService` chuno → Render `render.yaml` khud padh
   lega (service naam `mizoramsumoservice`, plan **Free**, build `npm install`,
   start `node server.js`) → **Apply** dabao.
   - Blueprint na mile to: **New +** → **Web Service** → repo chuno →
     Runtime **Node**, Build Command `npm install`, Start Command
     `node server.js`, Instance Type **Free** chuno → **Create Web Service**.
3. **Env vars:** Service → **Environment** → ye 6 keys bharo (values Twilio
   console aur Google Cloud Console se — kabhi chat/file mein mat likho):
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
   - `NODE_ENV` = `production` (render.yaml mein pehle se hai)
   - Twilio keys abhi baaki hain (trial account bana hai — Account SID
     `<TWILIO_ACCOUNT_SID>`; Auth Token + trial phone number
     Render dashboard mein bharne hain, kabhi chat/file mein nahi. Verify
     service NAHI banani — upgrade maangta hai; SMS route lagaya gaya hai,
     dekho LAUNCH-CHECKLIST.md B1/B2). Keys ke bina
     bhi app khulega, par OTP 503 dega (`sms_not_configured`).
4. **Pehla deploy khatm hone ka intezar karo** (build log mein `Mizoram Sumo
   Service running on http://localhost:…` dikhe to theek hai — Render apna
   PORT khud deta hai).
5. **URL milegi:** `https://mizoramsumoservice.onrender.com` jaisi (naamm
   service naam se banta hai). Isi URL ko kholo → `GET /api/health` par
   `districts: 11, trips: 24` dikhna chahiye.
6. **Google redirect URI update karo:** Google Cloud Console → OAuth client →
   Authorized redirect URIs mein `https://mizoramsumoservice.onrender.com/api/auth/google/callback`
   jodo (exact path Google-login wale kaam se confirm karo), aur wahi URL
   `GOOGLE_REDIRECT_URI` env var mein bharo → Render par **Manual Deploy →
   Deploy latest commit** karo.
7. **Pehla test:** phone → OTP/Google login → naam → Registration Done →
   Aizawl→Champhai seat book karo → admin dashboard mein booking dikhni chahiye.

## 5. Free limit — pilot mein kya dhyan rakhe

- **Sleep:** 15 min koi traffic nahi to service soyegi; pehla user ~1 min
  wait karega. Counter ko ye pehle se bata do — ye bug nahi, free tier hai.
- **750 ghante:** ek service mahine bhar chale to bhi limit ke andar hai;
  doosri free service mat chalao, warna ghante khatm hokar dono band ho jayengi.
- **Bandwidth 5 GB/mahina:** ye app chhota hai (HTML/JS/CSS) — pilot mein
  khatm nahi hoga.
- **Data loss (§3):** har deploy/restart ke baad `/api/health` aur admin
  dashboard se check karo ke bookings abhi bhi dikh rahi hain ya nahi.
- **Custom domain (baad mein):** Render Free par custom domain lag sakta hai;
  domain khareedna alag kharcha hai — pilot ke liye `.onrender.com` URL hi
  kaafi hai.

## 6. Kya NAHI kiya gaya (saaf-saaf)

- Koi Render/Railway/Fly.io/Vercel/Netlify/Koyeb account **nahi** banaya.
- Koi card **nahi** lagaya, koi paisa **nahi** kharch kiya.
- Koi deploy **nahi** chalaya — live URL abhi nahi hai. **Wajah: deploy ke
  liye browser login chahiye (GitHub push ka device-code, Render sign-up,
  Google OAuth client) — ye subagent browser nahi chala sakta, is liye ye
  steps parent agent ko browser task se karwane honge. Code, config aur
  docs sab taiyaar hain (neeche §7).**
- `server.js` mein koi change nahi kiya (PORT pehle se env se aata hai).
- Sirf ye do file banayi: `render.yaml` (deploy config) aur ye `DEPLOY.md`.
- Deploy ke baad live URL yahan likhni baaki hai: `https://________________.onrender.com`

## 7. 21 Dec 2026 — SMS OTP route + Google login (deploy-ready update)

- **OTP ab Verify NAHI, seedha Twilio trial SMS hai** (`server.js`):
  server 6-digit code banata hai (SHA-256 hash memory mein), Twilio
  Messages API se SMS bhejta hai, verify local hash se hoti hai. Env:
  `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`.
  Live test PORT 3107: health 200 (districts 11, trips 24), otp/send
  bina keys → 503 `sms_not_configured`, otp/verify bina send ke → 401.
- **Google login code backend mein ready hai** (`/api/auth/google`,
  callback, `/api/auth/google/status` → keys na hon to
  `configured:false`). OAuth client banana baaki hai — browser ka kaam.
- **GitHub:** repo ban gaya hai, commit `06fed76` local hai; push
  device-code `0788-C733` par ruka hai (founder/browser se).
- **Render deploy:** `render.yaml` SMS env var par update ho gaya hai;
  deploy khud browser se karna hoga (upar §4).
