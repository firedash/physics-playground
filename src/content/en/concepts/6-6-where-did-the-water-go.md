---
id: 6-6-where-did-the-water-go
version: 1
class: 6
strand: heat-and-matter
level: 1
ncert:
  textbook: "Curiosity, Grade 6"
  chapter: 8
  chapterTitle: "A Journey through States of Water"
  activity: ""
title: "Where did the water go?"
bigQuestion: "Wet clothes dry even in the shade. Where does the water go?"
targetIntuition: "Water changes state when it gains or loses heat. Evaporation happens at any temperature. Warmth, wind, spread-out surfaces and dry air speed it up, and it cools what it leaves."
simplified: "Time is speeded up: 4 minutes a second for the shirt, 10 for the pots. The bits of water are drawn far too large and far too few. The shirt and the pots have one temperature all over, and the drink stays as cold as you set it."
misconceptions:
  must-boil: "“Water must boil to turn into vapour.” The shirt dries in the shade while its thermometer reads below 30 °C. Nothing is boiling."
  water-vanishes: "“The water is gone for ever.” The magnifier shows bits leaving for the air. In damp air some come back."
  soaks-in: "“The water sinks into the cloth.” The bar for water left in the shirt goes down to nothing."
  leaks-out: "“Drops on a cold tumbler leaked from inside.” The drink is orange and the drops are clear. The balance shows the tumbler getting heavier, so water has arrived from outside."
predict:
  question: "A wet shirt hangs in the shade. After some hours it is dry. What happened to the water?"
  options:
    - { text: "It turned into vapour and mixed with the air, without boiling", tag: correct }
    - { text: "It soaked deep into the cloth and stayed there", tag: soaks-in }
    - { text: "It was used up and does not exist any more", tag: water-vanishes }
    - { text: "Nothing yet: water can turn into vapour only if it boils", tag: must-boil }
tryThis:
  - "Change one slider at a time. Each change hangs up a fresh wet shirt. Which one dries it soonest?"
  - "Compare the two thermometers while the shirt is wet, and again when it is dry."
  - "Heat the ice. Watch the graph: when does it go flat?"
challenges:
  - { id: monsoon, text: "Dry the shirt in under 30 minutes on a monsoon day, with humidity at 80% or more", hint: "You cannot make the air dry. What else helps water leave? Use more than one thing." }
  - id: drops
    text: "Make drops of water form on the steel tumbler"
    hint: "Cold drink and damp air. Give it a little time."
    ask: { question: "Where did the drops come from?", options: ["They leaked through the steel", "They came over the top of the tumbler", "From water vapour in the air around it"], correct: 2 }
  - { id: matka, text: "Get the matka water 5 °C cooler than the water in the steel pot", hint: "The matka is cooled by water leaving its skin. What kind of day helps water to leave?" }
exitTicket:
  transfer:
    question: "You come out of the bath and stand under a fan. You feel cold, though the room is warm. Why?"
    options: ["The fan makes the air colder", "Water evaporating from your skin takes heat from you", "Water is always cold", "The fan blows the heat out of the room"]
    correct: 1
    why: "The fan helps the water on your skin to evaporate faster. The leaving water takes heat from your skin, so you feel cold. When you are dry, the same fan feels much less cold."
discussion:
  - "Why does a matka cool water better on a dry, windy day?"
  - "Why do clothes dry slowly in the monsoon even when it is warm?"
  - "A bottle taken out of the fridge gets wet outside. How could you prove the water did not come from inside?"
strings:
  view.shirt: Wet shirt
  view.heat: Ice to vapour
  view.tumbler: Cold tumbler
  view.pots: Matka
  c.sun: Sunshine
  c.wind: Wind
  c.hum: "Humidity (damp air)"
  c.lay: Shirt
  c.lay.spread: Spread out
  c.lay.folded: Folded
  c.plate: "Cool it or heat it"
  c.drink: How cold the drink is
  c.air: Temperature of the day
  c.again: Start again
  bits: Tiny bits of water
  left: Water left in the shirt
  time: Drying time
  dry: Dry
  air: Air
  cloth: Shirt
  phase.frozen: Ice
  phase.melting: "Melting"
  phase.freezing: "Freezing"
  phase.water: Water
  phase.boiling: "Boiling"
  phase.gone: All vapour now
  gains: gaining heat
  loses: losing heat
  neither: no heat in or out
  ice: Ice
  water: Water
  vapour: "Vapour (in the air)"
  melts: ice melts
  boils: water boils
  graph.x: time
  graph.y: "temperature (°C)"
  vapour-air: Vapour in air
  drink-at: "Orange drink at {n} °C"
  started: "It was {n}.0 g at the start"
  dew.yes: "The drink is orange. The drops are clear, and the tumbler is getting heavier."
  dew.no: "No drops. Is the drink cold enough, and the air damp enough?"
  matka: Matka
  steel: Steel pot
  cooler-by: "Matka water is {n} °C cooler"
  room: "Day at {t} °C, after {h} hours"
  say.shirt: "After {time} the shirt still holds {n}% of its water. The wet cloth is at {c} °C and the air at 30 °C."
  say.dry: "The shirt is dry after {time}."
  say.heat: "{phase} at {n} °C."
  say.dew: "The drink is at {n} °C. Clear drops cover the outside. The balance reads {g} g."
  say.no-dew: "The drink is at {n} °C. The outside looks dry. The balance reads {g} g."
  say.pots: "The matka water is at {a} °C and the steel pot water at {b} °C."
---

**The water goes into the air.** Tiny bits of water leave the cloth all the time and become vapour. This is evaporation. It does not need boiling. Sun, wind, dry air and a spread-out shirt make it faster.
[Show me the shade](#show:shade) [Show me fast drying](#show:fast)

**Heat changes the state.** Give ice heat and it melts. Give water enough heat and it boils. While that happens, the temperature stays still.
[Show me melting](#show:melting) [Show me boiling](#show:boiling)

**Back to water.** Vapour that touches a cold tumbler loses heat and turns into drops. This is condensation. The water comes from the air, not from inside.
[Show me the drops](#show:drops) [Show me a warm drink](#show:warm)

**Evaporation cools.** Water leaving the matka's skin takes heat with it, so the water inside gets cooler. Steel lets no water through.
[Show me the matka](#show:matka)
