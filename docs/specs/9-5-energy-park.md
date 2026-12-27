# 9.5 Energy park

## Model
- Rider: a bead of mass m on a track y(x), 20 m wide, heights 0–8 m, through five points (monotone cubic, so hills and dips sit exactly at the points).
- a = −g sin θ − μ(N/m) sign(v), with N/m = |g cos θ + v²κ| and κ positive in a dip. Fixed step 1/240 s, semi-implicit Euler along the track.
- Friction off: speed is recomputed from the energy left over, so the total cannot drift. Friction on: heat grows by μN|v|Δt.
- Swing: θ″ = −(g/L) sin θ − cθ′, velocity Verlet. The "friction" slider is c.
- g: Earth 9.8, Moon 1.62, Jupiter 24.8 m/s². Teacher mode offers 10.

## Simplifications (told to the student)
No air resistance; the rider cannot leave the track; a lossless spring stands at any track end below the release line.

## Challenges
| id | Detected when |
| --- | --- |
| just-over | Rider crosses the crest of a hill at least 4 m high, friction off, release 4.0–4.3 m |
| ten-club | Speed on a pass through the lowest point is 10.0 ± 0.08 m/s |
| heavier | Two runs past the lowest point, same height, gravity, friction and track, masses 30 kg or more apart; then "no change" |
| missing-energy | Friction on, rider at rest, heat bar tapped |

## Checks
Total energy within 0.5% over 120 s on every track · bottom speed √(2gh) within 1% at 1, 3, 5, 8 m · mass 20→100 kg changes speed by under 0.5% and bars five times · far-side height within 2 cm · friction: energy accounted for within 1% and the rider stops · 1 m swing at 5° has T = 2.01 s within 1%.

## Decisions
- **10 m/s tolerance.** The reference spec allowed ± 0.2 m/s, but the default 5 m release gives 9.90 m/s and would win without any thought. Tightened to ± 0.08.
- **Bar scale.** "Fixed at the total energy at release" would hide the effect of mass. The scale is the release energy of a 100 kg rider, so 50 kg starts at half height and the bars visibly grow with mass.
