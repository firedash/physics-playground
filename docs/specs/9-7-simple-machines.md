# 9.7 Simple machines

## Model (`engines/mechanics/machines.ts`)
Steady motion. Load W = mg, g = 9.8 m/s². Each machine has a distance ratio r (effort distance ÷ load distance) and an effort E.

| Machine | r | E without friction | With friction |
| --- | --- | --- | --- |
| Lever, 4 m beam, fulcrum a metres from the load | (4 − a)/a | W/r | ÷ 0.95 |
| Fixed pulley | 1 | W | ÷ 0.9 |
| Movable pulley, pulled straight up | 2 | W/2 | W/(1 + 0.9) |
| Block and tackle, n strands, pulled down | n | W/n | W/(0.9 + 0.9² + … + 0.9ⁿ) |
| Ramp, length L to a bed 1 m high | L | W/L | W(sin θ + 0.2 cos θ) |

Lift: pulleys 2 m; ramp 1 m; lever from "load on the ground" to "effort end on the ground" with the pivot 0.5 m up. Forces on the lever stay vertical, so r is exact at every tilt. Work in = E × effort distance, work out = W × rise, heat = the difference. The hand moves at 1 m/s (lever 0.6 m/s), so a smaller force visibly takes longer.

The person (50 kg) can give at most 490 N. If more is needed, nothing moves and the panel says so.

## Simplifications (told to the student)
Massless beam, ropes and pulleys; steady speed; the friction values above.

## Challenges
| id | Detected when |
| --- | --- |
| two-hundred | A finished lift of 60 kg on any machine with effort 200 ± 6 N (196 N at an advantage of 3) |
| half-ramp | A finished ramp lift, friction off, effort ÷ load = 0.50 ± 0.01 (L = 2 m) |
| work-same | Two finished lifts, friction off, with different ratios; then the student picks "work in was equal to work out" |

Runs started by a “Show me” button do not count.

## Checks
Work in = work out for eight set-ups; more goes in than comes out with friction · closed-form efforts for each machine · 55 kg on a fixed pulley does not move, 50 kg does.

## Decisions
- The 490 N limit makes the big question real: the scene opens with a 60 kg load this person cannot lift, and a fixed pulley does not help.
- The fulcrum can also pass the middle, which shows the trade the other way round.
