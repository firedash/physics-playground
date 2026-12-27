# 6.2 Find north

## Model (`src/engines/fields/field.ts`)
- Needle: θ″ = k B sin(φ − θ) − c(ω − ω_water). The table turns the bowl, the bowl slowly drags the water, and the water gives the cork a small push. So the needle really does swing before it returns.
- Within 12° of exactly backwards the twist is kept at its 12° size: a real needle never balances there.
- Earth's field is 1 unit, up the screen. The second magnet is two poles, each as strong as the Earth at about 245 px. The needle turns along the total field at its middle.
- Boat: 24 m/s, turns at up to 0.55 rad/s. The scene is drawn with the front of the boat always up. The compass needle is the same model, in the boat's frame. Fog clears within about 80–125 m.

## Simplifications (told to the student)
Cork stays in the middle; magnetic and true north are taken as the same; no iron nearby.

## Challenges
| id | Detected when |
| --- | --- |
| quarter-turn | N chosen on the wall first, then the table turned 86° or more, second magnet away, table still and needle settled at north; then one question |
| to-the-island | Boat reaches the island (within 46 m) and the fog was never lifted |

## Checks
Settles to north from four starts, one of them exactly south · a quarter turn swings the needle 5–60° and it returns to within 2° · with the second magnet it lies along the total field within 3° in eight set-ups · the boat's N stays north through a turn · both challenges won through the controls.

## Decisions
- **The guess is a letter on the wall**, tapped before turning, so the prediction is made in the scene.
- **Card compass on the boat.** The card turns with the needle, as in real ships' compasses, so "north-west" can be read at the front mark.
- **A mountain stands close to the start** and the compass ignores it: the "nearest big object" idea fails in the first seconds.
