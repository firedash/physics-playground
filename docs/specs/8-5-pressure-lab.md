# 8.5 Pressure lab

## Model
- Brick, 20 × 10 × 5 cm: P = F/A with A = 200, 100 or 50 cm². The clay sinks 1 cm per 1800 Pa. The force slider is the whole push, brick included (20–80 N).
- Bottle: v = √(2gh), h the depth of the hole below the surface; reach 2√(h × fall). Holes at 5, 15 and 25 cm, table 40 cm, water at most 30 cm. With the tap off, each hole empties the bottle at its own jet speed.
- Field and lake: `engines/fluids-heat/convection`, slow buoyant flow (vorticity, stream function and temperature) on a 60 × 24 grid, 60 steps a second. Ground pressure comes from the weight of a 1 km column at the temperatures the flow has: Δp = ρgHΔT/T.
- Cyclone: Holland's model, fall = drop × (1 − e^−(R/r)^1.9), wind from the pressure gradient, strongest at R = 70 km. Anticlockwise with air spiralling in, as near India.
- Roof: lift = ½ρv²A, A = 12 m². Held by its weight (120 kg), nails (1.5 kN), sandbags (50 kg each) and storm hooks (15 kN). Bare roof goes at about 69 km/h.

## Simplifications (told to the student)
Clay sinks in proportion to pressure; water leaves without friction; only pressure differences are drawn on the roof; edge effects left out.

## Challenges
| id | Detected when |
| --- | --- |
| same-dent | Two settled tries with equal pressure, one with exactly half the force of the other |
| jet-cup | Lowest jet lands inside the bowl for 1 s with the tap on |
| hold-roof | Bare roof has been lost at 100 km/h or more, then holds for 3 s with sandbags or hooks, not both |

## Checks
P = F/A · Torricelli · lowest jet farthest on this table, middle jet farthest on the ground · calm eye, strongest wind at the eye wall · lift grows as v² · wind blows towards the warm side and grows with the difference · no flow without a difference.

## Decisions
- Two trays side by side: the last try stays on the left, so dents can be compared by eye.
- The wind view uses a choice between "Field and lake" and "Cyclone" rather than a fifth tab.
- Opening windows is not offered as a way to save the roof. It is common advice, but safety agencies do not recommend it.
