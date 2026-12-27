---
id: 6-5-thermometer-lab
version: 1
class: 6
strand: heat-and-matter
level: 1
ncert:
  textbook: "Curiosity, Grade 6"
  chapter: 7
  chapterTitle: "Temperature and its Measurement"
  activity: ""
title: Thermometer lab
bigQuestion: "Can your hand tell you how hot something is?"
targetIntuition: "Touch only compares. A thermometer gives the same number to everyone."
simplified: "Hands get used to the water in a few seconds here. Real hands take about a minute. The thermometer also moves faster than a real one. The bowls and cups never warm up or cool down."
misconceptions:
  feeling-measures: "“My hand tells me the temperature.” Put both hands in the lukewarm bowl. One says warm and one says cool, but the thermometer gives one number."
  hand-changes-water: "“The cold hand makes the water colder on its side.” Switch on the thermometers. The lukewarm bowl keeps one temperature."
  read-outside: "“I can lift the thermometer out and then read it.” Lift it and watch the red column move towards the temperature of the room."
predict:
  question: "One hand rests in cold water and the other in warm water. Then both go into the same lukewarm bowl. What do they feel?"
  options:
    - { text: "Both feel the same, because it is the same water", tag: feeling-measures }
    - { text: "The hand from the cold bowl feels warm, the other feels cool", tag: correct }
    - { text: "The hand from the cold bowl feels cold, because it cools the water near it", tag: hand-changes-water }
tryThis:
  - "Rest one hand in the cold bowl and one in the warm bowl. Wait for both bars to fill. Then move both to the middle."
  - "Dip the thermometer in a cup, let it settle, then lift it out. What does the red column do?"
  - "Find where ice melts on all three scales."
challenges:
  - id: disagree
    text: "Make your two hands disagree about the same bowl"
    hint: "Each hand compares with the water it was in before. Let them get used to different bowls first."
    ask: { question: "What do the hands really notice?", options: ["The temperature of the water", "The change from what they were used to", "How deep the water is"], correct: 1 }
  - { id: five, text: "Read all five cups to within 1 °C", hint: "Dip the thermometer, wait until it is steady, and read it in the water. Small marks are 1 °C apart. Set your reading and press Check." }
  - id: body
    text: "Set the water to 37 °C and read it in Fahrenheit"
    hint: "Set the slider to 37, then zoom in on the Fahrenheit scale. Small marks are 1 °F apart."
    ask: { question: "What does the Fahrenheit scale read?", answer: 98.6, tolerance: 0.6, unit: "°F" }
exitTicket:
  transfer:
    question: "Riya walks in from the hot sun and says the room is cool. Aman walks in from a cold AC room and says it is warm. How can they settle it?"
    options: ["Ask a third person to feel the room", "Read a thermometer kept in the room", "Riya is right, because she came from outside", "Wait until both feel the same, then guess"]
    correct: 1
    why: "Each of them compares the room with the place they came from. A thermometer does not compare with yesterday or with outside. It gives everyone the same number."
discussion:
  - "Both hands were in the same bowl but felt different. Which one was right?"
  - "Why should you not touch someone's forehead to decide whether they have a fever?"
  - "Why must the bulb stay in the water, away from the bottom and sides, while you read?"
strings:
  view.hands: Two hands
  view.read: Read it
  view.scales: Three scales
  c.mid: "Middle bowl"
  c.thermo: Thermometers in the bowls
  c.dry: Dry both hands
  c.cup: Cup
  c.cup.a: A
  c.cup.b: B
  c.cup.c: C
  c.cup.d: D
  c.cup.e: E
  c.guess: My reading
  c.check: Check my reading
  c.temp: Water temperature
  c.scale: Zoom in on
  c.scale.celsius: Celsius
  c.scale.fahrenheit: Fahrenheit
  c.scale.kelvin: Kelvin
  h.left: "Left hand: drag into a bowl"
  h.right: "Right hand: drag into a bowl"
  h.thermo: "Thermometer: drag up or down"
  h.cup: "Cup {c}"
  in: in the water
  out: out of the water
  bowl.0: Cold
  bowl.1: Lukewarm
  bowl.2: Warm
  left: Left hand
  right: Right hand
  left.feels: "Left hand feels"
  right.feels: "Right hand feels"
  w.cold: cold
  w.cool: cool
  w.neither: neither
  w.warm: warm
  w.hot: very warm
  w.air: "in the air"
  used: used to it
  state.out: "Out of the water, it drifts to the room's temperature"
  state.moving: "Wait, it is still moving"
  state.steady: "Steady. Read it now"
  verdict.right: "Correct, within 1 °C"
  verdict.high: "Your reading is too high"
  verdict.low: "Your reading is too low"
  mark.ice: ice melts
  mark.body: healthy body
  mark.boil: water boils
  say.hand: "{hand} in the {bowl} bowl feels: {w}."
  say.hand-air: "{hand} is in the air."
  say.out: "The thermometer is out of cup {cup} and shows about {n} °C, drifting to room temperature. {k} of 5 cups read."
  say.moving: "The thermometer is in cup {cup}. It shows about {n} °C and is still moving. {k} of 5 cups read."
  say.steady: "The thermometer is steady in cup {cup} at about {n} °C. {k} of 5 cups read."
  say.scales: "The same water reads {c} on the Celsius scale, {f} on the Fahrenheit scale and {k} on the Kelvin scale."
---

**Touch only compares.** Each hand gets used to the water it is in. After that it notices only the change. So the same lukewarm water feels warm to one hand and cool to the other.
[Show me hands getting used to it](#show:soak) [Show me one bowl, two answers](#show:same)

**A thermometer gives one number.** Dip the bulb, wait until the red column stops, and read it with the bulb still in the water. Lifted out, it starts to show the temperature of the air.
[Show me a steady reading](#show:dipped) [Show me what lifting does](#show:lifted)

**One temperature, three scales.** Celsius, Fahrenheit and Kelvin put different numbers on the same warmth. A healthy body is near 37 °C, which is 98.6 °F. Ice melts at 0 °C, which is 273.15 K.
[Show me body temperature](#show:fever) [Show me melting ice](#show:kelvin)
