---
id: 10-7-magnetic-field-explorer
version: 1
class: 10
strand: electricity-and-magnetism
level: 3
ncert:
  textbook: "Science, Class X"
  chapter: 12
  chapterTitle: "Magnetic Effects of Electric Current"
  activity: ""
title: Magnetic field explorer
bigQuestion: "A compass needle swings when a nearby wire carries current. What reaches across the gap?"
targetIntuition: "Magnets and currents fill the space around them with a magnetic field. Field lines show its direction and crowd together where it is strong."
simplified: "The Earth’s own field is left out, except that it lines the needles up when no current flows. Coils are neat circles. The iron rod is given a fixed effect of 8 times; in real iron it depends on the metal and on the current."
phet: { title: "Magnets and Electromagnets", slug: magnets-and-electromagnets }
misconceptions:
  lines-begin-and-end: "“Field lines start at the north pole and end at the south pole.” Switch on the look inside: every line carries on through the magnet from S to N and closes on itself."
  only-at-poles: "“The field is only at the poles.” Drag the compass to the middle of the magnet’s side, then far away. It always finds a direction."
  field-along-wire: "“The field points along the wire, or straight out from it.” Set the four guess arrows, switch the current on and watch the needles go round the wire."
predict:
  question: "Follow one field line out of the north pole of a bar magnet. Where does it end?"
  options:
    - { text: "At the south pole, where it stops", tag: lines-begin-and-end }
    - { text: "There is no line to follow. The field is only at the poles", tag: only-at-poles }
    - { text: "It never ends. It enters at the south pole and runs back through the magnet", tag: correct }
tryThis:
  - "Drag the compass around the bar magnet. Let go in several places to build up a map of lines."
  - "In the Wire view, switch the current off, set your four guesses, then switch it on."
  - "In the Solenoid view, compare the field inside, at an end and outside."
challenges:
  - { id: four-points, text: "Predict the needle at A, B, C and D before you switch on the current, and get all four right", hint: "Switch off in the Wire view, then tap each point to turn its arrow. Point your right thumb along the current. Which way do your fingers curl on the near side?" }
  - { id: left-north, text: "Make the left end of the solenoid a north pole, and prove it with the compass", hint: "Reverse the current. Then hold the compass just outside the left end: from a north pole, the needle points away." }
  - id: most-uniform
    text: "Find where the field of the solenoid is most uniform: the reading must change by less than 5% nearby"
    hint: "Move the compass and press the check button. Where are the field lines straight and evenly spaced?"
    ask: { question: "What do the field lines look like where the field is uniform?", options: ["Crowded into one point", "Straight, parallel and evenly spaced", "Curved and spreading out"], correct: 1 }
exitTicket:
  transfer:
    question: "A straight vertical wire carries current downwards. Seen from above, which way do its field lines run?"
    options: ["Clockwise circles", "Anticlockwise circles", "Straight out from the wire", "Down, along the wire"]
    correct: 0
    why: "Point your right thumb down. Seen from above, your fingers curl clockwise. For current upwards it is anticlockwise."
discussion:
  - "Follow one field line all the way round a bar magnet. Where does it go inside the magnet?"
  - "Why can two field lines never cross? What would a compass do at the crossing?"
  - "How is a solenoid carrying current like a bar magnet? How is it different?"
strings:
  view.magnet: Bar magnet
  view.wire: Wire
  view.loop: Loop
  view.solenoid: Solenoid
  c.inside: Look inside the magnet
  c.flip: Turn the magnet round
  c.clear: Clear my lines
  c.on: Current on
  c.current: Current
  c.turns: Turns
  c.coils: Turns
  c.reverse: Reverse the current
  c.core: Iron rod inside
  c.spot: Check how uniform it is here
  c.lines: Field lines
  c.map: Small needles
  c.hand: Right-hand rule
  c.poles: Name the poles
  h.probe: Compass
  h.away: "{r} cm from the wire"
  h.mark: "Your guess at point {n}"
  dir.0: to the right
  dir.1: away from you
  dir.2: to the left
  dir.3: towards you
  current: current
  noCurrent: No current
  handCoil: "Fingers: current. Thumb: north."
  handWire: "Thumb: current. Fingers: field."
  guessHint: "Tap A, B, C, D to turn your guesses. Then switch on."
  dragHint: "Drag the compass. Let go to keep its line."
  inside: "Inside the magnet, the lines run from S to N."
  dotCross: "Dot: current comes towards you. Cross: it goes away from you."
  spotKey: "Flag: how much the field changes within 0.75 cm"
  r.field: Field at the compass
  say.right: right
  say.left: left
  say.magnet: "The north pole is on the {end}. Field lines leave it, curve round and enter the south pole."
  say.inside: "The north pole is on the {end}. Inside the magnet the lines run from south to north, so each one is a closed loop."
  say.off: "No current flows. The needles rest along the Earth’s field."
  say.up: "{i} A flows up the wire. Seen from above, the field circles it anticlockwise. At the compass it is {b} microtesla."
  say.down: "{i} A flows down the wire. Seen from above, the field circles it clockwise. At the compass it is {b} microtesla."
  say.loop: "{i} A flows in the loop. Its north side is on the {end}. At the compass the field is {b} microtesla."
  say.solenoid: "{i} A flows in the solenoid. Its north end is on the {end}. At the compass the field is {b} millitesla."
---

**What you saw.** Wherever you put the compass, its needle took up a direction. The space around a magnet is filled with a magnetic field. A field line joins up these directions, and its arrow shows where a north end points. Where lines crowd together, the field is strong.
[Show me a field line](#show:trace)

**Inside the magnet.** Outside, lines run from the north pole to the south pole. Inside, they run from south to north. So a field line has no beginning and no end: it is a closed curve.
[Show me the inside](#show:inside)

**A current makes a field too.** Around a straight wire the lines are circles. Point your right thumb along the current and your curled fingers show the field. Reverse the current and the field reverses. It is stronger for a larger current and weaker further from the wire.
[Show me current going up](#show:wire-up) [Show me current going down](#show:wire-down)

**Loops and solenoids.** Bend the wire into a loop, and the field from every part points the same way through the middle. Many loops make a solenoid. Outside, its field is like a bar magnet’s. Inside, the lines are straight and parallel, so the field is nearly uniform.
[Show me a loop](#show:loop) [Show me a solenoid](#show:solenoid)

**Around you.** A soft iron rod inside makes the field many times stronger. That is an electromagnet, used in doorbells, motors and loudspeakers.
[Show me the iron rod](#show:core)
