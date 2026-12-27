# 6.3 Measure it right

## Model
- **Handspans**: one table of 126 cm. Spans of 14, 18 and 21 cm give 9, 7 and 6. The metre scale is laid twice: 100 cm + 26 cm.
- **Ruler bench**: 20 scene pixels to the centimetre. The ruler has 0.5 cm of wood before its zero mark; the broken one starts at 2.4 cm. Lengths: pencil 11.4, key 5.7, leaf 7.9, eraser 4.3, spoon 9.6 cm.
- **Eye**: eye, end of the object and the mark it covers lie on one straight line. Object height above the scale 20 px, eye 64 px above the object, so the mark shifts by −eye × 20/64. Left of the end reads high, right reads low.
- **River**: Catmull–Rom curve through 7 points, 16 px to the centimetre, length from a fine polyline (about 19 cm). The thread is the same kind of curve through two fixed ends and five movable pins, shown straightened at the same scale.

## Simplifications (told to the student)
The table fits whole handspans; the gap between object and scale is exaggerated.

## Challenges
| id | Detected when |
| --- | --- |
| three-hands | All three handspan results and one metre-scale result are finished; then the student picks "126 cm" |
| five | "Write it down" with a reading within 1 mm of the true length for all five things |
| broken | The same for the pencil while the broken ruler is in use |
| river | "Write it down" within 5 mm of the river's length, with no part of the thread more than 9 px from the river |

A wrong entry gets a reason: start mark, eye position, or counting the small marks. Runs started by a “Show me” button are not recorded.

## Checks
9/7/6 spans · edge start reads 10.9 for 11.4 cm · eye left reads high, right reads low · whole-centimetre marks snap to the start of the object · straight thread at least 2 cm too short · every challenge won through the handles.

## Decisions
- The student enters a reading with a slider, because the page has no number box inside a scene. The true length is never printed before a correct entry.
- The bench opens with the ruler's edge level with the pencil, the commonest mistake.
- One-millimetre tolerance, because a slider step on a phone is about 3 px.
- Lengths are always shown: this chapter is about measuring.
