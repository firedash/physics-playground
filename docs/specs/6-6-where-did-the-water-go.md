# 6.6 Where did the water go?

## Model (`engines/fluids-heat/water`)
- Evaporation: heat carried off = (89 + 78.2 v)(P(surface) − humidity × P(air)) W/m², with P the Magnus vapour pressure in kPa. Negative means vapour settling as dew.
- Wet cloth settles where heat from sun and air equals heat carried off, found by bisection.
- Shirt: 200 g of water, 1.2 m² spread (both sides) or 0.35 m² folded, air at 30 °C. The last fifth of the water leaves more slowly. 1 s = 4 min.
- Ice to vapour: 300 g from −10 °C, up to 1.8 kW, every joule and gram counted. 1 s = 20 s.
- Tumbler: 0.025 m² of steel at the temperature of the drink, room 30 °C. 1 s = 1 min.
- Pots: 8 kg of water, 0.24 m² of wall, 85% of the matka's skin wet. 1 s = 10 min.
- Magnifier: bits leave and return in the ratio of the two vapour pressures.

## Simplifications (told to the student)
Speeded-up time, bits far too large and few, one temperature for each object, a drink that stays cold.

## Challenges
| id | Detected when |
| --- | --- |
| monsoon | Shirt dry in under 30 min with humidity 80% or more |
| drops | 1.5 g of dew on the tumbler; then where it came from |
| matka | Matka water 5 °C below the steel pot |

## Checks
Vapour pressure and wet-bulb temperature against tables · each of sun, wind, dry air and spreading dries sooner · temperature stays at 0 and 100 °C while the state changes · mass kept · dew only below the dew point · all challenges.

## Decisions
- Moving a shirt slider hangs up a fresh wet shirt. Otherwise drying times would mix two settings and could not be compared.
- The drink is orange so the clear drops cannot be mistaken for a leak, and the balance shows mass arriving.
- The monsoon challenge needs strong sun and wind together; no single slider is enough.
