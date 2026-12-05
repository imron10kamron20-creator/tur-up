# TurUp — 2 daqiqa, 1 harakat

## Loyiha nima qiladi
TurUp — kuniga ko'p soat o'tirib o'qiydigan yoki kod yozadigan o'quvchi va dasturchilar uchun stol yonidagi harakat eslatgichi. Loyiha SDG 3 (Sog'liq va farovonlik) maqsadiga xizmat qiladi. TRIZ ziddiyati: harakatni oshirmoqchimiz, lekin u ish vaqtini yemasligi va foydalanuvchini ishdan uzoq ajratmasligi kerak. Yechim: ilova har 30/45/60 daqiqada yumshoq eslatadi va faqat 2 daqiqalik, bitta oddiy mashq beradi — stoldan uzoqlashmasdan. Biror joy bezovta qilsa ("belim og'riyapti"), mashq shunga moslanadi (AI yoki oddiy qoidalar orqali). Interfeys uch tilda: o'zbek (lotin, o' va g' apostrof bilan), rus, ingliz.

## Ishga tushirish
```bash
npm install
cp .env.example .env          # kalitlar ixtiyoriy
npm run dev                   # http://localhost:5173 (server: http://localhost:3000)
npm run build && npm start    # production tekshiruvi: http://localhost:3000
```

## Kirish (demo akkaunt)
Login: `demo`, parol: `turup2026` — login sahifasida ham ochiq yozilgan ("Demo ma'lumotlarini qo'yish" tugmasi bor). Bu taqdimot uchun, haqiqiy himoya emas.

## Faqat frontend (GitHub Pages)
Ilova asosan brauzerda ishlaydi: taymer, eslatma, 8 ta mashq, login, hisoblagich — serversiz. `main` ga push qilinsa, `.github/workflows/pages.yml` saytni build qilib GitHub Pages'ga joylaydi (repo Settings → Pages → Source: "GitHub Actions" tanlangan bo'lishi kerak). Pages'da Node.js server ishlamaydi, shuning uchun u yerda AI o'chiq va mashqlar tayyor kutubxonadan tanlanadi. AI kerak bo'lsa — `npm start` bilan server ham ishga tushiriladi.

## Vercel'ga joylash (frontend + server birga)
1. vercel.com → Add New → Project → GitHub'dan `tur-up` reposini tanlang. Sozlamalar `vercel.json` da, hech narsa o'zgartirmang.
2. Environment Variables: `SESSION_SECRET` (majburiy, uzun tasodifiy satr). AI kerak bo'lsa `GEMINI_API_KEY` + `GEMINI_MODEL` va/yoki `XAI_API_KEY` + `XAI_MODEL`.
3. Deploy. Sayt `https://<loyiha>.vercel.app` manzilida butun dunyoda ochiladi; `/api/*` so'rovlari `api/index.js` serverless funksiyasiga boradi.

Eslatma: Vercel'da rate limit har bir funksiya nusxasining xotirasida turadi, shuning uchun u taxminiy.

## Qanday ishlaydi
```
Brauzer (React)                    Server (Express)                 AI (ixtiyoriy)
 ├─ taymer, eslatma, mashq          │                                │
 ├─ 8 ta tayyor mashq (ichida)      │                                │
 └─ "Moslab ber" ── POST /api/suggest ─► kalit bor? ── ha ──► Gemini ──(xato)──► Grok
                                    │        │ yo'q / xato / timeout 8s / noto'g'ri JSON
    ◄──── { source, exercise } ─────┘        └──► kalit so'z qoidalari (bel, bo'yin, ko'z, bilak, yelka)
```
Server ishlamasa ham client tayyor mashqni o'zi tanlaydi. Bugungi mashqlar soni va harakat seriyasi faqat brauzerning localStorage'ida saqlanadi.

## Kalitlar va sozlamalar
| O'zgaruvchi | Vazifasi |
|---|---|
| `GEMINI_API_KEY` | Gemini kaliti — Google AI Studio (aistudio.google.com/apikey) |
| `GEMINI_MODEL` | Gemini model nomi — ai.google.dev/gemini-api/docs/models dan oling |
| `XAI_API_KEY` | Grok kaliti — xAI konsoli (console.x.ai) |
| `XAI_MODEL` | Grok model nomi — docs.x.ai/docs/models dan oling |
| `AI_PROVIDER` | `gemini`, `grok` yoki `none`. Bo'sh bo'lsa avtomatik |
| `PORT` | Server porti, standart 3000 |

- Kalitlar faqat `.env` faylida, faqat serverda saqlanadi. Brauzerga, javobga yoki logga hech qachon chiqmaydi: aks holda har kim ularni ko'rib, sizning hisobingizdan foydalanishi mumkin.
- `.env` `.gitignore` da — GitHub'ga push qilinmaydi, chunki ochiq repodagi kalit tezda o'g'irlanadi. Repoda faqat bo'sh `.env.example` turadi.
- Model nomlari kodda yozilmagan. Kalit bor, lekin model bo'sh bo'lsa, o'sha provayder o'chiq hisoblanadi (serverda ogohlantirish chiqadi).
- Tanlash tartibi: `AI_PROVIDER` berilgan bo'lsa — shu; aks holda Gemini (kalit+model bo'lsa), keyin Grok. Birinchisi xato bersa — ikkinchisiga, u ham bo'lmasa — qoidalar rejimiga o'tiladi.
- Kalitsiz: ilova to'liq ishlaydi, "Moslab ber" kalit so'zlar bo'yicha tayyor mashq tanlaydi, yorliq "Tayyor mashq" bo'ladi.

## Hozir nima ishlaydi, nima ishlamaydi
Ishlaydi (sinalgan):
- `npm install`, `npm run build`, `npm start` (bitta jarayon client/dist ni beradi, boshqa yo'llar index.html ga).
- `GET /api/health`, `POST /api/suggest` qoidalar rejimida (uz/ru/en), bo'sh va 200 belgidan uzun matnga 400, noto'g'ri JSON ga 400, daqiqasiga 10 so'rov limiti (429).
- Soxta kalit bilan AI xatosi → qoidalar rejimiga muammosiz tushish; kalit logga chiqmaydi.
- Brauzerda (Playwright, telefon o'lchami, yorug' va to'q rejim): demo rejimida 15 daqiqadan keyin eslatma, Esc bilan yopish, "Moslab ber" → mashq ekrani, taymer, "Qildim ✓" → tabrik, hisoblagich, til almashtirish.

Sinalmagan:
- Haqiqiy Gemini va Grok chaqiruvlari (kalit yo'q edi; model nomlari va so'rov shakli rasmiy hujjat bilan tekshirilmadi — hujjat saytlari ishlab chiqish muhitidan ochilmadi).
- Brauzer bildirishnomalari (Notification) haqiqiy qurilmada.
- Haqiqiy telefon va Safari/Firefox brauzerlari, ekran o'quvchi dasturlar.
- Brauzer yorlig'i uzoq fonda qolganda taymer aniqligi.

Cheklovlar: foydalanuvchi hisobi, server tomonda statistika yo'q. Bu tibbiy maslahat emas.

## Keyingi qadam
Kamida 10 foydalanuvchi bilan bir hafta sinov o'tkazish: eslatmalarning qanchasi "Qildim ✓" bilan tugashini, qaysi mashq haqiqatan bajarilishini va qaysi biri "Keyinroq" bilan o'tkazib yuborilishini o'lchash.
