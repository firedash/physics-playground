# 8.3 Force playground

## Model
- **Crate**, 20 kg, g = 9.8 m/s². At rest friction equals the push up to a limit; sliding friction is one fixed value against the motion (`engines/mechanics/friction.ts`). a = (push + friction)/m, step 1/240 s; friction can stop the crate but never reverse it.

| Floor | Limit before sliding | Sliding friction |
| --- | --- | --- |
| ice | 10 N | 5 N |
| tile | 80 N | 60 N |
| mud | 120 N | 100 N |
| sand | 150 N | 120 N |

- The person runs at 6 m/s at most. Faster than that, the push drops to zero until 1 s after the crate stops, or until the push slider moves.
- **Tug of war**: net = N₂F₂ − N₁F₁, total mass 40 kg a person, a = net/total mass. First to move the ribbon 1 m wins.
- **No touching**: magnet on pin ∝ 1/d⁴, equal to the pin's friction limit at 4 cm. Rubbed balloon on paper ∝ 1/r⁵ from its centre (charge on a neutral bit). Mango: free fall at 9.8 m/s², 46 px to the metre.

## Simplifications (told to the student)
No air. One friction value per floor. Team pull means feet on ground, passed on by the rope.

## Challenges
| id | Detected when |
| --- | --- |
| steady | Pushed, moving faster than 0.3 m/s, net force 0, for 3 s in a row |
| fifty-newtons | Someone wins the tug with teams that differ by exactly 50 N |
| contact-or-not | Sorting task, all six right |

A “Show me” button marks its run as a demo, which earns no star until the student changes something.

## Checks
Static friction matches the push on every floor · stopping distance = mv²/2f · speed never above 6.1 m/s · tug a = net/total mass · pin jumps between 4.05 and 3.9 cm · unrubbed balloon lifts nothing.

## Decisions
- The scene opens with a hard push and no motion, so "no motion means no forces" fails before any control is touched.
- Friction values are multiples of the 5 N slider step, so exact balance can be reached by hand.
- Arrows for forces under 17 N are drawn 6 px long, or friction on ice could not be seen.
