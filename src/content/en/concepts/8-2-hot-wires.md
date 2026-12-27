---
id: 8-2-hot-wires
version: 1
class: 8
strand: electricity-and-magnetism
level: 2
ncert:
  textbook: "Curiosity, Grade 8"
  chapter: 4
  chapterTitle: "Electricity: Magnetic and Heating Effects"
  activity: ""
title: Hot wires
bigQuestion: "Why does the coil of a room heater glow red while its cord stays cool?"
targetIntuition: "Current heats whatever it flows through. In one loop the same current passes through every part, and the part that resists most heats most."
simplified: "This is a small table-top heater run from cells. Each wire has one temperature along its whole length, and its resistance does not change as it warms up. The cells heat up a little too, which is not shown. The dots show how fast current flows, not the real speed of anything in the wire."
misconceptions:
  more-current-in-coil: "“More current flows in the coil than in the cord.” The ammeters on both sides read the same and the current bars stay level, while the heat bars are wildly different."
  thicker-heats-more: "“A thicker wire heats more, because more can flow.” In the Thick and thin view both wires carry the same current, and the thin one glows. With a single coil, changing its thickness also changes the current, so compare two wires in one loop."
  no-current-in-cord: "“The cord only carries electricity to the heater; nothing flows in it.” Dots move along the cord at the same pace as through the coil. The cord heats too, but only by a degree or so."
predict:
  question: "A heater is switched on. After a minute its coil glows red, but its thick copper cord is still cool. Why?"
  options:
    - { text: "The coil and cord carry the same current, but the coil resists it more", tag: correct }
    - { text: "Much more current flows in the coil than in the cord", tag: more-current-in-coil }
    - { text: "The coil is made of thicker wire, so it heats more", tag: thicker-heats-more }
    - { text: "Current does not really flow in the cord, only in the coil", tag: no-current-in-cord }
tryThis:
  - "Compare the bars for cord and coil. Which one is level? Which one is not?"
  - "Swap the nichrome coil for copper. What happens to its glow, and to the current?"
  - "Open Thick and thin. Which wire glows? Now swap the two thicknesses."
challenges:
  - { id: glow-safe, text: "Switch the fuse on. Make the coil glow without melting the fuse", hint: "The fuse melts when the current is too high. Which coil glows with a smaller current: a thick one or a thin one? Tap a melted fuse to replace it." }
  - { id: two-changes, text: "Find two different changes that each make the coil hotter", hint: "Change one thing at a time and give the coil a few seconds to settle. Try the cells, the length, the thickness and the material." }
exitTicket:
  transfer:
    question: "An iron’s cord is thick copper and its heating element is thin nichrome. If the cord were made of thin nichrome too, what would happen?"
    options: ["Nothing would change", "The cord would get dangerously hot", "The cord would stay cool, because it is outside the iron", "Only the end nearest the plug would get hot"]
    correct: 1
    why: "The cord carries the same current as the element. Thin nichrome resists much more than thick copper, so the cord would heat strongly all along its length."
discussion:
  - "The same current runs through cord and coil. Why does only the coil glow?"
  - "Which other things at home use the heating effect of current on purpose? Where is the heating a waste?"
  - "Why should a melted fuse never be replaced with a piece of thick copper wire?"
strings:
  view.heater: Heater
  view.pair: Thick and thin
  c.cells: Number of cells
  c.material: Coil made of
  c.material.nichrome: Nichrome
  c.material.iron: Iron
  c.material.copper: Copper
  c.length: Length of coil wire
  c.thick: Thickness of coil wire
  c.thick1: Thickness of wire 1
  c.thick2: Thickness of wire 2
  c.fuse: Fuse in the loop
  c.colours: Temperature colours
  coil.nichrome: Nichrome coil
  coil.iron: Iron coil
  coil.copper: Copper coil
  wire.one: Wire 1
  wire.two: Wire 2
  cord: Copper cord
  feel.cool: cool
  feel.warm: warm
  feel.hot: hot, no glow
  feel.glow: glowing red
  feel.bright: glowing bright orange
  scale.cold: cool
  scale.hot: very hot
  fuse.ok: Fuse
  fuse.blown: melted
  fuse.tap: "Fuse melted! Tap it"
  chart.current: Current
  chart.resistance: Resistance
  chart.heat: Heat per second
  chart.temperature: Temperature
  bar.cord: Cord
  bar.coil: Coil
  bar.one: Wire 1
  bar.two: Wire 2
  h.fuse: Fuse
  r.current: Current in the loop
  r.coil: Coil
  r.one: Wire 1
  r.two: Wire 2
  say.heater: "The same current flows in cord and coil. The coil is {coil}. The cord is {cord}."
  say.blown: "The fuse has melted, so no current flows. The coil is {coil}. The cord is {cord}."
  say.pair: "The same current flows in both wires. Wire 1, {d1} millimetres thick, is {one}. Wire 2, {d2} millimetres thick, is {two}."
---

**What you saw.** The current bars for cord and coil were level. Every bit of current that goes through the cord goes through the coil as well. Yet the coil glowed and the cord stayed cool.
[Show me the heater](#show:glow)

**Why it happens.** Current heats whatever it passes through. This is the heating effect of electric current. How much heat you get depends on the current and on the resistance. In one loop the current is the same everywhere, so the part with the most resistance heats most. Nichrome resists far more than copper, and a thin wire resists more than a thick one.
[Show me thick and thin together](#show:pair)

**Changing the coil changes the loop.** A copper coil lets more current through, but it resists so little that it cannot glow. More cells push a larger current, and everything in the loop gets hotter.
[Show me a copper coil](#show:copper) [Show me six cells](#show:six-cells)

**The fuse.** A fuse is a short wire that melts easily. If the current grows too large, it melts first and breaks the loop, before the cord can overheat.
[Show me the fuse](#show:fuse)

**Around you.** Room heaters, electric irons, geysers and toasters all hide a high-resistance coil at the end of a thick, low-resistance cord.
[Show me the glow](#show:glow)
