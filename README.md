# Indiana Jones a príhoda z Vespery – MVP (React 19 + Jotai)
Nové texty v duchu originálu, verná mechanika Fuxoftovej hry z roku 1987: menu P/L/Z, inventár max 5.
## Spustenie
npm install && npm run dev
## Testy
npm test          # Vitest: unit (game.js) + integračné (App, Testing Library)
npm run test:e2e  # Playwright e2e (seed + hra); ak chýba headless shell, PLAYWRIGHT_CHROMIUM_PATH=/cesta/k/chrome
Playwright agenti (planner/generator/healer) sú inicializovaní cez `npx playwright init-agents`.
