---
id: 9-4-falling-and-orbits
version: 1
class: 9
strand: sky-and-earth
level: 3
optional: true
ncert:
  textbook: "Exploration"
  chapter: 6
  chapterTitle: "How Forces Affect Motion"
  activity: ""
title: Falling and orbits
bigQuestion: "Does a heavy stone fall faster than a light one?"
targetIntuition: "Without air, everything falls together. Gravity acts between any two masses and weakens with distance. An orbit is a fall that keeps missing the ground."
simplified: "Air slows things in proportion to the square of their speed; the feather falls flat and does not flutter. The cannon stands on an imaginary mountain 16 km high, drawn taller than it is, and air is left out there. The Earth does not spin. The two steel balls are held still, so you see the pull but they do not move."
phet: { title: "Gravity and Orbits", slug: gravity-and-orbits }
misconceptions:
  heavier-faster: "“Heavier things fall faster.” Drop the 10 kg and 1 kg stones: they land together to within a hundredth of a second or so. Then drop the coin and feather with the air switched off."
  lighter-faster: "“The light one is quicker because it is easier to move.” The light stone is easier to move, but gravity also pulls it less. The two effects cancel exactly."
  no-gravity-in-orbit: "“There is no gravity in orbit.” Launch at 7.9 km/s and look at the red arrow and the gravity reading: the pull is almost as strong as on the ground. It is what bends the path into a circle."
predict:
  question: "You let go of a 10 kg stone and a 1 kg stone together from a 10 m high roof. Which lands first?"
  options:
    - { text: "The 10 kg stone, well ahead", tag: heavier-faster }
    - { text: "Both land at almost the same moment", tag: correct }
    - { text: "The 1 kg stone, because it is easier to move", tag: lighter-faster }
tryThis:
  - "Drop the coin and the feather with air, then switch the air off."
  - "In the cannon view, raise the speed one step at a time from 5 km/s. Where does the ball land?"
  - "Once the ball goes round, look at the gravity arrow. Is it ever zero?"
challenges:
  - { id: together, text: "Fair race: make the coin and the feather land at the same moment", hint: "What holds the feather back? Take it away, or go somewhere that has none." }
  - { id: orbit, text: "Miss the ground: find the slowest launch speed that carries the ball all the way round Earth", hint: "It is between 7 and 9 km/s. Go up by 0.1 km/s at a time." }
  - id: quarter
    text: "Twice as far: predict the pull between the two balls when the distance doubles, then double it"
    hint: "The open circle marks your starting distance. Move the ball until the distance is exactly twice that."
    ask: { question: "Compared with the marked force, the force at double the distance is:", options: ["The same", "Half", "One quarter", "Zero"], correct: 2 }
exitTicket:
  transfer:
    question: "An astronaut floats inside a space station 400 km above Earth. Why?"
    options: ["There is no gravity there", "The astronaut and the station are falling round Earth together", "The air inside holds the astronaut up", "The station blocks gravity"]
    correct: 1
    why: "At 400 km gravity is still about 8.7 m/s², nearly nine-tenths of its value on the ground. The astronaut and the station fall together, so the floor never pushes up."
discussion:
  - "An astronaut in orbit floats. Is gravity pulling on her?"
  - "Gravity pulls a 10 kg stone ten times harder than a 1 kg stone. Why doesn't it speed up ten times faster?"
  - "Two students sitting side by side attract each other. Why don't they notice?"
strings:
  view.drop: Drop tower
  view.cannon: Cannon
  view.pull: Two masses
  c.pair: Drop
  c.pair.stones: Two stones
  c.pair.coin: Coin and feather
  c.place: Place
  c.place.earth: Earth
  c.place.moon: Moon
  c.air: Air
  c.height: Height
  c.again: Drop again
  c.v: Launch speed
  c.fire: Fire again
  c.m1: Left mass
  c.m2: Right mass
  c.r: Distance between centres
  c.mark: Mark this point
  c.arrows: Arrows
  h.ball: Right-hand ball
  heavy: 10 kg
  light: 1 kg
  coin: Coin
  feather: Feather
  weight: Weight
  airPush: Push of the air
  falling: Falling
  landed: Landed
  landedAt: "Landed at {n} s"
  together: They landed together.
  apart: "Air held the feather back."
  withAir: With air
  noAir: No air
  noAirMoon: "The Moon has no air"
  graph.t: "time (s)"
  graph.v: "speed (m/s)"
  graph.r: "distance (m)"
  graph.F: "force (μN)"
  straight: Path without gravity
  gravity: gravity
  clock: "{n} min after firing"
  shot.ready: Ready to fire
  shot.flying: Falling as it flies
  shot.down: "It landed {n} km away"
  shot.round: "In orbit: always falling, never landing"
  shot.oval: "In orbit, on an oval path"
  shot.far: "Far out. It will come back much later"
  shot.escape: "Gone. It never comes back"
  pull: "Each ball pulls the other equally"
  pullN: "Each pulls the other with {n}"
  marked: "Marked: {r} m  {F}"
  now: "Now: {r} m  {F}"
  r.g: Acceleration due to gravity
  r.t: Time
  r.speed: Speed
  r.high: Height
  r.here: Gravity here
  say.drop: "{air}. {a} is {ha} m up and {b} is {hb} m up."
  say.cannon: "Launched at {v} km/s. {state}. It is {h} km high."
  say.pull: "Centres {r} m apart. Each ball pulls the other with {F} micronewtons."
---

**What you saw.** The 10 kg stone and the 1 kg stone landed almost together. The feather lagged behind the coin only while there was air. With no air, their speed graphs lie on top of each other.
[Show me the stones](#show:stones) [Show me the feather in air](#show:feather) [Show me no air](#show:no-air)

**Why it happens.** Gravity pulls ten times harder on ten times the mass. But ten times the mass also needs ten times the force to speed up as quickly. The two cancel, so everything falls with the same acceleration, $g = 9.8\ \text{m/s}^2$ near the ground. On the Moon, $g$ is about 1.6 m/s², so everything falls slowly, and still together.
[Show me the Moon](#show:moon)

**Falling round the Earth.** A ball fired sideways falls while it moves forward. Fire it faster and it lands farther away. At about 7.9 km/s, the ground curves away as fast as the ball falls. It is in orbit. Gravity has not gone: it is what keeps the ball from flying off in a straight line.
[Show me 6 km/s](#show:short) [Show me an orbit](#show:orbit)

**A pull between any two masses.** Every mass attracts every other: $F = G\,m_1 m_2 / r^2$. At double the distance the force is one quarter. Between everyday things it is far too small to feel. It takes something as huge as the Earth to give an apple its weight.
[Show me two masses](#show:pull) [Show me double the distance](#show:far)
