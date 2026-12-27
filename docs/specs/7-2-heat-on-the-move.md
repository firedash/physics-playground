# 7.2 Heat on the move

## Model
- Rods (`engines/fluids-heat/rod`): ρc ∂T/∂t = k ∂²T/∂x² − (4h/d)(T − air), 20 cm long, 1 cm thick, h = 10 W/(m² K), implicit step on 81 points. k = 400, 237, 80, 1 and 0.15 W/(m K) for copper, aluminium, iron, glass and wood. Room 25 °C. A pin drops when the rod reaches 55 °C at 2.5, 7.5, 12.5 or 17.5 cm. 15 times real speed.
- Touch: contact temperature (e₁T₁ + e₂T₂)/(e₁ + e₂) with e = √(kρc), skin at 34 °C and e = 1250. The words cold, cool, neither, warm and hot follow from it.
- Beaker and coast (`engines/fluids-heat/convection`): the flow equations for slow warm and cool fluid, solved live. The colour and smoke specks are carried by the flow.
- Coast: sea fixed at 28 °C, land moves between 22 °C at night and 36 °C by day. The breeze turns by itself.
- Cloths: heat soaked up (92% black, 28% white, up to 1000 W/m²) against loss of 22 W/(m² K) in air or 13 with no air. 60 times real speed.

## Simplifications (told to the student)
Speeded-up time, flat slices of water and air, steady sea temperature.

## Challenges
| id | Detected when |
| --- | --- |
| pins | Copper, aluminium, iron, glass tapped in order (content only: it is a prediction, checked by watching) |
| land-to-sea | Night, and the modelled wind at the shore blows out to sea; then which cooled faster |
| cooler-cloth | Black cloth over 12 °C hotter than white; then which kept cooler |

## Checks
Rods match the exact steady curve within 0.6 °C and the exact early spread · order of pins · copper feels coldest at equal temperature · rise above the flame in either corner · breeze direction by day and night · black and white cloth temperatures.

## Decisions
- The umbrella is up at the start, so the two thermometers begin equal and the student makes the difference.
- "Take the air away" was added to show heat crossing empty space.
- Glass drops its first pin only after about 45 s and wood never does. Both are true of real rods this size.
