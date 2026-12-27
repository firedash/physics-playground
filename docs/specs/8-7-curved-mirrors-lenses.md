# 8.7 Curved mirrors and lenses

## Model
- **Candle view.** The bench shared with 10.1 (`src/engines/rays/bench.ts`), candle 13 cm tall. "How deeply curved" 1–10 sets f = 26 − 1.6 × depth cm (24.4 to 10 cm). No formulas; distances appear only with Show numbers.
- **Sunlight view.** Parallel rays, object at 10⁹ cm. Half-width of the patch on the paper = 21·|1 − s/v| + 0.35 cm; the 0.35 stands for the Sun not being a point.
- **Scooter view.** Plan view traced with real reflection. Sight lines run backwards from the eye to a mirror 18 px wide, plane or a slice of a ball of radius 250 to 40 px. A road user is seen if sight lines over at least 5% of the mirror pass through its circle; that share is also its width in the mirror picture. Right and left come from the geometry. A concave mirror shows an upside-down picture once the eye is beyond R/2.

## Simplifications (told to the student)
Thin elements with one meeting point; curves drawn stronger than they are. In the scooter view road users do not hide each other. In the sunlight view a small paper is used in front of a mirror and the one ray it blocks is left out.

## Challenges
| id | Detected when |
| --- | --- |
| dentist | Candle view, concave mirror, finite magnification above 1.2 |
| scooter | Convex mirror and all five road users seen |
| burn | Sunlight view, convex lens, patch half-width under 1 cm |

## Checks
Image flips exactly at f for the concave mirror and convex lens · convex mirror and concave lens always give an upright, smaller image with no sharp screen position · a deeper convex mirror never shows fewer road users · all challenges won with handles and controls, at every depth for the lens.

## Decisions
- **Three tabs.** The scooter and sunlight challenges need a situation of their own; the bench alone cannot show width of view or a focused beam.
- **Concave "all five" does not win the scooter challenge**: the picture is upside down.
- The word "focus" is replaced by "rays meet here" in labels.
