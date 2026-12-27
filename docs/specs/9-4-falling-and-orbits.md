# 9.4 Falling and orbits (optional)

## Model
- Drop: dv/dt = g(1 − v²/v_t²), solved exactly in each 1/240 s step; no air means v_t = ∞. Earth 9.8, Moon 1.62 m/s² (no air there).
- Steady speeds: stones from drag on a rock sphere (density 2700, C = 0.47, air 1.2 kg/m³): 1 kg 75 m/s, 10 kg 110 m/s. Coin (6 g) 14 m/s, feather (taken as 1 g) 1.5 m/s.
- Cannon: point mass, a = −GM r/r³ with GM = 398,600 km³/s², Earth radius 6371 km, velocity Verlet. Launch level from 16 km up, where the circular speed is 7.90 km/s and escape speed 11.17 km/s.
- Pull: F = G m₁m₂/r², G = 6.67 × 10⁻¹¹. Steel balls of 1000–3000 kg, drawn to the same scale as the distance. Arrow length and graph are proportional to F.

## Simplifications (told to the student)
Square-law drag, no flutter; imaginary mountain drawn taller than it is; no air at the cannon; Earth not spinning; balls held still.

## Challenges
| id | Detected when |
| --- | --- |
| together | Coin and feather land within 0.03 s of each other |
| orbit | A full turn round the Earth with a launch speed of 7.9 km/s |
| quarter | Distance is exactly twice the marked one with the same masses; then the question |

## Checks
Fall times √(2h/g) on both worlds · stones within 0.01 s from 10 m in air · ten orbits keep their radius within 0.001% · range grows with every 0.1 km/s up to 7.8 and 7.9 never lands · inverse square.

## Decisions
- **16 km mountain.** From this height 7.8 km/s still hits the ground and 7.9 goes round, so the slider's 0.1 steps give the textbook 7.9 km/s.
- **The camera moves with the speed.** Slow shots are seen from close by, where the ground looks flat; faster ones pull back until the whole Earth shows. Height above the first 16 km is true to scale; the first 16 km are stretched.
- **Short shots are slowed down** to last about 2.5 s; the clock on the canvas shows real minutes.
- **Earlier shots stay on screen**, as in Newton's drawing.
- **10 kg against 1 kg stones by default**, because that is the big question; coin and feather is the second pair.
- **Marked as optional** until the teacher confirms that Chapter 6 covers gravity.
