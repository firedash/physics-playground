# 10.4 Prism, rainbow and blue sky

## Model
- **White light:** 27 wavelengths, 405–665 nm, coloured so that all of them add up to white. They are drawn with light that adds, so overlap makes white by itself.
- **Prism:** every colour is traced through one or two equilateral prisms with Snell's law and a crown-glass index n(λ).
- **Recombined:** the second prism is upside down and the outermost colours land less than 0.95 beam widths apart.
- **Raindrop:** refract, reflect, refract through a circle with the index of water. Closed form for the brightest angle: sin²i = (4 − n²)/3, angle = 4r − 2i.
- **Sky:** scattering strength Q = 2q/(2 + q), with q ∝ (d/λ)⁴. Tiny particles give 1/λ⁴, large droplets give the same for all colours. Particle size 0.01 to 10 µm.
- **Star:** five flat layers of air, n sin θ constant. Flicker is a sum of sines per point; a planet averages 40 points.

## Simplifications (told to the student)
Colour spread is 8 times real in glass and 4 times in water, with a "Real spread" switch. Readouts of the rainbow angles always use the real index. Light scatters once. The air's index reaches 1.3 instead of 1.0003.

## Challenges
| id | Detected when |
| --- | --- |
| white | No filter, and the traced colours overlap again on the screen |
| red-only | Red filter and a second prism, red reaches the screen; then a question |
| white-sky | The sky was blue in this run and red is now scattered at least 95% as well as blue |

## Checks
Colours sum to white · violet bends most, exaggerated or not · only the inverted prism recombines · one colour stays one colour · 42° and 40.5° · λ⁻⁴ and flat limits · sky independent of the land below · star lifted, planet steadier.

## Decisions
- **Syllabus:** nothing about the colour of the Sun at sunrise or sunset.
- The second prism can also be turned to bend the light further, which keeps the colours apart, so "a second prism always undoes the first" can fail.
- Q is a smooth join between the two known limits, not Mie theory; its ripples would distract.
