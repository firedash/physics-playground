# 8.2 Hot wires

## Model
- One loop solved by `src/engines/circuits/solver.ts`: cells (1.5 V, 0.4 Ω each), 1 m of copper cord 1 mm thick, the coil, and a fuse if switched on. The second view has two nichrome wires, 8 cm each, in the same loop.
- Heating (`src/engines/circuits/heating.ts`), per metre of wire: gain I²ρ/A; loss πd[h(T − 25) + εσ(T⁴ − T₀⁴)] with h = 10 + 0.015/d W/m² K; stored heat c × density × A. Each wire warms and cools over a few seconds, as real thin wires do.
- ρ (Ω m): nichrome 1.0 × 10⁻⁶, iron 1.0 × 10⁻⁷, copper 1.62 × 10⁻⁸, solder 2.0 × 10⁻⁷. Coil 4–10 cm long, 0.2–0.5 mm thick.
- Metal starts to glow at 525 °C. The starting coil settles near 720 °C, the cord near 25 °C.
- Fuse: 3 cm of tin–lead wire, 0.32 mm thick, melts at 200 °C (a steady current a little above 2 A).

## Simplifications (told to the student)
Runs on cells, not the mains; one temperature along each wire; resistance does not change with temperature; heating of the cells is not shown.

## Challenges
| id | Detected when |
| --- | --- |
| glow-safe | Fuse on and whole, and safe at this current for good; coil above 550 °C for 2 s |
| two-changes | Two different controls (cells, material, length, thickness) have each taken the coil at least 15 °C above where it would have settled before |

## Checks
Same current in cord and coil · thinner of two wires is hotter in either order and with any number of cells · copper: more current, no glow · no coil passes its melting point · fuse melts with the starting coil and can be replaced · steady temperature balances gain and loss · all challenges won through the controls; two cooling changes win nothing.

## Decisions
- **Second view, Thick and thin.** "A thicker wire heats more" can be true for a single coil: with one or two cells, a thicker coil also lets more current through and can end up slightly hotter. The clean test is two wires in one loop, so that is a view of its own, and the text says that changing the coil changes the current.
- **Fuse is off at the start** and is a switch, because the spec asks for it only if the chapter covers it. **Check with textbook.** To drop it, remove the `fuse` control, the `glow-safe` challenge and the fuse paragraph.
- **Four bar pairs** (current, resistance, heat per second, temperature) make "same current, different heat" visible without numbers.
