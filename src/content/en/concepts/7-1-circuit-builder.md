---
id: 7-1-circuit-builder
version: 1
class: 7
strand: electricity-and-magnetism
level: 1
ncert:
  textbook: "Curiosity, Grade 7"
  chapter: 3
  chapterTitle: "Electricity: Circuits and their Components"
  activity: ""
title: Circuit builder
bigQuestion: "A torch has a cell and a bulb. Why does it still need a complete loop of wire?"
targetIntuition: "Current flows only around an unbroken loop that passes through both ends of the cell and both ends of the bulb."
simplified: "The dots stand for the current, going from the plus end of the cell round to its minus end. They speed up when the current grows, but not in exact proportion. The bulb’s resistance is kept the same however hot it gets. The LED has a small protecting resistor built in."
phet: { title: "Circuit Construction Kit: DC", slug: circuit-construction-kit-dc }
misconceptions:
  one-wire-enough: "“One wire from the cell carries electricity to the bulb.” The bench opens with exactly this set-up, and the bulb stays dark until the student builds a way back."
  bulb-uses-current: "“The bulb uses up the current, so less comes back.” Close the loop and switch on Count the dots: the two counters on either side of the bulb always agree."
  wire-is-a-pipe: "“Both wires can go to the same place, as long as they touch the bulb.” Torch 3 has both wires on one end of the bulb. The current takes the wire and skips the bulb."
  led-either-way: "“An LED works either way round, like a bulb.” Turn the LED round in a working loop and it goes dark at once."
predict:
  question: "One wire joins the plus end of a cell to one end of a bulb. Nothing else is connected. What will the bulb do?"
  options:
    - { text: "It glows, because the wire brings electricity from the cell", tag: one-wire-enough }
    - { text: "It glows for a moment, uses up the current, then goes dark", tag: bulb-uses-current }
    - { text: "It glows only if a second wire also touches that same end", tag: wire-is-a-pipe }
    - { text: "It stays dark until there is a path back to the cell", tag: correct }
tryThis:
  - "Fill the empty places with wire, one by one. At which wire does the bulb light up?"
  - "Switch on Count the dots. Compare the two sides of the bulb."
  - "Add a second cell. Then tap it to turn it round."
challenges:
  - { id: repair, text: "Torch repair shop: mend all four broken torches so that they shine with both cells", hint: "Follow the path with your finger, from the plus end of the cells, through both ends of the bulb, back to the minus end. Where does it go wrong?" }
  - { id: light-led, text: "Light the LED", hint: "An LED needs the push of at least two cells in line, and it lets current through one way only. Tap it to turn it round." }
  - id: sort-six
    text: "Try all six objects in the test gap, then sort them"
    hint: "Open the Test objects bench. Choose each object in turn and watch the bulb."
    sort:
      prompt: "Which ones let current through?"
      bins: [{ id: conductor, text: Conductor }, { id: insulator, text: Insulator }]
      items:
        - { text: Key, bin: conductor }
        - { text: Eraser, bin: insulator }
        - { text: Pencil lead, bin: conductor }
        - { text: Plastic comb, bin: insulator }
        - { text: Steel spoon, bin: conductor }
        - { text: Glass bangle, bin: insulator }
exitTicket:
  transfer:
    question: "A string of lights has one long loop with a switch. The switch is placed after the bulbs instead of before them. When the switch is open, the bulbs are:"
    options: ["Lit, because the current reaches them first", "Dark, because the loop is broken", "Dim, because half the loop still works", "Lit until the current is used up"]
    correct: 1
    why: "A gap anywhere in the loop stops the current everywhere in it. It does not matter whether the switch is before or after the bulbs."
discussion:
  - "Count the dots passing a point before the bulb and after it. What do you notice?"
  - "A friend’s torch does not work. List the checks you would make, in order, without buying anything new."
  - "Electricians wear rubber gloves and use screwdrivers with plastic handles. What does the test gap tell you about why?"
strings:
  view.build: Build
  view.repair: Repair torches
  view.test: Test objects
  title.build: "Pick a part below, then tap a place. Tap a part to turn it."
  title.repair: "Find what is wrong, then mend it with the parts below."
  title.test: "Tap the gap to try the next object. Does the bulb light?"
  diagram: Circuit diagram
  fixed: Torches mended
  c.torch: Broken torch
  c.torch.1: "1"
  c.torch.2: "2"
  c.torch.3: "3"
  c.torch.4: "4"
  c.object: In the test gap
  c.object.none: Nothing
  c.object.key: Key
  c.object.eraser: Eraser
  c.object.lead: Pencil lead
  c.object.comb: Plastic comb
  c.object.spoon: Steel spoon
  c.object.bangle: Glass bangle
  c.clear: Clear the bench
  c.count: Count the dots
  part.wire: Wire
  part.cell: Cell
  part.bulb: Bulb
  part.led: LED
  part.switch: Switch
  part.gap: Test gap
  part.remove: Remove
  h.across: "Row {row}, across, place {col}"
  h.down: "Column {col}, down, place {row}"
  h.take: "Pick up: {part}"
  h.inHand: in your hand
  is.empty: empty
  is.cell: "cell, plus end {side}"
  is.led: "LED, lets current go {side}"
  is.closed: switch, closed
  is.open: switch, open
  is.lit: glowing
  is.dark: dark
  side.up: up
  side.down: down
  side.left: left
  side.right: right
  st.flow: "The loop is complete. Current flows."
  st.led: "Current flows the right way, and the LED lights."
  st.short: "Short circuit! Too much current. The cell heats up."
  st.back: "The LED is facing the wrong way. No current."
  st.weak: "The LED needs a bigger push. No current."
  st.dark: "No current. The bulb is dark."
  st.empty: "No cell yet, so nothing pushes the current."
  r.current: Current in the bulb
  say.flow: "The loop is complete, current flows and the bulb glows."
  say.led: "Current flows and the LED glows."
  say.short: "Short circuit. A large current goes round through wire alone and the cell heats up."
  say.back: "No current. The LED is facing the wrong way."
  say.weak: "No current. The LED needs the push of more cells."
  say.dark: "No current flows and the bulb is dark."
  say.empty: "There is no cell on the bench, so no current flows."
---

**What you saw.** One wire was not enough. The bulb lit up only when the last gap was filled and the path came back to the cell.
[Show me one wire](#show:one-wire) [Show me the full loop](#show:loop)

**Why it happens.** The cell pushes current round a loop: out of its plus end, through both ends of the bulb, and back in at the minus end. Break the loop anywhere and the current stops everywhere. The bulb does not use up current. As many dots leave it as enter it.
[Show me the count](#show:count) [Show me both wires on one end](#show:same-end)

**One-way parts.** An LED lets current through in one direction only.
[Show me an LED the wrong way](#show:led-back)

**Around you.** Metals and pencil lead let current pass: they are conductors. Plastic, rubber and glass are insulators, so wires wear a plastic coat.
[Show me a spoon](#show:spoon) [Show me a comb](#show:comb)
