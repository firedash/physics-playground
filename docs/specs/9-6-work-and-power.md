# 9.6 Work and power

## Model
- W = F s cos θ, P = W/t, g = 9.8 m/s² (`engines/mechanics/work.ts`).
- **Crate**: 20 kg, friction 15 N before it starts and 10 N while it slides (`friction.ts`), constant push F until a foam block at distance s stops it. W = F × distance moved so far. The meter's full scale is 1000 J.
- **Work or no work**: wall (8 s of pushing, no motion), porter (force mg up, motion sideways at 1.5 m/s, θ = 90°), bucket (force mg up, rising at 1.25 m/s). Distance 0 means standing still for 8 s.
- **Stairs**: both climbers have the same mass and height; W = mgh, P = mgh/t, steady climb.

## Simplifications (told to the student)
Steady speeds, light frictionless rope and pulley. The tiredness bar is a picture: it grows as force × time and is full at 1800 N s. It has no unit on screen.

## Challenges
| id | Detected when |
| --- | --- |
| two-hundred | Two finished pushes with F × s = 200 J and different F and s |
| ninety-eight | One climb of 20 kg, 5 m, 10 s has finished; then the student types 98 ± 1 W |
| work-or-not | Sorting task, all six right |

Runs started by a “Show me” button are not recorded.

## Checks
Work of the push = kinetic energy + friction heat within 1% · push at the friction limit does 0 J · wall and porter do 0 J · bucket mgh · half the time gives twice the power.

## Decisions
- The graph of push against distance shows work as an area, and earlier pushes stay as outlines, so two ways to 200 J can be compared by eye.
- Stairs go up to 6 m and climbs take at least 4 s, to keep powers within what people can really do.
- For the exact set-up of the 98 W challenge the power is shown as "?", so that it has to be worked out.
- A third challenge (sorting) was added because the two in the product spec do not touch "tired means work".
