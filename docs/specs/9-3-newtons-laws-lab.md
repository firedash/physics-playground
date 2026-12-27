# 9.3 Newton’s laws lab

## Model
- **Puck.** a = −μg until it stops, exact step. μ 0 to 0.30, g = 9.8 m/s². Stops after u²/2μg.
- **Bus.** Brakes at 4 m/s², speeds up at 2.5 m/s². The loose ball rolls with no force on it; at a wall it takes the velocity of the bus (no bounce). Passengers are upright rods held by springy legs: θ″ = −a_bus/(1 m) − 16θ − 3.2θ′.
- **Cart.** a = F/m, no friction, 8 s run. Cart 1 kg plus blocks of 1 kg.
- **Skaters.** Constant push F for 0.5 s, then none: v = Ft/m each way.
- **Carts.** Collision at contact: e = 1 (bouncy) or 0 (sticky), `engines/mechanics/collision.ts`.

## Simplifications
No air resistance. The ball is treated as sliding without friction, so its rolling does not affect its speed. The skaters’ push is steady.

## Challenges
| id | Detected when |
| --- | --- |
| never-stops | One slide at 10 m/s with μ = 0 throughout passes 40 m |
| six-in-three | m = 2 kg, one steady pull from rest, v = 6.0 ± 0.1 m/s at 3 s (only 4 N fits) |
| two-skaters | 40 kg and 60 kg, both markers within 0.1 m/s when Push off is pressed |
| sticky-guess | Sticky collision, marker within 0.1 m/s of the final speed when Collide is pressed, final speed above 0.3 m/s |

## Checks
Stopping distances · constant speed at μ = 0 · ball and bus velocities while braking · v = Ft/m · equal and opposite momentum · momentum and kinetic energy in collisions.

## Decisions
- Skaters and carts wait for a button, so a guess comes before the result. Moving a marker after a run sets the scene back to the start.
- Friction and pull can be changed while things move: dropping the pull to zero shows that the graph goes level, not down.
- The first-law tab has a "puck or bus" choice instead of a fifth tab.
- One extra challenge (never-stops) covers the first law, which the spec left without one.
