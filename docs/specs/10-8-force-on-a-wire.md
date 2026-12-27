# 10.8 Force on a wire and home wiring

## Model
**Push.** F = I L × B with B = 0.1 T, L = 5 cm, I = 0–5 A, so up to 25 mN on an 8 g rod hung from 10 cm wires. The rod is a damped pendulum about the line where weight and push balance: tan θ = F/mg, 18° at 5 A. Axes: x right, y up, z towards the reader. North below gives B up; current away from the reader then gives a push to the right.

**Left hand.** A modelled hand (`src/engines/fields/hands.ts`) whose thumb is computed as current × field and whose palm faces the middle finger, which is only true of a left hand. It turns with the set-up.

**House** (self-contained in the scene). Two parallel circuits at 220 V, each through its own fuse: lighting 5 A (lamp 40 W, fan 75 W, TV 150 W) and power 15 A (geyser 2 kW, iron 1 kW, heater 1 kW). I = P/V for each appliance. Faults on the power circuit: live to neutral 0.5 Ω, live to earthed iron body 1 Ω. Fuse warming: dh/dt = ((I/rating)² − h)/2.5 s; it melts at h = 1.2, that is above about 1.1 × its rating.

## Simplifications (told to the student)
Even field between the poles; wall wires have no resistance; current drawn one way though mains alternates; fuse melts in seconds.

## Challenges
| id | Detected when |
| --- | --- |
| four-set-ups | A guess tapped with the current off matches the swing after switching on, once for each of the four set-ups. Kept through Reset |
| geyser-iron | Geyser and iron run alone together for 2 s, then the fuse melts by overload with the heater added; then "what was the total?" = 18.2 A |

## Checks
Direction for all four set-ups and at right angles to rod and field · F = BIL · rest angle · each appliance's current unchanged by the others · 13.6 A held for a minute, 18.2 A melts the fuse in 1–7 s, faults within 0.1 s · a new fuse melts again while the fault remains.

## Decisions
- **The drawn hand is hidden while the current is off**, so the student must use their own hand to predict.
- **Four guesses, not two**: up (along the field) and along the rod are the misconceptions.
- **NCERT wire colours**: red live, black neutral, green earth, each also labelled.
- **Live to an earthed body added** as a third fault. Without it the earth wire would be drawn but never do anything.
- **F = BIL is not shown**, because the chapter does not use it.
