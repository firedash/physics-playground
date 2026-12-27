# 6.4 Who is moving?

## Model
- Street of 520 px (15 px per metre) that repeats. Bus: x += speed × t, 0 to 8 m/s.
- Roadside observer: screen position = street position. Passenger: screen position = street position − bus position. Nothing else changes.
- Fan and merry-go-round: steady turning, drawn as squashed circles (seen from the side). Swing: 3.5 m, small-swing period 2π√(L/g), sinusoidal angle of 34° at most.
- Mango: hangs 1 s, falls y = ½gt² with g = 9.8 m/s², lies on the ground until 4 s are up.
- A tapped thing leaves its path in the observer’s own frame, one point every 1/24 s. The tag says "moving" or "at rest" for that observer.

## Simplifications
Smooth, level, straight road. No air resistance on the mango. The swing uses the small-swing formula.

## Challenges
| id | Detected when |
| --- | --- |
| two-things | Bus moving; exactly two things tapped, both from driver, bag, bus |
| moving-tree | Bus moving, seen from the bus seat, tree tapped and followed for more than 1.2 s; not counted while a "Show me" set it up |
| sort-six | All six cards in the right box |

## Checks
Tree and passenger swap roles between observers · both agree when the bus stands · free fall · sorting by drag and by arrow keys.

## Decisions
- The passenger does not count as one of the two things: being at rest for yourself is not a find.
- Sorting is a separate tab so that the street stays uncluttered; the six motions are the street ones plus a sitar string.
- Swing and fan are tagged "moving" for both observers all the time, also at the instant a swing turns round.
