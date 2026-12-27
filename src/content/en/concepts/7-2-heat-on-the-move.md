---
id: 7-2-heat-on-the-move
version: 1
class: 7
strand: heat-and-matter
level: 1
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 7
  chapterTitle: "Heat Transfer in Nature"
  activity: ""
title: Heat on the move
bigQuestion: "Why does a steel ladle left in hot dal burn your fingers when a wooden one does not?"
targetIntuition: "Heat flows from hot to cold by three routes: through solids, carried along by moving liquid or air, and straight across empty space."
simplified: "Time is speeded up: 15 times for the rods, 60 times for the cloths. The water and air move in a flat slice only. In the coast view the sea stays at one temperature, which is nearly true from day to night."
misconceptions:
  cold-flows: "“Cold flows from the steel into my hand.” Switch on the heat arrows. They always point from the hot end to the cool end. Touching cool metal, heat leaves the finger."
  metal-is-colder: "“Metal is colder than wood in the same room.” Switch the hot block off and touch each rod. The thermometer gives 25 °C for all five."
  wood-makes-heat: "“Wood is a warm material.” With the block off, wood reads the same as copper. It only lets heat leave your finger more slowly."
  heat-rises: "“Heat rises.” In the beaker it is the warm water that rises, carrying heat with it. In the rods heat travels sideways, and from the Sun it comes down."
predict:
  question: "A steel spoon and a wooden spoon lie in the same room all night. In the morning the steel one feels colder. Why?"
  options:
    - { text: "Steel is always colder than wood", tag: metal-is-colder }
    - { text: "Cold flows out of the steel into your finger", tag: cold-flows }
    - { text: "Wood makes a little heat of its own", tag: wood-makes-heat }
    - { text: "They are equally cold, but steel takes heat from your finger faster", tag: correct }
tryThis:
  - "Watch the pins. Which rod drops them first? Does any rod keep them all?"
  - "Switch the hot block off and touch every rod. Compare the thermometer with what you feel."
  - "On the coast, change day to night. What happens to the breeze?"
challenges:
  - id: pins
    text: "Put four rods in order by how soon they drop their pins"
    hint: "Guess first. Then press Reset and watch the count beside each rod."
    order: { prompt: "Tap the best carrier of heat first.", items: [Copper, Aluminium, Iron, Glass] }
  - id: land-to-sea
    text: "Make the breeze blow from land to sea"
    hint: "Air near the ground flows towards the warmer place. When is the sea warmer than the land?"
    ask: { question: "Which cooled down faster after sunset?", options: ["The land", "The sea", "Both the same"], correct: 0 }
  - id: cooler-cloth
    text: "Find which cloth keeps a thermometer cooler in the sun"
    hint: "Fold the umbrella away and wait until the two thermometers stop climbing."
    ask: { question: "The thermometer stayed cooler under:", options: ["the black cloth", "the white cloth", "neither, they were the same"], correct: 1 }
exitTicket:
  transfer:
    question: "Why does a pressure cooker have a plastic handle on a metal body?"
    options: ["Plastic is a cold material", "Plastic lets heat through only very slowly", "Plastic turns heat into cold", "Plastic is lighter, so it stays cool"]
    correct: 1
    why: "Metal carries heat quickly from the flame to the food. Plastic carries it very slowly, so little heat reaches your hand."
discussion:
  - "At night, which cools faster, land or sea? How did the breeze tell you?"
  - "A thick quilt keeps you warm. It also keeps a block of ice from melting quickly. How can it do both?"
  - "The Sun is far away and there is almost no air in between. How does its heat reach us?"
strings:
  view.conduction: Through solids
  view.convection: Carried along
  view.radiation: Across space
  c.burner: Hot block
  c.hot: How hot the block is
  c.colours: Show warmth in colour
  c.flow: Show heat arrows
  c.where: Look at
  c.where.beaker: Water in a beaker
  c.where.coast: Sea coast
  c.flame: Flame
  c.corner: Heat which corner
  c.corner.left: Left
  c.corner.right: Right
  c.time: Time
  c.time.day: Day
  c.time.night: Night
  c.sun: Sunshine
  c.shade: Umbrella
  c.space: "Take the air away"
  h.touch: "Touch the end of the {m} rod"
  m.copper: Copper
  m.aluminium: Aluminium
  m.iron: Iron
  m.glass: Glass
  m.wood: Wood
  block.hot: Hot block
  block.off: Block at room heat
  pins: "{n} of 4"
  touch-hint: "Tap the end of a rod to touch it and read its thermometer."
  touch.reads: "{m}: the thermometer reads {n} °C."
  touch.feels: "Your finger feels:"
  feel.cold: cold
  feel.cool: a little cool
  feel.mild: neither hot nor cold
  feel.warm: warm
  feel.burn: "hot! Let go!"
  why.out: "Heat leaves your finger quickly, so it feels cold."
  why.slow: "Heat leaves your finger only slowly."
  why.in: "Heat flows into your finger."
  crystal: colour
  warm-up: warm water rises
  cool-in: cool water moves in
  beaker.on: "The colour shows where the water goes"
  beaker.off: "No heat, so the water stays still"
  sea-breeze: Sea breeze
  land-breeze: Land breeze
  sea-why: "Warm air rises over the land"
  land-why: "Warm air rises over the sea"
  turning: "The breeze is turning"
  land: Land
  sea: Sea
  warmer: warmer
  cooler: cooler
  cloth.black: black
  cloth.white: white
  soak: "takes in {n}%"
  rays: "Sunlight carries heat straight to the cloth"
  shaded: "In the shade both read the same"
  no-air: "No air at all, and the heat still arrives"
  table: "A thermometer under each cloth"
  say.rods: "Five rods in a hot block. Pins fallen: copper {copper}, aluminium {aluminium}, iron {iron}, glass {glass}, wood {wood}, out of 4 each."
  say.room: "The block is off. All five rods are at room temperature. Pins fallen: copper {copper}, aluminium {aluminium}, iron {iron}, glass {glass}, wood {wood}."
  say.beaker: "Water warmed at one corner rises there, crosses the top, sinks on the far side and comes back along the bottom."
  say.cold-beaker: "The flame is off. The water slows down and stops."
  say.sea: "The land is warmer than the sea. A sea breeze blows from sea to land along the ground."
  say.land: "The sea is warmer than the land. A land breeze blows from land to sea along the ground."
  say.turning: "The breeze is weak and changing direction."
  say.shade: "Both thermometers are in the shade. Black {b} degrees, white {w} degrees."
  say.cloth: "In the sun, the thermometer under black cloth reads {b} degrees and the one under white cloth {w} degrees."
---

**Through solids.** Heat creeps along each rod from hot to cool. When it reaches a pin, the wax melts and the pin drops. Metals pass heat on quickly. Glass and wood hardly do. That is why a steel ladle burns you. This is conduction.
[Show me the pins](#show:pins)

**Metal is not colder.** In one room, every rod is equally cool. Metal carries heat away from your finger quickly, so it feels cold.
[Show me copper](#show:room) [Show me wood](#show:room-wood)

**Carried along.** Warm water rises, and cool water moves in to take its place. This is convection. On a coast it makes wind: from the sea by day, from the land at night.
[Show me the beaker](#show:beaker) [Show me day](#show:day) [Show me night](#show:night)

**Across empty space.** The Sun's heat needs nothing to travel through. This is radiation. Black cloth takes in most of it. White cloth throws most of it back.
[Show me the cloths](#show:cloth) [Show me with no air](#show:space)
