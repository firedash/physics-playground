---
id: 9-1-motion-grapher
version: 1
class: 9
strand: motion-and-forces
level: 3
ncert:
  textbook: "Exploration"
  chapter: 4
  chapterTitle: "Describing Motion Around Us"
  activity: ""
title: Motion grapher
bigQuestion: "What does a straight sloping line on a distance–time graph feel like if you are inside the vehicle?"
targetIntuition: "The slope of a position–time graph is velocity. The slope of a velocity–time graph is acceleration, and the area under it is displacement."
simplified: "The road is perfectly straight. The autorickshaw is a single point that obeys the pedal at once. It cannot go faster than 20 m/s, and the brake can stop it but not push it backwards."
misconceptions:
  graph-is-a-picture: "“The line goes up, so the road goes up.” Students read the graph as a drawing of the road. Point at the road strip: it stays flat while the position line climbs, bends or levels off."
  slowing-is-backwards: "“The velocity line comes down, so the auto is coming back.” Drive at 20 m/s with the brake at −2 m/s². The velocity line falls, but the position line keeps rising until the auto stops."
  distance-is-displacement: "“I walked 24 m, so I am 24 m away.” Use the walker with equal distances out and back. Distance ends at 24 m and displacement at 0."
predict:
  question: "A velocity–time line for an autorickshaw slopes down to the right, but it is still above zero. What is the autorickshaw doing?"
  options:
    - { text: "Moving backwards", tag: slowing-is-backwards }
    - { text: "Going down a slope", tag: graph-is-a-picture }
    - { text: "Moving forwards, but slowing down", tag: correct }
tryThis:
  - "Leave the pedal at 0. What shape is each graph? Now what does the ride feel like?"
  - "Push the accelerator while the auto moves. Which graph gets steeper, and which one jumps?"
  - "Switch on the slope tool and drag the time line back through the run."
challenges:
  - { id: match-four, text: "Match all four target graphs in the Match tab", hint: "First decide if the auto starts from rest. Then ask: is the velocity steady, growing or falling? Set both sliders and press Start again. Graph 4 needs you to touch the pedal at 5 s." }
  - { id: signal, text: "Red signal! Start at 20 m/s and stop at the signal 100 m ahead", hint: "The area under the velocity line must be 100 m. For a triangle that is ½ × 20 × t, so how long must the stop take? Set the brake, then press Start again." }
  - id: check-area
    text: "Check s = ut + ½at²: drive with u = 4 m/s and a = 2 m/s², area tool on, and look at the moment t = 6 s"
    hint: "Set both sliders, switch on the area tool, press Start again, then drag the time line to 6 s. The rectangle is ut and the triangle is ½at²."
    ask: { question: "Work out ut + ½at² for t = 6 s. It should agree with the shaded area. What is the displacement?", answer: 60, tolerance: 0.5, unit: m }
  - { id: round-trip, text: "Walk 24 m in all, but finish with a displacement of zero", hint: "In the Walker tab, where must the walk end for the arrow from the start to vanish?" }
exitTicket:
  transfer:
    question: "For a while, the velocity–time line of the autorickshaw is flat and above zero. During that time the autorickshaw is:"
    options: ["Standing still", "Moving at a steady velocity", "Speeding up", "On a flat road, but we cannot tell more"]
    correct: 1
    why: "The height of the line is the velocity. It is above zero, so the auto is moving. The line is flat, so the velocity is not changing. Standing still would be a line lying on zero."
discussion:
  - "The position line gets flatter and flatter. What does a passenger feel, and what does the driver’s foot do?"
  - "Can two journeys have the same displacement but different distances? Draw one from your own day."
  - "Why does the acceleration graph jump when the other two graphs only bend?"
strings:
  view.drive: Drive
  view.match: Match a graph
  view.walk: Walker
  c.target: Target graph
  c.target.one: "1"
  c.target.two: "2"
  c.target.three: "3"
  c.target.four: "4"
  c.a: "Brake (−) or accelerator (+)"
  c.u: Starting velocity
  c.out: Walks out
  c.back: Walks back
  c.pace: Walking speed
  c.again: Start again
  c.slope: Slope tool
  c.area: Area tool
  h.time: Time line
  arrow.v: velocity
  arrow.a: acceleration
  g.x: "position (m)"
  g.v: "velocity (m/s)"
  g.a: "acceleration (m/s²)"
  g.both: "distance and displacement (m)"
  slope: slope
  area: area
  look: "Looking back · Go on ▸"
  over: "Time is up"
  match.this: Match this
  match.yes: "Matched!"
  match.no: "Not yet. Try again"
  walk.distance: distance
  walk.displacement: displacement
  walk.start: start
  r.x: Position
  r.v: Velocity
  r.a: Acceleration
  r.speed: Average speed
  r.velocity: Average velocity
  say.rest: "At {t} s the autorickshaw is standing still, {x} m from the start."
  say.steady: "At {t} s the autorickshaw is {x} m from the start, moving steadily at {v} m/s."
  say.faster: "At {t} s the autorickshaw is {x} m from the start, moving at {v} m/s and speeding up by {a} m/s every second."
  say.slower: "At {t} s the autorickshaw is {x} m from the start, still moving forwards at {v} m/s but slowing by {a} m/s every second."
  say.out: "The walker is going out. Distance walked {d} m, displacement {s} m."
  say.back: "The walker is coming back. Distance walked {d} m, displacement {s} m."
  say.walked: "The walk is over. Distance walked {d} m, displacement {s} m."
---

**A steady ride.** With the pedal at zero, the position line is straight. Its slope is the velocity: 8 m further on every second. Inside the vehicle you feel nothing special, just a smooth ride. The velocity line is flat.
[Show me a steady ride](#show:steady)

**Slowing down is not going back.** With the brake on, the velocity line slopes down. Its slope, −2 m/s², is the acceleration. But the velocity is still above zero, so the auto is still going forwards. The position line keeps rising, only less and less steeply. And look at the road. It is flat all the time, because a graph is not a picture of the road.
[Show me the brakes](#show:slowing) [Show me speeding up](#show:speeding)

**Area is displacement.** Velocity × time gives displacement, and that is the area under the velocity line. For steady acceleration the area is a rectangle, $ut$, and a triangle, $\tfrac{1}{2}at^2$. Together they give $s = ut + \tfrac{1}{2}at^2$.
[Show me the area](#show:area)

**There and back.** Distance adds up every step you take. Displacement only asks how far you are from the start, and in which direction. A walker who goes out 10 m and returns has walked 20 m, but the displacement is zero.
[Show me the walker](#show:there-and-back)
