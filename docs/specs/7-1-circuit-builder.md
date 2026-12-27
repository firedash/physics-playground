# 7.1 Circuit builder

## Model
- Bench: 3 × 3 posts with 12 places between neighbours. The parameter `bench` holds one letter per place (see `model.ts`), so a layout is a single value that presets and views can set.
- Currents come from `src/engines/circuits/solver.ts` (nodal analysis). Cell 1.5 V, 0.5 Ω inside; bulb 10 Ω; wire, closed switch 0.01 Ω; key and spoon 0.02 Ω; pencil lead 5 Ω; eraser, comb, bangle and an empty gap are open.
- LED: no current unless the voltage in its forward direction passes 1.8 V, then I = (V − 1.8)/100 Ω. One 1.5 V cell cannot light it; two can.
- Bulb glow follows √power, full at three cells. Dots move at 95√I pixels per second.
- Short circuit: more than 0.9 A in any cell.

## Simplifications (told to the student)
Dot speed is not proportional to current; bulb resistance does not change with temperature; the LED has a protecting resistor. The dots follow conventional current, plus to minus.

## Challenges
| id | Detected when |
| --- | --- |
| repair | In the repair view, each of the four torches has carried more than 0.2 A through a bulb (two cells helping each other), with no short circuit, after the student changed something |
| light-led | An LED glows after the student changed something |
| sort-six | Each object has sat in the gap for half a second in a loop that a key would complete; then all six are sorted |

## Checks
One wire gives nothing and the last wire lights the bulb · counters agree · two and three cells push harder, opposing cells cancel · LED direction and turn-on voltage · conductors and insulators · no torch works as given · all challenges won through taps.

## Decisions
- **The bench opens with one wire already joining cell and bulb,** the exact picture in the prediction, so the first thing the student sees is the misconception failing.
- **Pick a part, then tap a place.** Quicker than choosing a place first when laying several wires, and it works the same by touch and keyboard. Tapping a cell, LED or switch turns or toggles it; tapping the gap changes the object.
- **"Both wires on one terminal"** is a short circuit past a bulb with one free end, not just a dead bulb. It is shown as one: the cells glow red.
- **Dot counters** sit a whole number of dot spacings apart, so they tick together. Both are read from the solver's current through the bulb.
