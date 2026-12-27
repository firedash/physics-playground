# 7.3 Pendulum timekeeper

## Model
- θ″ = −(g/L) sin θ, no damping, velocity Verlet (`engines/mechanics/pendulum.ts`), g = 9.8 m/s², fixed step 1/240 s.
- Shown period: T = 2π√(L/g). Bob mass (50 g or 500 g) never enters the equation.
- Swings are counted from the unwrapped phase atan2(−ω/ω₀, θ), so a timing may start at any point of a swing: one swing = back to the same place, moving the same way.
- Length 20–200 cm, release angle 5–20°.

## Simplifications (told to the student)
No air resistance, massless string, bob treated as a point. The real equation makes a 20° swing 0.77% longer than a tiny one; the page says so.

## Views
- One pendulum: stopwatch and counter. The watch stops itself after 10 swings and adds a bar to the list (last four different set-ups, kept across releases).
- Race: A and B released together, swing counters and an angle–time graph. Both can be dragged by their starting place. A keeps the bob chosen in the first view.

## Challenges
| id | Detected when |
| --- | --- |
| time-ten | A 10-swing timing finishes with L = 60 cm; then the student types T = 1.55 ± 0.05 s |
| in-step | Race, different bobs, at least 5 swings each, phase difference under 5% of a swing |
| two-seconds | One pendulum, abs(T − 2 s) ≤ 0.02 s (about 97.5–101 cm), 3 swings done without changing it |

## Checks
Period within 1% of the formula at 20, 60, 100, 200 cm for 5° and 20° · identical timing for both bobs · 50 → 200 cm doubles T · swapping the bob mid-swing leaves θ and ω untouched.

## Decisions
- **The watch stops by itself.** A child's 0.3 s reaction error would make "same" look "slightly different" and rebuild the misconception. Starting is still manual and dividing by 10 is left to the student.
- **Real sine equation, not the small-angle formula.** The visible drift between 5° and 20° is under 4% of a swing after 5 swings, which is why the keep-step limit is 5%.
