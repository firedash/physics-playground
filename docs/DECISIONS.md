# Decisions

Where the build spec left something open, or was changed. Scene-level decisions are in `docs/specs/`.

| Topic | Decision | Why |
| --- | --- | --- |
| Process | All milestones built in one go; no approval step per scene | Asked for by the project owner. The texts and questions have therefore **not** been reviewed by a teacher |
| Repository name | Site runs at `/physics-playground/`, not `/physics-intuition-lab/` | It follows the repository's real name. Change `base` in `site.config.ts` if it is renamed |
| Second language | Built in Hindi (all buttons and labels, plus the flagship scene of each class), then hidden: the site is English only. The files stay in `src/content/hi/`, still tested, and one line in `site.config.ts` shows them | The owner asked to hide it for now. It needs a check by a Hindi-medium science teacher before it is shown |
| 9.4 Falling and orbits | Built and marked "Extra", with a note to check the textbook | Optional in the spec until a teacher confirms the chapter |
| Formulas | KaTeX writes MathML at build time | No maths fonts, styles or script reach the phone |
| Text files | Read by a small loader with a strict schema, not Astro content collections | The same loader runs in the unit tests, so a mistake in a text file fails `npm test` with the field's name |
| Scene text | Labels drawn inside a scene are in the concept file under `strings` | "No words in code" also covers canvas labels |
| Scene size | Always 360 units wide and scaled up | What was checked on a phone is exactly what a projector shows |
| Things dragged on the canvas | Real, invisible buttons sit over them | Keyboard and screen-reader use, 44 px touch size |
| Previous/next links | Worked out from the strand order in `curriculum.json`; a concept file can override them | One place to reorder |
| Challenges done | Sent as `2 of 4: just-over, ten-club` | `2/4` turns into a date in Google Sheets, and the summary needs to know which ones |
| Text cells in the Sheet | Anything starting with =, +, −, @, a space or a digit is stored as text | Stops formulas, dates and codes such as `9E5` becoming numbers |
| Backend key | The script refuses every write while the key is still `change-me` | Avoids an open sheet by accident |
| Summary tab | A custom function recalculates it; one row per scene version | Shows results before and after a tuning change side by side |
| Pull-request preview | The built site is attached to the test run as a download | GitHub Pages serves one site per repository |
| Stars | A "Show me" button never earns a star; the student has to change something after it | A star should show that the student did it |
| Buttons while paused | Pressing a scene button such as "Drop again" starts a paused scene, unless the button only notes or clears something (`still: true`) | Otherwise the button seems to do nothing |
| Festival dates in 8.8 | Worked out from average lunar months and shown as "about" | They can be a day or two from the real date |
| Drawn larger than life | Colour spread and air refraction (10.4) and the image's shift from the retina (10.3) | The real effect is too small to see. Each page says so under "What this scene leaves out" |
