---
id: 10-8-force-on-a-wire
version: 1
class: 10
strand: electricity-and-magnetism
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 12
  chapterTitle: "Magnetic Effects of Electric Current"
  activity: ""
title: Force on a wire and home wiring
bigQuestion: "What makes a wire jump when it carries current between the poles of a magnet?"
targetIntuition: "A current in a magnetic field feels a push at right angles to both. At home, appliances are wired in parallel and a fuse protects the wires when the total current is too high."
simplified: "The field between the poles is taken as even. In the house, the wires in the wall have no resistance, dots run one way although mains current keeps reversing, and the fuse melts in seconds where a real one may take minutes."
misconceptions:
  along-field: "“The rod is pulled up or down, towards a pole.” The rod swings sideways, never towards either pole."
  along-current: "“The push is along the current.” Reverse the current: the push flips from right to left, but it is never along the rod."
  shared-current: "“Appliances share a fixed supply of current.” Plug in the iron beside the geyser: the geyser still draws 9.1 A and the total grows."
predict:
  question: "A rod hangs between a north pole below and a south pole above. You send a current along the rod. Which way is it pushed?"
  options:
    - { text: "Up, along the field", tag: along-field }
    - { text: "Sideways, at right angles to the rod and to the field", tag: correct }
    - { text: "Along the rod, the way the current goes", tag: along-current }
tryThis:
  - "Reverse the current, then turn the magnet over. Then do both together."
  - "Match your own left hand to the drawn one: forefinger field, middle finger current, thumb push."
  - "In the House view, plug in one appliance at a time. Does the current in the others change?"
challenges:
  - { id: four-set-ups, text: "Predict the push for all four set-ups: both current directions with both magnet positions", hint: "Switch off, choose the current and the magnet, tap your guess, then switch on. Use your left hand." }
  - id: geyser-iron
    text: "Run the 2 kW geyser and the 1 kW iron together on the 15 A circuit, then add the 1 kW heater and see what happens"
    hint: "Let the first two run for a few seconds before you add the heater. If the fuse is already gone, fit a new one."
    ask: { question: "What total current flowed in the power circuit with all three running at 220 V?", answer: 18.2, tolerance: 0.2, unit: A }
exitTicket:
  transfer:
    question: "A 15 A circuit at 220 V already runs a 2.2 kW air conditioner. Which can be added safely?"
    options: ["A 2 kW geyser", "A 1 kW microwave oven", "A 1.5 kW heater", "None of them"]
    correct: 1
    why: "The air conditioner draws 2200 ÷ 220 = 10 A. The microwave oven adds about 4.5 A, making 14.5 A. The other two would push the total past 15 A."
discussion:
  - "Why does the fuse melt before the wires in the wall do?"
  - "What happens to the push if you reverse the current and turn the magnet over together? Why?"
  - "Why must the fuse be on the live wire and not on the neutral?"
strings:
  view.push: Push on a wire
  view.house: House wiring
  c.on: Current on
  c.current: Current
  c.reverse: Reverse the current
  c.flip: Turn the magnet over
  c.hand: Left-hand rule
  c.field: Field lines
  c.fault: Fault
  c.fault.none: None
  c.fault.short: Live touches neutral
  c.fault.earth: Live touches iron’s body
  c.newFuse: Fit new fuses
  push: push
  current: current
  field: field
  willFlow: current will flow
  leftHand: Left hand
  ownHand: "Now use your own left hand. Forefinger: field. Middle finger: current. Thumb: push."
  guess: "Guess the push:"
  guessWas: "Your guess:"
  setups: Set-ups right
  h.left: "Guess: pushed left"
  h.right: "Guess: pushed right"
  h.up: "Guess: pushed up, along the field"
  h.along: "Guess: pushed along the rod"
  mains: "220 V supply"
  live: live
  neutral: neutral
  earth: earth
  fuse: "{n} A fuse"
  melted: melted
  short: Short circuit
  leak: Current to earth
  lighting: Lighting
  power: Power
  cut: cut off
  limit: Dashed line = most the fuse allows. Tap an appliance to switch it.
  why.load: "Overload: {a} A was too much. The fuse melted."
  why.short: "Short circuit: about {a} A. The fuse melted at once."
  why.earth: "About {a} A rushed to earth. The fuse melted at once."
  plugged: "on"
  unplugged: "off"
  app.lamp: Lamp
  app.fan: Fan
  app.tv: TV
  app.geyser: Geyser
  app.iron: Iron
  app.heater: Heater
  r.push: Push on the rod
  r.angle: Rod has swung
  r.lighting: Lighting circuit
  r.power: Power circuit
  say.fieldUp: "The north pole is below, so the field points up."
  say.fieldDown: "The north pole is above, so the field points down."
  say.noCurrent: "No current flows and the rod hangs straight."
  say.away: "Current flows along the rod away from you."
  say.near: "Current flows along the rod towards you."
  say.right: "The rod is pushed to the right."
  say.left: "The rod is pushed to the left."
  say.running: "Running: {list}. The power circuit carries {i} A."
  say.nothing: nothing
---

**What you saw.** When current flowed, the rod swung sideways: not towards a pole, and not along itself. Reverse the current, or turn the magnet over, and the push reverses. Do both and it stays the same.
[Show me the push](#show:push) [Show me the current reversed](#show:reverse-current) [Show me both reversed](#show:both)

**Why it happens.** A current makes its own magnetic field, and the magnet’s field pushes on it. The push is at right angles to the current and to the field. Fleming’s left-hand rule gives the direction: forefinger along the field, middle finger along the current, and the thumb shows the push. This is what turns an electric motor.
[Show me the left hand](#show:push)

**At home.** Appliances are joined in parallel between the live and neutral wires. Each gets the full 220 V and draws its own current, whatever else is on. So the total grows with every appliance you add.
[Show me appliances in parallel](#show:parallel)

**Why a fuse.** The same current flows in the fuse and in the wires in the wall. The fuse wire is made to melt first, before those wires get dangerously hot. Too many appliances overload it. If live touches neutral, the current jumps to hundreds of amperes: a short circuit.
[Show me an overload](#show:overload) [Show me a short circuit](#show:short)

**The earth wire.** If the live wire touches a metal body, the earth wire carries the current safely away and the fuse melts.
[Show me the earth wire at work](#show:earth)
