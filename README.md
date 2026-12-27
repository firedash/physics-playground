# Physics Intuition Lab

38 interactive physics scenes for Classes 6 to 10, matched to the NCERT science books for 2026–27. Students guess first, then play with the scene, then read why. It is a static site: no server, no accounts, no trackers.

Live address once GitHub Pages is on: <https://firedash.github.io/physics-playground/>

## For teachers

Set-up, teacher mode, collecting exit tickets and changing the words are explained in the site's own guide: [`src/content/en/teachers.md`](src/content/en/teachers.md).

## Working on it

Needs Node 22.23 or later.

| Command | Does |
| --- | --- |
| `npm install` | Installs everything |
| `npm run dev` | Runs the site locally with live reload |
| `npm test` | Physics, content and backend checks, no browser needed |
| `npm run build` | Builds the site into `dist/` |
| `npm run test:e2e` | Checks every built page in a real browser |
| `npm run budget` | Checks page sizes |
| `npm run shot -- <id>` | Pictures of one scene in every state, in `.shots/` |
| `npm run stills` | Remakes the pictures on the cards; needs a build first |
| `npm run concepts` | Updates the scene list inside `Code.gs` |

| Where | What |
| --- | --- |
| `site.config.ts` | Address, feedback endpoint, languages |
| `src/content/` | Every word, by language, and the curriculum map |
| `src/scenes/<id>/` | One folder per scene: model, view, config, tests |
| `src/engines/` | Shared physics without any drawing |
| `src/kit/` | Stage, controls, drawing tools and page logic |
| `src/feedback/` | Exit-ticket queue and the one adapter that knows the backend |
| `backend/apps-script/Code.gs` | Receives tickets in a Google Sheet |
| `docs/SCENES.md` | How to build a scene |
| `docs/specs/` | The physics and decisions behind each scene |
