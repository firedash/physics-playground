---
id: 10-5-ohms-law-bench
version: 1
class: 10
strand: electricity-and-magnetism
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 11
  chapterTitle: "Electricity"
  activity: ""
title: Ohm’s law bench
bigQuestion: "What actually changes in a circuit when you add a second cell, or swap in a longer wire?"
targetIntuition: "Potential difference pushes, resistance opposes, and current is the result: I = V/R. Resistance rises with length, falls with thickness and depends on the material."
simplified: "Each cell gives 1.5 V and has 0.5 Ω of its own resistance, so the voltmeter reads a little less than the full voltage of the cells. The wire is kept at a steady temperature. The dots show the direction of conventional current; the electrons drift the other way, and far more slowly."
phet: { title: "Ohm’s Law", slug: ohms-law }
misconceptions:
  fixed-current: "“A cell supplies a fixed current.” Keep the cells the same and change only the wire. Both ammeters move, so the current depends on the wire as well as the cells."
  current-used-up: "“Current is used up in the resistor.” Compare the ammeters before and after the wire at any setting. They always read the same. What the wire takes from the circuit is energy, not charge."
  longer-more-charge: "“A longer wire holds more charge, so more current flows.” Move the length slider and watch the dots slow down."
  voltmeter-in-series: "“A voltmeter goes in the loop like an ammeter.” Tap the voltmeter to move it into the loop. Its huge resistance stops nearly all the current."
predict:
  question: "A cell drives current through a wire. You swap the wire for one twice as long, of the same metal and thickness. What happens to the current?"
  options:
    - { text: "It stays the same, because the cell has not changed", tag: fixed-current }
    - { text: "It becomes smaller everywhere in the loop", tag: correct }
    - { text: "The same current leaves the cell, but less of it comes back", tag: current-used-up }
    - { text: "It becomes larger, because a longer wire holds more charge", tag: longer-more-charge }
tryThis:
  - "Keep two cells. Change only the length, then only the thickness. Which way does the current go each time?"
  - "Record a reading for each number of cells. What shape do the points make?"
  - "Tap the voltmeter to put it in the loop. Watch the ammeters."
challenges:
  - id: five-points
    text: "Plot five readings for the mystery wire, then read its resistance from the slope"
    hint: "Choose the mystery wire. Change the number of cells and press Record reading each time. Slope = rise in V ÷ rise in I."
    ask: { question: "What is the resistance of the mystery wire?", answer: 4.5, tolerance: 0.15, unit: "Ω" }
  - { id: six-ohm, text: "Make a 6 Ω wire from nichrome", hint: "R = ρl/A. For nichrome, 1 m of wire with a cross-section of 1 mm² has a resistance of 1 Ω." }
  - id: double-both
    text: "Double the length and double the cross-section of the same wire. Guess R before you finish"
    hint: "Note l and A, then move both sliders to twice those values. The starting wire, 2 m and 0.5 mm², is a good one."
    ask: { question: "What happened to the resistance?", options: ["It became four times as large", "It became twice as large", "It stayed the same", "It became half as large"], correct: 2 }
exitTicket:
  transfer:
    question: "A wire of resistance 8 Ω is cut into two equal halves. One half is connected across the same steady 4 V supply. The current is now:"
    options: ["0.25 A", "0.5 A", "1 A", "2 A"]
    correct: 2
    why: "Half the length means half the resistance: 4 Ω. So I = V/R = 4 V ÷ 4 Ω = 1 A, twice the 0.5 A that the full wire carried."
discussion:
  - "The ammeters before and after the resistor read the same. What does the resistor take from the circuit, if not current?"
  - "Why must an ammeter have a very small resistance and a voltmeter a very large one?"
  - "Two wires give two straight lines on the V–I graph, one steeper than the other. What can you say about them?"
strings:
  c.cells: Number of cells
  c.record: Record reading
  c.material: Wire
  c.material.copper: Copper
  c.material.aluminium: Aluminium
  c.material.nichrome: Nichrome
  c.material.x: Mystery
  c.length: Length l
  c.area: Cross-section A
  c.water: Water picture
  wire.x: Mystery wire
  cells: cells
  key.on: key closed
  key.off: key open
  tap: tap the voltmeter to move it
  before: before
  after: after
  wrong: "Voltmeter in the loop: hardly any current can pass"
  graph.x: "I (ampere)"
  graph.y: "V (volt)"
  slope: "slope ="
  slope.x: "slope = ?"
  bars: Across the wire
  bar.push: pushes
  bar.oppose: opposes
  bar.result: result
  water.pump: pump
  water.pipe: narrow pipe
  water.flow: flow
  h.key: Key
  h.voltmeter: Voltmeter
  h.across: across the wire
  h.inLoop: in the loop
  r.V: Voltmeter
  r.I: Both ammeters
  r.points: Readings for this wire
  say.now: "Cells in line: {n}. The wire is {wire}, {R} ohms. The voltmeter reads {V} volts. Both ammeters read {I} amperes."
  say.x: "Cells in line: {n}. The mystery wire is in the circuit. The voltmeter reads {V} volts. Both ammeters read {I} amperes."
  say.inLoop: "The voltmeter is in the loop. It reads {V} volts and hardly any current flows: {I} amperes."
  say.open: "The key is open, so no current flows."
---

**What you saw.** More cells gave a bigger push, and the current grew. A longer wire opposed more, and the current fell. The two ammeters always agreed: charge is not used up on the way round.
[Show me one cell](#show:one-cell) [Show me four](#show:four-cells) [Show me a longer wire](#show:long-wire)

**Ohm’s law.** For a metal wire at a steady temperature, V and I rise together, so the readings fall on a straight line through zero. The slope of the line is the resistance: $V = IR$, or $I = V/R$. A cell does not send out a fixed current. The current depends on the push and on the opposition.
[Show me the line](#show:line)

**What sets R.** $R = \rho \dfrac{l}{A}$. Double the length and R doubles. Double the cross-section and R halves, like opening a second lane. The resistivity $\rho$ depends on the material. For nichrome it is about sixty times that of copper.
[Show me a thicker wire](#show:thick-wire) [Show me copper](#show:copper)

**Using the meters.** An ammeter goes in the loop and has almost no resistance. A voltmeter goes across the wire and has a very large one. Put it in the loop and the current almost stops.
[Show me the mistake](#show:in-loop)

**A picture to keep.** A pump pushes water round a ring of pipe with one narrow part. The flow is the same everywhere in the ring, and the narrow part decides how big it is.
[Show me the water](#show:water)
