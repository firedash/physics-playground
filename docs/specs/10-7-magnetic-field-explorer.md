# 10.7 Magnetic field explorer

## Model (`src/engines/fields/field.ts`, SI units)
- Straight wire: B = μ₀I/2πr along dir × r. Card in a parallel view from 36° above.
- Loop: exact off-axis field with elliptic integrals (radius 3 cm). Solenoid: sum of 5–20 such loops (8 cm long, radius 2 cm).
- Bar magnet: a magnetised rod has the field of a current sheet round its side, so it is a tight solenoid (8 cm × 2.6 cm, about 0.1 T inside). B therefore runs S to N inside and every line closes.
- Iron rod: everything × 8. A rod about twice as long as wide has demagnetising factor N ≈ 0.13, so the gain is close to 1/N however good the iron.
- Field lines: midpoint rule from the middle plane to where the line meets that plane again; the other half is the mirror image. This keeps each line a single closed curve.
- Needles: θ″ = k sin(φ − θ) − cθ′. Within 12° of exactly backwards the twist is kept at its 12° size, because a real needle never balances there.

## Simplifications (told to the student)
Earth's field only lines up needles when no current flows; round coils; fixed effect of the iron rod.

## Challenges
| id | Detected when |
| --- | --- |
| four-points | Four guess arrows set while the current is off all match the settled needles after it is switched on |
| left-north | Solenoid current on, compass just outside the left end with its north end pointing away |
| most-uniform | "Check" pressed where the field changes by under 5% within 0.75 cm; then one question |

## Checks
Every compass within 3° of the field after 2 s, for current up and down, all coils and all presets · card directions near/right/far/left for both currents · N to S outside, S to N inside · lines turn through no more than one full circle · loop and solenoid centre values · uneven end, even middle.

## Decisions
- **Line trace appears as you drag.** The student drags one compass; the full line through it is drawn live and kept on release (last eight).
- **Magnet hides its inside at first**, so the prediction is not given away. The look-inside switch reveals it.
- **N and S labels on coils are an overlay, off by default**, so that the compass can prove which end is which.
- **No formulas beyond proportions**, matching the chapter: B ∝ I ÷ r and B ∝ n × I.
