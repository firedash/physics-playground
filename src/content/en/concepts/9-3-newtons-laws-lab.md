---
id: 9-3-newtons-laws-lab
version: 1
class: 9
strand: motion-and-forces
level: 3
ncert:
  textbook: "Exploration"
  chapter: 6
  chapterTitle: "How Forces Affect Motion"
  activity: ""
title: Newton’s laws lab
bigQuestion: "A cart stops when you stop pushing it. Would it stop on perfectly smooth ice?"
targetIntuition: "Forces change motion; they are not needed to keep it going. Acceleration grows with net force and shrinks with mass. Forces come in equal, opposite pairs that act on two different objects."
simplified: "Air resistance is left out everywhere, and the cart, the skaters and the collision track have no friction at all. The push between the skaters is steady for half a second; a real push rises and falls. Collisions are either perfectly bouncy or perfectly sticky; real ones lie in between."
phet: { title: "Forces and Motion: Basics", slug: forces-and-motion-basics }
misconceptions:
  force-keeps-motion: "“Steady motion needs a steady force.” In the First law tab take friction to zero: the puck keeps its speed with no force along the ice. In the Second law tab drop the pull to 0 N while the cart moves: the graph goes flat, it does not fall."
  motion-runs-out: "“Things just come to rest by themselves.” Slide the puck with less and less friction. Each flag lands further on. It was friction that stopped it, not the lack of a push."
  heavier-pushes-harder: "“The heavier skater pushes harder.” Make one skater 40 kg and the other 90 kg. The two force arrows stay the same length. Only the speeds differ."
  pairs-cancel: "“Action and reaction cancel out.” Ask who each arrow acts on. One is on A, the other is on B. Forces cancel only when they act on the same object, so both skaters speed up."
predict:
  question: "You push a puck and let go. The ice is perfectly smooth, with no friction at all. What does the puck do?"
  options:
    - { text: "It slows down and stops, because nobody is pushing it now", tag: force-keeps-motion }
    - { text: "It goes much further, but in the end it runs out of motion", tag: motion-runs-out }
    - { text: "It keeps going at the same speed in a straight line", tag: correct }
tryThis:
  - "First law: slide the puck at friction 0.20, then 0.10, then 0.05. Where do the flags land? What happens at 0?"
  - "Second law: pull with 4 N, then drop the force to 0 while the cart is moving. Does the graph fall?"
  - "Third law: make skater B much heavier. Compare the two force arrows, then the two speeds."
challenges:
  - { id: never-stops, text: "First law: push the puck at 10 m/s and get it past 40 m without losing any speed", hint: "What is slowing the puck down? Take it away completely, then press Start again." }
  - { id: six-in-three, text: "Second law: take a 2 kg cart from rest to 6 m/s in exactly 3 s", hint: "How much speed must it gain each second? Then use F = ma. The ring on the graph marks the spot." }
  - { id: two-skaters, text: "Third law: one skater is 40 kg, the other 60 kg. Drag both markers to the speeds you predict, then press Push off", hint: "Each skater feels the push for 0.5 s. Find a = F ÷ m for each, then v = at." }
  - { id: sticky-guess, text: "Momentum: for a sticky collision, drag the marker to the final speed you predict, then press Collide", hint: "Add up the momentum before. Afterwards the same momentum is shared by both masses moving together." }
exitTicket:
  transfer:
    question: "Two skaters pushed each other with the same size of force, yet they moved off at different speeds. Why?"
    options: ["The faster one pushed harder", "The same force gives a lighter skater a bigger acceleration", "The two forces cancelled for the slower one", "The slower one was pushed for less time"]
    correct: 1
    why: "The forces are equal and last equally long. Since a = F ÷ m, the skater with less mass speeds up more."
discussion:
  - "Why do standing passengers fall forwards when a bus brakes? What is pushing them forwards?"
  - "If action and reaction are equal and opposite, how can anything ever start moving?"
  - "A loaded truck and an empty truck brake with the same force. Which stops first, and why?"
strings:
  view.first: "First law"
  view.second: "Second law"
  view.third: "Third law"
  view.momentum: Momentum
  c.demo: Look at
  c.demo.puck: A sliding puck
  c.demo.bus: Inside a bus
  c.mu: "Friction (μ)"
  c.u: Starting speed
  c.bu: Bus speed
  c.brake: Brake
  c.speedup: Speed up
  c.F: Pulling force
  c.m: "Mass of cart and blocks"
  c.again: Start again
  c.ma: Mass of skater A
  c.mb: Mass of skater B
  c.push: Push
  c.off: Push off
  c.kind: Bumpers
  c.kind.bouncy: Bouncy
  c.kind.sticky: Sticky
  c.m1: Mass of cart 1
  c.u1: Speed of cart 1
  c.m2: Mass of cart 2
  c.u2: "Velocity of cart 2 (− is leftwards)"
  c.crash: Collide
  h.ga: Your guess for skater A
  h.gb: Your guess for skater B
  h.gv: Your guess for the final speed
  arrow.v: velocity
  arrow.fr: friction
  arrow.F: "pull"
  arrow.a: "acceleration"
  g.v: "velocity (m/s)"
  gone: slid
  flag: stopped
  puck.stop: "Friction has stopped it"
  puck.rub: "Friction pulls back, so it slows down"
  puck.free: "No force along the ice, no change in speed"
  bus.v: bus
  bus.key0: bus
  bus.key: "– – loose ball"
  bus.brake: "Bus slows. Ball and bodies carry on"
  bus.go: "Bus speeds up. Ball and bodies lag behind"
  bus.cruise: "Everyone moves together"
  bus.rest: "Bus at rest"
  mass: "mass"
  goal: "6 m/s at 3 s"
  cart.free: "No force now, and the speed stays the same"
  cart.over: "Run over. Change a slider to go again"
  cart.slope: "Steeper line = bigger acceleration"
  on.a: "on A"
  on.b: "on B"
  sk.push: "Equal pushes, on two different people"
  sk.glide: "No push now, so each keeps a steady speed"
  sk.speeds: "speed of each skater (m/s)"
  sk.guess: "▲ your guess: drag the markers"
  sk.ready: "Set the masses, guess the speeds, then push off"
  sk.same: "Equal masses, equal speeds"
  sk.lighter: "Same push for both, more speed for the lighter one"
  ca.before: "Before the collision"
  ca.stuck: "Stuck together: one shared velocity"
  ca.apart: "They bounce apart"
  ca.miss: "Cart 1 never catches cart 2"
  ca.guess: "your guess"
  ca.pBefore: "Momentum before (kg m/s)"
  ca.pAfter: "Momentum after (kg m/s)"
  cart1: cart 1
  cart2: cart 2
  total: total
  r.ball: Loose ball
  r.time: Time
  r.total: Total momentum
  say.stopped: "Friction has stopped the puck after {d} m."
  say.rub: "The puck has slid {d} m. Friction is slowing it. Its speed is {v} m/s."
  say.free: "The puck has slid {d} m. No force acts along the ice and its speed stays at {v} m/s."
  say.cruise: "The bus moves at {v} m/s and the loose ball at {b} m/s."
  say.brake: "The bus is braking and is down to {v} m/s. The loose ball still moves at {b} m/s and the passengers lean forwards."
  say.go: "The bus is speeding up, now at {v} m/s. The loose ball moves at {b} m/s and the passengers lean backwards."
  say.cart: "A pull of {F} N on {m} kg gives an acceleration of {a} m/s². After {t} s the cart moves at {v} m/s."
  say.ready: "Skater A, {ma} kg, and skater B, {mb} kg, stand hand to hand, ready to push."
  say.apart: "Each skater was pushed with {F} N. Skater A, {ma} kg, moves left at {va} m/s. Skater B, {mb} kg, moves right at {vb} m/s."
  say.before: "Before the collision cart 1 moves at {v1} m/s and cart 2 at {v2} m/s. Total momentum {p} kg m/s."
  say.after: "After the collision cart 1 moves at {v1} m/s and cart 2 at {v2} m/s. Total momentum is still {p} kg m/s."
---

**First law.** On a rough floor the puck stops. That is not because the push has gone, but because friction pulls back on it. With less friction it slides further. With none, no force acts along the ice, so the speed never changes. In a braking bus your feet slow down with the floor, but your body keeps the velocity it had. So you lurch forwards.
[Show me a rough floor](#show:rough) [Show me smooth ice](#show:smooth) [Show me the bus](#show:brake)

**Second law.** A steady pull does not give a steady speed. It gives a steady acceleration: $a = \dfrac{F}{m}$. More force makes the velocity line steeper. More mass makes it flatter. Take the force away and the line goes level; it does not drop.
[Show me a steady pull](#show:pull) [Show me letting go](#show:let-go)

**Third law.** When A pushes B, B pushes A just as hard, for just as long. The two forces never cancel, because one acts on A and the other on B. The lighter skater speeds up more because the same force has less mass to move.
[Show me the push](#show:pair) [Show me the glide](#show:glide)

**Momentum.** Momentum is mass × velocity, $p = mv$. In a collision each cart gives the other an equal and opposite push. What one gains, the other loses. So the total momentum is the same before and after, whether the carts bounce or stick.
[Show me a sticky collision](#show:stick)
