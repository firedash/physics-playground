# How to build a scene

One concept = four files plus a short model note. Copy the shape of `9-5-energy-park`.

| File | Holds |
| --- | --- |
| `src/scenes/<id>/model.ts` | State, physics, `init` and `step`. Pure and deterministic; no drawing, no words. Shared physics goes in `src/engines/<engine>/`. |
| `src/scenes/<id>/view.ts` | Drawing with `Pen`. No physics. |
| `src/scenes/<id>/scene.config.ts` | `export default defineScene({...})`: controls, presets, challenges, handles. Types are explained in `src/kit/types.ts`. |
| `src/scenes/<id>/model.test.ts` | Closed-form checks, plus "every challenge can be won" driven through `headless(scene)`. |
| `src/content/en/concepts/<id>.md` | Every word a student or teacher sees, including canvas labels (`strings`). Fields are explained in `src/lib/schema.ts`. |
| `docs/specs/<id>.md` | Model equations and constants, simplifications, how each challenge is detected, decisions taken. About 25–40 lines. |

## The kit

- The scene is always **360 px wide**; you choose the height (270 to 360 works best; the stage scales everything up). Keep text at 10 px or more, 11–13 px normally.
- `kit/pen.ts` line, path, circle, rect, wedge, text, arrow, ray, at (move/rotate), clip, clipCircle, fade. `kit/plot.ts` `bars`, `plot`. `kit/tools.ts` ruler, protractor, angleMark, stopwatch, thermometer, magnifier, meter. `kit/sprites.ts` person, tree, crate, auto, bus, sun, cloud, candle, barMagnet, compass, cell, bulb, pointer, ground, spring. `kit/palette.ts` `C`, `mix`, `heat`. `kit/format.ts` `fmt`, `clamp`, `lerp`, `rad`, `deg`, `rng`.
- Use `v.t('key')` for every word drawn. Symbols and SI units (m/s, N, Ω) may be in code.
- `v.numbers` is the "Show numbers" switch: off by default in Classes 6–8, on in 9–10. Values and formulas belong behind it, except where the chapter is about measuring (`always: true`).
- `views` are tabs. The chosen one is `p.view`; limit a control to a tab with `when`.
- Things on the canvas that move or can be tapped are `handles`. They get keyboard and screen-reader support for free. Every action on the canvas must be a handle or a control.
- A `button` control starts a paused scene, so its result shows. Add `still: true` if it only notes or clears something. A preset never earns a star.
- `change(s, p, key, mem)` returns true if the change needs no restart. Prefer live changes: the student should see the effect at once.
- `mem` survives restarts, for challenges that compare runs.
- Sorting, ordering, multiple-choice and number questions need no scene code: use `sort`, `order` or `ask` in the content file. If the same id is also in `scene.challenges`, the student must do it in the scene first and then answer.
- Random numbers come from `rng(seed)`; `Math.random` and `Date` are not used.

## Rules

1. Something must move or respond within a second of any control change. If nothing is evolving in time, use `v.clock` for flowing light or charges.
2. At least one preset makes the main misconception visibly fail, and an explainer button shows it.
3. Three to five main controls per view. Cut any control that does not serve the target intuition.
4. Colour is never the only signal: add a label, shape or hatch.
5. Labels never overlap each other or leave the canvas, at the default and at the ends of every slider.
6. Honest physics: real equations. Say in `simplified` what is left out.
7. Words: plain, short sentences for the class. Indian everyday things. No jargon in the big question (25 words at most). Explainer at most 150 words for Classes 6–7, 250 for 8–10, three to five paragraphs, each with a "Show me" button. NCERT symbols, units and sign conventions.
8. `ncert.activity` stays empty. Never write textbook page or activity numbers.
9. The right prediction is not always in the same place in the list. Wrong options sound like things students really say.

## Checking

```bash
npx tsc --noEmit
```
```bash
npx vitest run <id>
```
```bash
npx vitest run contract -t <id>
```
```bash
npm run shot -- <id>
```

`shot` writes a contact sheet of every view and preset to `.shots/<id>.png`. Look at it. `--set key=value,key=value --run 2` shows one state, `--page` the whole page.
