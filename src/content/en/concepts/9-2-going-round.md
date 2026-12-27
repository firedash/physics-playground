---
id: 9-2-going-round
version: 1
class: 9
strand: motion-and-forces
level: 3
ncert:
  textbook: "Exploration"
  chapter: 4
  chapterTitle: "Describing Motion Around Us"
  activity: ""
title: Going round in circles
bigQuestion: "A runner goes round a circular track at a steady speed. Is the runner accelerating?"
targetIntuition: "Velocity includes direction. Turning at a steady speed is still acceleration, and it needs a pull toward the centre."
simplified: "You are looking straight down. A real stone also falls after it is let go; from above you cannot see that. Air resistance is left out, and the stone and the runner are treated as single points."
misconceptions:
  flies-outward: "“The stone shoots straight out from the centre.” In the Let go tab choose path A, then cut. The stone leaves along B, the way it was already moving at that moment."
  keeps-curving: "“It will keep going round for a while.” Choose path C and cut. With no string there is no pull, so nothing bends the path any more."
  steady-means-no-acceleration: "“The speed is steady, so there is no acceleration.” Look at the side panel: the arrows are equally long but they point in different ways. The change between them is the acceleration."
predict:
  question: "You whirl a stone on a string in a circle. Suddenly the string is cut. Seen from above, which way does the stone go?"
  options:
    - { text: "In a straight line, the way it was moving at that moment", tag: correct }
    - { text: "Straight out, away from the centre", tag: flies-outward }
    - { text: "It keeps curving round, then slowly straightens", tag: keeps-curving }
tryThis:
  - "Look at the green arrows left behind. Is any of them longer? Do any two point the same way?"
  - "Switch on the pull. Where does it always point? Now go faster. Then make the circle smaller."
  - "In the Let go tab, move the scissors to another place and cut again."
challenges:
  - { id: which-path, text: "Choose the path you expect, A, B or C, then cut the string and see if you were right", hint: "At the moment of the cut the string stops pulling. Which way is the green arrow pointing then?" }
  - { id: hit-target, text: "Move the scissors so that the stone flies into the target", hint: "The stone leaves along the arrow, at right angles to the string. Drag the scissors until path B points at the target." }
  - { id: two-seconds, text: "Make the stone on a 1 m string go round once in 2 s", hint: "In one round it covers 2πr. Divide that by the time." }
exitTicket:
  transfer:
    question: "A runner’s speed stayed the same all the way round a circular track. What kept changing?"
    options: ["Nothing, so there was no acceleration", "The direction of the velocity", "The distance from the centre", "The size of the velocity"]
    correct: 1
    why: "The size of the velocity, the speed, was steady, but its direction turned at every moment. A changing velocity is an acceleration, so the runner was accelerating towards the centre."
discussion:
  - "Mud flies off a spinning cycle wheel. Which way does it leave, and where should the mudguard be?"
  - "Why is it harder to turn a corner quickly on a wet road than on a dry one?"
  - "What gives the pull towards the centre for a stone, a runner, a bus on a bend, and the Moon?"
strings:
  view.circle: Going round
  view.release: Let go
  c.who: Watch
  c.who.stone: Stone on a string
  c.who.runner: Runner on a track
  c.guess: Your guess for the path
  c.guess.a: A
  c.guess.b: B
  c.guess.c: C
  c.cut: Cut the string
  c.v: Speed
  c.rs: String length
  c.rt: Radius of the track
  c.trail: Arrows left behind
  c.pull: Pull
  arrow.v: velocity
  pull.string: pull of the string
  pull.ground: push of the ground on the shoes
  inset: "Same arrows, one starting point"
  inset.same: "Equal lengths: steady speed"
  inset.change: "Change in velocity"
  g.speed: "speed (m/s)"
  g.flat: "flat: steady speed"
  target: target
  rel.ready: "Choose a path. Then cut the string"
  rel.armed: "The scissors cut when the stone gets there"
  rel.free: "No string, no pull: a straight line"
  rel.hit: "Hit! It flew straight along the arrow"
  h.path.a: "Path A, straight out from the centre"
  h.path.b: "Path B, straight on, at right angles to the string"
  h.path.c: "Path C, still curving round"
  h.scissors: Scissors
  r.speed: Speed
  r.lap: Time for one round
  r.a: Acceleration towards the centre
  say.stone: "The stone goes round a circle of radius {r} m at a steady {v} m/s, one round every {T} s. Its velocity keeps turning."
  say.runner: "The runner goes round a track of radius {r} m at a steady {v} m/s, one round every {T} s. The velocity keeps turning."
  say.whirl: "The stone whirls on its string at {v} m/s. The scissors are at {cut} degrees."
  say.free: "The string is cut. The stone moves in a straight line at {v} m/s, along the direction it had at the cut."
  say.hit: "The stone flew in a straight line into the target."
---

**What you saw.** The speed never changed: the speed graph is flat and all the green arrows are equally long. But no two neighbours point the same way. Velocity is speed with a direction, so the velocity changed all the time. A change in velocity is an acceleration.
[Show me the arrows](#show:turning)

**Why it needs a pull.** Compare one arrow with the next. The change always points towards the centre. So the acceleration does too, and something must pull that way: the string on the stone, or the ground on the runner’s shoes. The pull must be stronger if you go faster, or turn in a smaller circle.
[Show me the pull](#show:pull) [Show me the runner](#show:runner)

**When the string is cut.** The pull is gone, so nothing turns the stone any more. It goes straight on, with the velocity it had at that moment. That line touches the circle at one point; it is a tangent. Nothing ever pushed the stone outwards.
[Show me the cut](#show:cut)

**How fast?** In one round the stone covers $2\pi r$. If one round takes a time $T$, the speed is $v = \dfrac{2\pi r}{T}$.
[Show me the numbers](#show:turning)
