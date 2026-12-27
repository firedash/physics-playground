# 10.6 Series, parallel and the electricity bill

## Model
- Circuits are solved by `src/engines/circuits/solver.ts`. Bulbs: steady 220 V supply, resistance from the rating, R = V²/P (40 W 1210 Ω, 60 W 807 Ω, 100 W 484 Ω). Resistors: 6 V battery, 2–12 Ω.
- Wiring: series, parallel, or mixed (number 1 in series with 2 and 3 in parallel). Two or three parts; mixed always has three.
- Brightness = (P/100 W)^0.6, so more power is always brighter. Halo on resistors follows power.
- Heat meter: H = I²Rt from the moment the circuit was last changed.
- Charges in each stretch of wire move in proportion to that stretch's current: 130 px/s per ampere on the mains, 22 on the battery.
- Bill: AC 1500 W, geyser 2000 W, 3 fans of 75 W, 5 bulbs of 60 W (or LED 9 W), fridge 50 W on average for 24 h. Units = V × I from the solver × hours × 30 ÷ 1000, at ₹7 a unit. The starting bill is ₹3507.

## Simplifications (told to the student)
Steady 220 V instead of alternating voltage; fixed filament resistance; flat ₹7 tariff; AC and geyser at full power for all their hours.

## Challenges
| id | Detected when |
| --- | --- |
| two-stay | Three bulbs, exactly one fused, the other two above 5 W |
| two-ohm | Two resistors, 3 Ω and 6 Ω, total resistance 2.00 Ω |
| sixty-hundred | One 60 W and one 100 W bulb, both in place, in series; then "the 60 W bulb, more resistance" |
| cut-bill | Bill at most 80% of the starting bill with the AC on for 4 hours or more |

## Checks
Series: one current, voltages add to 220 V, equal bulbs equally bright · parallel: 220 V and rated power in each branch · a fused bulb in each wiring · mixed formula · 23.4 W and 14.1 W for 60 W and 100 W in series · H = I²Rt · bill by hand · all challenges won through the controls and by tapping bulbs.

## Decisions
- **Fourth challenge added (two-stay):** it is the big question itself, and the spec's three did not cover it.
- **AC at least 4 hours** in the bill challenge. Without it, switching the AC off wins at once. With it, 4 hours alone saves 18%, so the student must find a second saving.
- **A fused bulb in series shows 220 V across it** in the voltage chart. That is correct: the whole supply appears across the break.
- **LED swap** counts as a change of wattage only; the LED is treated as a 9 W load.
