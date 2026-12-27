# 7.7 Day, night and seasons

## Model
- Sun's ecliptic longitude λ and distance from the usual low-precision formulas for 2026 (good to 0.01°). Equinoxes 20 March and 23 September, solstices 21 June and 21/22 December, nearest 3–4 January (147.1 million km), farthest early July (152.1).
- Sun overhead at latitude δ: sin δ = sin(tilt) · sin λ. Day length = 2·acos(−tan φ tan δ)/15 hours. Midday Sun height = 90° − |φ − δ|. Sunlight on flat ground = sin(height).
- Globe: orthographic view with the Sun on the right. Axis = (sin ε sin λ, cos ε, −sin ε cos λ) in (sunward, up, toward viewer). City pin at its real latitude and longitude. The night half is exactly the half turned away.
- Sky bowl: the Sun's real daily path at the city, seen from the south with east on the right.
- Eclipse: Moon at angle E from the Sun and height h above the Earth–Sun line. Radii: Sun 0.267°, Moon 0.275°, Earth's shadow at the Moon 0.683°, shift across Earth 0.95°.

## Simplifications (told to the student)
Not to scale; Moon's height stretched; flat horizon and centre of the Sun (no refraction, about 8 minutes' difference in India); time by the Sun; land, sea, wind and cloud left out.

## Challenges
| id | Detected when |
| --- | --- |
| no-tilt | Tilt 0 and dates at least 150 days apart seen; then a question |
| longest-day | Delhi, tilt 10° or more, date in June; then "how long is daylight" |
| line-up | Total solar eclipse reached, then a total lunar one |

## Checks
Day length and noon height at known dates · same distance but opposite seasons in Delhi and Sydney · zero tilt gives 12 h everywhere · the pin is in the lit half exactly when the Sun is above the city's horizon.

## Decisions
- **Third bar shows distance.** It hardly moves while the others do; that is the answer to the big question.
- **Sydney is a city choice**: same day, same distance, opposite season.
- **Close-up keeps the Sun on the right**, so the axis seems to swing over the year; the small orbit picture beside it shows the axis keeping one direction.
- **Moon angle moves in 10° steps.** At this drawing size 10° is where the Moon's shadow visibly misses Earth, so what the picture shows and what the model says agree.
- **Default date is 4 January**, the day in the big question.
