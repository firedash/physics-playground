# 8.6 Particle zoom

## Model
- `engines/particles/discs`: round particles in a flat box, in reduced units (diameter, mass and bond energy all 1). Pair force 24(2/r¹³ − a/r⁷), the Lennard-Jones force with attraction a, cut at 2.5. Soft walls, velocity Verlet.
- A thermostat rescales velocities towards the chosen temperature over 0.8 time units and damps any drift of the whole sample.
- Step 0.0105, twice per 1/240 s scene step: 5 time units each second. About 5 ms of desktop computing per second of play, so a slow phone has plenty to spare.
- States: 90 particles, a = 1, gravity 0.05. Melting near temperature 0.33 and boiling above 0.5 come out of the forces; nothing is scripted.
- Squeeze: 20 particles with a = 0 (air) and 150 with a = 1 (water) at nearly equal temperature. The plunger is a sliding wall with mass and friction, moved by the outside push and by the particles hitting it.
- Spreading: 150 (water) or 70 (air) particles that only repel. The 30% nearest the middle are the ink.

## Simplifications (told to the student)
Two dimensions, one kind of round particle, few of them, slowed down. The model water gives by about 6% at the hardest push; real water gives by far less than 1%.

## Challenges
| id | Detected when |
| --- | --- |
| ink | Ink in water reaches 85% of an even spread (root-mean-square distance from the middle) in under 20 s |
| halve | Air volume at or below half its starting volume for 1 s; then a question about the water |
| same-size | One sample has been solid, liquid and gas; then a question about particle size |

State is read from the average number of close neighbours: above 4.65 solid, above 2.75 liquid, otherwise gas.

## Checks
Energy steady without the thermostat · thermostat within 6% · gas law within 5% · three states in order of temperature · nothing escapes with 200 particles at the top temperature · marked particle in a solid stays within one width · hot ink at least 1.7 times quicker than cool ink.

## Decisions
- Both syringes are on screen at once and share one slider, so the comparison needs no memory.
- The heat slider has no °C: the model is not water, and a number would claim too much.
- Default ink temperature takes over a minute, so the 20 s star needs warmer water.
