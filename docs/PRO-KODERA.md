# ByLucy (Lucy Diamonds) – podklady pro kodéra

Grafický návrh e-shopu **Lucy Diamonds** je postavený jako **funkční statický prototyp** na šabloně Brave Shop (styl Interiér). Slouží jako předloha pro nakódování do BraveCMS.
Obsah, fotky, kategorie a texty jsou převzaté ze současného e-shopu https://bylucy.braveshop.cz/ (stav 1. 12. 2026). Komponenty, animace a objednávka ve 4 krocích jsou ze šablony. Nová je vizuální vrstva značky.

- **Živý náhled:** https://grafika-imptest.github.io/bylucy/
- **Zdrojové kódy:** https://github.com/grafika-imptest/bylucy
- **Stažení jako ZIP:** https://github.com/grafika-imptest/bylucy/archive/refs/heads/main.zip
- **Původní e-shop (zdroj obsahu):** https://bylucy.braveshop.cz/
- **Šablona:** https://github.com/grafika-imptest/brave-shop

> Stav k 1. 12. 2026 (verze 1.1 – první návrh + úpravy hlavičky, hero, tlačítek a karet).

---

## 1. Stránky

Web je jedna stránka (`dist/index.html`) s hashovým routerem. Adresy jsou pod `…/bylucy/#…`

| Stránka | Adresa | Obsah |
|---|---|---|
| Úvod | `#home` | hero slider (3 slidy z webu), výhody, kategorie „Šperky pro vaše chvíle“, bento (kolekce Bubbles, šperk na zakázku, šperky a dárky), karusel „Kousky, které milujete“ s taby (Oblíbené / Zásnubní prsteny / Kolekce Bubbles / Náušnice), plovoucí scéna „Každý kus je originál“, spotlight Caroline Klasik, ruční výroba, citát majitelky, kolekce Bubbles s hotspoty, přehlídka šperků s drahými kameny, textový pás, služby, rádce, sleva 5 % a dárkové balení, časté dotazy |
| Katalog | `#catalog/<kategorie>` | banner, podkategorie (barva zlata / pro ni a pro něj / náhrdelníky a přívěsky), filtry, řazení, mřížka / seznam, načíst další |
| Kolekce Bubbles | `#catalog/bubbles` | výpis podle kolekce (virtuální kategorie) |
| Detail šperku | `#product/<slug>` | galerie se zoomem, barva zlata, velikost prstenu, rytina s textem, dostupnost, parametry (šperk + kameny), služby, poradenství, související šperky, mobilní nákupní lišta |
| Košík (boční panel) | ikona košíku | přehled, „Přejít do košíku“ |
| Objednávka | `#checkout` | 4 kroky ze šablony: **1 Košík** (počty, slevový kód) → **2 Doprava a platba** → **3 Dodací údaje** → **4 Shrnutí** → poděkování |
| Účet | `#account` | přihlášení / registrace, objednávky |
| Oblíbené / Porovnání | `#wishlist`, `#compare` | uložené šperky, porovnání až 4 šperků |
| Obsahové stránky | `#page/<id>` | 17 stránek s texty z webu: o-nas, kontakty (s rezervací schůzky), doprava-platba, zaruka-a-reklamace, obchodnipodminky, zpracovani-osobnich-udaju, cookies, pece-o-sperky, o-spercich, velikost-prstenu, nahrdelniky-idealni-delka, naramky-typy-a-obvod, nausnice-styly-a-zapinani, certifikaty, gravirovani, zakazkova-vyroba, podpora-projektu |
| Kontakt (boční panel) | ikona telefonu, plovoucí tlačítko | telefon, WhatsApp, rezervace schůzky, showroom, e-mail, otevírací doba (nahrazuje chat šablony) |

Kategorie v návrhu (**jen hlavní kategorie a výběr produktů**):

| Kategorie | `#catalog/…` | Šperků v návrhu | Na webu celkem |
|---|---|---|---|
| Zásnubní prsteny | `zasnubni` | 6 | 69 |
| Snubní prsteny | `snubni` | 6 | 103 |
| Prsteny | `prsteny` | 6 | 201 |
| Náušnice | `nausnice` | 6 | 138 |
| Náhrdelníky a přívěsky | `nahrdelniky` | 6 | 80 |
| Náramky | `naramky` | 6 | 68 |

**Zbytek sortimentu a vedlejší kategorie** (Perly, Pánské šperky, Keramické šperky, Kolekce Slovenský opál a Limitované šperky, Příležitosti – Narozeniny, Výročí, Valentýn…) **doplní kodéři při implementaci** z e-shopu. V návrhu je jen kolekce Bubbles jako ukázka výpisu kolekce.

---

## 2. Technologie a spuštění

- Čisté HTML + CSS + JavaScript, **bez frameworku a bez buildu**. Knihovna Lenis (plynulý scroll) z CDN jsDelivr, písma z Google Fonts.
- Lokálně: Node ≥ 18

```bash
npm start        # http://127.0.0.1:5400
npm run check    # kontrola syntaxe JS
npm install      # jen pro testy a generátor dat (playwright-core, sharp)
npm test         # funkční testy v Edge (21 scénářů, desktop 1440 / tablet 768 / mobil 390)
```

- Nasazuje se **jen obsah složky `dist/`** na libovolný statický hosting (cesty jsou relativní).
- **Cache-busting:** po změně CSS/JS zvýšit `?v=N` u odkazů v `dist/index.html` (teď `v=20`).
- Nasazení náhledu na GitHub Pages (větev `gh-pages` = obsah `dist/`): `git subtree split --prefix dist -b gh-pages && git push -f origin gh-pages`.

---

## 3. Struktura

```
dist/index.html            kostra: lišta, hlavička, mega menu, patička, dialogy, pořadí skriptů
dist/presets.js            DATA (window.SHOP) – GENEROVANÁ z tools/build-data.mjs, ručně neupravovat
dist/app.js                jádro: router, košík, varianty (zlato / velikost / rytina), filtry, hledání,
                           účet, CZK/EUR, cookies, kontaktní panel, mega menu
dist/experience.js         šablony: úvod, karta, detail šperku, obsahové stránky, oblíbené, porovnání
dist/checkout.js           objednávka ve 4 krocích (data SHIP, PAY, COUNTRIES)
dist/motion.js             Lenis, odhalování, parallax, karusely, kurzor, slider
dist/styles.css            styly šablony + na konci vrstva značky „ByLucy“ (barvy, písmo, ostré hrany)
dist/assets/m/             fotky ve WebP: name.webp (max 1600 px) + name-s.webp (720 px), SVG ilustrace stránek
dist/assets/lucy-diamonds-logo*.svg   logo (tmavé / bílé nad fotkou)
tools/build-data.mjs       převod raw/site.json + raw/img → dist/presets.js + dist/assets/m
tools/test.mjs             funkční testy;  tools/shots.mjs  screenshoty
raw/                       stažený obsah webu, originály a upscaly fotek – NENÍ v repozitáři
```

Pořadí skriptů: presets → app → experience → checkout → motion. Funkce jsou globální (`card`, `productPage`, `contentPage`…).

---

## 4. Data (co bude v e-shopu)

Veškerý obsah je v `dist/presets.js` v objektu `window.SHOP`:

| Část | Obsah | V BraveCMS jako |
|---|---|---|
| `products` | slug, název, podtitul (zlato, kámen), kód, cena, štítek (Oblíbené), kategorie, barvy zlata se stejnou cenou, velikosti prstenu, rytina, kolekce, dostupnost, krátký a plný popis, parametry ve 2 skupinách (Informace o šperku / o kamenech), služby, fotky | katalog produktů a varianty |
| `categories`, `subcategories`, `categoryInfo` | 6 kategorií + kolekce Bubbles, podkategorie, počty šperků na webu | strom kategorií |
| `categoryImages`, `categoryBanners` | fotky kategorií do mega menu, karet a banneru výpisu | obrázek kategorie |
| `pages` | 17 obsahových stránek jako bloky (nadpisy, odstavce, seznamy, tabulky, obrázky, odkazy) | obsahové stránky |
| `home` | hero slidy, texty sekcí, služby, dárkové balení, newsletter | bloky úvodní stránky |
| `contacts`, `contactPanel`, `footer` | telefon, WhatsApp, e-mail, showroom, otevírací doba, fakturační údaje | nastavení obchodu |
| `shipping`, `payment` | texty dopravy a plateb z webu | nastavení dopravy a plateb |

- Data vznikla automatickým převodem z webu (`raw/site.json`). Pro změnu obsahu upravit generátor nebo raw data a spustit `npm run build:data`.
- **Varianty:** v návrhu jsou jako volba v detailu jen barvy zlata se **stejnou cenou**. Varianty s jinou cenou (např. Caroline Klasik s diamantem 0,30–1,50 ct) jsou na webu samostatné produkty – v BraveCMS řešit jako varianty s cenou.
- **Stav v prohlížeči** (`localStorage`, klíče `bylucy-*`): košík, oblíbené, porovnání, objednávky, měna, uživatel, souhlas s cookies.
- **Maketa bez backendu:** pokladna, platby, účet, formuláře (rezervace schůzky, dotaz, hlídání ceny, newsletter) nic neodesílají – napojit v e-shopu.

---

## 5. Klíčové funkce k zachování

1. **Hero slider** přes celou obrazovku pod průhlednou hlavičkou, hlavička se při scrollu dolů skrývá. **Automatické přepínání po 6 s** (proměnná `--hero-dur` a `data-autoplay` na `.hero`), fotka se během slidu pomalu přibližuje (zoom 1 → 1,09), průběh je tenká linka pod kartou produktu (na mobilu nad šipkami). Pauza při najetí na kartu, tlačítka nebo šipky, při skryté záložce a mimo obrazovku; při `prefers-reduced-motion` se nepřepíná.
2. **Produktová karta** 4:5 – packshot, při najetí se krátkým prolnutím (0,35 s, bez multiply) vymění za **fotku v akci** (prsten na ruce, náhrdelník na krku). Fotku vybírá generátor dat podle podílu tónů pleti (pole `hover`); když šperk žádnou takovou nemá, použije 2. fotku galerie. Dál rychlý nákup, oblíbené, porovnání, tečky barev zlata.
3. **Varianty šperku** – barva zlata (vzorník), velikost prstenu (povinná, bez ní nejde do košíku), rytina s textem do 30 znaků. Varianta se propisuje do košíku i objednávky.
4. **Mega menu** s podkategoriemi, rádcem a náhledem fotky. **Burger menu i na desktopu** (úplně vpravo za košíkem na desktopu i mobilu, popisek „Menu“ od 1281 px): Kolekce Bubbles, Na zakázku, Gravírování, Certifikáty, O nás, Kontakty, průvodci, kontakt na showroom, účet, oblíbené, porovnání a měna. V hlavičce zůstávají jen kategorie a ikony; mezi 1001–1200 px se ikony účtu, porovnání a kontaktu přesouvají do menu.
5. **Karusely** tažením myší se setrvačností a ukazatelem průběhu.
6. **Detail šperku** – galerie (na mobilu posuvná), lepicí panel s nákupem, odkaz na průvodce velikostmi, mobilní nákupní lišta.
7. **Katalog** – filtry (cena, barva zlata, druh kamene, kolekce, oblíbené, skladem), řazení, živé hledání bez diakritiky (více slov).
8. **Objednávka ve 4 krocích** – doprava a platba podle webu (viz Otevřené body), platba „Hotově na pobočce“ jen u osobního odběru.
9. **Kontaktní panel** místo chatu – telefon, WhatsApp, rezervace schůzky, showroom.
10. **Přístupnost** – fokus, klávesnice, dialogy, `prefers-reduced-motion`, mobil 390 px bez vodorovného přetečení.

---

## 6. Design

- **Písmo** (Google Fonts): **Cormorant** (400–600, kurzíva) na nadpisy, **Montserrat** (300–700) na text, navigaci a tlačítka. Web značky používá Bohemica Garamond – Cormorant je jeho dostupná náhrada podle zadání.
- **Barvy značky** (tokeny v `:root` a ve vrstvě „ByLucy“ na konci `styles.css`, převzaté z CSS webu):
  - text `--ink #262A24`, tlumený text `--muted #5E645B`
  - primární tlačítko a akcent `--accent #4F5A4C` (lucy-deep), hover `#262A24`
  - porcelán `--tile #F2EEEB`, podklad karet `--card #F8F6F3`, linky `#E4DED8 / #D9D2CB`
  - pudrová modř `--powder #B0E0E6` – horní lišta a patička jako na webu
  - šalvěj `#B1BCAE`, mlha `#E6E9E0`, olivová `#73806F`
- **Ostré hrany:** `border-radius: 0` u karet, tlačítek, polí, obrázků, chipů, dialogů i ikonových tlačítek. Kruhové zůstaly jen vzorníky barev zlata, hotspoty, kurzor a tečky galerie.
- **Tlačítka:** Montserrat 11 px, verzálky, prostrkání .18em; plné zelené `.btn.dark`, obrysové `.btn`, bílé nad fotkou `.btn.light`. **Hover:** šikmý odlesk světla přejede přes tlačítko jako po šperku (`::after`, 1,25 s; na bílém tlačítku šampaňský tón) a tlačítko se zvětší o 3 %; magnetický posun tlačítek za myší je vypnutý. Totéž u „Rychlý nákup“ a CTA scén. Při `prefers-reduced-motion` bez odlesku i zvětšení.
- **Packshoty** mají `mix-blend-mode: multiply` – bílé pozadí fotek splyne s teplým podkladem karet.
- **Logo:** `dist/assets/lucy-diamonds-logo.svg` (originál z webu) a bílá verze (přebarvená kopie). **Favicon** `dist/favicon.svg` je dočasný monogram „LD“ – web značky žádný favicon nemá.
- Responzivita: hlavní zlomy 1000 px a 760 px, hlavička ověřená na 1100–2560 px.
- Sekce „Ruční práce našich zlatníků“ je na desktopu ve dvou sloupcích (text na bílé vlevo, fotka vpravo), aby text nikdy neležel přes šperk.
- Nadpisky (eyebrow) nad fotkou jsou vždy bílé.
- Plovoucí šperky ve scéně „Každý kus je originál“ jsou bez rámečku a stínu (měkké vyblednutí okrajů maskou). Kulatý zůstal i ukazatel scrollu (myš) v hero.

---

## 7. Obrázky

- **Všechny fotky jsou originály z bylucy.braveshop.cz** (vždy největší dostupná verze). Žádná fotka nebyla generovaná.
- **41 fotek s delší stranou pod 1200 px bylo upscalováno v Magnificu** (režim ultra-sublime, 2×, u fotek pod 700 px 4×): 33 produktových snímků, bannery kategorií Snubní prsteny, Prsteny, Náušnice a Náhrdelníky, karty Zásnubní prsteny a Náušnice, obrázek „Šperk na zakázku“ a hero „Okamžik, který zůstane“. Seznam s původními a novými rozměry je v `raw/upscaled/log.tsv`. Při silném přiblížení (zoom v detailu) mají drobné kamínky u 4× upscalů ostřejší fasety – před ostrým provozem raději vyžádat originály v plném rozlišení.
- Formát WebP ve dvou šířkách přes `srcset`: `name.webp` (max 1600 px) a `name-s.webp` (720 px). Průhledné PNG jsou sloučené na bílou.
- Ilustrace průvodců velikostmi jsou původní SVG z webu (`assets/m/page-*.svg`).
- Hotspoty na fotce kolekce Bubbles jsou ilustrační – fotka neukazuje přesně produkty, na které vedou.

---

## 8. Otevřené body

- **Doprava a platba** podle webu: Česká pošta (ČR) zdarma, DHL do EU a Velké Británie zdarma, osobní odběr v Haštalské 27 (cena na webu neuvedena – v návrhu zdarma); platby převodem, kartou online (jen v obchodních podmínkách), hotově na pobočce, dárkový poukaz přes poznámku. **Ověřit s klientem:** cena osobního odběru, dostupnost platby kartou, Velká Británie (stránka Doprava a platba ji uvádí, obchodní podmínky čl. 7.2 jen EU). Loga dopravců doplnit.
- **Slevový kód** `LUCY5` (−5 %) je ukázkový – web nabízí 5 % za odběr newsletteru, skutečný kód zatím neznáme.
- Kategorie na webu nemají perex ani popis – v návrhu jsou krátké podtitulky z karet úvodní stránky. Doplnit texty kategorií (i kvůli SEO).
- Web nemá recenze ani blog (blog na webu je demo šablony s cizími články) – sekce v návrhu nejsou.
- Favicon a bílá verze loga od klienta.
- Zbytek produktů a vedlejší kategorie doplnit při implementaci (viz kapitola 1).
- Stránka Cookies obsahuje tabulku převzatou z webu včetně položek poskytovatele „demo.bravecms.cz“ – opravit podle skutečného provozu.
- Převod do BraveCMS – hashové URL nahradit skutečnými adresami (slugy produktů odpovídají současnému webu).
