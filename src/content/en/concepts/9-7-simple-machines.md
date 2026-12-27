---
id: 9-7-simple-machines
version: 1
class: 9
strand: energy-and-machines
level: 3
ncert:
  textbook: "Exploration"
  chapter: 7
  chapterTitle: "Work, Energy, and Simple Machines"
  activity: ""
title: Simple machines
bigQuestion: "How can one person lift a load far heavier than themselves?"
targetIntuition: "A machine never gives free work. It trades a smaller force for a longer distance."
simplified: "Everything moves at a steady speed. The beam, ropes and pulleys weigh nothing. The person has a mass of 50 kg, so the largest force they can give is taken as their own weight, 490 N. With friction on, 5% of the work is lost at the fulcrum, each pulley passes on 90% of the pull, and the ramp has a friction coefficient of 0.2."
misconceptions:
  less-work: "“A machine reduces the work.” With friction off, change any machine: the effort bar shrinks, the distance bar grows, and the two work bars always end level."
  wasted-rope: "“Pulling all that extra rope is wasted effort.” Compare the fixed pulley with four ropes. The extra rope is exactly what pays for the smaller force."
  free-force: "“The machine adds its own force or energy.” Switch friction on. A real machine always takes in more work than it gives out, never less."
predict:
  question: "Using pulleys, you raise a load with one quarter of the force. What else is true? Ignore friction."
  options:
    - { text: "You do one quarter of the work", tag: less-work }
    - { text: "The pulleys supply the rest of the energy", tag: free-force }
    - { text: "You pull extra rope, and that part of your effort is wasted", tag: wasted-rope }
    - { text: "You pull four times as much rope and do the same work", tag: correct }
tryThis:
  - "The load is too heavy for the lever. Drag the fulcrum towards it until the person can lift it."
  - "Open Pulleys. Compare the fixed pulley with the movable one. What changed in the distance bars?"
  - "Switch friction on. Which of the two work bars is taller now?"
challenges:
  - { id: two-hundred, text: "Lift the 60 kg load with an effort of about 200 N", hint: "The load is about 600 N, so you need a machine that multiplies your force by 3. All three machines can do it." }
  - { id: half-ramp, text: "Find a ramp that halves the effort, with friction off", hint: "The truck bed is 1 m high. How long must the ramp be if you are to push for twice that distance?" }
  - id: work-same
    text: "With friction off, finish two lifts that need different efforts, and compare the work bars"
    hint: "Finish one lift. Change the fulcrum, the ropes or the ramp length, and finish another. Look at Work in and Work out each time."
    ask: { question: "What was true for both lifts?", options: ["The effort was equal to the load", "Work in was equal to work out", "Work in was smaller than work out", "The effort moved as far as the load"], correct: 1 }
exitTicket:
  transfer:
    question: "Two ramps lead up to the same platform. Ramp A is 3 m long and ramp B is 6 m long. The same trolley is pushed up each one, with no friction. Which is true?"
    options: ["B needs half the force and half the work", "B needs half the force and the same work", "B needs the same force and twice the work", "Both need the same force and the same work"]
    correct: 1
    why: "The trolley gains the same height, so the work is the same, mgh. Ramp B spreads that work over twice the distance, so the push is half as big."
discussion:
  - "With the pulleys you pulled with less force. What did you pay for that?"
  - "A fixed pulley does not make the force smaller. Why do people still use one at a well?"
  - "Why do roads up a hill wind from side to side instead of going straight up?"
strings:
  view.lever: Lever
  view.pulley: Pulleys
  view.ramp: Ramp
  c.arm: Load to fulcrum
  c.rig: Pulleys
  c.rig.fixed: Fixed
  c.rig.movable: Movable
  c.rig.tackle: Block and tackle
  c.ropes: Ropes holding the load
  c.length: Ramp length
  c.mass: Load
  c.friction: Friction
  c.again: Lift again
  h.fulcrum: "Fulcrum. Drag it along the beam"
  effort: Effort
  load: Load
  strands: "ropes holding the load: {n}"
  cannot: "Cannot lift it!"
  cannot.why: "This needs an effort of {need} N. The most this person can give is {max} N, their own weight. Change the machine."
  g.force: Force
  g.distance: Distance
  g.work: Work
  in: In
  out: Out
  heat: Heat
  r.effort: Effort
  r.load: Load
  r.ma: Mechanical advantage
  say.lift: "Load {m} kg, {load} N. Effort {effort} N. The effort has moved {pulled} m and the load has risen {raised} m. Work in {win} J, work out {wout} J."
  say.cannot: "Load {m} kg, {load} N. The effort needed is {effort} N, more than this person can give, so nothing moves."
---

**What you saw.** With the fulcrum in the middle, the person could not lift the load. With the fulcrum close to the load they could. But look at the distances: the effort end moved much further than the load rose.
[Show me the fulcrum in the middle](#show:middle)

**Why it happens.** The work put in must be at least the work that comes out. Without friction they are equal: effort × its distance = load × its distance. So a smaller force must act over a longer distance. The number of times a machine multiplies your force is its mechanical advantage, $\text{MA} = \dfrac{\text{load}}{\text{effort}}$.
[Show me the fulcrum near the load](#show:near)

With four ropes holding the load, each rope carries a quarter of it. You pull with a quarter of the force, and you pull four metres of rope for every metre of lift. A single fixed pulley gives no such gain. It only lets you pull down instead of up.
[Show me one fixed pulley](#show:fixed) [Show me four ropes](#show:tackle)

**Ramps.** A longer ramp to the same height needs a smaller push over a longer path. The work is the same.
[Show me a steep ramp](#show:steep) [Show me a long ramp](#show:long)

**Real machines.** Rubbing turns some of your work into heat, so you always put in a little more than you get out. No machine gives work for free.
[Show me friction](#show:friction)

**Around you.** A bottle opener, a bicycle’s gears, a winding hill road and a crane all make the same trade. Tongs and a fishing rod do the opposite: you use more force, but the far end moves further.
[Show me the opposite trade](#show:wrong)
