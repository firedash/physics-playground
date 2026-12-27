# 9.8 Sound lab

## Model
- `engines/particles/line`: 91 particles 2 cm apart joined by springs, u″ = (c/dx)²(uᵢ₊₁ − 2uᵢ + uᵢ₋₁), driven by the speaker cone. Substeps keep c·dt/dx ≤ 0.5. Mur's boundary at the ear lets the sound leave without an echo.
- The 200 drawn particles are at home plus the line's displacement. The graph is −∂u/∂x, scaled so that the loudest tone reaches the top in every medium.
- Speeds: air 344 (22 °C), water 1498, steel 5960, sea water 1500 m/s.
- The cone's swing falls as 1/f, so changing the frequency does not change the pressure amplitude, that is, the loudness bar.
- Bell jar: the pressure sent out is proportional to the density of the air left (at steady temperature the speed of sound does not change).
- Echo: t = 2d/v. A clap is heard for 0.1 s.

## Simplifications (told to the student)
Displacement magnified millions of times; time slowed 500× (wave) or 10× (cliff), real time at sea; no random motion; no weakening with distance.

## Sound
Off by default. The audio device is created only when the switch is on and the scene is playing. Gain is capped at 0.08. Pausing, hiding or switching off sets the gain to zero and suspends the device. The clap and echo play at their real spacing. Visual equivalents: moving particles, pressure graph, loudness bars, time line, and the two traces to match by counting waves.

## Challenges
| id | Detected when |
| --- | --- |
| nearest-echo | Echo has returned, delay at least 0.1 s, distance under 17.8 m |
| sonar | A ping has come back from the sea bed; then 4 s at 1500 m/s must be answered as 3000 m |
| match | "Check my match" with the tones within 2% |

## Checks
Arrival times within 2% in the engine and 6% in the scene for all three media · wavelength = v/f within 2% · reflection from the far end small · marked particle does not drift · gain never above the cap, no device before the switch, silent when paused.

## Decisions
- Arrival times stay on screen when the medium changes, so the race can be read from three bars.
- Mystery tones can be matched by eye as well as by ear, for students without sound or hearing.
