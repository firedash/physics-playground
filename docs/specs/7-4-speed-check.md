# 7.4 Speed check

## Model
- Road: v from the slider (0 to 25 m/s); the pedal changes it by 1 m/s every second, between 0 and 25 m/s. Distance adds the mean of old and new speed in each 1/240 s step, which is exact for a steady change.
- One dot at every whole second. The table shows the last six: time, total distance, distance in that second. Steps within 1 cm count as equal.
- Race: cycle with a head start (0 to 60 m), autorickshaw from 0, steady speeds 1 to 12 m/s, first to 125 m ends it.
- Four trails: 8, 12 and 4 m/s steady; C is 2 m/s growing by 2 m/s every second.
- School: 600 m at a steady 2 to 10 m/s, shown 10 times faster than real life, one dot every 10 s.
- Speedometer in km/h = v × 3.6.

## Simplifications
Level, straight road. Vehicles start at full speed at once. Vehicles are drawn larger than the road scale.

## Challenges
| id | Detected when |
| --- | --- |
| school | Arrives after 120 ± 0.6 s; only 5 m/s fits the slider |
| odd-trail | Trail C picked |
| convert | Speedometer on, steady 10 m/s for 4 s; then the number 10 |

## Checks
Equal gaps at steady speed · gaps grow by 1 m at 1 m/s² · slows to rest · the race draws level at 8 s · only C is non-uniform.

## Decisions
- Time and distance are always shown, since the chapter is about measuring them. The speed itself stays behind "Show numbers", so the student reads it from the table.
- Moving the speed slider sets the pedal to steady; choosing "Keep steady" rounds the speed to a whole number so slider and vehicle agree.
- The two-minute ride is speeded up 10 times: waiting two real minutes teaches nothing.
