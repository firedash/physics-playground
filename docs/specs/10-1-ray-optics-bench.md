# 10.1 Ray optics bench

## Model (`src/engines/rays/optics.ts`, `bench.ts`)
- NCERT (new Cartesian) signs: light travels right, distances measured from the pole or optical centre. u is always negative. f < 0 for a concave mirror and concave lens.
- Mirror 1/v + 1/u = 1/f, m = −v/u. Lens 1/v − 1/u = 1/f, m = v/u. Power P = 100/f(cm) dioptres, lenses only.
- Every drawn ray goes from the object's tip to the element and then towards (or away from) the image point. Ray 1 enters parallel, ray 2 goes through the centre or pole, ray 3 goes through F.
- Screen: a point spreads to radius a·|1 − s/v| with half-opening a = 9 cm; "sharp" means real and under 0.35 cm. Magnification of the patch is −s/|u|.
- A card stops the rays of one half; light on the screen drops to half. Place, size and sharpness are untouched.
- Object height 11 cm, f 10–25 cm, object 4–62 cm, both in 0.5 cm or 1 cm steps. Mystery lens f = 18 cm.

## Simplifications (told to the student)
Rays bend at one plane. The mirror is drawn as a gentle arc, so ray 1 crosses the axis within about 1 cm of F. A screen in front of a mirror is taken not to block the object.

## Challenges
| id | Detected when |
| --- | --- |
| double | Convex lens (known f) and m within 0.06 of −2 |
| find-f | Mystery lens and three saved readings at different u; then f = 18 ± 0.5 cm |
| dentist | Concave mirror, finite m > 1.2 (upright, enlarged) |
| half-lens | Half card on, screen on, sharp picture; then "complete but dimmer" |

## Checks
Drawn guide rays meet at the formula's image for all four elements, three focal lengths and four distances · ray 1 crosses the axis at F · no screen position is sharp for a virtual image · the card changes only the light · all challenges won through handles and buttons.

## Decisions
- **Mystery lens.** "Find f from three readings" is meaningless with an f slider in view, so a fifth element hides f, its marks and its power.
- **Half-lens challenge added**, because the spec names that misconception but gives it no goal.
- The f column of the table is worked out from each saved u and v, so students see the same f come out each time.
