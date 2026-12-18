# Indiana Jones a ostrov, ktorý neexistuje

Slovenská textová adventúra pre prehliadač. Hrá sa dotykom, myšou alebo klávesnicou. V menu sa pohybuj šípkami alebo klávesmi P a L, voľbu potvrď Enterom alebo Z. Escape zavrie ponuku. Inventár má päť miest.

## Lokálny vývoj

Použi Node.js 22.12+ alebo 24 a npm. V koreňovom priečinku spusti `npm ci` a potom `npm run dev`. Aplikácia nepotrebuje backend ani premenné prostredia.

| Príkaz | Účel |
| --- | --- |
| `npm run check` | Skontroluje formátovanie, lint, testy vo Viteste, typy a produkčný build |
| `npm run format` | Naformátuje zdrojové súbory a testy |
| `npm run typecheck` | Skontroluje TypeScript vrátane konfigurácie a testov |
| `npm run test:watch` | Spustí Vitest pri zmenách |
| `npm run test:e2e` | Zostaví hru a spustí Playwright nad lokálnym náhľadom |
| `npm run preview` | Sprístupní posledný build z priečinka dist |

Pred prvým E2E testom spusti `npx playwright install chromium`. Ak máš vlastnú binárku, nastav `PLAYWRIGHT_CHROMIUM_PATH`. Testy používajú port 4173. Pred ich spustením zastav starší náhľad na tomto porte.

## Ako prebieha ťah

1. Ponuky v `src/ui/menu.ts` prekladajú voľbu hráča na typovanú akciu.
2. Funkcia `act` v `src/game/engine.ts` vytvorí pracovnú kópiu stavu. Pravidlá pohybu, inventára, skúmania a používania predmetov upravujú iba túto kópiu. Modul `clock.ts` započíta čas baterky a poplachu.
3. Hook `useTurn` riadi správy a animácie. Objav sa potvrdí po poslednej správe, presun predmetu po skončení animácie odobratia. Počas prechodu sú akcie zamknuté.
4. Hook `useSession` zapíše potvrdený stav z Jotai do sessionStorage. Obnovenie stránky počas nepotvrdenej akcie vráti posledný potvrdený ťah. Zod pri načítaní overí štruktúru a jedinečnosť predmetov. Neplatný záznam vráti hráča na titulnú obrazovku.

## Rozširovanie hry

- Lokácie, smery, predmety a objekty definuje `src/game/world.ts`. ID sú odvodené z dát. Pri zmene ID mysli na existujúce uložené hry.
- Pri novom predmete doplň akuzatív v `selectors.ts`, opis v `examine.ts` a účinok v `use.ts`. Nové stavové príznaky patria do schémy v `state.ts`.
- Texty lokácií podľa priebehu hry sú v `story.ts`. Obrázky sa mapujú podľa názvu súboru v `src/ui/Scene.tsx`.
- Pravidlá overujú testy v `tests/`. Scenár `e2e/victory.spec.ts` obsahuje riešenie hry a overuje výhru na 100 % cez mobilné rozhranie.

GitHub Pages nasadzuje obsah vetvy main podľa `.github/workflows/deploy.yml`. Pred zlúčením spusti aj E2E testy, ktoré nasadzovací workflow nespúšťa.

## Vespera

Zápisník zhromažďuje objavené stopy a miesta, kde zostali predmety. Jeho čítanie nespotrebuje ťah. Prepínač vedľa neho umožňuje zobraziť celý text naraz. Nová verzia používa samostatný kľúč v sessionStorage, pretože pôvodná hra nerozlišovala ohlásenie a dohodnuté vyzdvihnutie.

Podmienky hádaniek kontroluje `src/game/puzzles.ts` pri otvorení ponuky aj pri vyhodnotení odpovede. Prvý kontakt s hliadkou pred prečítaním mapy je voliteľný. Až overený signál po prečítaní mapy potvrdí vyzdvihnutie. Tieto dve fázy rozlišuje `src/game/radio.ts`.

## Ilustrácie

Všetky scény používajú spoločný retro štýl s hrubými štvorcovými pixelmi. Zábery sú orientované na trvalú architektúru a prostredie. Poloha predmetov, stav dverí, správanie postáv a riešenia hádaniek zostávajú v herných dátach. Štyri lokácie v pare používajú jednu spoločnú ilustráciu; obe pláže tiež.

Scénické súbory v `src/assets/sceny/` majú 900 × 346 px a vychádzajú z rastra približne 180 × 69 px. PNG titulnej ilustrácie a novinová ilustrácia sú v `src/assets/`. Titul, úvod, novinový článok a skóre sa vykresľujú ako prístupný HTML text. Na šírku sa obraz a inventár zobrazujú vedľa seba. Obrázky sa zobrazujú celé bez prekrývania názvom lokácie.
