# 6.5 Thermometer lab

## Model
- Bowls: 10 °C, a lukewarm one from 15 to 35 °C, and 40 °C. They stay at those temperatures.
- Skin: each hand has a temperature it is used to, starting at 33 °C. It moves towards the water with a time constant of 5 s, and back towards 33 °C in air with 15 s.
- Feeling: d = (water − used to) + 0.25 (water − 33). Below −13 cold, below −3 cool, up to 3 neither, up to 13 warm, above that very warm. The second term is why ice water never feels mild for long.
- Thermometer: moves towards the water with a time constant of 1.6 s, and towards the room at 28 °C with 4 s when lifted.
- Hidden cups: 63, 18, 41, 87 and 6 °C.
- Scales: °F = 1.8 °C + 32, K = °C + 273.15.

## Simplifications (told to the student)
Hands and thermometer respond faster than real ones; nothing warms up or cools down.

## Challenges
| id | Detected when |
| --- | --- |
| disagree | Both hands in one bowl, one feels warm or very warm and the other cool or cold; then what hands notice |
| five | All five cups checked within 1 °C |
| body | Water at 37 °C with Fahrenheit under the lens; then the reading, 98.6 ± 0.6 °F |

## Checks
Fixed points of the scales · hands agree when they start alike, disagree after different bowls, and agree again after 30 s · thermometer settles when dipped and drifts when lifted · all challenges through the handles and buttons.

## Decisions
- The number on the thermometer is never printed in the reading view: the student reads it under the lens. A dashed blue line shows "My reading" on the same scale.
- The warm bowl is 40 °C and the slider stops at 35 °C, so nothing here suggests putting a hand in hot water.
- The spec's two challenges are kept and a third asks for the two-hands result itself.
- Arrow keys move a hand a whole bowl at a time.
