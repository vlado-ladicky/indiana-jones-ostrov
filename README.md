# Indiana Jones a ostrov, ktorý neexistuje

Slovenská adventúra pre prehliadač. Hrá sa dotykom, myšou alebo klávesnicou. V menu sa pohybuj šípkami alebo klávesmi P a L, voľbu potvrď Enterom alebo Z. Escape zavrie ponuku. Kliknutím na opis alebo ikonu akcie okamžite dokončíš vypisovanie textu.

## Lokálny vývoj

Použi Node.js 22.13+ alebo 24 a npm. V koreňovom priečinku spusti `npm ci` a potom `npm run dev`. Aplikácia funguje ako statická SPA bez backendu a premenných prostredia.

| Príkaz | Účel |
| --- | --- |
| `npm run format` | Opraví štýl TypeScriptu, JSX, testov a formátovanie dát |
| `npm run check` | Overí štýl, lint, testy vo Viteste, typy a produkčný build |
| `npm run test:watch` | Spúšťa testy počas úprav |
| `npm run test:e2e` | Zostaví hru a spustí Playwright nad lokálnym náhľadom |
| `npm run preview` | Sprístupní posledný build z priečinka dist |

Pred prvým E2E testom spusti `npx playwright install chromium`. Ak máš vlastnú binárku, nastav `PLAYWRIGHT_CHROMIUM_PATH`. Testy používajú port 4173. Pred ich spustením zastav starší náhľad na tomto porte.

TypeScript a JSX kontroluje ESLint s konfiguráciou [neostandard](https://github.com/neostandard/neostandard) pre [JavaScript Standard Style](https://standardjs.com/rules.html). Používame dve medzery, jednoduché úvodzovky, medzeru pred zátvorkou funkcie a žiadne bodkočiarky na konci príkazov ani koncové čiarky v zoznamoch. Prettier formátuje JSON, CSS a HTML. Identifikátory a komentáre sú anglické. Hráčske texty a popisy scenárov v testoch sú slovenské.

## Kde upraviť hru

Všetky súbory v tabuľke sú v [src/content](src/content). Hra ich načíta pri zostavení. V nasadenej SPA sú tieto údaje vrátane riešení hádaniek dostupné v prehliadači.

| Súbor | Obsah |
| --- | --- |
| [locations.json](src/content/locations.json) | Miestnosti, ilustrácie, opisy podľa stavu, východy, podmienky prechodu a udalosti pri vstupe |
| [items.json](src/content/items.json) | Prenosné predmety, skloňovanie, stavové prípony a akcie s predmetmi |
| [objects.json](src/content/objects.json) | Pevné objekty, ich poloha, reakcie a objavy |
| [puzzles.json](src/content/puzzles.json) | Spúšťače hádaniek, indície, možnosti, správne odpovede a ich dôsledky |
| [assembly.json](src/content/assembly.json) | Montáž dielov, štart, ponor a výsledok príbehu |
| [narrator.json](src/content/narrator.json) | Spoločné hlášky, reakcie pri nepriechodných smeroch a texty konca hry |
| [settings.json](src/content/settings.json) | Začiatočná poloha predmetov, smery, inventár, bodovanie, cena akcií, časovače a varovania |
| [interface.json](src/content/interface.json) | Titulná obrazovka, tlačidlá, prázdne ponuky, noviny a prístupné popisy |

## Ako čítať rozhodovací strom

V poli pravidiel sa použije prvé pravidlo, ktorému vyhovujú všetky podmienky `when`. Všeobecnú odpoveď bez podmienok umiestni na koniec. V `at` stačí jedna z uvedených miestností. V `has` musí hráč niesť všetky uvedené predmety. V `missing` mu musia všetky chýbať. Chýbajúci logický príznak má hodnotu `false`.

Príklad z `locations.json` ukazuje zostup z palmového hája. Východ sa zobrazí po odkrytí vchodu. Hráč môže smer skúsiť aj skôr, vtedy dostane odpoveď z `lockedText`.

```json
{
  "down": {
    "to": "bunkerEntrance",
    "when": { "flags": { "entranceUncovered": true } },
    "hideWhenLocked": true,
    "lockedText": "Pod palmou tu zatiaľ žiadny vchod nevidno. Možno by pomohlo kopať.",
    "onPass": [
      { "text": "Zostupuješ núdzovým vchodom do bunkrov.", "silent": true }
    ]
  }
}
```

Hodnota `text` môže byť reťazec alebo zoznam úsekov. V zozname sa spoja **všetky** vyhovujúce úseky v uvedenom poradí. Medzery medzi vetami patria do samotného textu. Zástupné výrazy `{default}`, `{greeting}`, `{item}`, `{part}` a `{code}` doplnia opis, pozdrav, predmet, hlášku montáže alebo zadaný kód.

Napríklad prvé ohlásenie rádiom v `items.json` nastaví `patrolContacted`. Až po prečítaní mapy a overení signálu v `puzzles.json` sa nastaví `pickupArranged`. Obe podmienky sú dôležité aj pri výbere záverečnej správy.

## Ako prebieha ťah

1. Ponuka v [menu.ts](src/ui/menu.ts) vytvorí typovanú akciu. Pri hádanke sa čas započíta až po odoslaní odpovede.
2. Funkcia `act` v [engine.ts](src/game/engine.ts) vytvorí pracovnú kópiu stavu. [conditions.ts](src/game/conditions.ts) vyberie zodpovedajúce pravidlo, [effects.ts](src/game/effects.ts) vykoná jeho účinky a [clock.ts](src/game/clock.ts) posunie čas.
3. [useTurn.ts](src/hooks/useTurn.ts) riadi správy a animácie. Objav sa potvrdí po poslednej správe, presun predmetu po skončení animácie odobratia. Komponenty v [src/ui](src/ui) vykreslia scénu, inventár a ovládanie.
4. [gameAtom.ts](src/state/gameAtom.ts) používa Jotai `atomWithStorage` a `createJSONStorage` so `sessionStorage`. Každý dokončený ťah uloží synchronizovane so zmenou atómu. Po výhre alebo prehre sa záznam odstráni.

## Obnovenie hry

Po F5 sa načíta posledný potvrdený ťah. Ak hráč obnoví stránku počas oznamovania objavu, môže ho objaviť znova. Hra obnoví záznam iba pri navigácii typu `reload`. Pri novom otvorení, navigácii históriou alebo neznámom type navigácie záznam odstráni. Rozhoduje typ navigácie, ktorý oznámi prehliadač. Pri nedostupnom úložisku sa dá hrať v pamäti.

[legacySave.ts](src/game/legacySave.ts) prekladá identifikátory staršej verzie. Zod potom overí celý stav vrátane jedinečnosti predmetov. Neplatný záznam vráti hráča na titulnú obrazovku. Obnovu v prehliadači overuje [session.spec.ts](e2e/session.spec.ts).

## Rozšírenie a nasadenie

Identifikátory miestností a predmetov sa odvodzujú z kľúčov JSON. Pri novom príznaku rozšír [flags.ts](src/game/flags.ts). Povolené podmienky a účinky definuje [schema.ts](src/game/schema.ts). Zmena významu identifikátora si môže vyžiadať prevod starších uložených hier.

Ilustrácie v [src/assets/scenes](src/assets/scenes) majú 900 × 346 px a vychádzajú z rastra približne 180 × 69 px. Pole `image` obsahuje názov súboru bez prípony. Štyri miestnosti v pare majú spoločnú ilustráciu, rovnako aj obe pláže.

GitHub Pages nasadzuje obsah vetvy `main` podľa [deploy.yml](.github/workflows/deploy.yml). Pred zlúčením spusti aj E2E testy. [victory.spec.ts](e2e/victory.spec.ts) preverí celý príbeh vrátane obnovenia stránky a výhry na 100 % cez mobilné rozhranie.
