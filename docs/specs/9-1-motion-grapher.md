# 9.1 Motion grapher

## Model
- Autorickshaw: a point on a straight road. Exact constant-acceleration step, 1/240 s: x += vt + ½at², v += at (`engines/mechanics/kinematics.ts`).
- Pedal a: −3 to +3 m/s². Starting velocity u: 0 to 20 m/s. Top speed 20 m/s.
- Record: one sample every 0.05 s. The area tool adds up strips of this record; it does not read x.
- A run lasts 20 s (Drive) or 10 s (Match).
- Walker: out at +pace, back at −pace. Closed form.

## Simplifications
The brake stops the auto but never reverses it, so v and x never fall below zero in Drive and Match. The pedal acts at once. Reversing motion is left to the walker, where it cannot be mistaken for braking.

## Target graphs
| n | Graph shown | Motion |
| --- | --- | --- |
| 1 | position | u = 10, a = 0 |
| 2 | velocity | u = 0, a = 1.5 |
| 3 | position | u = 16, a = −2, stops at 8 s |
| 4 | velocity | 6 m/s for 5 s, then a = 2 |

Matched when the rms gap over the 10 s is at most 4 m (position) or 1 m/s (velocity).

## Challenges
| id | Detected when |
| --- | --- |
| match-four | All four targets matched; remembered across restarts |
| signal | Drive, u = 20, at rest within 1.5 m of 100 m |
| check-area | u = 4, a = 2 from the start, area tool on, time line at 6.0 ± 0.1 s; then the number 60 m |
| round-trip | Walk finished, out = back, 24 m in all |

## Checks
v and s against the formulas · area within 1 cm of displacement · stop at 100 m · speed cap · walker distance and displacement · looking back.

## Decisions
- Dragging the time line back holds the run; tapping "Go on" or moving the pedal returns to live.
- The position scale grows 100 → 200 → 400 m together with the road, so road and graph always share one scale.
