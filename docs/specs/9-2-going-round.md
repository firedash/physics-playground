# 9.2 Going round in circles

## Model
- Closed form, `engines/mechanics/circular.ts`. Position r(cos φ, sin φ), velocity v(−sin φ, cos φ), φ′ = v/r. Anticlockwise from above.
- Acceleration v²/r towards the centre. Lap time 2πr/v.
- After the cut: straight line at constant velocity.
- Stone: r 1 to 2 m, v 1 to 4 m/s. Runner: r 8 to 20 m, same speeds.
- The side panel moves the velocity arrows to one starting point; the purple arrow is the change over the last eighth of a turn.
- Force arrow length ∝ v²/r, with one scale for the stone and another for the runner.

## Simplifications
Seen from above, so falling after release is not visible. The string is level and massless. No air resistance.

## Challenges
| id | Detected when |
| --- | --- |
| which-path | Path B chosen before the cut, and the stone has flown 1 m |
| hit-target | The stone comes within 0.36 m of the target centre at (3.45, 3.1) m |
| two-seconds | Stone, r = 1 m, lap time 2.00 ± 0.03 s (v = 3.1 m/s) |

## Checks
Constant speed and radius, v at right angles to r · lap time · Δv/Δt = v²/r inwards · release along the tangent at four places · the target can be hit with every string length tried.

## Decisions
- Cutting happens at the scissors, not when the button is pressed, so aiming needs thought and not fast fingers.
- The scissors turn with keyboard arrows in small steps.
- v²/r is shown with the numbers; no challenge depends on it.
