# 8.4 Weight, mass and floating

## Model
- `engines/fluids-heat/float`: a body moves up and down under its weight and the weight of liquid pushed aside. Half the displaced liquid moves with it; linear and square drag settle it in a few seconds. The surface rises by displaced volume ÷ tank floor area.
- Densities (g/cm³): water 1.00, very salty water 1.15, oil 0.90; wood 0.60, ice 0.92, egg 1.08, brick 1.90, steel 7.80, clay 1.60. Egg 58 cm³, treated as a ball for its share under water.
- Clay boat: always 100 cm³ (160 g) of clay, pressed into an open square box. The slider widens the box from a 4.6 cm cube to 12 cm; the wall thickness follows from the fixed volume. Marbles are 20 g glass, 2.5 cm across. When the surface reaches the rim the boat floods and pushes aside only its own clay and marbles.
- Spring balance: reading settles to W = mg on a damped spring. g = 9.8, 1.62, 3.71, 24.8 N/kg.
- Beam: rests at tan θ = 0.35 (m₁ − m₂) up to 15°. The beam's own low centre of gravity supplies the balance, so gravity cancels.

## Simplifications (told to the student)
Upright, vertical motion only; no soaking or melting; no ground on Jupiter.

## Challenges
| id | Detected when |
| --- | --- |
| five-marbles | At least 5 marbles aboard, not flooded for 2 s |
| egg | Egg has rested on the bottom of plain water, then floats after the liquid is changed |
| sixth | Spring balance steady on the Moon; then a question about the beam balance |

## Checks
Submerged share = density ratio within 1% · denser bodies reach the bottom · surface rise equals volume pushed aside · clay volume constant for every shape · W = mg on all four worlds with the beam level.

## Decisions
- Arrows are drawn relative to the weight (weight arrow always the same length), so "push matches weight" can be seen for a 5 N block and a 200 N block. Newtons are always in the readouts.
- Floating views come first because the big question and the prediction are about floating.
