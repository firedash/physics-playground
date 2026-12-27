# 8.8 Moon phases and calendars

## Model
- Moon on a circle, one round of phases in 29.53 days; elongation E = 360° × day / 29.53, counter-clockwise seen from above the north pole. The Sun is to the right.
- Lit part of the disc = (1 − cos E)/2; the terminator is half an ellipse of width r·cos E.
- Terrace view: latitude 23° N, facing south, east on the left. Sun and Moon sit on the celestial equator. The Moon's hour angle is the Sun's minus E. The lit edge points along the great circle toward the Sun, so evening crescents are lit at the lower right (west) and dawn crescents at the lower left (east).
- Average rise, highest and set times: 6 am, noon and 6 pm, each plus E/15 hours.
- Calendars: solar year 365.24 days, lunar year 12 × 29.53 = 354.4 days. Shukla paksha: amavasya to purnima. Krishna paksha: purnima to amavasya.
- Festivals start from 21 March 2026 (Eid-ul-Fitr) and 8 November 2026 (Diwali) and move by 12 lunar months a year. Diwali gets an extra month when it would fall before 17 October.

## Simplifications (told to the student)
Not to scale; steady speed; average day of the year; festival dates can be a day or two off.

## Challenges
| id | Detected when |
| --- | --- |
| half-evening | Evening chosen, Moon within 9° of first quarter, no month running |
| after-purnima | Moon within 9° of full; then the question about seven days later |
| short-year | Calendar marker on day 353–355; then "how many days short" (11 ± 1) |

## Checks
Phase, side and tilt of the lit edge at 7 pm and 5 am · last-quarter Moon is down in the evening · Eid dates 2026–2031 within 2 days of the astronomical ones, Diwali within 2.5, extra months in 2029 and 2031.

## Decisions
- **Views from above the north pole with the Sun on the right**, so "right" is west both in the top view (for the evening watcher) and on the terrace.
- **Time of day is a choice of three** (7 pm, midnight, 5 am), when the sky is dark. The half-Moon challenge depends on it: day 22 is also half-lit but not up in the evening.
- **At purnima the top view shows the Moon crossing the shadow's direction.** A line of text says it usually passes above or below. The side view is in 7.7.
- **Calendar view adds festival drift**, because "11 days" matters only when it adds up.
