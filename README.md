# Žygio takas

Lietuviška telefonams pritaikyta žygio aplikacija, skirta Cloudflare Workers ir D1. Paskelbtas žygis dalyviui parodo keturias vienodo trasos ilgio atkarpas paeiliui; organizatoriui – visą trasą.

## Organizatoriaus instrukcija

1. Atidarykite paskelbtą aplikaciją, rinkitės **Organizatoriui**, prisijunkite autorizuota ChatGPT paskyra. Serveris tikrina Sites patvirtintą tapatybę ir `ADMIN_EMAIL` reikšmę.
2. Pasirinkite žygio juodraštį arba **+ Naujas žygis**. Įrašykite pavadinimą, įkelkite vienos vientisos trasos GPX failą. Aplikacija apskaičiuos ilgį pagal GPX gretimų taškų didžiojo apskritimo atstumus. Žemėlapyje patikrinkite startą, keturis kontrolinius taškus ir finišą.
3. Nustatykite suveikimo atstumą (10–500 m; numatytasis 50 m). Dalyviui reikia tiek priartėti prie **einamojo** kontrolinio taško ir turėti pakankamai tikslų, nepasenusį GPS signalą.
4. Redaguokite keturių užduočių klausimus ir teisingus atsakymus. Atsakymo pradžios ir pabaigos tarpai bei raidžių dydis ignoruojami.
5. Įrašykite pagalbos gavėjo vardą bei telefono numerį. Pasirinkite kanalą. Integruotas organizatoriaus skydelis nereikalauja papildomų paslaugų, tačiau organizatorius turi jį stebėti (atnaujina kas 10 s). Kiti kanalai aprašyti žemiau.
6. Spauskite **Išsaugoti juodraštį**, patikrinkite informaciją, tada **Paskelbti žygį**. Paskelbta trasa nekoreguojama, kad rezultatai būtų palyginami. Nukopijuokite dalyvio nuorodą; dalyviui paskyros nereikia.

## Dalyviui

Atidarykite organizatoriaus atsiųstą nuorodą, įveskite slapyvardį ir suteikite GPS leidimą. Starto zonoje spauskite **Pradėti žygį**. Atvykus į einamojo ketvirčio pabaigą automatiškai atsiranda užduotis. Įrašykite atsakymą ir spauskite **Tikrinti**. Teisingas atsakymas atrakina kitą etapą. Ketvirtas teisingas atsakymas užfiksuoja finišą. Laikas ir pažanga saugomi D1, todėl atnaujinus puslapį toje pačioje naršyklėje (kol nepanaikinti slapukai) žygis tęsiamas.

Pagalbos mygtukas rodo gavėją ir prašo patvirtinimo. Persiųstas slapyvardis, naujausios GPS koordinatės, GPS laikas, tikslumas ir žemėlapio nuoroda. Jei ryšio nėra, paskutinės koordinatės ir organizatoriaus telefonas lieka ekrane. Žygio laikas eina toliau, o neprisijungus prie serverio naujo etapo atrakinti negalima. Prašymo priėmimas sistemoje nereiškia, kad žmogus jį perskaitė. Programa nėra avarinės tarnybos pakaitalas.

## Žemėlapio ir pranešimų paslaugos

Žemėlapio fonui naudojami OpenStreetMap žemėlapio sluoksniai su priskyrimu „© OpenStreetMap contributors“. Nedidelio naudojimo atveju raktas nereikalingas; dideliems renginiams prijunkite savo turinio tiekėją, laikykitės jo naudojimo sąlygų ir pasirūpinkite ryšiu. Be interneto žemėlapio fonas gali dingti, tačiau jau atrakintos trasos kontūras ir GPS koordinatės lieka prieinamos.

- **Integruotas skydelis:** jokio rakto. Prašymai saugomi D1, organizatoriui matomi skirtuke „Pagalbos prašymai“.
- **Telegram:** sukurkite botą, gautą žetoną serverio aplinkoje nustatykite kaip paslaptį `TELEGRAM_BOT_TOKEN`. Žygio nustatymuose įveskite pokalbio ID (gavėjas turi būti pradėjęs pokalbį su botu arba botas turi būti grupėje).
- **Resend:** patvirtinkite siuntėjo domeną, sukurkite API raktą, aplinkoje nustatykite `RESEND_API_KEY` bei `RESEND_FROM` (patvirtintą siuntėjo adresą). Žygio nustatymuose nurodykite gavėjo el. paštą. Po paslaugos nustatymo iš naujo įdiekite programą.

Prieš realų žygį atlikite testą vietoje, įskaitant GPS tikslumą, ryšio dingimą ir pagalbos perdavimą. Įrenginio pateiktas GPS signalas nėra apsauga nuo sąmoningo koordinačių klastojimo. Trasos dalys apsaugotos serverio API, tačiau užduočių atsakymų neskelbkite viešai.

## Kūrimas, talpinimas ir duomenys

```bash
npm run build
npm run validate
npm test
```

Priklausomybių diegti nereikia, testams reikalingas Node.js 24+. `dist/server/index.js` – savarankiškas Cloudflare Worker ES modulis. `drizzle/0000_initial.sql` – D1 schema. `.openai/hosting.json` Sites aplinkoje deklaruoja D1 binding `DB`. Sites diegimo metu prijungia D1 ir taiko migracijas. Runtime paslaptys laikomos ne saugykloje. `ADMIN_EMAIL` – vienintelė autorizuota organizatoriaus el. pašto paskyra.

Aplikacija pasitiki Sites infrastruktūros patvirtintomis antraštėmis `oai-authenticated-user-id`, `oai-authenticated-user-email`. **Nediekite tiesiogiai viešame Worker'yje be Sites tapatybės sluoksnio**: savarankiškam Cloudflare diegimui pirmiausia pakeiskite tapatybės tikrinimą serveriniu Cloudflare Access JWT patvirtinimu, pritaikykite prisijungimo nuorodas ir sukurkite D1 binding. Tapatybės antraštės iš tiesioginės nepatikimos užklausos negali būti laikomos įrodymu.

`worker/initial-route.json` gali būti tuščias masyvas; tik privataus talpinimo šaltinyje galite įrašyti pirmo žygio maršruto koordinates. Viešoje GitHub saugykloje tikro organizatoriaus GPX koordinačių ar paslapčių neįkelkite. Nauja trasa įkeliama administravimo ekrane ir saugoma D1.

Žygio startas, kontrolinių taškų pasiekimai, etapų atrakinimai ir finišas fiksuojami serverio laiku. Rezultatų lentelė rikiuojama pagal realią trukmę, o esant vienodai trukmei – pagal finišo laiką ir ID. Asmens GPS duomenys saugomi dalyvio telefone, o serveryje nuolat nesekami; pagalbos prašymų įrašai saugomi D1, prieinami organizatoriui. Nuostatos ir duomenų saugojimo terminas organizatoriaus atsakomybė.

## Šaltinio struktūra

- `worker/index.js` – API, maršruto geometrija, serverio autorizacija ir pažanga.
- `web/` – telefono ir organizatoriaus UI, GPS, žemėlapis, ryšio dingimo režimas.
- `drizzle/` – D1 migracijos.
- `scripts/` – build ir patikra.
- `test/` – geometrijos ir API integraciniai testai.


## Tiesioginis Google organizatoriaus prisijungimas

Aplikacija palaiko Google Identity Services be ChatGPT paskyros; ankstesnis ChatGPT prisijungimas lieka kaip atsarginis būdas. Norint įjungti Google prisijungimą:

1. Atidarykite https://console.cloud.google.com/auth/clients ir pasirinkite arba sukurkite Google Cloud projektą. Nustatykite Google Auth Platform **Branding**, **Audience** (External, jeigu naudojate asmeninę Gmail paskyrą) ir prireikus įtraukite organizatorių į testavimo naudotojus.
2. Sukurkite OAuth klientą, tipas **Web application**, laukelyje **Authorized JavaScript origins** įrašykite tikslų aplikacijos origin, pvz. `https://zygio-takas.grassyhobby8.chatgpt.site`. Šis iššokančio lango Google ID token metodas nereikalauja callback URL ar Client Secret. Google Cloud suteikia OAuth Client ID, kuris baigiasi `.apps.googleusercontent.com`.
3. Cloudflare/Sites serverio aplinkoje nustatykite `GOOGLE_CLIENT_ID` (Google OAuth Client ID), `GOOGLE_ADMIN_EMAIL` (tikslus autorizuotos Google paskyros el. paštas) ir `GOOGLE_SESSION_SECRET` (atsitiktinė ilga unikali serverio paslaptis, ne trumpesnė nei 43 simboliai). Neviešinkite paslapties ir neįtraukite jos į GitHub.
4. Pakartotinai įdiekite programą ir išbandykite prisijungimą toje svetainėje. Nepatvirtintas arba neautorizuotas el. paštas neįleidžiamas. Serveris tikrina Google ID žetono parašą, išdavėją, auditoriją, laiką, nonce ir el. pašto patvirtinimą; saugi sesija saugoma HttpOnly slapuke ir trunka iki 8 valandų.

Google OAuth klientas reikalingas net jei aplikacija jau talpinama Cloudflare. Žr. https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid ir https://developers.google.com/identity/gsi/web/guides/verify-google-id-token .

## „Urban Night“ dizaino fotografijos

Nuotraukos yra realūs Vilniaus vaizdai, laikomi vietoje `web/photos/` ir iš Worker pateikiami kaip JPEG. Jos naudojamos kaip miesto atmosferos iliustracijos, o ne konkretaus GPX etapo nuotraukos.

* `vilnius-dusk.jpg` – **Photo by DAVID ILIFF**. [Wikimedia Commons originalas](https://commons.wikimedia.org/wiki/File:Vilnius_Old_Town_Skyline_at_dusk,_Lithuania_-_Diliff.jpg). License: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). 1280 px galerijos versija, fotografinis turinys neredaguotas; puslapyje kadruojama CSS.
* `vilnius-night.jpg` – **Aleksas Stan / Unsplash**. [Lighted tower during night time](https://unsplash.com/photos/lighted-tower-during-night-time-izqEY5fRRUA), [Unsplash licencija](https://unsplash.com/license), sumažinta JPEG versija, puslapyje kadruojama CSS.
